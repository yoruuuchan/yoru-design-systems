# Motion & interaction patterns

A pattern here is a **behaviour**, not an easing string. Every file answers the same questions:

1. **Trigger** — what starts it (press, drag, scroll, layout change).
2. **Response** — what happens frame by frame, including what follows the finger and what lags.
3. **Settle** — how it ends, with named springs and velocity rules.
4. **Cancellation** — what happens when the gesture stops mid-flight or a new one interrupts.
5. **Accessibility** — what changes under Reduce Motion.
6. **Implementation** — the web recipe and the Android/Compose equivalent.
7. **References** — the source files where this was solved before.
8. **Anti-patterns** — the ways it usually goes wrong.

Apple's bar (HIG Motion): motion must be purposeful, optional, cancellable, realistic and brief.
"Let people cancel motion. As much as possible, don't make people wait for an animation to
complete before they can do anything." Everything below is measured against that.

## The first batch

| Pattern | Trigger | Used by |
|---|---|---|
| [Spring](spring.md) | any state change | all of it — the substrate |
| [Drag](drag.md) | pointer/touch down and move | switch, slider, segmented pill, sheet, reorder |
| [Snap](snap.md) | release near a target | segmented, sheet detents, reorder slots, dock |
| [Morph](morph.md) | a control changes shape or content | toolbar ↔ search, menu out of trigger, dynamic island |
| [Press Feedback](press-feedback.md) | pointer down on an interactive surface | buttons, tabs, cards, everything tappable |
| [Cohesion, Droplets & Pull](cohesion-and-droplet.md) | `< 6 px` neighbors, async commits, gel pull | action button, search buds, cohesion dock, `GlassMagneticPull` |
| [Popup Growth & Inertia Reel](popup-and-reel.md) | popup unfold (`stretch`/`morph`/`grow`) or wheel flick | popovers, selects, menus, `GlassDateReel`, `GlassInertiaWheel` |
| [Page Gather & Optical Sweep](page-gather-and-sweep.md) | toast arrive, hold lean, view transitions | `GlassToaster`, `gatherPage`, `sweepPage`, `GlassTransitionShell` |

## One material voice

The single most important rule in this folder: **all springs come from one named set**, so a
switch, a tab and a sheet feel like the same product. We follow
[glassy-liquid](https://github.com/9und30/glassy-liquid)'s vocabulary, expressed as
SwiftUI-style `duration` + `bounce`:

| Name | duration (s) | bounce | Used for |
|---|---:|---:|---|
| `press` | 0.22 | 0.18 | glass catching a finger — press-in |
| `release` | 0.50 | 0.38 | letting go, gel overshoot back to rest |
| `glow` | 0.40 | 0 | light settling in and out |
| `morph` | 0.46 | 0.20 | shapes growing out of each other |
| `layout` | 0.38 | 0.14 | layout changes |
| `track` | 0.16 | 0 | selection lens following a finger |
| `snap` | 0.42 | 0.24 | selection snapping to its new home |
| `toggle` | 0.36 | 0.26 | switch thumbs and small toggles |

GLASS's cross-platform default remains `stiffness 380, damping 28, mass 0.85` (Compose:
`dampingRatio 0.72f, stiffness 380f`), which sits between `layout` and `toggle` in this table.
Use the named set when you want the glassy-liquid feel; use the GLASS default for shared layout
and product-wide transitions. Do not invent a ninth spring for one screen.

## Interaction states are material states

From Apple's Liquid Glass adoption guide: "for controls like sliders and toggles, the knob
transforms into Liquid Glass during interaction." The material itself is an interaction state —
which is why every component dossier in this repository splits "at rest" from "while touched".
