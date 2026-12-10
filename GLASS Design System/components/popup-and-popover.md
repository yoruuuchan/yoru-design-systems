# Popups, Popovers & Accordions

**Treatment:** `veil` guardrail (`4 px` + tinted backing) · **Status:** production `web/GlassMorphPopup.tsx` (decoupled), upstream `bilalgursen/liquid-glass` reference in playground  
**Playground:** Materials → 全能水滴按钮库 (`bilalgursen/liquid-glass`) → **浮层三态生长**

## 1. Apple HIG

Source: <https://developer.apple.com/design/human-interface-guidelines/popovers> & <https://developer.apple.com/design/human-interface-guidelines/dialogs> (verified 2026-12-09)

- **Popovers** reveal transient options or configuration controls anchored directly to the element that summoned them; dismissing outside closes them without losing context.
- **Keep popovers concise.** Dense multi-step flows belong in sheets or full subviews, not sprawling nested popovers.
- **Contrast over complex canvases.** Popover and menu panels float above arbitrary underlying UI, requiring readable ink separation at all scroll offsets.

## 2. Apple UI Kit

| Property | Value (calibrated / our implementation) |
|---|---|
| Corner radius | `24–28 pt` on floating panels (`rounded-3xl`), concentric with inner rows (`rounded-2xl`) |
| Backing material | Dense-text overlay (`veil` tier in GLASS; `60%` tint + `10.25 px` calibrated frost in `bilal` Dialog/Popup) |
| Trigger gap / placement | Anchored on center or edge (`over="center" | "edge"`, `placement="top" | "bottom"`) |

## 3. Real Apple examples

- **Photos / Files Inspector & Filter Popovers** — grow cleanly from an icon capsule with crisp inner row separation.
- **Control Center Long-Press Modules** — morph smoothly from the compact tile footprint into expanded settings cards.
- **Counter-example:** Top-level primary app navigation never hides inside popovers; use `GlassTabBar`.

## 4. Material

GLASS tier: **`veil`** on the floating popup body; inner rows (`menuitem`, actions) use subtle flat highlights (`bg-current/10`), never a second nested glass lens.

- `dew` or `prism` (`0 px` blur) on dense multi-line popups makes text fight background imagery unless backed by heavy tint (`>= 74%`); `veil` (`4 px` blur + `18%` tint + crisp `1 px` rim) guarantees contrast cleanly.

## 5. Motion

| Morphology | Pattern | Target Use | Implementation |
|---|---|---|---|
| `stretch` | Neck stretches from anchor and snaps | `GlassSelect`, `GlassDropdownMenu` | `glass-popup.tsx` / `GlassMorphPopup.tsx` |
| `morph` | Unfolds around trigger + label reveal | `GlassPopover` | `glass-popup.tsx` / `GlassMorphPopup.tsx` |
| `grow` | Glass pours out of button corner | `GlassMenu` | `glass-popup.tsx` / `GlassMorphPopup.tsx` |
| `pills` / `tiles` | Independent pill growth vs sibling-parting accordions | `GlassAccordion` | `glass-accordion.tsx` |

See [`motion/popup-and-reel.md`](../motion/popup-and-reel.md) for curves and interruption rules.

## 6. Open-source references

| Repo | License | Source entry | What to take |
|---|---|---|---|
| [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass) | MIT | `glass-popup.tsx`, `glass-popover.tsx`, `glass-select.tsx`, `glass-dropdown-menu.tsx`, `glass-accordion.tsx`, `glass-dialog.tsx` | Unified SDF popup neck morph (`stretch`/`morph`/`grow`), pill & tile accordions, `inline` trap-focus dialog |
| [9und30/glassy-liquid](https://github.com/9und30/glassy-liquid) | MIT | `src/interaction/morph.ts` | Trigger-coupled glass continuity |

## 7. Our experiment

Playground tab: **浮层三态生长 (`StationPopupGrowth`)**.

- Side-by-side testing of `GlassSelect`, `GlassDropdownMenu`, `GlassPopover` (`over="edge"` + `spellLabel`), `GlassMenu` (`asChild` inside `GlassButtonGroup`), `GlassAccordion` (`pills` vs `tiles`), `GlassDialog` (`inline` modal trap), and our zero-`@ui-sdk` decoupled **`GlassMorphPopup`**.
- Verified in Android WebView & Chromium that WAAPI `linear(...)` spring easing eliminates `@property` fallback flickers on older WebKit/WebView engines.

## 8. Our component

```tsx
import { GlassMorphPopup } from '@glass-ds/GlassMorphPopup'

<GlassMorphPopup
  morphology="morph"      // 'stretch' | 'morph' | 'grow'
  tier="veil"
  theme="nocturne"
  trigger={<span>展开设置</span>}
>
  ...
</GlassMorphPopup>
```

- File: `web/GlassMorphPopup.tsx` (zero external headless/CSS-Houdini dependency; keyboard `Escape` + outside click + ARIA `aria-expanded`/`aria-controls` built in).
- For full multi-level cascading menus (`GlassMenu`) or `@ui-sdk` form selects (`GlassSelect`), pair directly with the vendored `bilalgursen/liquid-glass` primitives.
