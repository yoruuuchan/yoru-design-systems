import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { GlassSurface } from './GlassSurface'
import { GLASS_PHYSICS_PRESETS, stepClosedSpring, stepExponentialCoast } from './glass-physics'
import { glassSurface } from './glass-surfaces'
import type { GlassTheme } from './optics'

export interface InertiaWheelOption {
  value: string
  label: string
  hint?: string
}

export interface GlassInertiaWheelProps {
  options: InertiaWheelOption[]
  value: string
  onValueChange: (value: string) => void
  theme?: GlassTheme
  rowHeight?: number
  visibleRows?: number
  ariaLabel?: string
  className?: string
}

/**
 * Decoupled 3D cylindrical inertia reel inspired by bilalgursen's GlassDateReel:
 * exponential flick coast (`v *= exp(-friction * dt)`), edge rubber-band,
 * closed-form slot lock-in spring, and a central 0px `prism` magnifying band.
 * Sets `touch-action: none` on the cylinder viewport so Android touch flicks never scroll-fight.
 */
export function GlassInertiaWheel({
  options,
  value,
  onValueChange,
  theme = 'nocturne',
  rowHeight = 36,
  visibleRows = 5,
  ariaLabel = 'Inertia wheel selector',
  className = '',
}: GlassInertiaWheelProps) {
  const activeIdx = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  )

  const [offsetPx, setOffsetPx] = useState(activeIdx * rowHeight)
  const posRef = useRef({ x: activeIdx * rowHeight, v: 0 })
  const dragRef = useRef<{
    id: number
    startY: number
    startPos: number
    samples: Array<{ y: number; t: number }>
  } | null>(null)
  const modeRef = useRef<'idle' | 'drag' | 'coast' | 'spring'>('idle')
  const targetIdxRef = useRef(activeIdx)
  const rafRef = useRef(0)
  const onChangeRef = useRef(onValueChange)
  onChangeRef.current = onValueChange

  const maxOffset = Math.max(0, (options.length - 1) * rowHeight)
  const height = visibleRows * rowHeight
  const radius = useMemo(() => height * 0.56, [height])

  const commitClosest = useCallback(
    (px: number) => {
      if (!options.length) return 0
      const idx = Math.min(options.length - 1, Math.max(0, Math.round(px / rowHeight)))
      targetIdxRef.current = idx
      const next = options[idx]
      if (next && next.value !== value) {
        onChangeRef.current(next.value)
      }
      return idx * rowHeight
    },
    [options, rowHeight, value],
  )

  const ensureLoop = useCallback(() => {
    if (rafRef.current) return
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000))
      last = now
      const s = posRef.current
      const mode = modeRef.current

      if (mode === 'coast') {
        // Rubber-band pull-back beyond cylinder ends.
        if (s.x < 0 || s.x > maxOffset) {
          modeRef.current = 'spring'
          commitClosest(s.x)
        } else {
          const next = stepExponentialCoast(s.x, s.v, dt, 4.5)
          s.x = next.pos
          s.v = next.velocity
          setOffsetPx(s.x)
          if (!next.moving || Math.abs(s.v) < 75) {
            modeRef.current = 'spring'
            commitClosest(s.x)
          }
        }
        rafRef.current = requestAnimationFrame(tick)
        return
      }

      if (mode === 'spring') {
        const goal = Math.min(maxOffset, Math.max(0, targetIdxRef.current * rowHeight))
        const stillMoving = stepClosedSpring(s, goal, GLASS_PHYSICS_PRESETS.reelSettle, dt)
        setOffsetPx(s.x)
        if (stillMoving) {
          rafRef.current = requestAnimationFrame(tick)
        } else {
          modeRef.current = 'idle'
          rafRef.current = 0
        }
        return
      }

      rafRef.current = 0
    }
    rafRef.current = requestAnimationFrame(tick)
  }, [commitClosest, maxOffset, rowHeight])

  // Sync external `value` changes smoothly when not dragging.
  useEffect(() => {
    if (modeRef.current === 'drag') return
    targetIdxRef.current = activeIdx
    if (Math.abs(posRef.current.x - activeIdx * rowHeight) > 0.5) {
      modeRef.current = 'spring'
      ensureLoop()
    }
  }, [activeIdx, rowHeight, ensureLoop])

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button > 0) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    modeRef.current = 'drag'
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
    }
    dragRef.current = {
      id: e.pointerId,
      startY: e.clientY,
      startPos: posRef.current.x,
      samples: [{ y: e.clientY, t: performance.now() }],
    }
  }

  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current
    if (!d || d.id !== e.pointerId) return
    const raw = d.startPos - (e.clientY - d.startY)
    // Rubber-band past top and bottom limits.
    const clamped =
      raw < 0
        ? raw * 0.34
        : raw > maxOffset
          ? maxOffset + (raw - maxOffset) * 0.34
          : raw
    posRef.current.x = clamped
    setOffsetPx(clamped)
    const now = performance.now()
    d.samples.push({ y: e.clientY, t: now })
    if (d.samples.length > 6) d.samples.shift()
  }

  const releaseDrag = (e: React.PointerEvent) => {
    const d = dragRef.current
    if (!d || d.id !== e.pointerId) return
    dragRef.current = null
    const first = d.samples[0]
    const last = d.samples[d.samples.length - 1]
    const dt = Math.max(12, last.t - first.t) / 1000
    const vel = -(last.y - first.y) / dt
    posRef.current.v = Math.min(2600, Math.max(-2600, vel))

    if (Math.abs(posRef.current.v) > 90 && posRef.current.x >= 0 && posRef.current.x <= maxOffset) {
      modeRef.current = 'coast'
    } else {
      modeRef.current = 'spring'
      commitClosest(posRef.current.x)
    }
    ensureLoop()
  }

  const wheelTimerRef = useRef<number | null>(null)
  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault()
    if (modeRef.current === 'drag') return
    const next = Math.min(maxOffset + 12, Math.max(-12, posRef.current.x + e.deltaY * 0.45))
    posRef.current.x = next
    setOffsetPx(next)
    if (wheelTimerRef.current) window.clearTimeout(wheelTimerRef.current)
    wheelTimerRef.current = window.setTimeout(() => {
      modeRef.current = 'spring'
      commitClosest(posRef.current.x)
      ensureLoop()
    }, 90)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault()
      const idx = Math.min(options.length - 1, activeIdx + 1)
      targetIdxRef.current = idx
      onChangeRef.current(options[idx].value)
      modeRef.current = 'spring'
      ensureLoop()
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault()
      const idx = Math.max(0, activeIdx - 1)
      targetIdxRef.current = idx
      onChangeRef.current(options[idx].value)
      modeRef.current = 'spring'
      ensureLoop()
    }
  }

  return (
    <div
      role="listbox"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-activedescendant={`${ariaLabel}-${options[activeIdx]?.value ?? ''}`}
      onKeyDown={onKeyDown}
      onWheel={onWheel}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={releaseDrag}
      onPointerCancel={releaseDrag}
      style={{
        height: `${height}px`,
        touchAction: 'none',
        perspective: '520px',
        ...glassSurface('dew', theme),
        background: theme === 'daylight' ? 'rgba(255,255,255,0.45)' : 'rgba(10,14,26,0.45)',
      }}
      className={`relative w-56 cursor-ns-resize overflow-hidden rounded-3xl select-none outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] ${className}`}
    >
      {/* Top & bottom cylindrical fade masks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-10"
        style={{
          background:
            theme === 'daylight'
              ? 'linear-gradient(180deg, rgba(255,255,255,0.85), transparent)'
              : 'linear-gradient(180deg, rgba(9,11,16,0.86), transparent)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-10"
        style={{
          background:
            theme === 'daylight'
              ? 'linear-gradient(0deg, rgba(255,255,255,0.85), transparent)'
              : 'linear-gradient(0deg, rgba(9,11,16,0.86), transparent)',
        }}
      />

      {/* Central zero-blur prism magnifier reading band */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-2 top-1/2 z-10 -translate-y-1/2"
        style={{ height: `${rowHeight + 2}px` }}
      >
        <GlassSurface
          tier="prism"
          theme={theme}
          live
          swell={false}
          className="h-full w-full rounded-xl"
          style={{
            background:
              theme === 'daylight' ? 'rgba(255,255,255,0.42)' : 'rgba(255,255,255,0.08)',
            border:
              theme === 'daylight'
                ? '1px solid rgba(15,23,42,0.12)'
                : '1px solid rgba(255,255,255,0.24)',
          }}
        />
      </div>

      {/* Cylindrical rows */}
      <div className="relative h-full w-full">
        {options.map((opt, idx) => {
          const deltaPx = idx * rowHeight - offsetPx
          const theta = deltaPx / radius
          if (Math.abs(theta) > Math.PI * 0.48) return null
          const cos = Math.cos(theta)
          const sin = Math.sin(theta)
          const yOffset = sin * radius
          const rotateDeg = (-theta * 180) / Math.PI
          const isCenter = Math.abs(deltaPx) < rowHeight * 0.45
          const scale = 0.86 + 0.16 * cos

          return (
            <button
              key={opt.value}
              id={`${ariaLabel}-${opt.value}`}
              type="button"
              role="option"
              aria-selected={idx === activeIdx}
              onClick={(ev) => {
                ev.stopPropagation()
                targetIdxRef.current = idx
                onChangeRef.current(opt.value)
                modeRef.current = 'spring'
                ensureLoop()
              }}
              style={{
                height: `${rowHeight}px`,
                top: '50%',
                marginTop: `${-rowHeight / 2}px`,
                transform: `translate3d(0, ${yOffset.toFixed(2)}px, 0) rotateX(${rotateDeg.toFixed(1)}deg) scale(${scale.toFixed(3)})`,
                opacity: Math.max(0.18, cos * cos),
              }}
              className={`absolute inset-x-3 z-20 flex cursor-pointer items-center justify-between rounded-lg px-3 text-sm transition-colors ${
                isCenter
                  ? theme === 'daylight'
                    ? 'font-semibold text-slate-950'
                    : 'font-semibold text-white'
                  : theme === 'daylight'
                    ? 'text-slate-600'
                    : 'text-slate-400'
              }`}
            >
              <span className="truncate">{opt.label}</span>
              {opt.hint && (
                <span className="font-mono-num text-[11px] opacity-65">{opt.hint}</span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
