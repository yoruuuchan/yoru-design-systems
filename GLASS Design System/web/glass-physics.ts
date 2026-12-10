/**
 * Analytical closed-form damped springs, volume-preserving gel deformation,
 * liquid cohesion math, exponential flick inertia, and WAAPI linear() keyframe builders.
 * Zero React or DOM dependencies so React 19 components, Android/WebView fallbacks,
 * and workers can share identical kinematics.
 */

export interface ClosedSpringState {
  x: number
  v: number
}

export interface SpringSpec {
  omega: number
  zeta: number
}

export interface SpringStiffnessSpec {
  stiffness: number
  damping: number
  mass?: number
}

export const GLASS_PHYSICS_PRESETS = {
  /** Authoritative GLASS settle spring (380 / 28 / 0.85 -> omega ~ 21.14, zeta ~ 0.78). */
  dewSettle: { stiffness: 380, damping: 28, mass: 0.85 },
  /** Authoritative GLASS press squash spring (460 / 22 / 0.75). */
  tapSquash: { stiffness: 460, damping: 22, mass: 0.75 },
  /** Swell / grow feel from Liquid Glass engine. */
  liquidSwell: { omega: 28, zeta: 0.68 },
  /** Gel release snap-back (snappy bounce without ringing). */
  liquidSnap: { omega: 30, zeta: 0.56 },
  /** Floating card / popup unfold (stretch / morph / grow). */
  popupMorph: { stiffness: 320, damping: 26, mass: 0.9 },
  /** Cylindrical 3D reel slot lock-in spring. */
  reelSettle: { omega: 26, zeta: 0.88 },
} as const

export function toOmegaZeta(spec: SpringStiffnessSpec): SpringSpec {
  const m = Math.max(0.05, spec.mass ?? 1)
  const omega = Math.sqrt(spec.stiffness / m)
  const zeta = spec.damping / (2 * Math.sqrt(spec.stiffness * m))
  return { omega, zeta }
}

/**
 * Exact closed-form integration of a damped harmonic oscillator over `dt` seconds.
 * Frame-rate independent: 60Hz, 120Hz ProMotion, and WebView jitter produce the same curve.
 */
export function stepClosedSpring(
  state: ClosedSpringState,
  target: number,
  spec: SpringSpec,
  dt: number,
): boolean {
  const y0 = state.x - target
  const v0 = state.v
  if (Math.abs(y0) < 1e-4 && Math.abs(v0) < 1e-3) {
    state.x = target
    state.v = 0
    return false
  }

  const clampedDt = Math.min(Math.max(dt, 0), 0.05)
  const { omega, zeta } = spec

  if (zeta < 1 - 1e-4) {
    const wd = omega * Math.sqrt(1 - zeta * zeta)
    const decay = Math.exp(-zeta * omega * clampedDt)
    const c1 = y0
    const c2 = (v0 + zeta * omega * y0) / wd
    const cos = Math.cos(wd * clampedDt)
    const sin = Math.sin(wd * clampedDt)
    state.x = target + decay * (c1 * cos + c2 * sin)
    state.v =
      decay * ((c2 * wd - c1 * zeta * omega) * cos - (c1 * wd + c2 * zeta * omega) * sin)
  } else if (zeta > 1 + 1e-4) {
    const s = Math.sqrt(zeta * zeta - 1)
    const r1 = -omega * (zeta - s)
    const r2 = -omega * (zeta + s)
    const c2 = (v0 - r1 * y0) / (r2 - r1)
    const c1 = y0 - c2
    const e1 = Math.exp(r1 * clampedDt)
    const e2 = Math.exp(r2 * clampedDt)
    state.x = target + c1 * e1 + c2 * e2
    state.v = c1 * r1 * e1 + c2 * r2 * e2
  } else {
    const decay = Math.exp(-omega * clampedDt)
    const c1 = y0
    const c2 = v0 + omega * y0
    state.x = target + decay * (c1 + c2 * clampedDt)
    state.v = decay * (c2 - omega * (c1 + c2 * clampedDt))
  }

  if (Math.abs(state.x - target) < 2e-4 && Math.abs(state.v) < 2e-3) {
    state.x = target
    state.v = 0
    return false
  }
  return true
}

