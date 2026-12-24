---
name: glass-design
description: Build clear optical glass controls, surfaces and gestures with GLASS for React 19 and Android Compose. Use the dew, prism and veil tiers and the nocturne and daylight themes.
user-invocable: true
---

# GLASS Design System

Zero-blur optical clear glass for web (`React 19` + `WebGL2` / `CSS`) and Android (`Jetpack Compose` / `WebView`). Every visual parameter flows from a single source of truth ([`tokens/optics.json`](tokens/optics.json)).

## Quick Orientation (Agents & Engineers)

Read these in order depending on your task:
1. **Material rules & tiers:** [`guidance/glass-vs-system.md`](guidance/glass-vs-system.md) (`dew` `0 px`, `prism` `0 px`, `veil` `4 px` guardrail, when to keep controls solid).
2. **React 19 components & optical backend:** [`web/README.md`](web/README.md) & [`web/index.ts`](web/index.ts) (`GlassOpticalProvider`, `GlassSurface`, `GlassMagneticPull`, `GlassCohesionBar`, `GlassMorphPopup`, `GlassInertiaWheel`, `GlassTransitionShell`, plus classic controls).
3. **Motion physics & interaction contracts:** [`motion/README.md`](motion/README.md) (`spring.md`, `drag.md`, `morph.md`, `cohesion-and-droplet.md`, `popup-and-reel.md`, `page-gather-and-sweep.md`).
4. **Component dossiers & HIG ground truth:** [`components/README.md`](components/README.md) & [`references/apple/component-index.md`](references/apple/component-index.md).
5. **Key reference implementations:** [`references/open-source/INDEX.md`](references/open-source/INDEX.md) — anchored by **`bilalgursen/liquid-glass`** (WebGL2 SDF / DOM snapshot / UBO controls / Distortion Waves, MIT) alongside `Kyant0/AndroidLiquidGlass` (Compose AGSL) and `9und30/glassy-liquid`.

In the showcase, pass a single high-contrast shape behind the lens rim to reveal refraction. Place small measurements on a quiet tint. Skip crosshairs and extra rings that compete with the optical edge.

## Six Non-Negotiable Rules

1. **GLASS owns the material:** `dew` and `prism` stay at **`0 px` backdrop blur**; never substitute frosted blur where clear refraction belongs.
2. **Use `veil` strictly for legibility:** Only `4 px` light veil with tinted backing when dense multi-paragraph text or arbitrary menus float over photography.
3. **Never stack two heavy glass lenses:** Pair one glass carrier with tinted/solid inner rows, or use intentional inner tint contrast.
4. **Single-source tokens:** Optical parameters originate in `tokens/optics.json` (`web/optics.ts`, `android/GlassTokens.kt`).
5. **Progressive mobile & WebView safety:** Probe GPU/SVG/ViewTransitions via `web/glass-capabilities.ts`; cap WebView DPR (`<= 1.5`), downgrade software rasterizers cleanly, set `touch-action: none` on draggable lenses/reels.
6. **Accessible motion:** Honor `prefers-reduced-motion` (replace physics/waves with short opacity cross-fade) and keep keyboard/screen-reader paths intact.
