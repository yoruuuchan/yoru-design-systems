# Snap

The moment after release, when a free-dragged object decides where it belongs.

## Trigger

A drag ends near one or more discrete targets: segments, detents, slots, corners, tabs.

## Response

Two inputs decide the outcome, in this order:

1. **Position** — the nearest valid target to where the finger let go.
2. **Velocity** — a fast flick overrides distance and moves one extra target in its direction.

Recommended thresholds, taken from the reference implementations and our experiments:

| Input | Threshold | Source |
|---|---:|---|
| Tap vs drag | 3–8 px | react-magic-ui 3 px; GSAP `TAP = 8`; glassy-liquid `tapSlop` |
| Flick override | > 0.5 px/ms | our playground; vaul uses its own velocity for dismiss |
| Extra slot on flick | exactly one | glassy-liquid `snap`, our `DragSegmented` |
| Sheet dismiss | > 25% height or above velocity threshold | vaul `closeThreshold` |
| Magnetic ends (sliders) | ≤ 6% of the range | our experiment; keep it under 10% |

## Settle

- The settle is a spring from the release position **with the release velocity**: `snap 0.42s /
  bounce 0.24` for long travel, `toggle 0.36s / bounce 0.26` for short travel.
- Snap must never travel back past the start point. Clamp the target to the reachable set.
- When the object is already at the target and only a small jitter happened, do nothing — no
  animation, no flash.

## Cancellation

- A new drag during the settle retargets the spring from its current value and velocity.
- A `pointercancel` snaps to the nearest target without the velocity bonus.

## Accessibility

- Snapping reduces precision requirements, which helps motor accessibility — but it must not make
  intermediate values unreachable. If a value matters, it needs a keyboard path.
- Reduce Motion: jump to the target with a 120 ms fade instead of travelling.

## Where each component snaps

| Component | Snap target | Snaps by default? |
|---|---|---|
| Switch | off / on | yes |
| Segmented control | segment centres | only in the drag experiment; Apple's control is tap-first |
| Slider | none | **no** — a slider must stop exactly where released; snapping destroys precision |
| Sheet | detents | yes |
| Tab bar pill | tab centres | yes |
| Reorder list | slot positions | yes |
| Dock / floating bar | slot positions | yes |

The slider row is the important one: **not everything should snap.** Snapping is a gift for
discrete targets and a bug for continuous ones.

## Detents are snap points, not separate animations

A sheet with `[0.45, 0.9]` is one drag with two resting points. Do not build two animations, do
not animate the scrim per detent, and do not add a third detent "just in case" — three detents
turn a sheet into a drawer and the user stops predicting where it will stop.

## Implementation sketch

```ts
const target = (() => {
  const nearest = Math.round(x.get() / SLOT)
  const step = Math.abs(velocity) > 0.5 ? Math.sign(velocity) : 0
  return clamp(nearest + step, 0, maxIndex) * SLOT
})()

animate(x, target, { type: 'spring', stiffness: 380, damping: 28, mass: 0.85, velocity })
```

## References

| Source | What it shows |
|---|---|
| glassy-liquid `src/core/spring.ts` (`snap`, `toggle`) | Named springs for short and long travel |
| glassy-liquid `src/components/selector.ts` | Lens tracking + snap after release (segmented and tab bar share it) |
| vaul `src/index.tsx` (GitHub) | Detent snapping plus velocity dismiss on the same gesture |
| free-gsap-effects `ios-toggle-switch/assets/script.js` | `back.out(1.7)` easing approximation of a snap |
| our playground `DragSegmented` | Position + velocity + one-slot flick, with a live preview readout |

## Anti-patterns

- Snapping a slider.
- Deciding by the animated value instead of the release position.
- Ignoring velocity: a decisive flick that snaps back feels broken.
- More snap targets than the user can predict.
- A snap that overshoots past the start point on a short drag.
- Re-running the snap animation on every render (each re-render restarts the spring).