/** Asymmetric hyperbolic rubber-band pull resistance (iOS UIScrollView / bilal PULL). */
export function rubberBandOffset(offset: number, limit: number, gain = 0.24): number {
  if (limit <= 0) return 0
  const scaled = Math.abs(offset) * gain
  const clamped = (scaled * limit) / (scaled + limit)
  return Math.sign(offset) * clamped
}

export interface GelDeformation {
  tx: number
  ty: number
  scaleX: number
  scaleY: number
  tension: number
}

/**
 * Computes translation + volume-preserving stretch (area/volume invariant: sy ~ 1 / sqrt(sx))
 * as a pointer drags away from a glass control's anchor center.
 */
export function computeGelDeformation(
  dx: number,
  dy: number,
  maxPull = 20,
  maxStretch = 0.16,
  gain = 0.26,
): GelDeformation {
  const dist = Math.hypot(dx, dy)
  if (dist < 0.01) {
    return { tx: 0, ty: 0, scaleX: 1, scaleY: 1, tension: 0 }
  }
  const travel = rubberBandOffset(dist, maxPull, gain)
  const ratio = travel / maxPull
  const ux = dx / dist
  const uy = dy / dist
  const tx = ux * travel
  const ty = uy * travel

  const kx = Math.abs(ux) * maxStretch * ratio
  const ky = Math.abs(uy) * maxStretch * ratio
  const scaleX = (1 + kx) / Math.sqrt(1 + ky)
  const scaleY = (1 + ky) / Math.sqrt(1 + kx)

  return { tx, ty, scaleX, scaleY, tension: ratio }
}

/**
 * Liquid bridge strength [0..1] between two glass bodies separated by `edgeGapPx`.
 * Matches the < 6px SDF cohesion field boundary in bilalgursen/liquid-glass.
 */
export function cohesionBridgeStrength(edgeGapPx: number, thresholdPx = 6): number {
  if (edgeGapPx >= thresholdPx) return 0
  if (edgeGapPx <= 0) return 1
  const t = 1 - edgeGapPx / thresholdPx
  return t * t * (3 - 2 * t)
}

/**
 * Exponential momentum coast step (v *= exp(-friction * dt)) inspired by GlassDateReel.
 */
export function stepExponentialCoast(
  pos: number,
  velocity: number,
  dt: number,
  friction = 4.6,
): { pos: number; velocity: number; moving: boolean } {
  const d = Math.min(Math.max(dt, 0), 0.05)
  const factor = Math.exp(-friction * d)
  const nextVel = velocity * factor
  const nextPos = pos + ((velocity + nextVel) * 0.5) * d
  if (Math.abs(nextVel) < 8) {
    return { pos: nextPos, velocity: 0, moving: false }
  }
  return { pos: nextPos, velocity: nextVel, moving: true }
}

/**
 * Converts spring parameters (`bounce`, `visualDuration`) into a CSS `linear(...)`
 * easing string + settling duration for zero-framework WAAPI / popup motion.
 */
export function createLinearSpringCurve(bounce = 0.2, visualDuration = 0.34, samples = 36): {
  durationMs: number
  easing: string
} {
  const omega = (2 * Math.PI) / (Math.max(0.08, visualDuration) * 1.2)
  const zeta = Math.min(0.99, Math.max(0.08, 1 - bounce))
  const wd = omega * Math.sqrt(Math.max(1e-6, 1 - zeta * zeta))
  const left = (t: number) =>
    Math.exp(-zeta * omega * t) * (Math.cos(wd * t) + ((zeta * omega) / wd) * Math.sin(wd * t))
  const seconds = Math.min(1.6, Math.log(500 * Math.hypot(1, (zeta * omega) / wd)) / (zeta * omega))
  const pts: string[] = []
  for (let i = 0; i <= samples; i++) {
    if (i === samples) pts.push('1')
    else pts.push((1 - left((seconds * i) / samples)).toFixed(4))
  }
  return {
    durationMs: Math.round(seconds * 1000),
    easing: `linear(${pts.join(', ')})`,
  }
}
