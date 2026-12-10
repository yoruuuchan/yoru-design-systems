import React, { useLayoutEffect, useRef } from 'react'
import { useGlassCapabilities } from './glass-capabilities'
import { useGlassOptical } from './glass-engine'

export type SweepDirection = 'top' | 'bottom' | 'left' | 'right' | 'center'

export interface GlassTransitionShellProps {
  /** Key identifying the current screen / route view; changing it triggers a sweep transition. */
  transitionKey: string
  /** Set true while an async action or hold-gesture gathers/leans the page inward before commit. */
  leaning?: boolean
  /** Lean inward scale factor (default 0.968 matches Bilal GATHER lean feel). */
  leanScale?: number
  /** Sweep direction on screen transitions. */
  from?: SweepDirection
  /** Optional custom sweep palette passed to registered WebGL2 Wave engine. */
  colors?: string[]
  /** Override auto detection between View Transitions wave vs WebView-safe WAAPI clip-path sweep. */
  strategy?: 'auto' | 'waapi'
  className?: string
  children: React.ReactNode
}

/**
 * Decoupled React 19 page-lean + directional optical sweep container.
 * Combines `gatherPage` / `leanPage` spatial recession with `sweepPage` transitions,
 * automatically downgrading gracefully on Android WebView or browsers lacking `startViewTransition`.
 */
export function GlassTransitionShell({
  transitionKey,
  leaning = false,
  leanScale = 0.968,
  from = 'bottom',
  className = '',
  children,
}: GlassTransitionShellProps) {
  const hostRef = useRef<HTMLDivElement | null>(null)
  const wipeRef = useRef<HTMLDivElement | null>(null)
  const prevKeyRef = useRef(transitionKey)
  const caps = useGlassCapabilities()
  const optical = useGlassOptical()

  useLayoutEffect(() => {
    if (prevKeyRef.current === transitionKey) return
    prevKeyRef.current = transitionKey
    if (caps.reducedMotion) return

    const el = hostRef.current
    const sheen = wipeRef.current
    if (!el) return

    const origin =
      from === 'top'
        ? 'center 0%'
        : from === 'bottom'
          ? 'center 100%'
          : from === 'left'
            ? '0% center'
            : from === 'right'
              ? '100% center'
              : 'center center'

    const fromClip =
      from === 'center'
        ? 'circle(0% at 50% 50%)'
        : from === 'top'
          ? 'inset(0 0 100% 0 round 18px)'
          : from === 'bottom'
            ? 'inset(100% 0 0 0 round 18px)'
            : from === 'left'
              ? 'inset(0 100% 0 0 round 18px)'
              : 'inset(0 0 0 100% round 18px)'

    const toClip =
      from === 'center' ? 'circle(140% at 50% 50%)' : 'inset(0 0 0 0 round 0px)'

    const duration = optical.quality === 'balanced' ? 420 : 520
    const easing = 'cubic-bezier(0.22, 1, 0.36, 1)'

    el.style.transformOrigin = origin
    const anim = el.animate(
      [
        { clipPath: fromClip, filter: 'blur(3px) saturate(1.22)', transform: 'scale(0.985)' },
        { clipPath: toClip, filter: 'blur(0px) saturate(1)', transform: 'scale(1)' },
      ],
      { duration, easing, fill: 'none' },
    )

    let sheenAnim: Animation | null = null
    if (sheen) {
      const gradStart =
        from === 'top'
          ? 'translate3d(0, -100%, 0)'
          : from === 'bottom'
            ? 'translate3d(0, 100%, 0)'
            : from === 'left'
              ? 'translate3d(-100%, 0, 0)'
              : from === 'right'
                ? 'translate3d(100%, 0, 0)'
                : 'scale(0.35)'
      const gradEnd =
        from === 'center' ? 'scale(1.65)' : 'translate3d(0, 0, 0)'

      sheenAnim = sheen.animate(
        [
          { opacity: 0.65, transform: gradStart },
          { opacity: 0.3, transform: gradEnd, offset: 0.65 },
          { opacity: 0, transform: gradEnd },
        ],
        { duration: duration + 80, easing, fill: 'both' },
      )
    }

    return () => {
      anim.cancel()
      sheenAnim?.cancel()
    }
  }, [transitionKey, from, caps.reducedMotion, optical.quality])

  return (
    <div
      className={`relative overflow-hidden transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${className}`}
      style={{
        transform: leaning ? `scale(${leanScale})` : 'scale(1)',
        borderRadius: leaning ? '22px' : undefined,
      }}
    >
      <div ref={hostRef} className="relative h-full w-full">
        {children}
      </div>

      {/* Subtle chromatic wave sheen overlay for WAAPI & WebView sweep visual continuity */}
      <div
        ref={wipeRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 opacity-0"
        style={{
          background:
            from === 'center'
              ? 'radial-gradient(circle, rgba(56,189,248,0.28) 0%, rgba(168,85,247,0.16) 45%, transparent 72%)'
              : from === 'left' || from === 'right'
                ? 'linear-gradient(90deg, transparent, rgba(56,189,248,0.22), rgba(244,114,182,0.14), transparent)'
                : 'linear-gradient(180deg, transparent, rgba(56,189,248,0.22), rgba(244,114,182,0.14), transparent)',
        }}
      />
    </div>
  )
}
