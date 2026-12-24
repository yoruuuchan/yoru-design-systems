# Segmented control

**Verdict:** `dew` track + `prism` pill · **Status:** production `web/GlassSegmented.tsx`, preview in playground
**Playground:** Components → 分段控件

## 1. Apple HIG

Source: <https://developer.apple.com/design/human-interface-guidelines/segmented-controls> (verified 2026-12-09)

- **Definition.** "A segmented control is a linear set of two or more segments, each of which
  functions as a button"; segments "are usually equal in width" and can carry text or images.
- **Use it** "to provide closely related choices that affect an object, state, or view"; iOS:
  "to switch between closely related subviews."
- **Never mix modes.** "Don't assign actions to segments in a control that otherwise represents
  selection state, and don't show a selection state for segments in a control that otherwise
  performs actions."
- **Count.** "no more than about five to seven segments in a wide interface and no more than
  about five segments on iPhone."
- **Composition.** Keep segment sizes consistent; "Prefer using either text or images — not a
  mix of both"; use nouns or noun phrases; text labels do not need introductory text.
- **Use instead.** "For switching between completely separate sections of an app, use a tab bar
  instead." macOS prefers a tab view in the main window and segmented controls in toolbars or
  inspector panes.
- **Silent on** pressed, disabled, keyboard; only tvOS describes focus-driven selection.

## 2. Apple UI Kit

Calibrated against the iOS 27 kit; Apple publishes no control-height table (see
[`references/apple/design-resources.md`](../references/apple/design-resources.md)).

| Property | Value (calibrated) |
|---|---|
| Height | 32 pt |
| Track | rounded rect, ~9 pt radius, `rgba(118,118,128,0.12)` light / `0.24` dark |
| Selection pill | white, ~7 pt inset radius, soft shadow, animated between segments |
| Label | 13 pt; semibold when selected, regular otherwise |
| Segments | equal width; 2–5 in practice |

The kit's segmented control is **not glass**. When it appears over a glass toolbar, the glass
belongs to the bar; the control keeps an opaque track and an opaque pill.

## 3. Real Apple examples

- **Photos** — Years / Months / Days / All: same content, four granularities. A textbook use.
- **Maps** — Map / Transit / Satellite: switches the rendering mode of one view.
- **App Store** — Today / Games / Apps / Arcade at the top: navigation between closely related
  feeds, not separate sections.
- **Health** — Day / Week / Month / Year on charts.
- **Music** — Library filters (Playlists / Artists / Albums…).

The `UISegmentedControl` is almost always inside a navigation bar or directly under the large
title; that placement is where the glass comes from on iOS 26+.

## 4. Material

GLASS tier: `dew` on the track, `prism` on the travelling pill.

- Apple's Material rule is that Liquid Glass is a functional layer for controls and navigation.
  A segmented control on a glass toolbar is therefore glass **by container**, not by itself.
- **Do not stack two lenses.** A glass selection pill on a glass bar reads as a smudge: there is
  no edge left to define the selection. Pick one.
- If a segmented control needs to sit on a photo without a bar, give it its own `veil`-tier
  backing; do not give it a lens.
- The lens experiment in the playground exists to prove this: it only looks right when the track
  behind it is solid and the background is rich.

## 5. Motion

| Stage | Behaviour | Reference |
|---|---|---|
| Select (tap) | pill travels from old segment to new; labels cross-fade colour | layout spring, glassy-liquid `layout 0.38s / bounce 0.14` |
| Press | pill and label compress slightly | `press 0.22s / bounce 0.18` |
| Keyboard | left/right arrows move the selection | our implementation |
| Drag (experiment) | pill follows the finger, rubber-bands past the ends, snaps to the nearest segment; a fast flick moves one extra segment | glassy-liquid `track` + `snap 0.42s / bounce 0.24` |

Rules:

- The pill must never jump: it is one element moving, not two elements swapping.
- Text colour changes should finish before the pill arrives (150–200 ms), or the label flickers
  against the moving white pill.
- Reduced motion: the pill jumps straight to the new slot, with no travel.

## 6. Open-source references

| Repo | License | Source entry | What to take |
|---|---|---|---|
| [9und30/glassy-liquid](https://github.com/9und30/glassy-liquid) | MIT | `src/components/selector.ts` (`<glass-segmented>`), `src/interaction/press.ts` | The selection lens: at rest a pill, lifted into glass only while touched; `track` vs `snap` springs |
| [tweeedlex/react-magic-ui](https://github.com/tweeedlex/react-magic-ui) | MIT | `src/components/tabs/Tabs.tsx` | React composition (`List` / `Trigger` / `Content`) and the sliding-pill pattern |
| [jaydickinson/free-gsap-effects](https://github.com/jaydickinson/free-gsap-effects) | MIT (snippets) | `sliding-indicator-tabs/assets/script.js` | Indicator stretch while travelling and container height sync |
| [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass) | MIT | `glass-tabs.tsx` (vendored in the lab) | The lens as a WebGL component, keyboard/ARIA behaviour from UI SDK |

## 7. Our experiment

Playground page: **Components → 分段控件**.

1. **System** — the calibrated 32 pt control with a sliding white pill.
2. **Glass lens** — `GlassTabs` over a rich backdrop: the pill becomes a refracting lens.
3. **Drag + snap** — a pill you can drag, with a live "will snap to segment N" readout.

What the experiment proved:

- The lens only survives over photography; on flat dark surfaces it disappears.
- Dragging feels good but is not Apple's interaction — keep it off by default; it belongs to
  scrubbers and media timelines, not view switches.
- The 380/28 spring is right for tap selection; `snap` needs slightly more bounce because the
  travel distance is longer.

## 8. Our component

**Decision (frozen).** A `dew` glass track with a travelling `prism` pill; labels ride above the
lens. Apple supplies the selection model, arrow keys and snap.

```tsx
<GlassSegmented
  options={[{ value: 'day', label: '日' }, { value: 'week', label: '周' }, { value: 'month', label: '月' }]}
  value={range}
  onValueChange={setRange}
  aria-label="时间范围"
  tone="dark"        // light | dark
  size="md"          // sm 28 / md 32 / lg 40
  glass="pressed"    // "pressed" (default) | "never"
/>
```

- In `web/GlassSegmented.tsx` the selected radio is the only Tab stop. Arrow keys wrap and move
  focus with the selection, following the [radio group pattern](https://www.w3.org/WAI/ARIA/apg/patterns/radio/).
  A hidden input carries `name`. Pass `defaultValue` for local state, or update `value` in `onValueChange`.
- The track and pill keep their material at rest. The `glass` prop controls press deformation.
- Dragging moves the pill 1:1 with rubber-band ends and
  snaps to the nearest segment on release, with a velocity override of one segment.
- Taps are handled by the segment buttons themselves (no pointer capture until a real drag), so
  click and drag never fight.
- 2–5 segments; labels are nouns; never mix icons and text in one control.

**Status:** production component since 2026-12-09. Preview: glass-lab playground →
Components → 产品件预览.
