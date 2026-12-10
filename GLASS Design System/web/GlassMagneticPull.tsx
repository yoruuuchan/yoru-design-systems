import React, { useCallback, useEffect, useRef, useState } from 'react'
import { GlassSurface, type GlassSurfaceProps } from './GlassSurface'
import {
  GLASS_PHYSICS_PRESETS,
  computeGelDeformation,
  stepClosedSpring,
  type ClosedSpringState,
  type GelDeformation,
} from './glass-physics'

export interface UseLiquidPullOptions {
  /** Maximum rubber-band offset in CSS px. */
  maxPull?: number
  /** Maximum volume-preserving stretch ratio (kx). */
  maxStretch?: number
  /** Drag gain before saturation. */
  gain?: number
  /** Disable drag pull (e.g. reduced motion or static tile). */
  disabled?: boolean
}

export interface LiquidPullBind {
  ref: React.RefObject<HTMLDivElement | null>
  state: GelDeformation & { dragging: boolean; pointerX: number; pointerY: number }
  handlers: {
    onPointerDown: (e: React.PointerEvent) => void
    onPointerMove: (e: React.PointerEvent) => void
    onPointerUp: (e: React.PointerEvent) => void
    onPointerCancel: (e: React.PointerEvent) => void
  }
}

/**
 * Decoupled React 19 hook combining closed-form damped springs with bilalgursen-style
 * volume-preserving gel stretch (`(1 + kx) / sqrt(1 + ky)`). Works with mouse & touch.
 */
export function useLiquidPull({
  maxPull = 22,
  maxStretch = 0.16,
  gain = 0.28,
  disabled = false,
}: UseLiquidPullOptions = {}): LiquidPullBind {
  const ref = useRef<HTMLDivElement | null>(null)
  const dragOrigin = useRef<{ id: number; startX: number; startY: number } | null>(null)
  const target = useRef({ tx: 0, ty: 0, sx: 1, sy: 1, tension: 0, px: 50, py: 50, dragging: false })
  const springs = useRef<{
    tx: ClosedSpringState
    ty: ClosedSpringState
    sx: ClosedSpringState
    sy: ClosedSpringState
  }>({
    tx: { x: 0, v: 0 },
    ty: { x: 0, v: 0 },
    sx: { x: 1, v: 0 },
    sy: { x: 1, v: 0 },
  })
  const rafRef = useRef(0)

  const [view, setView] = useState<GelDeformation & { dragging: boolean; pointerX: number; pointerY: number }>({
    tx: 0,
    ty: 0,
    scaleX: 1,
    scaleY: 1,
    tension: 0,
    dragging: false,
    pointerX: 50,
    pointerY: 50,
  })

  const runSpringLoop = useCallback(() => {
    if (rafRef.current) return
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000))
      last = now
      const t = target.current
      const s = springs.current
      const snapSpec = GLASS_PHYSICS_PRESETS.liquidSnap
      const swellSpec = GLASS_PHYSICS_PRESETS.liquidSwell

      if (t.dragging) {
        s.tx.x += (t.tx - s.tx.x) * Math.min(1, dt * 26)
        s.ty.x += (t.ty - s.ty.x) * Math.min(1, dt * 26)
        s.sx.x += (t.sx - s.sx.x) * Math.min(1, dt * 22)
        s.sy.x += (t.sy - s.sy.x) * Math.min(1, dt * 22)
        setView({
          tx: s.tx.x,
          ty: s.ty.x,
          scaleX: s.sx.x,
          scaleY: s.sy.x,
          tension: t.tension,
          dragging: true,
          pointerX: t.px,
          pointerY: t.py,
        })
        rafRef.current = requestAnimationFrame(tick)
        return
      }

      const m1 = stepClosedSpring(s.tx, 0, snapSpec, dt)
      const m2 = stepClosedSpring(s.ty, 0, snapSpec, dt)
      const m3 = stepClosedSpring(s.sx, 1, swellSpec, dt)
      const m4 = stepClosedSpring(s.sy, 1, swellSpec, dt)

      setView({
        tx: s.tx.x,
        ty: s.ty.x,
        scaleX: s.sx.x,
        scaleY: s.sy.x,
        tension: Math.min(1, Math.hypot(s.tx.x, s.ty.x) / Math.max(1, maxPull)),
        dragging: false,
        pointerX: t.px,
        pointerY: t.py,
      })

      if (m1 || m2 || m3 || m4) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        rafRef.current = 0
      }
    }
    rafRef.current = requestAnimationFrame(tick)
  }, [maxPull])

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const updatePointerHighlight = (clientX: number, clientY: number) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    if (rect.width < 1 || rect.height < 1) return
    target.current.px = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100))
    target.current.py = Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100))
  }

  const onPointerDown = (e: React.PointerEvent) => {
    if (disabled || e.button > 0) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    dragOrigin.current = { id: e.pointerId, startX: e.clientX, startY: e.clientY }
    target.current.dragging = true
    updatePointerHighlight(e.clientX, e.clientY)
    runSpringLoop()
  }

  const onPointerMove = (e: React.PointerEvent) => {
    updatePointerHighlight(e.clientX, e.clientY)
    const origin = dragOrigin.current
    if (!origin || origin.id !== e.pointerId || disabled) {
      if (!target.current.dragging) {
        setView((prev) => ({ ...prev, pointerX: target.current.px, pointerY: target.current.py }))
      }
      return
    }
    const def = computeGelDeformation(
      e.clientX - origin.startX,
      e.clientY - origin.startY,
      maxPull,
      maxStretch,
      gain,
    )
    target.current.tx = def.tx
    target.current.ty = def.ty
    target.current.sx = def.scaleX
    target.current.sy = def.scaleY
    target.current.tension = def.tension
  }

  const release = (e: React.PointerEvent) => {
    if (!dragOrigin.current || dragOrigin.current.id !== e.pointerId) return
    dragOrigin.current = null
    target.current.dragging = false
    target.current.tx = 0
    target.current.ty = 0
    target.current.sx = 1
    target.current.sy = 1
    target.current.tension = 0
    runSpringLoop()
  }

  return {
    ref,
    state: view,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: release,
      onPointerCancel: release,
    },
  }
}

