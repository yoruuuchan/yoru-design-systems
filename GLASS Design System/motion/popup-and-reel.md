# Popup Growth & 3D Inertia Reel

Floating overlay growth morphologies (`stretch`, `morph`, `grow`) and cylindrical 3D momentum scrolling (`GlassInertiaWheel` / `GlassDateReel`).

## Part A: Floating Popup Growth (`stretch` / `morph` / `grow`)

| Morphology | Best Used For | Opening Kinematics |
|---|---|---|
| `stretch` | Compact choice lists (`GlassSelect`, `GlassDropdownMenu`) | Surface extends out along an anchor neck that thins and snaps into rest card (`veil` backing). |
| `morph` | Anchored action panels & inspectable forms (`GlassPopover`, `GlassMorphPopup`) | Trigger unfolds over its own center or edge; label fades out while inner card content scales up cleanly. |
| `grow` | Context & toolbar overflow menus (`GlassMenu`, `GlassButtonGroup` trigger) | Glass surface pours diagonally/vertically from its trigger corner toward menu bounds (`transform-origin` locked to alignment). |

### Engineering & WebView Portability Rule
`bilalgursen`'s `glass-popup.tsx` uses CSS `@property` (`syntax: "*"`, Chromium 85+) and `@ui-sdk/react` portals. For standalone React 19 apps or strict WebView targets without CSS Houdini `@property` guarantees, **`web/GlassMorphPopup.tsx`** implements all three morphologies via Web Animations API (`Element.animate`) + sampled `linear(...)` spring curves (`createLinearSpringCurve` in `web/glass-physics.ts`) while wrapping content in `<GlassSurface tier="veil">` (4 px dense-text legibility guardrail).

## Part B: Cylindrical 3D Inertia Reel

Modelled directly on `bilalgursen`'s `GlassDateReel` (`DATE_REEL` constants) and generalized for arbitrary option lists in **`web/GlassInertiaWheel.tsx`**:

- **Cylinder projection:** Each option sits at angular delta `θ = (index * rowHeight - offsetPx) / radius`. Vertical offset uses `sin(θ) * radius`, perspective foreshortening uses `rotateX(-θ)` + `0.86 + 0.16 * cos(θ)`, and opacity decays as `cos²(θ)`.
- **Central reading band:** Uses `<GlassSurface tier="prism">` (`0 px` zero-blur clear lens band) so selected labels remain sharp while framing the active slot.
- **Flick inertia + bounds:** Finger/pointer release velocity `v` coasts under exponential decay (`v *= e^(-friction * t)` via `stepExponentialCoast`), switches to a closed-form settle spring (`ω = 26, ζ = 0.88`) once `|v| < 75 px/s`, and applies `0.34×` rubber-band damping past first/last entries.
- **Touch & input safety:** Always set `touch-action: none` on the wheel viewport so Android WebView vertical page scroll never hijacks wheel flicks; support wheel scroll and `ArrowUp` / `ArrowDown` keyboard steps.

## Settle, Cancellation & Accessibility

- Interrupting a closing popup reverses cleanly from its current frame (`getAnimations()` / `anim.cancel()`), never waiting for completion.
- Popup overlays must support `Escape` + outside `pointerdown` dismissal and restore focus to the trigger.
- Under `prefers-reduced-motion: reduce`: replace 3D cylinder momentum & popup springs with instant or `120 ms` opacity cross-fade.

## References

| Source | What it shows |
|---|---|
| `bilalgursen/liquid-glass` `glass-popup.tsx`, `glass-date-reel.tsx` | Upstream UI-SDK-coupled 3-mode popup & date/time cylindrical reel |
| `web/GlassMorphPopup.tsx`, `web/GlassInertiaWheel.tsx` | Decoupled React 19 equivalents with `veil` popup surface & `prism` reading band |
