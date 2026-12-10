# Cohesion, Droplets & Gel Pull

Spatial liquid behavior when adjacent glass bodies approach below the SDF cohesion threshold (`< 6 px`), pinch off child droplets, or stretch under direct pointer drag.

## Trigger

- **Cohesion:** Two or more `[data-glass-host]` elements separated by `< 6 px` (or hovering/pressing one inside a toolbar within the smooth-union radius).
- **Droplet Split / Merge:** State transitions on a primary commit action (`GlassActionButton` apart → merged → reset apart) or idle search focus (`GlassSearch` / `GlassInput` clearable bead).
- **Gel Pull:** Holding `pointerdown` and dragging past tap slop (`PULL`).

## Response

### 1. SDF Cohesion Boundary (`< 6 px` rule)
In `bilalgursen/liquid-glass` (`engine.ts` `COHESION`), each glass fragment checks up to four neighbors (`uNear[4]`). Along the bisector `side = mine - nearest`, clear/tinted materials smoothly blend colors and roundness into a continuous meniscus neck.
- **When to merge:** Dedicated compact toolbars, segmented clusters, or clear↔tinted hybrid dock pills (`gapPx = 4 px` in `web/GlassCohesionBar.tsx`).
- **When NOT to merge:** Separate unrelated buttons on forms or dialogs — enforce `≥ 8 px` gap (matches `bilal` layout guide) so controls never fuse accidentally.

### 2. Droplet Budding (`BUD` & `GOOEY`)
- **Single-action commit:** An icon droplet rests detached (`DROPLET_GAP = 0.25 × height`). Pressing draws a neck and melts it into the body with a center press pulse (`GlassActionButton`), keeping the user's attention on one focal control (**at most one per screen**).
- **Chain budding:** Focused idle search inputs can bud up to four filter beads along the trailing end (`GlassSearch` `BUD`), collapsing cleanly back into the pill when typing begins.

### 3. Volume-Preserving Gel Pull (`PULL`)
Dragging stretches the element along the pull vector via asymmetric rubber-band clamping while contracting the perpendicular axis so perceived area/volume remains constant:

```ts
// web/glass-physics.ts -> computeGelDeformation()
const scaleX = (1 + kx) / Math.sqrt(1 + ky)
const scaleY = (1 + ky) / Math.sqrt(1 + kx)
```

In `GlassSurface` WebGL2 mode, `engine.ts` compensates the CSS stretch inside the offscreen canvas so the background DOM seen through the bent lens stays geometrically undistorted. Touch viewports must set `touch-action: none` on the draggable surface (`web/GlassMagneticPull.tsx`).

## Settle & Cancellation

- Use exact closed-form damped spring integration (`stepClosedSpring` in `web/glass-physics.ts`) so release trajectories stay identical across 60 Hz, 120 Hz ProMotion, and jittery WebViews.
- Releasing mid-drag immediately snapshots position + zeroed release target with `GLASS_PHYSICS_PRESETS.liquidSnap` (`ω = 30, ζ = 0.56`).
- `pointercancel` or window blur cancels pull immediately back to rest without triggering clicks.

## Accessibility

- Under `prefers-reduced-motion: reduce`: disable liquid bridge bulge, droplet split animation, and stretch transform (`scale = 1`); swap state indicators via instant opacity/color cross-fade.
- Every cohesive dock/pill retains standard roving keyboard focus (`ArrowLeft`/`ArrowRight`) and `44 pt` hit targets.

## References

| Source | What it shows |
|---|---|
| `bilalgursen/liquid-glass` `engine.ts`, `glass-layer.tsx` | `COHESION` (`uNear[4]`), `BUD` (`uDrops[4]`), `PULL` canvas compensation |
| `web/glass-physics.ts`, `web/GlassMagneticPull.tsx` | Framework-free `computeGelDeformation`, `cohesionBridgeStrength`, `useLiquidPull` |
| `web/GlassCohesionBar.tsx` | Unified `<6 px` cohesion bar & travelling lens capsule |

## Anti-patterns

- Spacing unrelated buttons `2–4 px` apart near a frosted backdrop (creates unintended sticky bridges).
- Mounting multiple `GlassActionButton` droplet animations on the same screen.
- Applying stretch `scaleX`/`scaleY` on WebGL2 backdrops without compensating canvas coordinates or without `touch-action: none` on mobile.
