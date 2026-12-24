import React, { useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue } from 'motion/react'

import {
  CONTROL_SPRINGS,
  CONTROL_TOKENS,
  clamp,
  focusRing,
  focusedByKeyboard,
  glassThumb,
  glassTrack,
  reducedTransition,
  rubberBand,
  useReducedMotion,
  type GlassTone,
} from './glass-controls'

export interface GlassSegmentOption<T extends string = string> {
  value: T
  label: React.ReactNode
  'aria-label'?: string
}

export interface GlassSegmentedProps<T extends string = string> {
  options: readonly GlassSegmentOption<T>[]
  value?: T
  defaultValue?: T
  onValueChange?: (value: T) => void
  name?: string
  tone?: GlassTone
  size?: 'sm' | 'md' | 'lg'
  /** Enable a subtle press deformation on the glass pill. */
  glass?: 'pressed' | 'never'
  'aria-label': string
  className?: string
  style?: React.CSSProperties
}

const SIZES = {
  sm: { height: 28, radius: 8, font: 12 },
  md: { height: 32, radius: 9, font: 13 },
  lg: { height: 40, radius: 11, font: 14 },
} as const

/**
 * A dew track and a travelling prism pill. A tap selects a segment,
 * while a drag follows the finger and settles on release.
 */
export function GlassSegmented<T extends string = string>({
  options,
  value,
  defaultValue,
  onValueChange,
  name,
  tone = 'dark',
  size = 'md',
  glass = 'pressed',
  'aria-label': ariaLabel,
  className,
  style,
}: GlassSegmentedProps<T>) {
  const tokens = CONTROL_TOKENS[tone]
  const { height, radius, font } = SIZES[size]
  const reduce = useReducedMotion()
  const pad = 2

  const [localValue, setLocalValue] = useState(defaultValue)
  const index = Math.max(0, options.findIndex((option) => option.value === (value ?? localValue)))
  const current = options[index]?.value
  const select = (next: T) => {
    if (next === current) return
    if (value === undefined) setLocalValue(next)
    onValueChange?.(next)
  }

  const groupRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  // The measured width includes the 2px inset on both sides; items share the inner box.
  const innerWidth = Math.max(0, width - pad * 2)
  const itemWidth = options.length ? innerWidth / options.length : 0
  const travel = itemWidth * (options.length - 1)

  const x = useMotionValue(index * itemWidth)
  const [active, setActive] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [focused, setFocused] = useState(false)
  const drag = useRef<{
    startX: number
    startValue: number
    moved: boolean
    lastX: number
    lastT: number
    velocity: number
  } | null>(null)
  const suppressClick = useRef(false)

  useEffect(() => {
    const element = groupRef.current
    if (!element) return
    const update = () => setWidth(element.clientWidth)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (dragging || !itemWidth) return
    const animation = animate(x, index * itemWidth, reduce ? reducedTransition() : CONTROL_SPRINGS.settle)
    return () => animation.stop()
  }, [index, itemWidth, dragging, x, reduce])

  const glassActive = !reduce && glass === 'pressed' && active

  const endDrag = (cancelled: boolean) => {
    const d = drag.current
    drag.current = null
    setDragging(false)
    setActive(false)
    if (!d) return

    if (!cancelled && d.moved) {
      suppressClick.current = true
      const raw = x.get()
      let target = Math.round(raw / itemWidth)
      if (Math.abs(d.velocity) > 0.5) target += Math.sign(d.velocity)
      target = clamp(target, 0, options.length - 1)
      const next = options[target]?.value
      if (next !== undefined) select(next)
    }
  }

  return (
    <div
      className={className}
      style={{
        display: 'inline-flex',
        width: '100%',
        ...style,
      }}
    >
      <div
        ref={groupRef}
        role="radiogroup"
        aria-label={ariaLabel}
        onPointerDown={(event) => {
          if (event.button !== 0 || !itemWidth) return
          suppressClick.current = false
          // No capture yet: a plain tap must still reach the segment button and select it.
          drag.current = {
            startX: event.clientX,
            startValue: x.get(),
            moved: false,
            lastX: event.clientX,
            lastT: performance.now(),
            velocity: 0,
          }
          setActive(true)
        }}
        onPointerMove={(event) => {
          const d = drag.current
          if (!d) return
          const dx = event.clientX - d.startX
          if (!d.moved && Math.abs(dx) < 4) return
          if (!d.moved) {
            d.moved = true
            // Capture only once it is a real drag, so the tap above stays a click.
            ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
            setDragging(true)
          }
          x.set(rubberBand(d.startValue + dx, 0, travel))

          const now = performance.now()
          const dt = now - d.lastT
          if (dt > 0) d.velocity = (event.clientX - d.lastX) / dt
          d.lastX = event.clientX
          d.lastT = now
        }}
        onPointerUp={() => endDrag(false)}
        onPointerCancel={() => endDrag(true)}
        onPointerLeave={() => {
          if (drag.current && !drag.current.moved) endDrag(true)
        }}
        onClickCapture={(event) => {
          if (!suppressClick.current || event.detail === 0) return
          event.preventDefault()
          event.stopPropagation()
          suppressClick.current = false
        }}
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'stretch',
          width: '100%',
          height,
          padding: pad,
          borderRadius: radius,
          ...glassTrack(tone, true),
          touchAction: 'pan-y',
          userSelect: 'none',
          ...focusRing(tone, focused),
        }}
        tabIndex={-1}
        onFocusCapture={(event) => setFocused(focusedByKeyboard(event.target))}
        onBlurCapture={() => setFocused(false)}
      >
        {itemWidth > 0 && (
          <motion.span
            aria-hidden
            style={{
              position: 'absolute',
              top: pad,
              bottom: pad,
              borderRadius: radius - pad,
              left: pad,
              width: itemWidth,
              x,
              ...glassThumb(tone, true),
              transition: 'background-color 160ms, border-color 160ms',
            }}
            animate={{ scaleX: glassActive ? (dragging ? 1.06 : 1.02) : 1 }}
            transition={reduce ? reducedTransition() : CONTROL_SPRINGS.press}
          />
        )}

        {options.map((option, optionIndex) => {
          const selected = optionIndex === index
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={option['aria-label']}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(option.value)}
              onKeyDown={(event) => {
                const forward = event.key === 'ArrowRight' || event.key === 'ArrowDown'
                if (!forward && event.key !== 'ArrowLeft' && event.key !== 'ArrowUp') return
                event.preventDefault()
                const next = (optionIndex + (forward ? 1 : -1) + options.length) % options.length
                groupRef.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus()
                select(options[next].value)
              }}
              style={{
                position: 'relative',
                zIndex: 1,
                flex: 1,
                minWidth: 0,
                border: 'none',
                background: 'transparent',
                padding: 0,
                cursor: 'pointer',
                fontSize: font,
                fontWeight: selected ? 600 : 500,
                color: selected ? tokens.ink : tokens.secondary,
                transition: 'color 160ms',
              }}
            >
              {option.label}
            </button>
          )
        })}

        {name && <input type="hidden" name={name} value={current ?? ''} />}
      </div>
    </div>
  )
}

export default GlassSegmented
