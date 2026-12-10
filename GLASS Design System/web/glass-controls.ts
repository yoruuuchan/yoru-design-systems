import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import type { Transition } from 'motion/react'

import { glassSurface, GLASS_PALETTE, specularKnob, type GlassTheme } from './glass-surfaces'
import { GLASS_SPRING, GLASS_TAP_SPRING } from './optics'

/** Controls read ink and state colour from the surface they sit on. */
export type GlassTone = 'light' | 'dark'

const themeOf = (tone: GlassTone): GlassTheme => (tone === 'light' ? 'daylight' : 'nocturne')

export interface ControlTokens {
  ink: string
  secondary: string
  tint: string
  /** Destructive role colour; never used for decoration. */
  danger: string
  trackOff: string
  trackOn: string
  separator: string
  surface: string
  /** Resting colour of a selected pill in a segmented control. */
  pill: string
}

/**
 * Control tokens are the GLASS palette, not the platform palette. Glass owns colour; the optical
 * accents (`--accent-primary`, `--state-ok`, `--state-danger`) carry the states.
 */
export const CONTROL_TOKENS: Record<GlassTone, ControlTokens> = {
  light: {
    ink: GLASS_PALETTE.daylight.ink1,
    secondary: GLASS_PALETTE.daylight.ink3,
    tint: GLASS_PALETTE.daylight.accent,
    danger: GLASS_PALETTE.daylight.danger,
    trackOff: 'rgba(255, 255, 255, 0.18)',
    trackOn: GLASS_PALETTE.daylight.ok,
    separator: GLASS_PALETTE.daylight.hairline,
    surface: GLASS_PALETTE.daylight.elevated,
    pill: 'rgba(255, 255, 255, 0.64)',
  },
  dark: {
    ink: GLASS_PALETTE.nocturne.ink1,
    secondary: GLASS_PALETTE.nocturne.ink3,
    tint: GLASS_PALETTE.nocturne.accent,
    danger: GLASS_PALETTE.nocturne.danger,
    trackOff: 'rgba(10, 15, 30, 0.10)',
    trackOn: GLASS_PALETTE.nocturne.ok,
    separator: GLASS_PALETTE.nocturne.hairline,
    surface: GLASS_PALETTE.nocturne.elevated,
    pill: 'rgba(248, 250, 252, 0.22)',
  },
}

/**
 * One motion voice for every control. `track` is near-critically damped so a thumb can follow a
 * finger without lag; `toggle` keeps a little life on release; `press` is the squash.
 */
export const CONTROL_SPRINGS = {
  press: GLASS_TAP_SPRING,
  settle: GLASS_SPRING,
  toggle: { type: 'spring', stiffness: 520, damping: 32, mass: 0.9 } as Transition,
  track: { type: 'spring', stiffness: 900, damping: 55, mass: 0.8 } as Transition,
}

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** Past the ends a drag continues at 28% of the finger's travel instead of stopping dead. */
export const rubberBand = (value: number, min: number, max: number, give = 0.28) =>
  value < min ? min + (value - min) * give : value > max ? max + (value - max) * give : value

/**
 * Mirrors a prop into local state so a control stays interactive on its own, yet follows the prop
 * when a parent controls it.
 */
export function useSyncedState<T>(value: T, onChange?: (next: T) => void) {
  const [state, setState] = useState(value)
  useEffect(() => setState(value), [value])
  const update = (next: T) => {
    setState(next)
    onChange?.(next)
  }
  return [state, update] as const
}

/**
 * The track surface is a GLASS lens, always. `dew` is zero-blur optical glass: the rim and the
 * saturation lift carry the material, not a frosted backdrop.
 *
 * `lens` is kept for call-site compatibility; the material does not switch off at rest.
 */
export function glassTrack(tone: GlassTone, _lens = false): CSSProperties {
  return {
    ...glassSurface('dew', themeOf(tone)),
    transition: 'background-color 180ms cubic-bezier(0.2, 0.8, 0.2, 1), border-color 180ms',
  }
}

/** The moving part of a control: a specular lens with a bright rim and an inner highlight. */
export function glassThumb(tone: GlassTone, _lens = false): CSSProperties {
  return specularKnob(themeOf(tone))
}

export function focusRing(tone: GlassTone, visible: boolean): CSSProperties {
  return visible
    ? { outline: `2px solid ${CONTROL_TOKENS[tone].tint}`, outlineOffset: 3 }
    : { outline: 'none' }
}

/**
 * A pointer press focuses a control but must not draw the focus ring; only keyboard navigation
 * should. `:focus-visible` already encodes that rule, so ask the browser instead of guessing.
 */
export function focusedByKeyboard(element: Element) {
  if (typeof element.matches !== 'function') return true
  try {
    return element.matches(':focus-visible')
  } catch {
    return true
  }
}

/**
 * True when the system asks for reduced motion. Components then jump to the end state instead of
 * springing: the state change still happens, the travel does not.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return reduced
}

/** The transition object that makes a Motion spring a jump when motion is reduced. */
export function reducedTransition(): Transition {
  return { type: 'tween', duration: 0 }
}
