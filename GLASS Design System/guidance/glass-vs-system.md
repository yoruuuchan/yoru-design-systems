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

## Accessibility

- `prefers-reduced-transparency` must degrade glass to an opaque surface.
- `prefers-contrast: more` must raise rim and ink contrast.
- State must never be colour alone.
- A control that is glass must remain fully operable by keyboard and screen reader.
