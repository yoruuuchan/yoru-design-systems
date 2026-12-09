import React, { useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue } from 'motion/react'

import {
  CONTROL_SPRINGS,
  CONTROL_TOKENS,
  clamp,
  focusRing,
  focusedByKeyboard,
  glassTrack,
  reducedTransition,
  rubberBand,
  useReducedMotion,
  useSyncedState,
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
  /** `pressed` lifts the selection pill into glass while the control is touched. */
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
 * `<GlassSegmented>` — a segmented control on a solid track. Touching it lifts the selection pill
 * into a glass lens that follows the finger, then snaps to the nearest segment on release.
 *
 * The track never turns to glass: one lens is the point, two lenses are a smudge.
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

  const [current, setCurrent] = useSyncedState<T | undefined>(value ?? defaultValue ?? options[0]?.value, onValueChange)
  const index = Math.max(0, options.findIndex((option) => option.value === current))

  const groupRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  // The measured width includes the 2px inset on both sides; items share the inner box.
  const innerWidth = Math.max(0, width - pad * 2)
  const itemWidth = innerWidth ? innerWidth / options.length : 0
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
    const update = () => setWidth(element.getBoundingClientRect().width)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (dragging || !itemWidth) return
    animate(x, index * itemWidth, reduce ? reducedTransition() : CONTROL_SPRINGS.settle)
  }, [index, itemWidth, dragging, x])

  const glassActive = glass === 'pressed' && active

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
      animate(x, target * itemWidth, reduce ? reducedTransition() : { ...CONTROL_SPRINGS.settle, velocity: d.velocity * itemWidth })
      const next = options[target]?.value
      if (next !== undefined && next !== current) setCurrent(next)
      return
    }
    animate(x, index * itemWidth, reduce ? reducedTransition() : CONTROL_SPRINGS.settle)
  }

  const move = <T extends string>(nextIndex: number) => {
    const next = options[clamp(nextIndex, 0, options.length - 1)]?.value
    if (next !== undefined) setCurrent(next)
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
          if (event.button !== 0) return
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
        onClickCapture={(event) => {
          if (!suppressClick.current) return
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
          background: tone === 'light' ? 'rgba(118, 118, 128, 0.14)' : 'rgba(118, 118, 128, 0.34)',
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
              width: itemWidth - pad * 2,
              x,
              background: glassActive ? undefined : tokens.pill,
              ...(glassActive
                ? {
                    background: tone === 'light' ? 'rgba(255,255,255,0.62)' : 'rgba(240,246,255,0.28)',
                    backdropFilter: 'blur(10px) saturate(180%)',
                    WebkitBackdropFilter: 'blur(10px) saturate(180%)',
                    border: '1px solid rgba(255,255,255,0.55)',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.9), 0 6px 16px rgba(0,0,0,0.25)',
                  }
                : { boxShadow: '0 2px 6px rgba(0,0,0,0.18), 0 1px 1px rgba(0,0,0,0.08)' }),
              transition: 'background-color 160ms, border-color 160ms',
            }}
            animate={{ scaleX: dragging ? 1.06 : active ? 1.02 : 1 }}
            transition={CONTROL_SPRINGS.press}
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
              onClick={() => setCurrent(option.value)}
              onKeyDown={(event) => {
                if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
                event.preventDefault()
                setCurrent(options[clamp(optionIndex + (event.key === 'ArrowRight' ? 1 : -1), 0, options.length - 1)].value)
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
