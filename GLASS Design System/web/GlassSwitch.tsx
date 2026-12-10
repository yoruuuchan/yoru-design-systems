import React, { useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useTransform } from 'motion/react'

import {
  CONTROL_SPRINGS,
  CONTROL_TOKENS,
  clamp,
  focusRing,
  focusedByKeyboard,
  glassThumb,
  glassTrack,
  reducedTransition,
  useReducedMotion,
  useSyncedState,
  type GlassTone,
} from './glass-controls'

export interface GlassSwitchProps {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  /** Visible label; also used as the accessible name. Omit it when a form row already provides one. */
  label?: string
  labelSide?: 'left' | 'right'
  tone?: GlassTone
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  name?: string
  value?: string
  /**
   * Transient glass policy. `pressed` turns the control into a lens while touched and back
   * into a solid system switch on release; `never` keeps it solid at all times.
   */
  glass?: 'pressed' | 'never'
  /**
   * How much of the control becomes glass while pressed. `control` = track, fill and thumb
   * (default); `thumb` = the thumb only, the track stays solid.
   */
  glassScope?: 'control' | 'thumb'
  className?: string
  style?: React.CSSProperties
}

const SIZES = {
  sm: { width: 44, height: 26, knob: 22 },
  md: { width: 51, height: 31, knob: 27 },
  lg: { width: 60, height: 36, knob: 31 },
} as const

/**
 * `<GlassSwitch>` — an iOS switch that becomes a glass lens while it is being touched.
 *
 * The resting control is deliberately solid: the track colour is the state. Only the transient,
 * pressed state is glass, which is the one place Apple's materials guidance allows glass inside the
 * content layer. It is a real checkbox underneath, so labels, keyboard, forms and screen readers
 * all work without extra code.
 *
 * ```tsx
 * const [on, setOn] = useState(true)
 * <GlassSwitch checked={on} onCheckedChange={setOn} label="无线局域网" />
 * ```
 */
export function GlassSwitch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  label,
  labelSide = 'right',
  tone = 'dark',
  size = 'md',
  disabled = false,
  name,
  value,
  glass = 'pressed',
  glassScope = 'control',
  className,
  style,
}: GlassSwitchProps) {
  const tokens = CONTROL_TOKENS[tone]
  const { width, height, knob } = SIZES[size]
  const reduce = useReducedMotion()
  const travel = width - knob - 4

  const [on, setOn] = useSyncedState(checked ?? defaultChecked, onCheckedChange)
  const pos = useMotionValue(on ? 1 : 0)
  const thumbX = useTransform(pos, (p) => p * travel)
  const [active, setActive] = useState(false)
  const [focused, setFocused] = useState(false)

  const drag = useRef<{
    startX: number
    startPos: number
    moved: boolean
    lastX: number
    lastT: number
    velocity: number
  } | null>(null)
  const suppressClick = useRef(false)

  useEffect(() => {
    if (drag.current) return
    animate(pos, on ? 1 : 0, reduce ? reducedTransition() : CONTROL_SPRINGS.toggle)
  }, [on, pos, reduce])

  const glassActive = glass === 'pressed' && active
  const glassOnTrack = glassActive && glassScope === 'control'

  const release = (cancelled: boolean) => {
    const d = drag.current
    drag.current = null
    setActive(false)
    if (!d) return

    if (!d.moved || cancelled) {
      animate(pos, on ? 1 : 0, reduce ? reducedTransition() : CONTROL_SPRINGS.toggle)
      return
    }

    // A drag decides from where the finger let go; a quick flick wins over the resting position.
    let target: number
    if (Math.abs(d.velocity) > 0.35) target = d.velocity > 0 ? 1 : 0
    else target = pos.get() > 0.5 ? 1 : 0

    suppressClick.current = true
    animate(pos, target, reduce ? reducedTransition() : { ...CONTROL_SPRINGS.toggle, velocity: d.velocity })
    const next = target === 1
    if (next !== on) setOn(next)
  }

  return (
    <label
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        minHeight: 44,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.45 : 1,
        ...style,
      }}
    >
      {label && labelSide === 'left' && <span style={{ color: tokens.ink, fontSize: 15 }}>{label}</span>}

      <span style={{ position: 'relative', display: 'inline-block', width, height, flex: 'none' }}>
        <span
          aria-hidden
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: height / 2,
            background: on ? tokens.trackOn : tokens.trackOff,
            ...glassTrack(tone, glassOnTrack),
            ...focusRing(tone, focused),
          }}
        >
          {/* The state fill stays readable while the track turns to glass. */}
          <span
            aria-hidden
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: height / 2,
              background: tokens.trackOn,
              opacity: on ? (tone === 'dark' ? 0.3 : 0.34) : 0,
              transition: 'opacity 180ms cubic-bezier(0.2, 0.8, 0.2, 1)',
            }}
          />
        </span>

        <motion.span
          aria-hidden
          style={{
            position: 'absolute',
            top: 2,
            left: 2,
            width: knob,
            height: knob,
            borderRadius: knob / 2,
            x: thumbX,
            transformOrigin: on ? '100% 50%' : '0% 50%',
            ...glassThumb(tone, glassActive),
          }}
          animate={{ scaleX: active && !reduce ? 1.12 : 1, scaleY: active && !reduce ? 0.96 : 1 }}
          transition={CONTROL_SPRINGS.press}
        />

        <input
          type="checkbox"
          role="switch"
          name={name}
          value={value}
          checked={on}
          disabled={disabled}
          aria-label={label}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            margin: 0,
            opacity: 0,
            cursor: disabled ? 'not-allowed' : 'pointer',
          }}
          onChange={(event) => setOn(event.target.checked)}
          onClick={(event) => {
            if (!suppressClick.current) return
            // A drag already changed the state; cancel the click that follows it.
            event.preventDefault()
            suppressClick.current = false
          }}
          onFocus={(event) => setFocused(focusedByKeyboard(event.currentTarget))}
          onBlur={() => setFocused(false)}
          onKeyDown={(event) => {
            if (event.key === ' ' || event.key === 'Enter') setActive(true)
          }}
          onKeyUp={() => setActive(false)}
          onPointerDown={(event) => {
            if (disabled) return
            event.currentTarget.setPointerCapture(event.pointerId)
            drag.current = {
              startX: event.clientX,
              startPos: pos.get(),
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
            if (!d.moved && Math.abs(dx) < 3) return
            d.moved = true
            pos.set(clamp(d.startPos + dx / travel, 0, 1))

            const now = performance.now()
            const dt = now - d.lastT
            if (dt > 0) d.velocity = (event.clientX - d.lastX) / dt / travel
            d.lastX = event.clientX
            d.lastT = now
          }}
          onPointerUp={() => release(false)}
          onPointerCancel={() => release(true)}
        />
      </span>

      {label && labelSide === 'right' && <span style={{ color: tokens.ink, fontSize: 15 }}>{label}</span>}
    </label>
  )
}

export default GlassSwitch
