# Bottom sheet

**Verdict:** `veil` guardrail · **Status:** production `web/GlassSheet.tsx`, preview in playground
follows it; experiment live in the glass-lab playground
**Playground:** Components → 底部弹出层

## 1. Apple HIG

Source: <https://developer.apple.com/design/human-interface-guidelines/sheets> (verified 2026-12-09)

- **Definition.** "A sheet helps people perform a scoped task that's closely related to their
  current context"; useful "for requesting specific information from people or presenting a
  simple task that they can complete before returning to the parent view."
- **Not for long flows.** "For complex or prolonged user flows, consider alternatives to sheets"
  — full-screen modal on iOS/iPadOS, a new window on macOS.
- **One at a time.** "Display only one sheet at a time from the main interface… If something
  people do within a sheet results in another sheet appearing, close the first sheet before
  displaying the new one."
- **Resizable sheets.** A grabber plus detents — "particular heights at which a sheet naturally
  rests"; "large is the height of a fully expanded sheet and medium is about half of the fully
  expanded height"; custom detents are allowed; people can tap the grabber "to cycle through the
  detents."
- **Dismiss.** "Support swiping to dismiss a sheet. People expect to swipe vertically to dismiss
  a sheet instead of tapping a dismiss button." With unsaved changes, confirm first via an
  action sheet.
- **Buttons.** Cancel on the leading edge, Done on the trailing; "If you provide a Done button,
  always pair it with a Cancel button"; never show Cancel + Done + Back together.
- **Accessibility.** The grabber "works with VoiceOver so people can resize the sheet without
  seeing the screen."
- **iPadOS.** Prefer the page or form sheet presentation styles, centred on a dimmed background.

## 2. Apple UI Kit

| Property | Value (calibrated; the HIG publishes no radius) |
|---|---|
| Corner radius | "increased" in the iOS 27 kit — noticeably larger than a card; our web sheet uses 30 pt |
| Grabber | small horizontal capsule, ~12 × 5 pt, top centre |
| Detents | medium (~½) and large (full); custom heights allowed |
| Top bar | Cancel leading, Done trailing, title centre |
| Background | dimmed parent behind; sheet floats above it |

The kit does not ship a glass sheet. Translucency in sheets comes from system materials, not
from Liquid Glass; Apple's Liquid Glass guidance is about the control layer, and a sheet is a
presentation container.

## 3. Real Apple examples

- **Share sheet** — medium detent shows the relevant items; drag up for the full list; swipe down
  to dismiss. The canonical detent sheet.
- **Maps place card** — a small detent you can pull to full height, with the map still visible.
- **Messages / Mail compose** — full height only; no medium detent, because the task needs the
  whole sheet.
- **Photos edit → crop** — modal sheet with Cancel / Done pairing.

## 4. Material

GLASS tier: `veil` by default, `dew` only for a short, control-light sheet.

- A sheet is a **container**, which is exactly where glass is allowed. The controls inside stay
  system: switches, sliders and segmented controls keep their solid appearance.
- `veil` exists for this case: multi-paragraph copy and dense form controls over busy photography
  need the extra legibility guardrail; `dew` is for short panels over media.
- Never stack: a glass sheet containing a glass card containing a glass control is three
  materials competing for one hierarchy.
- Dimming: keep a scrim behind the sheet (our component uses `bg-black/38`), otherwise the glass
  edge has nothing to separate from.

## 5. Motion

| Stage | Behaviour | Reference |
|---|---|---|
| Open | sheet rises from the bottom edge; parent dims; no bounce on entry | vaul / `layout 0.38s / bounce 0.14` |
| Drag | follows the finger 1:1; velocity tracked | direct transform while dragging |
| Snap | settles to the nearest detent, velocity preserved | `snap 0.42s / bounce 0.24` |
| Dismiss | swipe down past ~25% of the height **or** above the velocity threshold | vaul `closeThreshold` |
| Content | scrolls inside the sheet; scrolling to the top re-enables drag-to-dismiss | vaul `scrollLockTimeout` |

Rules:

- Detents are the same gesture, not separate animations: only the resting point changes.
- Do not animate the scrim separately from the sheet — one motion, one feel.
- Reduced motion: fade the sheet in and out instead of sliding. **Not implemented yet** in `GlassSheet`: Vaul owns the animation, so the planned fix is a wrapper that swaps slide for fade when `prefers-reduced-motion: reduce`.

## 6. Open-source references

| Repo | License | Source entry | What to take |
|---|---|---|---|
| [emilkowalski/vaul](https://github.com/emilkowalski/vaul) | MIT | `src/index.tsx` (GitHub) | The snap-point engine and follow-finger velocity dismiss; already our dependency |
| [9und30/glassy-liquid](https://github.com/9und30/glassy-liquid) | MIT | `src/components/sheet.ts`, `src/interaction/morph.ts` | Glass sheet surface, grabber, detent transitions, reduced-transparency fallback |
| [tweeedlex/react-magic-ui](https://github.com/tweeedlex/react-magic-ui) | MIT | `src/components/modal/Modal.tsx` | Portal + scroll-lock helpers and the `GlassDepthContext` nesting rule |
| [lemuayala/glass-ui](https://github.com/lemuayala/glass-ui) | MIT | `packages/core/src/variants.ts` (`glass-modal`) | How sheet appearance is exposed as presets rather than props |

## 7. Our experiment

Playground page: **Components → 底部弹出层**.

1. **System two-detent sheet** — solid `#f2f2f7`/white surface, detents 0.45 / 0.9, system
   switches inside, live readout of the current detent.
2. **Glass sheet + system switches** — the pattern this dossier is built around: glass is the
   back panel, the switches inside do not change.

What the experiment proved:

- A glass sheet over a photo needs the scrim; without it the sheet edge disappears into the image.
- The pattern that reads as "Apple" is **one** glass surface with system controls on it. The
  moment a control inside becomes glass too, the hierarchy collapses.
- Two detents are enough. Three (vaul's default 0.34 / 0.68 / 0.92) feels like a drawer, not a
  sheet.

## 8. Our component

**Decision (frozen).** `veil`: the canonical 4 px dense-text tier, with a grabber and detents. Apple
supplies detents, drag-to-dismiss and focus return.

```tsx
<GlassSheet
  trigger={<button>打开设置</button>}
  title="通知设置"
  description="玻璃背板负责层级，控件保持系统款。"
  snapPoints={[0.45, 0.9]}
>
  <SettingRow label="允许通知" control={<Switch checked onChange />} />
  <SettingRow label="声音提醒" control={<Switch checked onChange />} />
</GlassSheet>
```

What the existing `web/GlassSheet.tsx` already does: `vaul` for detents and dismiss, the
the `veil` surface drawn inline (no stylesheet dependency), a grabber, a scrim, and a scrollable
content area. `snapPoints={null}` gives a single-detent sheet that hugs its content.

Rules that are now frozen:

- Surface tier: `veil` when the sheet contains paragraphs or more than three rows; `dew` only for
  a short control-light sheet.
- Children are system controls. No nested glass.
- Two detents by default; three only for a genuine drawer.
- The trigger owns the open state today. A controlled `open` / `onOpenChange` pair is added only
  when a product needs to open a sheet programmatically.
- Reduced motion: not implemented yet. `GlassSheet` inherits Vaul's slide; the planned fix is an opacity-only open/close under `prefers-reduced-motion: reduce`, with no grabber bounce.
