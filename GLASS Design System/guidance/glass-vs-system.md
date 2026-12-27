# GLASS material, Apple behaviour

This is the authority boundary of the design system. It exists because the reference layer was
briefly allowed to become a visual judge — it is not one.

## The boundary

| Decision | Owner |
|---|---|
| Material, opacity, refraction, dispersion, bevel, specular rim, tint | **GLASS** (this repository) |
| Glass coverage, which layer gets a lens, visual hierarchy, overall aesthetic direction | **GLASS** |
| Interaction model, gesture, drag, snap, rubber-band, interruptibility, layout transition | Apple, as a reference |
| Press / release / state feedback behaviour, timing feel | Apple, as a reference |
| Hit targets, focus, keyboard, screen-reader semantics | Apple + WCAG, as a reference |
| What a control looks like | **GLASS**, never "Apple faithful" |

Apple HIG is evidence about behaviour. It is **not** the visual authority of this system. A sentence
from the HIG can change how a control moves; it can never, by itself, turn a GLASS control into a
flat system control.

## The three material tiers are the only visual law

`dew` and `prism` are **zero-blur optical glass**: 0 px blur, curved-edge refraction, chromatic
dispersion, specular rim, bevel. `veil` is the legibility tier: 4 px blur, 18% tint, used only when
reading dense text is the primary task.

Two consequences that are not negotiable:

1. **Never implement `dew` or `prism` with a frosted `blur()`.** A hand-written `blur(18px)` /
   `blur(26px)` is a different material. Use the optical engine (`GlassSurface` /
   `bilalgursen/liquid-glass` / `liquidGL` / Kyant backdrop) or the canonical zero-blur CSS fallback
   in `tokens/glass.css`. The fallback is allowed because it is still 0 px blur, still rim-lit, still
   tinted by the same tokens.
2. **Never use `veil` outside dense-text surfaces.** A control, a pill or a hero card is `dew` or
   `prism`. `veil` is for sheets, dialogs, and multi-paragraph panels.

## Glass coverage

Glass is the default material of this system. Controls may be glass. The old inverse rule — "the
default answer to 'should this control be glass?' is no" — was imported from Apple's content-layer
guidance and is **withdrawn**; it does not own this system's material decisions.

What replaced it is a legibility rule, not a material ban:

- A control may carry a glass surface **and** a solid state layer inside it. The state (on/off,
  value, selection) is painted as an inner tinted layer inside the lens, so the lens can stay clear
  without the state depending on the photo behind it.
- A control never loses its state signal to the background: either the state has an inner layer, or
  the control sits on `veil`.
- Glass is not applied where there is nothing to refract. That is GLASS rule #2, not an Apple rule:
  every `dew`/`prism` surface needs real content behind it.

## State legibility inside a lens

| State | GLASS expression |
|---|---|
| On / off | inner mint tint layer + specular knob position; never colour alone |
| Value | accent-filled rail inside a glass groove + lens thumb |
| Selection | prism lens pill travelling on a dew glass track |
| Press | GLASS press squash (`1.07 / 0.91`), plus a brief specular lift |
| Disabled | reduced tint + reduced rim, still glass |

## What Apple may inform

- Springs: press, release, morph, layout, track, snap (see `motion/`).
- Drag and free movement, velocity hand-off, interruptibility mid-flight.
- Snap and rubber-band at the ends.
- Press feedback and state-change feedback.
- Layout transitions and the shared-layout idiom.
- Hit targets (44 pt), focus-visible rules, keyboard models, screen-reader semantics.
- Behavioural lengths and counts: 3–5 tabs, one prominent action per bar, menu item height.

## What Apple may not decide

- Whether a surface is glass, and which tier it uses.
- Opacity, tint percentage, rim recipe, dispersion strength.
- Hand-written blur values.
- Visual hierarchy and the overall aesthetic direction.
- That a control must be flat because a platform control is flat.

## Per-component treatment

| Component | GLASS treatment | Apple behaviour borrowed |
|---|---|---|
| Switch | dew glass track + inner state tint + prism knob | drag, spring, 44 pt target, state not colour-only |
| Slider | dew glass groove + accent fill + prism thumb | drag, velocity, keyboard steps, value feedback |
| Segmented control | dew glass track + travelling prism lens | selection model, arrow keys, snap |
| Button | dew glass pill, tinted label; filled = accent-tinted lens | roles, one prominent action, press squash |
| Search | dew glass field with `--ink-1` + ink shadow | focus, clear, cancel, submit, Esc |
| Toolbar | dew glass bar; items are tinted glass, not flat chrome | leading/centre/trailing, one prominent action |
| Tab bar | dew/prism glass bar; items stay legible over it | 3–5 tabs, always visible, `aria-current` |
| Menu | dew glass panel; rows are solid on the glass | item layout, checkmark, disabled, destructive |
| Bottom sheet | veil (dense text) | detents, drag-to-dismiss, focus return |

