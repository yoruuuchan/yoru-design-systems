# Switch

**Verdict:** `keep-system` · **Status:** dossier frozen, experiment live in the glass-lab playground
**Playground:** Components → 开关 (`Experiments/glass-lab/web`)

Apple calls this a **toggle**; iOS draws it as a **switch**. We use "switch" for the control
and "toggle" when quoting Apple.

## 1. Apple HIG

Source: <https://developer.apple.com/design/human-interface-guidelines/toggles> (verified 2026-12-09)

- **Definition.** "A toggle lets people choose between a pair of opposing states, like on and
  off, using a different appearance to indicate each state."
- **Use it** "to help people choose between two opposing values that affect the state of
  content or a view."
- **It is not an action.** "if you need to support other types of actions — such as choosing
  from a list of items — use a different component, like a pop-up button."
- **Placement (iOS/iPadOS).** "Use the switch toggle style only in a list row"; "Outside of a
  list, use a button that behaves like a toggle, not a switch."
- **Placement (macOS).** "Use switches, checkboxes, and radio buttons in the window body, not
  the window frame. In particular, avoid using these components in a toolbar or status bar."
- **State must be obvious, and not by colour alone.** "Make sure the visual differences in a
  toggle's state are obvious"; "Avoid relying solely on different colors to communicate state,
  because not everyone can perceive the differences."
- **Weight.** "Prefer a switch for settings that you want to emphasize. A switch has more
  visual weight than a checkbox."
- **Limit.** Beyond "about five options, consider using a component like a pop-up button instead."

**Where the HIG is silent:** pressed, disabled, focused, keyboard and haptics are not described
for toggles. Anything we say about them below is our engineering decision, not Apple's rule.

## 2. Apple UI Kit

The UI kit does not ship a glass switch. Its switch is a **solid-track control** and that is the
point: the track is the state, the thumb is the value.

**Caveat.** Apple does not publish an iOS control-size table on the web (see
[`references/apple/design-resources.md`](../references/apple/design-resources.md)). The numbers
below are UIKit intrinsic metrics and measurements of the iOS 27 kit, **calibrated — not quoted
from the HIG**. Record them as calibration, not as an Apple rule.

| Property | Value used by the kit / UIKit (calibrated) |
|---|---|
| Track | 51 × 31 pt, fully rounded |
| Thumb | 27 pt circle, 2 pt inset, 20 pt of travel |
| Off track | neutral grey (`#E9E9EA` light / `#39393D` dark) |
| On track | system green (`#34C759` light / `#30D158` dark) |
| Label | supplied by the containing row; no label inside the control |
| Hit area | at least 44 × 44 pt (HIG Accessibility control-size table) |
| Mini variant | exists for dense grouped forms; "The height of a mini switch is similar to the height of buttons and other controls" |

Consequence: any glass switch you see on the web is an interpretation, not a port. The kit
offers no precedent for a translucent track.

## 3. Real Apple examples

- **Settings** — one switch per row, label on the leading side, change applies immediately.
  This is the canonical case and the one our component must nail.
- **Control Center** — the round toggles look like switches but are **buttons that behave like
  toggles**: a filled circular background when active, an empty one when not. They are not in a
  list row, so HIG's own "outside a list, use a button that behaves like a toggle" applies.
  Copying the UIKit switch into a Control Center grid would be wrong twice (shape and semantics).
- **Phone / in-call mute** — a button-as-toggle that "adds a blue highlight to indicate when the
  toggle is active, and removes it when the toggle is inactive" (HIG Toggles example).
- **Accessibility settings** — switches inside grouped lists, with an explanatory footer text
  under the group rather than next to each switch.

## 4. Material

GLASS tier: **none for the control**, `dew` for a container, `veil` if that container holds
paragraphs.

- **At rest: no glass.** The track must read as filled/unfilled at a glance; a translucent track
  turns state into a function of the background, which is exactly what HIG warns about.
- **Transient glass is allowed.** HIG Materials: "An exception to this is for controls in the
  content layer with a transient interactive element like sliders and toggles; in these cases,
  the element takes on a Liquid Glass appearance to emphasize its interactivity when a person
  activates it." So a thumb that becomes a glass lens **while pressed** is Apple-consistent; the
  same thumb at rest is not.
- **Container glass is allowed** and is the common case: switch rows inside a glass sheet,
  a glass card, or a glass toolbar.
- On a glass container, keep the track opaque. Never stack a glass thumb on a glass row on a
  glass sheet.

## 5. Motion

