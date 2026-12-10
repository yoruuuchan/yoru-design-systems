# Inertia Reel (3D Wheel Picker)

**Treatment:** `dew` frame + `prism` (`0 px`) central reading band · **Status:** production `web/GlassInertiaWheel.tsx`, upstream `glass-date-reel.tsx` in playground  
**Playground:** Materials → 全能水滴按钮库 (`bilalgursen/liquid-glass`) → **游走透镜与惯性**

## 1. Apple HIG

Source: <https://developer.apple.com/design/human-interface-guidelines/pickers> (verified 2026-12-09)

- **Definition.** Wheel pickers expose a predictable ordered set of values (dates, times, numeric presets) rotating vertically through a clear selection indicator.
- **Do not overuse.** Prefer pickers for moderate, familiar sequences (hours, minutes, optical tiers); long unindexed lists belong in searchable tables.

## 2. Apple UI Kit

| Property | Value (calibrated) |
|---|---|
| Row height | `36 pt` (`DATE_REEL.row = 36` in upstream; matching `GlassInertiaWheel` default) |
| Visible arc | `~5 rows` over `~20°` angular step per slot (`radius ~ 3.36 rows` / `0.56 * height`) |
| Selection indicator | Crisp horizontal pill / `prism` lens band highlighting the centered row |

## 3. Real Apple examples

- **Clock / Timer & Reminders** — cylindrical wheel columns with crisp highlighted center band and natural momentum coasting.
- **Camera Focal / Presets** — tactile flick-and-click slot wheels that lock cleanly on release.

## 4. Material

GLASS tier: **`dew`** outer housing + **`prism` (`0 px` zero-blur)** central reading band.

- Keeping the center band blur at `0 px` guarantees the active label reads at full acuity while curving smoothly along the cylindrical edge bevels.
- Distant rows above/below fade via `cos²(θ)` opacity + gentle `rotateX`, establishing cylindrical depth without smoky grey overlays.

## 5. Motion

| Stage | Physics | Source |
|---|---|---|
| Drag | `1:1` finger tracking inside range; `0.34×` rubber band past start/end | `GlassInertiaWheel.tsx` / `glass-date-reel.tsx` |
| Flick Coast | Exponential velocity decay (`v *= exp(-4.5 * dt)`) over sampled release velocity | `web/glass-physics.ts` (`stepExponentialCoast`) |
| Slot Settle | Closed-form spring (`ω = 26, ζ = 0.88`) locking cleanly onto nearest slot center | `stepClosedSpring` |
| Wheel / Keys | Trackpad wheel debounced snap + `ArrowUp` / `ArrowDown` single-step spring | Keyboard accessible `role="listbox"` |

See [`motion/popup-and-reel.md`](../motion/popup-and-reel.md) for full details.

## 6. Open-source references

| Repo | License | Source entry | What to take |
|---|---|---|---|
| [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass) | MIT | `glass-date-reel.tsx` | Measured `DATE_REEL` cylinder geometry, multi-column date/time segment synchronization |

## 7. Our experiment

Playground tab: **游走透镜与惯性 (`StationLensAndInertia`)**.

- Compares upstream ISO `GlassDateReel` (`@ui-sdk/date-input` / `time-input`) directly against decoupled generic `GlassInertiaWheel`.
- Verified `touch-action: none` on the wheel viewport prevents scroll hijacking on 393 px touch devices while keeping smooth 60/56 FPS inertia settles.

## 8. Our component

```tsx
import { GlassInertiaWheel } from '@glass-ds/GlassInertiaWheel'

<GlassInertiaWheel
  options={[
    { value: 'dew', label: 'Dew 日常', hint: '0px' },
    { value: 'prism', label: 'Prism 棱镜', hint: '0.75色散' },
    { value: 'veil', label: 'Veil 密文', hint: '4px' },
  ]}
  value={tier}
  onValueChange={setTier}
  theme="nocturne"
/>
```

- File: `web/GlassInertiaWheel.tsx` (`role="listbox"`, `role="option"`, `aria-activedescendant`, `touch-action: none`, `ArrowUp`/`ArrowDown` navigation, zero external dependencies).
