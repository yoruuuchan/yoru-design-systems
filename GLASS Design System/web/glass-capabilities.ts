import { useEffect, useState } from 'react'

export type GlassQualityTier = 'full' | 'balanced' | 'css-fallback'

export interface GlassCapabilities {
  ready: boolean
  webgl2: boolean
  floatBuffer: boolean
  maxTextureSize: number
  gpuRenderer: string | null
  viewTransitions: boolean
  cssProperty: boolean
  canvasRoundRect: boolean
  canvasLetterSpacing: boolean
  waapiGetAnimations: boolean
  svgCanvasTaint: 'unknown' | 'clean' | 'tainted'
  reducedMotion: boolean
  reducedTransparency: boolean
  coarsePointer: boolean
  isAndroid: boolean
  isAndroidWebView: boolean
  dpr: number
  recommendedDprCap: number
  recommendedQuality: GlassQualityTier
  reasons: string[]
}

const DEFAULT_CAPABILITIES: GlassCapabilities = {
  ready: false,
  webgl2: false,
  floatBuffer: false,
  maxTextureSize: 0,
  gpuRenderer: null,
  viewTransitions: false,
  cssProperty: false,
  canvasRoundRect: false,
  canvasLetterSpacing: false,
  waapiGetAnimations: false,
  svgCanvasTaint: 'unknown',
  reducedMotion: false,
  reducedTransparency: false,
  coarsePointer: false,
  isAndroid: false,
  isAndroidWebView: false,
  dpr: 1,
  recommendedDprCap: 1.5,
  recommendedQuality: 'css-fallback',
  reasons: ['SSR / pre-hydration'],
}

let cachedSync: GlassCapabilities | null = null
let cachedSvgTaint: 'unknown' | 'clean' | 'tainted' = 'unknown'
let svgProbePromise: Promise<'clean' | 'tainted'> | null = null

/**
 * Probes whether drawing a tiny SVG data URI into a 2D canvas taints readback.
 * Critical for Android WebView / WebKit fallback safety in DOM-snapshot & lens icons.
 */
export function probeSvgCanvasTaint(): Promise<'clean' | 'tainted'> {
  if (cachedSvgTaint !== 'unknown') return Promise.resolve(cachedSvgTaint)
  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    return Promise.resolve('clean')
  }
  if (svgProbePromise) return svgProbePromise

  svgProbePromise = new Promise<'clean' | 'tainted'>((resolve) => {
    const img = new Image()
    img.onload = () => {
      try {
        const c = document.createElement('canvas')
        c.width = 2
        c.height = 2
        const ctx = c.getContext('2d')
        if (!ctx) {
          cachedSvgTaint = 'clean'
          resolve('clean')
          return
        }
        ctx.drawImage(img, 0, 0, 2, 2)
        ctx.getImageData(0, 0, 1, 1)
        cachedSvgTaint = 'clean'
        resolve('clean')
      } catch {
        cachedSvgTaint = 'tainted'
        resolve('tainted')
      }
    }
    img.onerror = () => {
      cachedSvgTaint = 'tainted'
      resolve('tainted')
    }
    img.src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="2" height="2"><rect width="2" height="2" fill="#fff"/></svg>')
  })

  return svgProbePromise
}

/**
 * Synchronously inspects browser, WebGL2, View Transitions, CSS Houdini, and
 * Android WebView runtime capabilities without retaining GPU contexts.
 */
