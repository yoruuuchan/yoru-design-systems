import React from 'react'
// Copy bilalgursen/liquid-glass into your project's @/components/liquid-glass
import { GlassLayer } from '@/components/liquid-glass'
import { getBilalOptics, type GlassTheme, type GlassTier } from './optics'

export interface GlassSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  tier?: GlassTier
  theme?: GlassTheme
  /** Set true when an animated canvas/video moves behind this surface. */
  live?: boolean
  /** Hover swell physics from GlassLayer. Defaults true on interactive cards/pills. */
  swell?: boolean
}

export function GlassSurface({
  tier = 'dew',
  theme = 'nocturne',
  live = false,
  swell = true,
  className = '',
  children,
  ...rest
}: GlassSurfaceProps) {
  const { blur, tint, optics } = getBilalOptics(tier, theme)
  const inkTone =
    theme === 'daylight'
      ? 'text-[#0B1220] [text-shadow:0_1px_0_rgba(255,255,255,0.72)]'
      : 'text-[#F8FAFC] [text-shadow:0_1px_10px_rgba(0,0,0,0.58)]'

  return (
    <div
      data-glass-host
      className={`relative ${inkTone} ${className}`}
      {...rest}
    >
      <GlassLayer
        material="clear"
        blur={blur}
        tint={tint}
        live={live}
        swell={swell}
        optics={optics}
      />
      {children}
    </div>
  )
}