Behaviour is a three-part chain, and every reference implementation solves it the same way.

| Stage | Behaviour | Reference spring |
|---|---|---|
| Press | thumb widens/stretches toward its heading; no drop shadow change | glassy-liquid `press 0.22s / bounce 0.18`; GSAP `scaleX 1.16` with `transform-origin` on the target side |
| Drag | thumb follows the finger 1:1; past the ends it rubber-bands (~0.25×) instead of stopping | `track 0.16s / bounce 0` (critically damped, tracks without lag) |
| Release | decide by the **target** position, not by the lagging rendered value; keep velocity; a drag that ends past the middle has toggled | `toggle 0.36s / bounce 0.26`; GSAP `back.out(1.7)` over `0.4s` |

Implementation details worth copying:

- **Suppress the click after a drag.** All three references set a flag (glassy-liquid 400 ms,
  react-magic-ui a ref) so the synthetic click that follows a drag does not toggle back.
- **Tap tolerance.** Movement under 3 px (react-magic-ui) or 8 px (GSAP `TAP`) is still a tap.
- **Decide by target.** glassy-liquid reads `pos.target > 0.5` on release, because the animated
  value lags the finger.
- **Reduced motion.** Skip the lens/stretch and jump the position; keep the state change.
- **Our default spring** is `stiffness 380, damping 28, mass 0.85` — the same "apple crisp" feel
  used everywhere else in GLASS, so a switch and a tab do not feel like two products.

## 6. Open-source references

| Repo | License | Source entry | What to take |
|---|---|---|---|
| [9und30/glassy-liquid](https://github.com/9und30/glassy-liquid) | MIT | `src/components/switch.ts`, `src/interaction/thumb.ts`, `src/core/spring.ts` | The full state machine: transient glass thumb, `ThumbLens`, slop, rubber band, target-based release, click suppression |
| [tweeedlex/react-magic-ui](https://github.com/tweeedlex/react-magic-ui) | MIT | `src/components/switch/Switch.tsx` + `switch.css` | The React contract: `checked / defaultChecked / onCheckedChange`, `role="switch"`, the +8 px thumb-widen detail |
| [jaydickinson/free-gsap-effects](https://github.com/jaydickinson/free-gsap-effects) | MIT (snippets) | `ios-toggle-switch/assets/script.js` | Draggable-based cross-check: transform-origin stretch, track colour interpolated from drag progress, `back.out` snap |
| [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass) | MIT | `controls/Switch.tsx` (vendored in the lab) | WebGL glass switch — useful as a material test, not as the resting control |

## 7. Our experiment

Playground page: **Components → 开关**. Four live comparisons:

1. **System** — rebuilt UISwitch. Baseline.
2. **Glass container + system switch** — the shipping pattern.
3. **Glass switch** — WebGL switch; looks spectacular, loses the "is it on?" read in one glance.
4. **Three springs** — same switch at `240/16`, `380/28`, `420/38`.

What the experiment proved:

- Glass on the **container** costs nothing and adds hierarchy; glass on the **track** costs the
  state signal. The HIG transient-glass exception is the right compromise: glass while pressed.
- `380/28/0.85` reads as "Apple crisp" without a visible overshoot; `240/16` looks toy-like;
  `420/38` looks like a tool, not an iOS control.
- The thumb stretch is not decoration: without it the press feels unresponsive even when the
  position spring is correct.

## 8. Our component

**Decision (frozen).** Ship the system switch as the only resting form. The transient glass
thumb is an opt-in prop for media-heavy apps, never the default.

```tsx
<Switch
  checked={on}
  onCheckedChange={setOn}
  label="无线局域网"      // rendered by the row, not inside the control
  size="md"              // md = 51×31 pt; sm = 44×26; lg = 60×36
  disabled={false}
  glassThumb="pressed"   // "never" | "pressed" | "always" (always is for demos only)
/>
```

- Semantics: a real `<input type="checkbox" role="switch">` under the drawn track, so forms,
  keyboard (`Space`), labels and screen readers work without extra code.
- Hit area: the track sits inside a 44 × 44 pt minimum target.
- The thumb is the only thing allowed to take glass, and only while `:active` / dragging.
- The row owns the label and the description; the control owns the state.
- Reduced motion: no thumb lift, no stretch, position changes instantly.

**Status:** the reference implementation lives in the playground experiment
(`playground/apple-controls.tsx` → `SystemSwitch`). Promotion into `web/GlassSwitch.tsx` happens
when a second product needs it — not before.