export function detectGlassCapabilities(forceRefresh = false): GlassCapabilities {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return DEFAULT_CAPABILITIES
  }
  if (cachedSync && !forceRefresh) {
    return { ...cachedSync, svgCanvasTaint: cachedSvgTaint }
  }

  const ua = navigator.userAgent || ''
  const isAndroid = /Android/i.test(ua)
  const isAndroidWebView =
    isAndroid && (/\bwv\b/i.test(ua) || /; wv\)/i.test(ua) || (/Version\/[\d.]+/i.test(ua) && !/EdgA|Firefox|OPR|SamsungBrowser/i.test(ua)))

  let webgl2 = false
  let floatBuffer = false
  let maxTextureSize = 0
  let gpuRenderer: string | null = null

  try {
    const testCanvas = document.createElement('canvas')
    const gl = testCanvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'default',
    })
    if (gl) {
      webgl2 = true
      maxTextureSize = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE) || 0)
      floatBuffer = Boolean(gl.getExtension('EXT_color_buffer_float'))
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info')
      if (debugInfo) {
        gpuRenderer = String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '') || null
      }
      const loseCtx = gl.getExtension('WEBGL_lose_context')
      loseCtx?.loseContext()
    }
  } catch {
    webgl2 = false
  }

  const match = (q: string) => (typeof window.matchMedia === 'function' ? window.matchMedia(q).matches : false)
  const reducedMotion = match('(prefers-reduced-motion: reduce)')
  const reducedTransparency = match('(prefers-reduced-transparency: reduce)')
  const coarsePointer = match('(pointer: coarse)')

  const viewTransitions = typeof (document as Document & { startViewTransition?: unknown }).startViewTransition === 'function'
  const cssProperty = typeof CSS !== 'undefined' && typeof CSS.registerProperty === 'function'
  const canvasRoundRect =
    typeof CanvasRenderingContext2D !== 'undefined' && typeof CanvasRenderingContext2D.prototype.roundRect === 'function'
  const canvasLetterSpacing =
    typeof CanvasRenderingContext2D !== 'undefined' && 'letterSpacing' in CanvasRenderingContext2D.prototype
  const waapiGetAnimations = typeof document.getAnimations === 'function'

  const dpr = window.devicePixelRatio || 1
  const isSoftwareGpu = Boolean(gpuRenderer && /SwiftShader|llvmpipe|Software/i.test(gpuRenderer))

  const reasons: string[] = []
  let recommendedQuality: GlassQualityTier = 'full'

  if (!webgl2) {
    recommendedQuality = 'css-fallback'
    reasons.push('WebGL2 unavailable: using zero-blur CSS optical fallback')
  } else if (reducedTransparency) {
    recommendedQuality = 'css-fallback'
    reasons.push('prefers-reduced-transparency active: reducing refraction & backdrop complexity')
  } else if (isSoftwareGpu) {
    recommendedQuality = 'css-fallback'
    reasons.push(`Software rasterizer (${gpuRenderer}): avoiding heavy WebGL2 DOM snapshots`)
  } else if (isAndroidWebView || coarsePointer || dpr > 2.2) {
    recommendedQuality = 'balanced'
    if (isAndroidWebView) reasons.push('Android WebView detected: capping DPR <= 1.5 and throttling live snapshot interval')
    else if (coarsePointer) reasons.push('Touch/mobile device detected: using balanced DPR cap & touch-friendly drag bounds')
  }

  if (!viewTransitions) {
    reasons.push('View Transitions API unavailable: page sweep/gather falls back to spring lean + clip-mask wipe')
  }
  if (!cssProperty) {
    reasons.push('CSS.registerProperty unavailable: popup progress uses inline transforms/WAAPI')
  }
  if (reasons.length === 0) {
    reasons.push('Hardware WebGL2 + View Transitions ready for full multi-pass liquid glass')
  }

  const recommendedDprCap =
    recommendedQuality === 'css-fallback' ? Math.min(dpr, 1.5) : isAndroidWebView ? Math.min(dpr, 1.5) : Math.min(dpr, 2)

  const snapshot: GlassCapabilities = {
    ready: true,
    webgl2,
    floatBuffer,
    maxTextureSize,
    gpuRenderer,
    viewTransitions,
    cssProperty,
    canvasRoundRect,
    canvasLetterSpacing,
    waapiGetAnimations,
    svgCanvasTaint: cachedSvgTaint,
    reducedMotion,
    reducedTransparency,
    coarsePointer,
    isAndroid,
    isAndroidWebView,
    dpr,
    recommendedDprCap,
    recommendedQuality,
    reasons,
  }

  cachedSync = snapshot
  return snapshot
}

/**
 * React 19 hook returning live runtime capabilities (including async SVG taint check & media query listeners).
 */
export function useGlassCapabilities(): GlassCapabilities {
  const [caps, setCaps] = useState<GlassCapabilities>(() => detectGlassCapabilities())

  useEffect(() => {
    let alive = true
    setCaps(detectGlassCapabilities(true))

    probeSvgCanvasTaint().then((taint) => {
      if (!alive) return
      setCaps((prev) => {
        if (prev.svgCanvasTaint === taint) return prev
        const nextReasons =
          taint === 'tainted'
            ? [...prev.reasons.filter((r) => !r.includes('SVG')), 'Canvas SVG readback tainted: inline vector icons should use DOM/Path2D overlay']
            : prev.reasons
        return { ...prev, svgCanvasTaint: taint, reasons: nextReasons }
      })
    })

    const mqMotion = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null
    const mqTrans = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-transparency: reduce)') : null
    const onChange = () => {
      if (alive) setCaps(detectGlassCapabilities(true))
    }

    mqMotion?.addEventListener?.('change', onChange)
    mqTrans?.addEventListener?.('change', onChange)
    window.addEventListener('resize', onChange, { passive: true })

    return () => {
      alive = false
      mqMotion?.removeEventListener?.('change', onChange)
      mqTrans?.removeEventListener?.('change', onChange)
      window.removeEventListener('resize', onChange)
    }
  }, [])

  return caps
}