export interface GlassMagneticPullProps extends Omit<GlassSurfaceProps, 'children'> {
  children: React.ReactNode
  maxPull?: number
  maxStretch?: number
  /** Renders subtle pointer-tracking rim highlight over the glass surface. */
  specularHighlight?: boolean
  onPullEnd?: (tension: number) => void
}

/**
 * Interactive gel-pull glass surface combining GLASS optical tiers with
 * volume-preserving stretch and closed-form snap-back kinematics.
 */
export function GlassMagneticPull({
  children,
  tier = 'dew',
  theme = 'nocturne',
  maxPull = 24,
  maxStretch = 0.16,
  specularHighlight = true,
  onPullEnd,
  className = '',
  style,
  ...rest
}: GlassMagneticPullProps) {
  const { ref, state, handlers } = useLiquidPull({ maxPull, maxStretch })
  const maxTensionRef = useRef(0)

  useEffect(() => {
    if (state.dragging) {
      maxTensionRef.current = Math.max(maxTensionRef.current, state.tension)
    }
  }, [state.dragging, state.tension])

  return (
    <div
      ref={ref}
      {...handlers}
      onPointerUp={(e) => {
        handlers.onPointerUp(e)
        if (onPullEnd) onPullEnd(maxTensionRef.current)
        maxTensionRef.current = 0
      }}
      style={{
        touchAction: 'none',
        transform: `translate3d(${state.tx.toFixed(2)}px, ${state.ty.toFixed(2)}px, 0) scale(${state.scaleX.toFixed(4)}, ${state.scaleY.toFixed(4)})`,
        transformOrigin: 'center center',
        willChange: 'transform',
      }}
      className="relative inline-block cursor-grab active:cursor-grabbing select-none"
    >
      <GlassSurface
        tier={tier}
        theme={theme}
        pull={false}
        swell
        className={`relative overflow-hidden ${className}`}
        style={style}
        {...rest}
      >
        {specularHighlight && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200"
            style={{
              opacity: state.dragging ? 0.92 : 0.42,
              background: `radial-gradient(circle 110px at ${state.pointerX}% ${state.pointerY}%, rgba(255,255,255,0.28), rgba(255,255,255,0.04) 55%, transparent 80%)`,
            }}
          />
        )}
        <div className="relative z-10">{children}</div>
      </GlassSurface>
    </div>
  )
}
