import React from 'react'
import { useGlassOptical, type GlassLayerAdapterProps, type GlassRenderBackend } from './glass-engine'
import { glassSurface } from './glass-surfaces'
import { getBilalOptics, type GlassTheme, type GlassTier } from './optics'

export interface GlassSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  tier?: GlassTier
  theme?: GlassTheme
  /** Clear bends background DOM; tinted pulls the host element's own CSS background color. */
  material?: 'clear' | 'tinted'
  /** Force WebGL2, CSS fallback, or automatic capability-driven selection. */
  backend?: GlassRenderBackend
  /** Set true when an animated canvas/video moves behind this surface. */
  live?: boolean
  /** Hover swell physics from GlassLayer. Defaults true on interactive cards/pills. */
  swell?: boolean
  /** Hold-and-drag gel pull along pointer vector. */
  pull?: boolean
  /** Liquid droplet separation mode passed to compatible SDF layers. */
  droplet?: 'none' | 'apart' | 'merged'
  /** Extra canvas padding [x, y] or directional slack config for morphing children. */
  slack?: number | { x?: number; y?: number; fixedWidth?: boolean }
  backdrop?: string
  except?: string
  restHeight?: number
  pulse?: unknown
  pulseHold?: number
  /** Override tint opacity [0..1]; defaults to GLASS tier value. */
  tint?: number
  /** Custom tint color passed when desired. */
  tintColor?: string
  /** Optional blur override (note: GLASS authoritative dew/prism keep 0px). */
  blur?: number
  /** Partial optical overrides merged over getBilalOptics(tier, theme). */
  optics?: Record<string, unknown>
}

export function GlassSurface({
  tier = 'dew',
  theme = 'nocturne',
  material = 'clear',
  backend,
  live = false,
  swell = true,
  pull = false,
  droplet,
  slack,
  backdrop,
  except,
  restHeight,
  pulse,
  pulseHold,
  tint,
  tintColor,
  blur,
  optics: opticsOverride,
  className = '',
  style,
  children,
  ...rest
}: GlassSurfaceProps) {
  const optical = useGlassOptical()
  const base = getBilalOptics(tier, theme)

  const effectiveBackend =
    backend === 'css'
      ? 'css'
      : backend === 'webgl2'
        ? optical.engine
          ? 'webgl2'
          : 'css'
        : optical.resolvedBackend

  // Preserve GLASS zero-blur rule for dew/prism unless caller explicitly passes a lab override.
  const effectiveBlur = blur !== undefined ? blur : base.blur
  const effectiveTint = tint !== undefined ? tint : base.tint
  const mergedOptics = opticsOverride
    ? { ...base.optics, ...opticsOverride, ...(tintColor ? { tintColor } : {}) }
    : tintColor
      ? { ...base.optics, tintColor }
      : base.optics

  const usingWebGL = effectiveBackend === 'webgl2' && optical.engine !== null
  const Layer = optical.engine?.Layer

  const cssFallbackStyle = !usingWebGL
    ? {
        ...glassSurface(tier, theme),
        ...(blur !== undefined ? { backdropFilter: `blur(${blur}px) saturate(118%)`, WebkitBackdropFilter: `blur(${blur}px) saturate(118%)` } : {}),
      }
    : undefined

  const inkTone =
    theme === 'daylight'
      ? 'text-[#0B1220] [text-shadow:0_1px_0_rgba(255,255,255,0.72)]'
      : 'text-[#F8FAFC] [text-shadow:0_1px_10px_rgba(0,0,0,0.58)]'

  const layerProps: GlassLayerAdapterProps = {
    material,
    blur: effectiveBlur,
    tint: effectiveTint,
    tintColor,
    live,
    swell,
    pull,
    droplet,
    backdrop,
    except,
    restHeight,
    pulse,
    pulseHold,
    slack,
    optics: mergedOptics,
  }

  return (
    <div
      data-glass-host={usingWebGL ? '' : undefined}
      data-glass-tier={tier}
      data-glass-backend={effectiveBackend}
      className={`relative ${inkTone} ${className}`}
      style={{ ...cssFallbackStyle, ...style }}
      {...rest}
    >
      {usingWebGL && Layer ? <Layer {...layerProps} /> : null}
      {children}
    </div>
  )
}