## Readability guardrails

- `dew`/`prism` are clear by design. Text over them uses `--ink-1` + `--ink-shadow`; in daylight,
  `--ink-1` + a white top rim.
- If a panel contains more than a few lines of text, or a form, use `veil`.
- Never stack lenses without a rim between them; hierarchy comes from rim and elevation, not from
  turning everything opaque.
- **Unbacked overlays over complex or mixed light/dark backdrops** (maps, video, bright/dark page
  boundaries with no opaque backing layer):
  - **Feathered dark scrim over clear glass:** Keep `dew`/`prism` at `0 px` blur underneath and
    overlay a smooth, directional dark feathered gradient (adjustable anchor darkness tapering smoothly
    to a subtle floor tint, e.g. ~`0.18` alpha) rather than replacing the clear lens with heavy frost.
    White foreground ink stays legible across light/dark transitions while the optical rim remains live.
  - **Filled-glyph weight compensation:** When glass floats directly over busy textures, thin monoline
    strokes vanish into the backdrop. Step up label weight/size slightly and prefer **filled (solid)
    icons** over thin outline strokes (same footprint, much stronger visual mass).

## Layout flatness & concentric radii

- **Flatten same-layer data; reserve elevated glass for interactive objects:** Do not wrap every peer
  metric, chart, or readout into its own Bento glass card. Lay out same-level information flat on a
  single shared plane using a clear spacing ladder (tight within a pair `8 px`, medium between related
  groups `16–20 px`, wide between major sections `32 px`), typography, and alignment — adding at most
  a single `0.5–1 px` hairline divider where density demands it. Reserve standalone lifted glass for
  controls and interactive cards the user can press, drag, or open so elevation itself signals
  interactivity. (Quick test: hide non-interactive card backgrounds, borders, and shadows; if grouping
  still reads clearly via type and spacing, delete the shell.)
- **Concentric corner radii:** Nested rounded containers must follow `R_inner = max(0, R_outer - inset)`
  so corner gaps stay uniform around the arc. Prefer continuous curvature / superellipse geometry where
  the host supports it (e.g. `corner-shape: squircle` on supporting browsers, continuous corners on
  native toolkits).

## Accessibility

- `prefers-reduced-transparency` must degrade glass to an opaque surface.
- `prefers-contrast: more` must raise rim and ink contrast.
- State must never be colour alone.
- A control that is glass must remain fully operable by keyboard and screen reader.

## Engineering guardrails: WebGL2 DOM snapshots, Cohesion & Android WebView

When pairing GLASS with [`bilalgursen/liquid-glass`](https://github.com/bilalgursen/liquid-glass) via `web/glass-engine.tsx` (`GlassOpticalProvider`) and `web/GlassSurface.tsx`:

1. **Cohesion spacing boundary (`< 6 px` vs `≥ 8 px`):** In WebGL2 `COHESION` mode, sibling `[data-glass-host]` elements closer than `6 px` melt across their bisector (`GlassCohesionBar` uses `gapPx = 4` intentionally). Separate unrelated buttons by `≥ 8 px` so unintended bridges never form.
2. **Clear ↔ Tinted dual-material rule:** Never emulate fused glass with stacked frosted CSS divs. When mixing clear lens pills with vibrant tinted actions (`bg-[#0a6cff]` / `bg-emerald-500`), keep them at sibling level inside `[data-glass-host]` or `GlassCohesionBar` so the SDF shader interpolates their colors across the neck bridge.
3. **DOM-snapshot optical blind spots (`dom-snapshot.ts`):** `bilal`'s clear lens captures underlying DOM onto a 2D canvas. It accurately renders background colors, linear/radial gradients, DOM typography, inline `<svg>`, and CORS-clean `<img>` / `<video>`, **but omits** CSS `box-shadow`, `::before` / `::after`, `conic-gradient`, CSS `mask`, and ignores CSS `rotate()` transforms. Never place critical cues exclusively inside snapshot blind spots under a clear lens.
4. **Android WebView & mobile degradation (`web/glass-capabilities.ts`):**
   - `detectGlassCapabilities()` probes WebGL2, `GPU` renderer (`SwiftShader` / `llvmpipe`), `document.startViewTransition`, `CSS.registerProperty`, SVG Canvas2D taint readback (`svgCanvasTaint`), and `isAndroidWebView` (`wv` UA).
   - On Android WebView, cap DPR to `<= 1.5`, run `live` DOM snapshots only over genuinely animating backdrops, and enforce `touch-action: none` on free-drag cards and 3D wheels (`GlassMagneticPull`, `GlassInertiaWheel`).
   - Where `startViewTransition` or hardware WebGL2 is unavailable, `<GlassSurface>` and `<GlassTransitionShell>` automatically use zero-blur `glassSurface()` CSS tiers + WAAPI `linear()` springs / directional `clipPath` sweeps instead of stalling or double-painting.
