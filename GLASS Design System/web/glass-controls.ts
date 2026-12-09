import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import type { Transition } from 'motion/react'

import { GLASS_SPRING, GLASS_TAP_SPRING } from './optics'

/** Controls read ink and state colour from the surface they sit on. */
export type GlassTone = 'light' | 'dark'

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

export const CONTROL_TOKENS: Record<GlassTone, ControlTokens> = {
  light: {
    ink: '#0B1220',
    secondary: '#6B7280',
    tint: '#007AFF',
    danger: '#FF3B30',
    trackOff: '#E9E9EA',
    trackOn: '#34C759',
    separator: 'rgba(60, 60, 67, 0.18)',
    surface: '#FFFFFF',
    pill: '#FFFFFF',
  },
  dark: {
    ink: '#F2F2F7',
    secondary: '#9BA1AA',
    tint: '#0A84FF',
    danger: '#FF453A',
    trackOff: '#39393D',
    trackOn: '#30D158',
    separator: 'rgba(255, 255, 255, 0.14)',
    surface: '#1C1C1E',
    pill: '#636366',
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
 * The transient glass state. While a control is pressed it stops being a solid system control and
 * becomes a glass lens: translucent track, brighter rim, blurred backdrop. Releasing returns it to
 * the solid system appearance.
 *
 * This is the HIG Materials exception ("the element takes on a Liquid Glass appearance… when a
 * person activates it") expressed in CSS, so it costs one composited layer and works with any
 * number of controls on screen.
 */
export function glassTrack(tone: GlassTone, active: boolean): CSSProperties {
  if (!active) return { boxSizing: 'border-box', transition: 'background-color 180ms cubic-bezier(0.2, 0.8, 0.2, 1), border-color 180ms' }
  const light = tone === 'light'
  return {
    boxSizing: 'border-box',
    background: light ? 'rgba(255, 255, 255, 0.34)' : 'rgba(120, 130, 150, 0.22)',
    backdropFilter: 'blur(10px) saturate(170%)',
    WebkitBackdropFilter: 'blur(10px) saturate(170%)',
    border: `1px solid ${light ? 'rgba(255, 255, 255, 0.85)' : 'rgba(255, 255, 255, 0.5)'}`,
    boxShadow: light
      ? 'inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -1px 2px rgba(15,23,42,0.12), 0 6px 18px rgba(15,23,42,0.16)'
      : 'inset 0 1px 0 rgba(255,255,255,0.55), inset 0 -1px 2px rgba(0,0,0,0.35), 0 8px 22px rgba(0,0,0,0.35)',
    transition: 'background-color 180ms cubic-bezier(0.2, 0.8, 0.2, 1), border-color 180ms',
  }
}

/** The moving part of a control: solid white at rest, a clear lens with a rim while touched. */
export function glassThumb(tone: GlassTone, active: boolean): CSSProperties {
  if (!active) {
    return {
      boxSizing: 'border-box',
      background: '#FFFFFF',
      boxShadow: '0 3px 8px rgba(0,0,0,0.18), 0 1px 1px rgba(0,0,0,0.16)',
    }
  }
  const light = tone === 'light'
  return {
    boxSizing: 'border-box',
    background: light ? 'rgba(255, 255, 255, 0.72)' : 'rgba(240, 246, 255, 0.56)',
    backdropFilter: 'blur(8px) saturate(190%) brightness(1.08)',
    WebkitBackdropFilter: 'blur(8px) saturate(190%) brightness(1.08)',
    border: `1px solid ${light ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 255, 255, 0.72)'}`,
    boxShadow:
      'inset 0 1px 0 rgba(255,255,255,0.95), inset 0 -1px 2px rgba(0,0,0,0.18), 0 6px 16px rgba(0,0,0,0.28)',
  }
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
