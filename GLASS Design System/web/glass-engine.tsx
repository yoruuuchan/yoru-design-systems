import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useGlassCapabilities, type GlassCapabilities, type GlassQualityTier } from './glass-capabilities'

export type GlassRenderBackend = 'auto' | 'webgl2' | 'css'

/**
 * Normalized props compatible with `bilalgursen/liquid-glass` GlassLayer as well as
 * alternative optical renderers. Kept structurally typed inside GLASS Design System
 * so components never hardcode an app-local `@/components/liquid-glass` import path.
 */
export interface GlassLayerAdapterProps {
  material?: 'clear' | 'tinted'
  blur?: number
  tint?: number
  tintColor?: string
  backdrop?: string
  except?: string
  live?: boolean
  slack?: number | { x?: number; y?: number; fixedWidth?: boolean }
  trigger?: string
  disabled?: boolean
  swell?: boolean
  pull?: boolean
  droplet?: 'none' | 'apart' | 'merged'
  restHeight?: number
  pulse?: unknown
  pulseHold?: number
  optics?: Record<string, unknown>
}

export interface GlassSweepOptions {
  at: { x: number; y: number }
  keep?: Element
  from?: 'top' | 'bottom' | 'left' | 'right' | 'center'
  colors?: string[]
  work?: Promise<unknown>
  change: () => unknown
}

export interface GlassEngineAdapter {
  name: string
  Layer: React.ComponentType<GlassLayerAdapterProps>
  gatherPage?: (point: { x: number; y: number }) => (() => void) | null
  leanPage?: (point: { x: number; y: number }) => { lean: (g: number, h?: number) => void; ripple: (a: number, s: number) => void; end: () => void } | null
  sweepPage?: (options: GlassSweepOptions) => boolean
}

let globalEngine: GlassEngineAdapter | null = null

/** Registers an app-level WebGL2 glass engine globally before mount or during boot. */
export function registerGlassEngine(adapter: GlassEngineAdapter | null) {
  globalEngine = adapter
}

export function getRegisteredGlassEngine(): GlassEngineAdapter | null {
  return globalEngine
}

export interface GlassOpticalContextValue {
  engine: GlassEngineAdapter | null
  backend: GlassRenderBackend
  resolvedBackend: 'webgl2' | 'css'
  quality: GlassQualityTier
  capabilities: GlassCapabilities
}

const GlassOpticalContext = createContext<GlassOpticalContextValue | null>(null)

export interface GlassOpticalProviderProps {
  children: React.ReactNode
  /** Optional explicit WebGL2 optical engine adapter (e.g. bilalgursen GlassLayer wrapper). */
  engine?: GlassEngineAdapter | null
  /** 'auto' uses WebGL2 when supported + capable, else GLASS CSS zero-blur fallback. */
  backend?: GlassRenderBackend
  /** Override capability-detected quality tier. */
  quality?: 'auto' | GlassQualityTier
}

export function GlassOpticalProvider({
  children,
  engine,
  backend = 'auto',
  quality = 'auto',
}: GlassOpticalProviderProps) {
  const capabilities = useGlassCapabilities()
  const activeEngine = engine !== undefined ? engine : globalEngine

  const resolvedQuality: GlassQualityTier =
    quality === 'auto' ? capabilities.recommendedQuality : quality

  const resolvedBackend: 'webgl2' | 'css' = useMemo(() => {
    if (backend === 'css') return 'css'
    if (backend === 'webgl2') return activeEngine ? 'webgl2' : 'css'
    if (!activeEngine || !capabilities.webgl2 || resolvedQuality === 'css-fallback') {
      return 'css'
    }
    return 'webgl2'
  }, [activeEngine, backend, capabilities.webgl2, resolvedQuality])

  const value = useMemo<GlassOpticalContextValue>(
    () => ({
      engine: activeEngine,
      backend,
      resolvedBackend,
      quality: resolvedQuality,
      capabilities,
    }),
    [activeEngine, backend, resolvedBackend, resolvedQuality, capabilities],
  )

  return <GlassOpticalContext.Provider value={value}>{children}</GlassOpticalContext.Provider>
}

export function useGlassOptical(): GlassOpticalContextValue {
  const ctx = useContext(GlassOpticalContext)
  const capabilities = useGlassCapabilities()

  return useMemo(() => {
    if (ctx) return ctx
    const fallbackEngine = getRegisteredGlassEngine()
    const resolvedBackend: 'webgl2' | 'css' =
      fallbackEngine && capabilities.webgl2 && capabilities.recommendedQuality !== 'css-fallback'
        ? 'webgl2'
        : 'css'
    return {
      engine: fallbackEngine,
      backend: 'auto',
      resolvedBackend,
      quality: capabilities.recommendedQuality,
      capabilities,
    }
  }, [ctx, capabilities])
}

export interface GlassFrameTelemetry {
  fps: number
  frameTimeMs: number
  p95FrameMs: number
  jankCount: number
  sampling: boolean
}

/**
 * Lightweight frame-timing hook to measure live WebGL2/DOM glass cost on desktop and Android WebView.
 */
export function useGlassFrameTelemetry(active = true): {
  stats: GlassFrameTelemetry
  reset: () => void
} {
  const [stats, setStats] = useState<GlassFrameTelemetry>({
    fps: 0,
    frameTimeMs: 0,
    p95FrameMs: 0,
    jankCount: 0,
    sampling: active,
  })
  const deltasRef = useRef<number[]>([])
  const jankRef = useRef(0)

  const reset = useCallback(() => {
    deltasRef.current = []
    jankRef.current = 0
    setStats((s) => ({ ...s, p95FrameMs: 0, jankCount: 0 }))
  }, [])

  useEffect(() => {
    if (!active || typeof requestAnimationFrame !== 'function') {
      setStats((s) => ({ ...s, sampling: false }))
      return
    }

    let raf = 0
    let lastTs = 0
    let lastEmit = 0

    const tick = (ts: number) => {
      if (lastTs > 0) {
        const dt = ts - lastTs
        deltasRef.current.push(dt)
        if (deltasRef.current.length > 90) deltasRef.current.shift()
        if (dt > 24) jankRef.current += 1
      }
      lastTs = ts

      if (ts - lastEmit >= 360 && deltasRef.current.length > 4) {
        lastEmit = ts
        const list = deltasRef.current
        const avg = list.reduce((a, b) => a + b, 0) / list.length
        const sorted = [...list].sort((a, b) => a - b)
        const p95 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))]
        setStats({
          fps: Math.round(1000 / Math.max(1, avg)),
          frameTimeMs: Number(avg.toFixed(1)),
          p95FrameMs: Number(p95.toFixed(1)),
          jankCount: jankRef.current,
          sampling: true,
        })
      }
      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [active])

  return { stats, reset }
}
