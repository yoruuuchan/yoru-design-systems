# Toolbar

**Verdict:** `glass-container` · **Status:** production `web/GlassToolbar.tsx`, preview in playground
**Playground:** Components → 第二批预览

## 1. Apple HIG

Source: <https://developer.apple.com/design/human-interface-guidelines/toolbars> (verified 2026-12-09)

- **Definition.** "A toolbar provides convenient access to frequently used commands, controls,
  navigation, and search"; it "consists of one or more sets of controls arranged horizontally along
  the top or bottom edge of the view, grouped into logical sections."
- **Three zones.** Leading holds navigation (back/forward, sidebar toggle, title, document menu) and
  "items on the toolbar's leading edge aren't customizable." Center holds common controls and may
  collapse into the system overflow menu. Trailing holds important items and "remain visible at all
  window sizes."
- **One primary action.** "Use the `.prominent` style for key actions such as Done or Submit… Only
  specify one primary action, and put it on the trailing side of the toolbar."
- **Overflow is the system's job.** "The system automatically adds an overflow menu in macOS or
  iPadOS when items no longer fit. Don't add an overflow menu manually."
- **Concentric corners.** "standard buttons, text fields, headers, and footers have corner radii that
  are concentric with bar corners… ensure that its corner radius is also concentric."
- **Don't rely on a background.** "Reduce the use of toolbar backgrounds and tinted controls… use a
  ScrollEdgeEffectStyle when necessary to distinguish the toolbar area from the content area."
- **Labels.** "don't use a text label that says *Back* or *Close*" — use the symbol alone; "keep the
  title under 15 characters long."

## 2. Apple UI Kit

Calibrated against the iOS 27 kit; Apple publishes no bar-height table.

| Property | Value (calibrated / our implementation) |
|---|---|
| Bar height | 44–52 pt depending on context; ours 52 (touch-friendly, matches iOS 26 look) |
| Item hit area | ≥44 × 44 pt (HIG Accessibility); our item is 36 visually inside a 44 target |
| Title | 16–17 pt semibold, single line, truncated |
| Item icons | 20 pt; glyph-only for back/close/share, text for Cancel/Done |
| Glass | the bar surface only; items are tinted or filled |
| Corner radius | items share the bar's curvature (concentric), not an arbitrary value |

## 3. Real Apple examples

- **Photos** — back chevron, centred title, "Select" on the trailing edge; scrolling pushes the bar
  into its inline state.
- **Notes** — a single prominent Done on the trailing edge while editing; nothing else competes.
- **Safari** — bottom toolbar with back / forward / share / tabs; the toolbar is glass over the page.
- Counter-example: **Settings** has no toolbar at all. It is a single hierarchy; a toolbar would add
  a second navigation model for no gain.

## 4. Material

GLASS tier: `dew` on the bar, `veil` when labels sit directly on busy photography.

- The bar is the glass. Buttons inside are tinted or filled; never a second lens.
- Over a flat page, use the `solid` variant instead — glass with nothing behind it looks like grey
  plastic.
- Prefer the scroll-edge effect over a solid fill: content stays visible at the boundary.
- One `prominent` item per bar, on the trailing side.

## 5. Motion

| Stage | Behaviour | Reference |
|---|---|---|
| Scroll | the bar stays; content scrolls underneath (scroll-edge blur keeps separation) | HIG Layout |
| Title change | cross-fade the title, do not slide it | 180 ms opacity |
| Press on item | squash, never a second material | `press 0.22 s / bounce 0.18` |
| Overflow | items disappear into the system menu; the bar never reflows while the user watches | platform behaviour |

Reduced motion: title changes instantly, press feedback becomes opacity only.

## 6. Open-source references

| Repo | License | Source entry | What to take |
|---|---|---|---|
| [9und30/glassy-liquid](https://github.com/9und30/glassy-liquid) | MIT | `src/components/toolbar.ts` | Groups, spacers and the glass bar as one surface |
| [tweeedlex/react-magic-ui](https://github.com/tweeedlex/react-magic-ui) | MIT | `src/components/topbar/Topbar.tsx` | `Brand` / `Section` / `Actions` composition and the one-prominent-action rule |
| [lemuayala/glass-ui](https://github.com/lemuayala/glass-ui) | MIT | `packages/core/src/variants.ts` (`glass-navbar`) | Bar appearance exposed as presets rather than ad-hoc props |
| [jaydickinson/free-gsap-effects](https://github.com/jaydickinson/free-gsap-effects) | MIT (snippets) | `accordion-sidebar-nav/` | Disclosure behaviour when a sidebar replaces the toolbar |

## 7. Our experiment

Playground page: **Components → 第二批预览 → 工具栏**.

- Glass bar (default) and solid bar side by side on the same backdrop.
- Leading back, centered title, one prominent Done.
- What the experiment proved: the bar needs a faint tint over vivid content (rgba 0.45–0.55), or the
  title fights the background; solid bars still win on flat pages.

## 8. Our component

```tsx
<GlassToolbar
  title="照片"
  variant="glass"                 // "glass" | "solid"
  tone="dark"
  leading={<GlassToolbarButton icon={<ChevronLeft />} aria-label="返回" />}
  trailing={
    <>
      <GlassToolbarButton icon={<Share />} aria-label="分享" />
      <GlassToolbarButton variant="prominent">完成</GlassToolbarButton>
    </>
  }
/>
```

- Files: `web/GlassToolbar.tsx`, with `GlassToolbarButton` in the same file.
- `role="toolbar"`; items are real buttons with 36 pt visuals inside a 44 pt hit area.
- One prominent action, trailing. Leading is navigation, never customization.
- The bar is the only glass element.
- Reduced motion: instant title change; press feedback only.

**Status:** production component since 2026-12-09.
