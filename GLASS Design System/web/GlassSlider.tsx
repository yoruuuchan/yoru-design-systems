import React, { useId, useRef, useState } from 'react'

import { CONTROL_TOKENS, clamp, focusRing, focusedByKeyboard, glassThumb, glassTrack, useReducedMotion, useSyncedState, type GlassTone } from './glass-controls'

export interface GlassSliderProps {
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  /** Fired once the finger or key is released, for commit-style updates. */
  onValueChangeEnd?: (value: number) => void
  min?: number
  max?: number
  step?: number
  label?: string
  showValue?: boolean
  tone?: GlassTone
  disabled?: boolean
  /** `pressed` turns the track and thumb into glass while dragging; `never` stays solid. */
  glass?: 'pressed' | 'never'
  /** `control` = track and thumb (default); `thumb` = the thumb only, the track stays solid. */
  glassScope?: 'control' | 'thumb'
  name?: string
  className?: string
  style?: React.CSSProperties
}

const THUMB = 28

/**
 * `<GlassSlider>` — a solid iOS slider whose track and thumb turn to glass while the finger is on
 * it. The native range input underneath keeps drag, keyboard, screen readers and forms working;
 * the drawn surface only follows its value.
 *
 * ```tsx
 * <GlassSlider value={v} onValueChange={setV} label="曝光补偿" showValue />
 * ```
 */
export function GlassSlider({
  value,
  defaultValue = 50,
  onValueChange,
  onValueChangeEnd,
  min = 0,
  max = 100,
  step = 1,
  label,
  showValue = true,
  tone = 'dark',
  disabled = false,
  glass = 'pressed',
  glassScope = 'control',
  name,
  className,
  style,
}: GlassSliderProps) {
  const tokens = CONTROL_TOKENS[tone]
  const id = useId()
  const [current, setCurrent] = useSyncedState(value ?? defaultValue, onValueChange)
  const [active, setActive] = useState(false)
  const [focused, setFocused] = useState(false)

  const ratio = max === min ? 0 : Math.min(1, Math.max(0, (current - min) / (max - min)))
  const reduce = useReducedMotion()
  const glassActive = glass === 'pressed' && active
  const glassOnTrack = glassActive && glassScope === 'control'
  const railRef = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)

  /** Apple sliders jump to where you touch, then follow the finger. */
  const valueAt = (clientX: number) => {
    const el = railRef.current
    if (!el) return current
    const rect = el.getBoundingClientRect()
    const ratio = clamp((clientX - rect.left) / rect.width, 0, 1)
    return clamp(Math.round((min + ratio * (max - min)) / step) * step, min, max)
  }

  const startDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragging.current = true
    setActive(true)
    setCurrent(valueAt(event.clientX))
  }

  const moveDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return
    setCurrent(valueAt(event.clientX))
  }

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return
    dragging.current = false
    setActive(false)
    onValueChangeEnd?.(valueAt(event.clientX))
  }

  return (
    <div className={className} style={{ width: '100%', opacity: disabled ? 0.45 : 1, ...style }}>
      {(label || showValue) && (
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: 12,
            marginBottom: 6,
          }}
        >
          {label && (
            <label htmlFor={id} style={{ color: tokens.ink, fontSize: 13, opacity: 0.86 }}>
              {label}
            </label>
          )}
          {showValue && (
            <span
              style={{
                color: tokens.ink,
                fontSize: 12,
                fontVariantNumeric: 'tabular-nums',
                opacity: 0.6,
              }}
            >
              {Math.round(current)}
            </span>
          )}
        </div>
      )}

      <div
        ref={railRef}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        style={{
          position: 'relative',
          height: THUMB,
          display: 'flex',
          alignItems: 'center',
          touchAction: 'none',
          cursor: disabled ? 'not-allowed' : 'pointer',
          ...focusRing(tone, focused),
          borderRadius: THUMB,
        }}
      >
        <span
          aria-hidden
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            height: 4,
            borderRadius: 2,
            background: tokens.trackOff,
            ...glassTrack(tone, glassOnTrack),
          }}
        />
        <span
          aria-hidden
          style={{
            position: 'absolute',
            left: 0,
            width: `calc((100% - ${THUMB}px) * ${ratio} + ${THUMB / 2}px)`,
            height: 4,
            borderRadius: 2,
            background: tokens.tint,
            boxShadow: `0 0 14px ${tokens.tint}66`,
            transition: reduce ? 'none' : 'background-color 180ms',
          }}
        />
        <span
          aria-hidden
          style={{
            position: 'absolute',
            left: `calc((100% - ${THUMB}px) * ${ratio})`,
            width: THUMB,
            height: THUMB,
            borderRadius: THUMB / 2,
            transform: `scale(${active && !reduce ? 1.1 : 1})`,
            transition: reduce ? 'none' : 'transform 160ms cubic-bezier(0.2, 0.8, 0.2, 1)',
            ...glassThumb(tone, glassActive),
          }}
        />

        <input
          id={id}
          type="range"
          name={name}
          min={min}
          max={max}
          step={step}
          value={current}
          disabled={disabled}
          aria-label={label}
          aria-valuetext={String(Math.round(current))}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            // 44 pt hit target around a 28 pt track; the thumb is drawn separately.
            top: -8,
            height: 44,
            width: '100%',
            margin: 0,
            opacity: 0,
            pointerEvents: 'none',
            appearance: 'none',
            WebkitAppearance: 'none',
          }}
          onChange={(event) => setCurrent(Number(event.target.value))}
          onKeyDown={() => setActive(true)}
          onKeyUp={() => {
            setActive(false)
            onValueChangeEnd?.(current)
          }}
          onFocus={(event) => setFocused(focusedByKeyboard(event.currentTarget))}
          onBlur={() => {
            setFocused(false)
            setActive(false)
          }}
        />
      </div>
    </div>
  )
}

export default GlassSlider
