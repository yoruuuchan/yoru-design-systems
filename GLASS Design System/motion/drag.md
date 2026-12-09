# Drag

Every gesture in the system is the same state machine with different payloads: a switch thumb,
a slider fill, a segmented pill, a sheet, a reordered row.

## Trigger

`pointerdown` on an interactive surface, followed by movement beyond a slop threshold.

## The state machine

```text
idle
  └─ pointerdown ──────────────────────────► pressed
       │  (capture pointer, remember start position/value, press spring)
       │
       ├─ move < slop ────────────────────► still a tap
       │
       └─ move ≥ slop ─────────────────────► dragging
              · update value 1:1 from pointer delta
              · rubber-band past the ends (~0.25×)
              · track with a critically damped spring (no lag)
              │
              └─ pointerup / pointercancel ─► settling
                     · decide target from the *target* position + velocity
                     · spring to target with the release velocity
                     · suppress the synthetic click that follows the drag
```

## Response rules

- **1:1, not smoothed.** While dragging, the element's position is the pointer delta, not a spring
  chasing it. A spring on the tracking makes precise values impossible and reads as lag.
- **Spring only on release.** `track 0.16s / bounce 0` is the exception: a very short spring is
  acceptable on a selection lens because the pointer moves in discrete targets.
- **Slop.** Movement under 3 px (react-magic-ui) or 8 px (GSAP `TAP`, glassy-liquid `tapSlop`)
  is still a tap. Without slop, every tap becomes a 1 px drag and the click never fires.
- **Rubber band.** Past the bounds, apply ~0.25× of the delta instead of clamping. glassy-liquid
  does exactly `p < 0 ? p * 0.25 : p > 1 ? 1 + (p - 1) * 0.25 : p`. Clamping dead-stops the
  finger and feels broken.
- **Axis lock.** Decide the axis after the slop; then ignore the other axis for the rest of the
  gesture. Never let a vertical scroll turn into a horizontal drag halfway through.
- **Pointer capture.** `setPointerCapture` on the element (react-magic-ui) or window listeners
  (glassy-liquid) — both work; capture is simpler and survives leaving the element.
- **touch-action.** `touch-action: pan-y` on a horizontal control, `none` on a free-drag surface.
  Without it the browser scrolls the page instead of giving you the gesture.

## Settle

- **Decide by the target, not the rendered value.** glassy-liquid reads `pos.target > 0.5` on
  release because the animated value lags the finger.
- **Velocity changes the outcome.** Above ~0.5 px/ms of release velocity, follow the flick
  direction; below it, use the nearest target.
- **Carry velocity into the settling spring**, otherwise a flick stops dead.
- **Suppress the click.** A drag usually emits a `click` afterwards; without a suppression flag
  (400 ms in glassy-liquid) the control toggles twice.

## Cancellation

- `pointercancel` (system gesture, incoming call): settle to the nearest valid state, do not
  toggle.
- A second pointer: ignore it. One pointer per gesture (all three reference implementations do).
- Window blur: treat as cancel.

## Accessibility

- Dragging is never the only way to change a value. Every draggable control also responds to
  click, keyboard, and screen-reader adjustments.
- Reduce Motion: remove the rubber band and the drag lens; keep the 1:1 movement (it is the
  user's own input, not an animation) and replace the settle with a short fade.

## Implementation sketch

```tsx
const drag = useRef<{ id: number; startX: number; startValue: number; moved: boolean } | null>(null)

const onPointerDown = (e: React.PointerEvent) => {
  e.currentTarget.setPointerCapture(e.pointerId)
  drag.current = { id: e.pointerId, startX: e.clientX, startValue: x.get(), moved: false }
  animate(scale, 0.96, press)
}

const onPointerMove = (e: React.PointerEvent) => {
  const d = drag.current
  if (!d) return
  const dx = e.clientX - d.startX
  if (!d.moved && Math.abs(dx) < 4) return
  d.moved = true
  const raw = d.startValue + dx
  x.set(raw < 0 ? raw * 0.25 : raw > max ? max + (raw - max) * 0.25 : raw)
}

const onPointerUp = () => {
  const d = drag.current
  drag.current = null
  if (!d?.moved) return
  animate(x, nearestTarget(x.get(), velocity), { ...spring, velocity })
}
```

## References

| Source | What it shows |
|---|---|
| glassy-liquid `src/interaction/press.ts`, `src/components/switch.ts` | `tapSlop`, rubber band, target-based release, 400 ms click suppression |
| react-magic-ui `src/components/switch/Switch.tsx` | `setPointerCapture`, +8 px thumb-widen travel correction, ref-based click suppression |
| free-gsap-effects `ios-toggle-switch/assets/script.js` | Draggable bounds + `TAP = 8` threshold + `back.out` snap |
| vaul `src/index.tsx` (GitHub; not shipped in the npm package) | Drag on a sheet: scroll-vs-drag arbitration, velocity dismiss |

## Anti-patterns

- Animating the value toward the pointer with a spring (lag; unusable for precise values).
- Deciding the toggle from the animated value instead of the target.
- Forgetting `pointercancel` — the control stays "dragging" forever.
- No slop → every tap becomes a drag → clicks never fire.
- Letting the page scroll while the user drags a horizontal control.
- Toggling on both the drag release and the following click.
