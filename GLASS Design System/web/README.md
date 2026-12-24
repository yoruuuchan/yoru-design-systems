# GLASS — Web React 19 Package (`web/`)

Portable, zero-blur-by-default optical primitives for React 19 applications (`dew` / `prism` / `veil`, `nocturne` / `daylight`).

## Architecture: Decoupled Optical Backend

Every component in `web/` separates **interaction & accessibility semantics** from the **optical rendering backend**:

1. **WebGL2 Refraction Engine (`GlassOpticalProvider` / `registerGlassEngine`)**: Register any compatible engine layer (for example [`bilalgursen/liquid-glass`](https://github.com/bilalgursen/liquid-glass) `GlassLayer` via `BilalEngineBridge`) once at app startup. `<GlassSurface>` and higher-order primitives automatically render curved bezel/edge/radial refraction, `drawAround` rim mirrors, `< 6 px` SDF cohesion, droplets, and rubber-band gel pull.
2. **Adaptive Capability & Android WebView Guardrail (`glass-capabilities.ts`)**: `detectGlassCapabilities()` probes WebGL2, GPU renderer (`SwiftShader` / `llvmpipe` detection), `EXT_color_buffer_float`, `document.startViewTransition`, `CSS.registerProperty`, SVG Canvas2D taint readback, coarse touch pointers, and `isAndroidWebView` UA/DPR (`recommendedDprCap <= 1.5`). Software rasterizers or `prefers-reduced-transparency` downgrade gracefully to CSS `glassSurface()` (`backend="css"`).
3. **Zero-Config CSS Optical Fallback (`glass-surfaces.ts`)**: If no WebGL2 engine is registered, `<GlassSurface>` renders canonical `dew` (`0 px`), `prism` (`0 px`), or `veil` (`4 px`) CSS surfaces + specular rim borders with zero broken imports (no hardcoded `@/components/liquid-glass` path).

## Quick Start

Copy `web/` into your app, then import its `index.ts` by relative path or map the `@glass-ds` alias below to it.
The full entry point expects `react` and `react-dom` 19, `motion`, `vaul` and `@number-flow/react`.
To try the CSS fallback, render `GlassSurface` directly. The provider example assumes an engine adapter supplied by the host.

```tsx
import {
  GlassOpticalProvider,
  GlassSurface,
  GlassMagneticPull,
  GlassCohesionBar,
  GlassMorphPopup,
  GlassInertiaWheel,
  GlassTransitionShell,
} from '@glass-ds'

// Optional: bind bilalgursen/liquid-glass once at app root
<GlassOpticalProvider engine={bilalGlassEngineAdapter} backend="auto">
  <GlassSurface tier="prism" theme="nocturne" live pull className="rounded-3xl p-5">
    Zero-blur refracting prism surface
  </GlassSurface>
</GlassOpticalProvider>
```

## Module Index

| File | Role |
|---|---|
| `index.ts` | Unified barrel export for all React 19 primitives, hooks, physics & capabilities |
| `optics.ts` | Single-source optical presets bridging `tokens/optics.json` to Bilal / liquidGL / Android specs |
| `glass-capabilities.ts` | Browser, WebGL2, GPU, SVG-taint & Android WebView runtime capability detector + `useGlassCapabilities` |
| `glass-physics.ts` | Closed-form damped springs (`stepClosedSpring`), volume-preserving pull (`computeGelDeformation`), `< 6 px` cohesion curve, exponential reel coast & WAAPI `linear()` springs |
| `glass-engine.tsx` | `GlassOpticalProvider`, `registerGlassEngine`, `useGlassOptical`, `useGlassFrameTelemetry` FPS/P95 monitor |
| `GlassSurface.tsx` | Core adaptive optical surface (`dew` / `prism` / `veil`, `auto` / `webgl2` / `css`, live optics overrides) |
| `GlassMagneticPull.tsx` | Volume-preserving gel drag + cursor specular highlight + `useLiquidPull` hook (`touch-action: none`) |
| `GlassCohesionBar.tsx` | Dual-mode toolbar/tablist (`mode="cohesion"` `< 6 px` SDF merge vs `mode="lens"` travelling prism pill) |
| `GlassMorphPopup.tsx` | Standalone React 19 popup supporting `stretch`, `morph`, `grow` via WAAPI (`veil` tier default) |
| `GlassInertiaWheel.tsx` | 3D cylindrical inertia reel (`e^-friction*t` flick, spring lock, `0 px` `prism` center reading band) |
| `GlassTransitionShell.tsx` | Page lean + optical directional wave transition with automatic WAAPI WebView fallback |
| `GlassButton.tsx` | Accessible `<button>` with `filled` / `tinted` / `plain` / `destructive` roles and squash physics |
| `GlassSwitch.tsx` | `UISwitch`-calibrated 51×31 pt toggle with drag/flick velocity & transient lens highlight |
| `GlassSlider.tsx` | Precision slider with 1:1 finger tracking, optional magnetic ends & transient thumb lens |
| `GlassSegmented.tsx` | `dew` track + `prism` travelling pill segmented control |
| `GlassTabBar.tsx` | Floating capsule or bottom bar navigation (`dew` / `prism`) |
| `GlassToolbar.tsx` | Three-zone toolbar (`dew` / `veil`) with concentric actions |
| `GlassSearchField.tsx` | High-legibility search field with clear button & Escape handling |
| `GlassMenu.tsx` | `veil` context/action menu (`menuitem`, keyboard loop, focus return) |
| `GlassSheet.tsx` | Two-detent `veil` bottom sheet (`vaul` grabber + scrim) |
| `GlassNumber.tsx` | `Geist Mono` tabular numeric roller (`@number-flow/react`) |
| `Magnetic.tsx` / `TextMorph.tsx` | Pointer magnetic wrapper & character-level spring text morph |
| `glass-surfaces.ts` / `glass-controls.ts` | Framework-agnostic inline style & contrast helpers |
