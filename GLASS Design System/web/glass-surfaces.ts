import type { CSSProperties } from 'react'

/**
 * Canonical GLASS surfaces, ported 1:1 from `tokens/glass.css` + `tokens/colors.css`.
 *
 * `dew` and `prism` are zero-blur optical glass: 0 px blur, saturation/contrast lift, chromatic
 * rim, and the tier's specular/shadow recipe. `veil` is the 4 px dense-text guardrail. These are
 * the CSS fallback; true curved-edge refraction comes from `GlassSurface` (WebGL).
 *
 * Do not hand-write `blur()` for `dew` or `prism` anywhere in this system.
 */
export type GlassTier = 'dew' | 'prism' | 'veil'
export type GlassTheme = 'nocturne' | 'daylight'

export interface GlassPalette {
  ink1: string
  ink2: string
  ink3: string
  inkShadow: string
  accent: string
  ok: string
  danger: string
  rimBright: string
  rimSoft: string
  rimCool: string
  rimWarm: string
  hairline: string
  tintRgb: string
  canvas: string
  elevated: string
}

export const GLASS_PALETTE: Record<GlassTheme, GlassPalette> = {
  nocturne: {
    ink1: '#f8fafc',
    ink2: 'rgba(241, 245, 249, 0.84)',
    ink3: 'rgba(203, 213, 225, 0.68)',
    inkShadow: '0 1px 10px rgba(0, 0, 0, 0.58)',
    accent: '#38bdf8',
    ok: '#2ef2a5',
    danger: '#fb7185',
    rimBright: 'rgba(255, 255, 255, 0.78)',
    rimSoft: 'rgba(255, 255, 255, 0.24)',
    rimCool: 'rgba(56, 189, 248, 0.55)',
    rimWarm: 'rgba(251, 113, 133, 0.45)',
    hairline: 'rgba(255, 255, 255, 0.14)',
    tintRgb: '10, 15, 30',
    canvas: '#070a14',
    elevated: '#101524',
  },
  daylight: {
    ink1: '#0b1220',
    ink2: 'rgba(15, 23, 42, 0.80)',
    ink3: 'rgba(51, 65, 85, 0.72)',
    inkShadow: '0 1px 0 rgba(255, 255, 255, 0.72)',
    accent: '#0a84ff',
    ok: '#059669',
    danger: '#e11d48',
    rimBright: 'rgba(255, 255, 255, 0.94)',
    rimSoft: 'rgba(255, 255, 255, 0.56)',
    rimCool: 'rgba(14, 165, 233, 0.42)',
    rimWarm: 'rgba(244, 63, 94, 0.34)',
    hairline: 'rgba(15, 23, 42, 0.12)',
    tintRgb: '255, 255, 255',
    canvas: '#e8f3ff',
    elevated: '#f7fbff',
  },
}

const TIER_SPEC = {
  dew: { blurPx: 0, tintAlpha: 0.05, saturation: 118, contrast: 1.06 },
  prism: { blurPx: 0, tintAlpha: 0, saturation: 124, contrast: 1.09 },
  veil: { blurPx: 4, tintAlpha: 0.18, saturation: 112, contrast: 1 },
} as const

export function glassRim(tier: GlassTier, theme: GlassTheme): string {
  const p = GLASS_PALETTE[theme]
  if (tier === 'prism') {
    return [
      `inset 0 1.5px 0 ${p.rimBright}`,
      `inset 0 -1.5px 0 rgba(255, 255, 255, 0.22)`,
      `inset 2.5px 0 0 ${p.rimCool}`,
      `inset -2.5px 0 0 ${p.rimWarm}`,
    ].join(', ')
  }
  if (tier === 'veil') {
    return [`inset 0 1px 0 ${p.rimBright}`, 'inset 0 -1px 0 rgba(0, 0, 0, 0.18)'].join(', ')
  }
  return [
    `inset 0 1px 0 ${p.rimBright}`,
    'inset 0 -1px 0 rgba(0, 0, 0, 0.22)',
    `inset 1.5px 0 0 ${p.rimCool}`,
    `inset -1.5px 0 0 ${p.rimWarm}`,
  ].join(', ')
}

export function glassShadow(tier: GlassTier): string {
  return tier === 'prism' ? '0 28px 64px -14px rgba(0, 0, 0, 0.54)' : '0 16px 38px -10px rgba(0, 0, 0, 0.42)'
}

/** The canonical optical surface. Zero blur for dew/prism; 4 px for veil. */
export function glassSurface(tier: GlassTier = 'dew', theme: GlassTheme = 'nocturne'): CSSProperties {
  const p = GLASS_PALETTE[theme]
  const spec = TIER_SPEC[tier]
  return {
    boxSizing: 'border-box',
    background: `rgba(${p.tintRgb}, ${spec.tintAlpha})`,
    backdropFilter: `blur(${spec.blurPx}px) saturate(${spec.saturation}%) contrast(${spec.contrast})`,
    WebkitBackdropFilter: `blur(${spec.blurPx}px) saturate(${spec.saturation}%) contrast(${spec.contrast})`,
    border: `1px solid ${p.rimSoft}`,
    boxShadow: `${glassRim(tier, theme)}, ${glassShadow(tier)}`,
    color: p.ink1,
    textShadow: p.inkShadow,
  }
}

/** The specular moving part: a smaller lens with a brighter rim and an inner highlight. */
export function specularKnob(theme: GlassTheme = 'nocturne'): CSSProperties {
  const p = GLASS_PALETTE[theme]
  const light = theme === 'daylight'
  return {
    boxSizing: 'border-box',
    background: light ? 'rgba(255, 255, 255, 0.72)' : 'rgba(248, 250, 252, 0.28)',
    backdropFilter: 'saturate(190%) contrast(1.12) brightness(1.08)',
    WebkitBackdropFilter: 'saturate(190%) contrast(1.12) brightness(1.08)',
    border: `1px solid ${p.rimBright}`,
    boxShadow: [
      'inset 0 2px 4px rgba(255, 255, 255, 0.85)',
      'inset 0 -2px 5px rgba(0, 0, 0, 0.28)',
      light ? '0 6px 16px rgba(15, 23, 42, 0.22)' : '0 8px 20px rgba(0, 0, 0, 0.45)',
    ].join(', '),
  }
}

/** Inner state layers: painted inside a lens so state never depends on the background. */
export function stateTint(role: 'on' | 'off' | 'accent' | 'danger', theme: GlassTheme = 'nocturne'): string {
  const p = GLASS_PALETTE[theme]
  if (role === 'on') return theme === 'daylight' ? 'rgba(5, 150, 105, 0.34)' : 'rgba(46, 242, 165, 0.30)'
  if (role === 'accent') return theme === 'daylight' ? 'rgba(10, 132, 255, 0.22)' : 'rgba(56, 189, 248, 0.22)'
  if (role === 'danger') return theme === 'daylight' ? 'rgba(225, 29, 72, 0.18)' : 'rgba(251, 113, 133, 0.20)'
  return theme === 'daylight' ? 'rgba(15, 23, 42, 0.06)' : 'rgba(10, 15, 30, 0.10)'
}
