import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { GlassSurface } from './GlassSurface'
import { cohesionBridgeStrength, GLASS_PHYSICS_PRESETS, stepClosedSpring } from './glass-physics'
import { glassSurface } from './glass-surfaces'
import type { GlassTheme, GlassTier } from './optics'

export interface CohesionBarItem {
  id: string
  label: string
  icon?: React.ReactNode
  badge?: string
  disabled?: boolean
}

export interface GlassCohesionBarProps {
  items: CohesionBarItem[]
  value: string
  onValueChange: (id: string) => void
  tier?: GlassTier
  theme?: GlassTheme
  /**
   * 'cohesion' renders independent pills inside the <6px WebGL2 SDF merge zone so hover/press
   * swells form live liquid bridges. 'lens' glides one zero-blur optical capsule over items.
   */
  mode?: 'cohesion' | 'lens'
  /** Spacing in px between independent cohesion pills (default 4px; >=8px breaks merge). */
  gapPx?: number
  live?: boolean
  className?: string
}

/**
 * Decoupled React 19 cohesive toolbar / segmented bar fusing bilalgursen's <6px liquid
 * cohesion field + travelling lens kinematics with GLASS optical tiers.
 */
export function GlassCohesionBar({
  items,
  value,
  onValueChange,
  tier = 'dew',
  theme = 'nocturne',
  mode = 'cohesion',
  gapPx = 4,
  live = false,
  className = '',
}: GlassCohesionBarProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const itemRefs = useRef(new Map<string, HTMLButtonElement>())
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [lensBox, setLensBox] = useState({ left: 0, width: 0, scaleX: 1, visible: false })
  const springX = useRef({ x: 0, v: 0 })
  const springW = useRef({ x: 0, v: 0 })
  const targetRef = useRef({ x: 0, w: 0 })
  const rafRef = useRef(0)

  const registerRef = useCallback(
    (id: string) => (el: HTMLButtonElement | null) => {
      if (el) itemRefs.current.set(id, el)
      else itemRefs.current.delete(id)
    },
    [],
  )

  const bridgeFactor = cohesionBridgeStrength(gapPx, 6)

  const animateLens = useCallback(() => {
    if (rafRef.current) return
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000))
      last = now
      const t = targetRef.current
      const mx = stepClosedSpring(springX.current, t.x, GLASS_PHYSICS_PRESETS.liquidSnap, dt)
      const mw = stepClosedSpring(springW.current, t.w, GLASS_PHYSICS_PRESETS.liquidSwell, dt)
      const vel = Math.abs(springX.current.v)
      const stretch = 1 + Math.min(0.18, vel / 2400)
      setLensBox({
        left: springX.current.x,
        width: springW.current.x,
        scaleX: stretch,
        visible: t.w > 0,
      })
      if (mx || mw) rafRef.current = requestAnimationFrame(tick)
      else rafRef.current = 0
    }
    rafRef.current = requestAnimationFrame(tick)
  }, [])

  useLayoutEffect(() => {
    if (mode !== 'lens') return
    const container = containerRef.current
    const el = itemRefs.current.get(value)
    if (!container || !el) return
    const cr = container.getBoundingClientRect()
    const er = el.getBoundingClientRect()
    const nextX = er.left - cr.left
    const nextW = er.width
    targetRef.current = { x: nextX, w: nextW }
    if (springW.current.x <= 0) {
      springX.current.x = nextX
      springW.current.x = nextW
      setLensBox({ left: nextX, width: nextW, scaleX: 1, visible: true })
    } else {
      animateLens()
    }
  }, [value, mode, items.length, animateLens])

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const onKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const enabled = items.filter((i) => !i.disabled)
    if (!enabled.length) return
    let nextIdx = -1
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % items.length
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + items.length) % items.length
    if (nextIdx >= 0 && !items[nextIdx]?.disabled) {
      e.preventDefault()
      onValueChange(items[nextIdx].id)
      itemRefs.current.get(items[nextIdx].id)?.focus()
    }
  }

  if (mode === 'cohesion') {
    const hoveredIndex = items.findIndex((i) => i.id === hoveredId)
    return (
      <div
        role="toolbar"
        aria-label="Cohesive glass actions"
        className={`relative inline-flex flex-wrap items-center ${className}`}
        style={{ gap: `${gapPx}px` }}
      >
        {items.map((item, idx) => {
          const active = item.id === value
          const neighborHot = hoveredIndex >= 0 && Math.abs(idx - hoveredIndex) === 1 && bridgeFactor > 0.05
          return (
            <button
              key={item.id}
              ref={registerRef(item.id)}
              type="button"
              disabled={item.disabled}
              aria-pressed={active}
              onClick={() => onValueChange(item.id)}
              onPointerEnter={() => setHoveredId(item.id)}
              onPointerLeave={() => setHoveredId(null)}
              onKeyDown={(e) => onKeyDown(e, idx)}
              className="group relative shrink-0 cursor-pointer rounded-full whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-[#3291FF] disabled:cursor-not-allowed disabled:opacity-40"
              style={{
                transform: neighborHot ? `scale(${(1 + 0.025 * bridgeFactor).toFixed(3)})` : undefined,
                transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <GlassSurface
                tier={active ? 'prism' : tier}
                theme={theme}
                live={live}
                swell
                pull
                material={active ? 'tinted' : 'clear'}
                tintColor={active ? (theme === 'daylight' ? '#0f172a' : '#2563eb') : undefined}
                className={`flex h-10 items-center gap-1.5 rounded-full px-3 sm:px-4 text-xs sm:text-sm font-medium whitespace-nowrap ${
                  active ? 'bg-[#0a6cff]/90 text-white' : ''
                }`}
              >
                {item.icon && <span className="shrink-0 opacity-90">{item.icon}</span>}
                <span>{item.label}</span>
                {item.badge && (
                  <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[11px] leading-none font-semibold">
                    {item.badge}
                  </span>
                )}
              </GlassSurface>
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label="Travelling lens tabs"
      className={`relative inline-flex max-w-full overflow-x-auto items-center rounded-full p-1 ${className}`}
      style={{
        ...glassSurface(tier, theme),
        background: theme === 'daylight' ? 'rgba(255,255,255,0.42)' : 'rgba(15,23,42,0.34)',
      }}
    >
      {lensBox.visible && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1 bottom-1 z-10 rounded-full"
          style={{
            left: `${lensBox.left}px`,
            width: `${lensBox.width}px`,
            transform: `scaleX(${lensBox.scaleX.toFixed(4)})`,
            transformOrigin: 'center center',
          }}
        >
          <GlassSurface
            tier="prism"
            theme={theme}
            live
            swell={false}
            className="h-full w-full rounded-full"
            style={{
              background:
                theme === 'daylight'
                  ? 'linear-gradient(180deg, rgba(255,255,255,0.72), rgba(241,245,249,0.42))'
                  : 'linear-gradient(180deg, rgba(255,255,255,0.22), rgba(255,255,255,0.06))',
              border: theme === 'daylight' ? '1px solid rgba(15,23,42,0.12)' : '1px solid rgba(255,255,255,0.35)',
            }}
          />
        </div>
      )}

      {items.map((item, idx) => {
        const active = item.id === value
        return (
          <button
            key={item.id}
            ref={registerRef(item.id)}
            type="button"
            role="tab"
            aria-selected={active}
            disabled={item.disabled}
            onClick={() => onValueChange(item.id)}
            onKeyDown={(e) => onKeyDown(e, idx)}
            className={`relative z-20 flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 sm:px-4 text-xs sm:text-sm font-medium whitespace-nowrap outline-none transition-colors select-none focus-visible:ring-2 focus-visible:ring-[#3291FF] disabled:opacity-40 ${
              active
                ? theme === 'daylight'
                  ? 'text-slate-950 font-semibold'
                  : 'text-white font-semibold'
                : theme === 'daylight'
                  ? 'text-slate-600 hover:text-slate-950'
                  : 'text-slate-300 hover:text-white'
            }`}
          >
            {item.icon && <span className="shrink-0">{item.icon}</span>}
            <span>{item.label}</span>
          </button>
        )
      })}
    </div>
  )
}
