---
name: glass-design
description: Use this skill to generate well-branded interfaces and assets for GLASS — a zero-blur optical clear-glass and crisp-spring motion design system for Web (React 19 + Tailwind v4 / vanilla HTML) and Android native (Jetpack Compose). Covers optical clear tiers (dew, prism, veil), nocturne (dark) and daylight (light) themes, iOS-crisp spring physics, approved motion/gesture primitives, and real-time gyroscope highlight specs.
user-invocable: true
---

Read `README.md` first — it defines the material philosophy, optical tiers, readability guardrails, motion physics, and platform engine contracts. Then inspect the relevant directories:

- `styles.css` — single CSS entry importing every file in `tokens/`.
- `tokens/` — colors (`nocturne` dark default + `[data-theme="daylight"]`), self-hosted fonts (`fonts/`), typography, spacing, radii, shadows, optical glass fallback tokens, motion tokens, and `optics.json` (single cross-platform source of truth).
- `web/` — production React 19 + Tailwind v4 + Motion primitives (`optics.ts`, `GlassSurface.tsx`, `Magnetic.tsx`, `TextMorph.tsx`, `GlassNumber.tsx`, `GlassSheet.tsx`) backed by `bilalgursen/liquid-glass` (or `naughtyduk/liquidGL` for vanilla HTML pages).
- `android/` — production Android 13+/15 Jetpack Compose tokens, gyroscope tilt highlight driver, and glass modifiers (`GlassTokens.kt`, `GyroHighlight.kt`, `GlassModifiers.kt`) backed by `Kyant0/AndroidLiquidGlass` (`io.github.kyant0:backdrop:2.0.2`).
- `foundations/` — standalone HTML specimen cards (`glass-tiers.html`, `motion-and-type.html`) with live WebGPU/WebGL refraction via `assets/vendor/liquidGL.js`.
- `ui_kits/showcase/index.html` — working click-through clear-glass screen with live `?theme=daylight` toggle.

## When to pick GLASS (and when not to)

- **Pick GLASS** for interfaces that float over vivid photography, real-time camera viewfinders, album art, atmospheric gradients, or live motion — mobile apps, companion tools, creative players, personal worlds, floating HUDs, and interactive cards where **zero-blur optical refraction** is the hero.
- **Do NOT pick GLASS** for long-form writing editors, dense admin tables, or flat single-color enterprise forms (use `yoru-and-akari Console`, `KUNLUN`, or `PAPER`). If you want bright summer-poster frosted glass, use `Aozora 青空` instead.

## Five non-negotiable rules

1. **Zero blur by default — never regress into heavy frosted glass.** `dew` and `prism` both run at `blur = 0px / 0dp`. Clarity is established by curved edge refraction, bevel thickness, chromatic dispersion, and specular rim lighting — not a milky `blur(24px)` fog.
2. **Every glass surface must have something real to refract.** Never place `dew` or `prism` on a flat uniform grey/white slab. Always anchor glass over photography, sky/light columns, live camera frames, album artwork, or rich typography.
3. **Protect legibility without turning milky.** Because `blur = 0`, pair foreground ink with adaptive contrast (`--ink-1` + `--ink-shadow` on dark `nocturne` scenes; dark slate `--ink-1` + crisp white top rim on bright `daylight` scenes). Reserve `veil` (subtle translucent backing, still refracting edges) strictly for multi-paragraph modals and bottom sheets.
4. **Apple-crisp, interruptible spring physics.** Default motion is `stiffness = 380, damping = 28, mass = 0.85` (Compose: `dampingRatio = 0.72f, stiffness = 380f`). Every drag or layout transition must be interruptible mid-flight. On mobile, support free drag with rubber-band edge resistance — do NOT force corner snapping unless explicitly requested.
5. **No decorative clutter & self-hosted fonts.** Never add decorative short bars above titles, meaningless `01` labels, corner micro-captions, or emoji in UI chrome. Always bundle `fonts/` (`Geist` + `Geist Mono` + `Noto Sans SC`) so Chinese and Latin never fall back to OS fonts.
