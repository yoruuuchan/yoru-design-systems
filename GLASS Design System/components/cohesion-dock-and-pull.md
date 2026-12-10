# Cohesive Dock, Magnetic Gel Pull & Transition Shell

**Treatment:** `dew` / `prism` (`0 px` optical lens) · **Status:** production `web/GlassCohesionBar.tsx`, `web/GlassMagneticPull.tsx`, `web/GlassTransitionShell.tsx`  
**Playground:** Materials → 全能水滴按钮库 → **创意交互与源码对比** & **汇聚与波纹转场**

## 1. Purpose & Synthesis

Combines `GLASS Design System` clear optical tiers (`dew`/`prism`/`veil`) and `WebGL2 <-> CSS` automatic degradation with `bilalgursen/liquid-glass`'s signature spatial physics:
1. **`GlassCohesionBar`** — dual-mode action toolbar / tab bar supporting both **`cohesion` (`< 6 px` SDF liquid bridge melting)** across clear/tinted buttons AND **`lens` (velocity-stretched travelling prism capsule)**.
2. **`GlassMagneticPull`** (plus `useLiquidPull` hook) — tactile rubber-band drag translation + **volume-preserving cross-section squeeze** (`scaleX = (1+kx)/sqrt(1+ky)`) + cursor-tracking rim glint highlight.
3. **`GlassTransitionShell`** — whole-container `lean` recession + directional optical sweep (`center | top | bottom | left | right`) with native WebGL2 View Transitions when supported and zero-flicker WAAPI `clipPath` + chromatic sheen fallback on Android WebView / Firefox.

## 2. Material & Layout Rules

- **`GlassCohesionBar` (`mode="cohesion"`):** Default `gapPx = 4` explicitly enters Bilal's `< 6 px` SDF merge radius so active/hovered pills form fluid bridges with neighbors; set `gapPx >= 8` when actions represent unrelated destructive/primary boundaries.
- **`GlassCohesionBar` (`mode="lens"`):** Enforces `whitespace-nowrap` and `overflow-x-auto max-w-full` so pill labels never wrap onto two lines inside `393 px` mobile viewports.
- **`GlassMagneticPull`:** Keeps `touch-action: none` on the drag target and computes optical rim glints cleanly in both WebGL2 and CSS modes.

## 3. Code Signatures

```tsx
import {
  GlassCohesionBar,
  GlassMagneticPull,
  GlassTransitionShell,
} from '@glass-ds'

// 1. Cohesive Toolbar / Travelling Lens Bar
<GlassCohesionBar
  mode="cohesion"       // 'cohesion' | 'lens'
  gapPx={4}             // <6px merges in WebGL2; >=8px separates
  tier="dew"
  items={items}
  value={active}
  onValueChange={setActive}
/>

// 2. Volume-Preserving Gel Pull Card / Inspector Loupe
<GlassMagneticPull tier="prism" maxPull={24} maxStretch={0.16}>
  Drag to test gel pull + specular rim
</GlassMagneticPull>

// 3. Responsive Lean & Optical Sweep Transition Shell
<GlassTransitionShell transitionKey={routeId} leaning={pending} from="center">
  <ScreenContent />
</GlassTransitionShell>
```

## 4. Verification Highlights

Verified across Desktop (`1440×900`, Hardware RTX 5090 ANGLE `97–120 FPS`, `8.3–10.3 ms`) and Android 15 WebView simulation (`393×852`, `V2405A wv Chrome/130`, `DPR 2.75`, 4× CPU throttle, `45–56 FPS`, `overflow_x: false`, zero console/page errors).
