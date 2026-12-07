import type { Transition } from 'motion/react'

export type GlassTier = 'dew' | 'prism' | 'veil'
export type GlassTheme = 'nocturne' | 'daylight'

export interface GlassTierSpec {
  blurPx: number
  refraction: number
  dispersion: number
  tintAlpha: number
  bevelDepth: number
  specular: number
}

export const GLASS_TIERS: Record<GlassTier, GlassTierSpec> = {
  /** Everyday clear optical glass: 0px blur, 85% refraction, 65% dispersion, 5% tint, 72% bevel */
  dew: {
    blurPx: 0,
    refraction: 0.85,
    dispersion: 0.65,
    tintAlpha: 0.05,
    bevelDepth: 0.72,
    specular: 1.15,
  },
  /** Pure high-refraction crystal: 0px blur, 100% refraction, 100% dispersion, 0% tint, 92% bevel */
  prism: {
    blurPx: 0,
    refraction: 1.0,
    dispersion: 1.0,
    tintAlpha: 0.0,
    bevelDepth: 0.92,
    specular: 1.32,
  },
  /** Dense-text legibility guardrail for modals and bottom sheets */
  veil: {
    blurPx: 4,
    refraction: 0.55,
    dispersion: 0.2,
    tintAlpha: 0.18,
    bevelDepth: 0.42,
    specular: 0.9,
  },
}

/** Apple-crisp, interruptible spring used across tabs, sheets, and shared layout transitions. */
export const GLASS_SPRING: Transition = {
  type: 'spring',
  stiffness: 380,
  damping: 28,
  mass: 0.85,
}

export const GLASS_TAP_SPRING: Transition = {
  type: 'spring',
  stiffness: 460,
  damping: 22,
  mass: 0.75,
}

export const GLASS_PRESS_SQUASH = {
  scaleX: 1.07,
  scaleY: 0.91,
} as const

/** Maps a GLASS tier directly into `bilalgursen/liquid-glass` <GlassLayer optics={...} /> props. */
export function getBilalOptics(tier: GlassTier, theme: GlassTheme = 'nocturne') {
  const isLight = theme === 'daylight'
  if (tier === 'prism') {
    return {
      blur: 0,
      tint: 0,
      optics: {
        bendMode: 'bezel' as const,
        refraction: 2.3,
        bendDepth: 1.0,
        dispersion: 0.75,
        clearBlur: 0,
        clearBlurEdge: 0.45,
        rim: 1.32,
        rimShine: 0.95,
        fresnel: 1.2,
        reflection: 1.32,
        saturation: 1.18,
        tintColor: isLight ? '#ffffff' : '#0a0f1e',
        borderColor: '#ffffff',
        borderAlpha: isLight ? 0.82 : 0.65,
        borderWidth: 1,
      },
    }
  }
  if (tier === 'veil') {
    return {
      blur: 4,
      tint: 0.18,
      optics: {
        bendMode: 'edge' as const,
        refraction: 1.45,
        bendDepth: 0.72,
        dispersion: 0.15,
        clearBlur: 0.4,
        clearBlurEdge: 1.2,
        rim: 0.9,
        rimShine: 0.4,
        fresnel: 0.85,
        reflection: 0.9,
        saturation: 1.1,
        tintColor: isLight ? '#ffffff' : '#0a0f1e',
        borderColor: '#ffffff',
        borderAlpha: isLight ? 0.75 : 0.48,
        borderWidth: 1,
      },
    }
  }
  // default: dew
  return {
    blur: 0,
    tint: 0.05,
    optics: {
      bendMode: 'bezel' as const,
      refraction: 2.02,
      bendDepth: 0.99,
      dispersion: 0.49,
      clearBlur: 0,
      clearBlurEdge: 0.6,
      rim: 1.15,
      rimShine: 0.82,
      fresnel: 1.04,
      reflection: 1.15,
      saturation: 1.14,
      tintColor: isLight ? '#ffffff' : '#0a0f1e',
      borderColor: '#ffffff',
      borderAlpha: isLight ? 0.8 : 0.58,
      borderWidth: 1,
    },
  }
}

/** Maps a GLASS tier directly into `naughtyduk/liquidGL` options for vanilla HTML sites. */
export function getLiquidGLOptions(tier: GlassTier, theme: GlassTheme = 'nocturne') {
  const spec = GLASS_TIERS[tier]
  const isLight = theme === 'daylight'
  const tint =
    spec.tintAlpha <= 0
      ? null
      : isLight
        ? `rgba(255, 255, 255, ${spec.tintAlpha})`
        : `rgba(10, 15, 30, ${(spec.tintAlpha * 1.15).toFixed(3)})`

  return {
    engine: 'auto' as const,
    frost: Number((spec.blurPx / 4).toFixed(2)),
    refraction: Number((spec.refraction * 0.016).toFixed(3)),
    aberration: Number((spec.dispersion * 0.28).toFixed(2)),
    bevelDepth: Number((spec.bevelDepth * 0.03).toFixed(3)),
    bevelWidth: Number((0.08 + spec.bevelDepth * 0.09).toFixed(3)),
    specular: true,
    shadow: false,
    magnify: Number((1 + spec.refraction * 0.05).toFixed(2)),
    tint,
  }
}
