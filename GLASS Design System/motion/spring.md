# Spring

The substrate under every other pattern. If the spring is wrong, no amount of easing polish
saves the interaction.

## Trigger

Any state change that has a position: a toggle, a selection moving, a sheet settling, a layout
reflow, a card expanding.

## Response

A spring is defined by three perceptual numbers, not by a duration:

- **Stiffness / duration** — how fast it gets there.
- **Damping / bounce** — how much it overshoots.
- **Mass** — how much the movement feels weighted.

Two equivalent parameterisations are in use:

| Model | Parameters | Where |
|---|---|---|
| Motion (web) | `stiffness`, `damping`, `mass` | `motion/react`, our playground |
| SwiftUI / glassy-liquid | `duration` (s), `bounce` (0 = critically damped, → 1 = springy) | `springs` table, Compose `spring(dampingRatio, stiffness)` |

Mapping used by glassy-liquid (`src/core/spring.ts`): `omega = 2π / duration`,
`zeta = 1 - bounce` for `bounce >= 0`, `zeta = 1 / (1 + bounce)` for negative bounce. The
closed-form solution is what makes mid-flight retargeting possible: the spring can be given a new
target at any frame while preserving velocity, so a gesture never has to finish before the next
one starts.

## Settle

- **Interruptible, always.** If a second gesture arrives mid-settle, retarget the existing spring.
  Never start a second animation on the same value.
- **Velocity is input.** A release with velocity should pass that velocity into the spring
  (`animate(x, target, { type: 'spring', ..., velocity })`), otherwise a fast flick feels sticky.
- **Settled means settled.** Stop the ticker when value == target and velocity == 0
  (glassy-liquid's `Spring.settled`); do not keep a rAF loop running.

## Cancellation

- Drag → release: the drag sets the value directly; the release starts the spring from the
  current value **and current velocity**.
- New tap while settling: retarget, do not queue.
- Unmount: dispose the animation, do not leave a ticker.

## Accessibility

Reduce Motion does not mean "no state change". Apple's requirement (HIG Accessibility → Cognitive)
is to "reduce automatic and repetitive animations, including zooming, scaling, and peripheral
motion", by tightening springs, tracking gestures directly, avoiding z-axis depth changes and
replacing movement with fades.

Our rule: under `prefers-reduced-motion`, replace the spring with a 120–160 ms opacity/colour
transition, keep the end state, and never animate position.

## Implementation

```tsx
// web — motion/react
import { animate, useMotionValue } from 'motion/react'

const x = useMotionValue(0)

// press
animate(scale, 0.96, { type: 'spring', stiffness: 460, damping: 22, mass: 0.7 })

// settle, carrying the release velocity (px/ms)
animate(x, target, { type: 'spring', stiffness: 380, damping: 28, mass: 0.85, velocity })
```

```kotlin
// Android — Compose
val x = remember { Animatable(0f) }
x.animateTo(
    targetValue = target,
    initialVelocity = velocity,
    animationSpec = spring(dampingRatio = 0.72f, stiffness = 380f),
)
```

## References

| Source | What it shows |
|---|---|
| glassy-liquid `src/core/spring.ts` | The eight named springs and the SwiftUI parameter mapping |
| glassy-liquid `src/core/ticker.ts` | One shared ticker that sleeps when idle |
| react-magic-ui `@property` CSS transitions | The no-library version: one bouncy curve for everything |
| free-gsap-effects `ios-toggle-switch/script.js` | `back.out(1.7)` — an easing approximation of a spring, fine for a demo, not for gestures |

## Anti-patterns

- A different spring per component. That is how products stop feeling like products.
- `transition: transform 300ms ease` on something that must follow a finger — CSS transitions
  cannot be retargeted with velocity.
- Long, low-damping springs on frequent interactions. Apple: "generally avoid adding motion to UI
  interactions that occur frequently."
- Animating `left`/`top`/`width` instead of `transform`. Layout thrash is worse than a wrong
  spring.
- Forgetting `prefers-reduced-motion` on the one animation that happens to be decorative.
