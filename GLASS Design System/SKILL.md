---
name: glass-design
description: Use this skill to generate well-branded interfaces and assets for GLASS — a zero-blur optical clear-glass and crisp-spring motion design system for Web (React 19 + Tailwind v4 / vanilla HTML) and Android native (Jetpack Compose). Covers optical clear tiers (dew, prism, veil), nocturne (dark) and daylight (light) themes, iOS-crisp spring physics, approved motion/gesture primitives, and real-time gyroscope highlight specs.
user-invocable: true
---

Read `README.md` first — it defines the material philosophy, optical tiers, readability guardrails, motion physics, and platform engine contracts. Then inspect the relevant directories:

- `styles.css` — single CSS entry importing every file in `tokens/`.
- `tokens/` — colors (`nocturne` dark default + `[data-theme="daylight"]`), self-hosted fonts (`fonts/`), typography, spacing, radii, shadows, optical glass fallback tokens, motion tokens, and `optics.json` (single cross-platform source of truth).
- `web/` — production React 19 + Tailwind v4 + Motion primitives. Controls: `GlassSwitch`, `GlassSlider`, `GlassSegmented`, `GlassTabBar`, `GlassToolbar`, `GlassSearchField`, `GlassButton`, `GlassMenu` — all `dew`/`prism` lenses with states painted inside the lens; Apple supplies only the interaction. Surfaces and motion: `optics.ts`, `GlassSurface.tsx`, `GlassSheet.tsx`, `Magnetic.tsx`, `TextMorph.tsx`, `GlassNumber.tsx`, backed by `bilalgursen/liquid-glass` (or `naughtyduk/liquidGL` for vanilla HTML pages).
- `android/` — production Android 13+/15 Jetpack Compose tokens, gyroscope tilt highlight driver, and glass modifiers (`GlassTokens.kt`, `GyroHighlight.kt`, `GlassModifiers.kt`) backed by `Kyant0/AndroidLiquidGlass` (`io.github.kyant0:backdrop:2.0.2`).
- `foundations/` — standalone HTML specimen cards (`glass-tiers.html`, `motion-and-type.html`) with live WebGPU/WebGL refraction via `assets/vendor/liquidGL.js`.
- `ui_kits/showcase/index.html` — working click-through clear-glass screen with live `?theme=daylight` toggle.
- `references/` — the evidence base. `apple/hig.md` (what the HIG says about each control, plus the glass-layer and motion rules), `apple/design-resources.md` (kits, SF Symbols, the no-SF-Pro-on-the-web constraint, what Apple does not publish), `apple/component-index.md` (component → HIG → kit → verdict), `open-source/INDEX.md` (port-priority repositories with license and source entry points).
- `components/` — component dossiers, eight fixed sections each (HIG, UI kit, real examples, material, motion, open-source references, our experiment, our component). Apple fills the behaviour sections; the GLASS material sections stay authoritative. Read the dossier before building or reviewing a control.
- `motion/` — behaviour patterns (spring, drag, snap, morph, press feedback), each written as trigger → response → settle → cancellation → accessibility → implementation → references → anti-patterns, sharing one named spring set.
- `guidance/glass-vs-system.md` — where glass belongs and where the control must stay solid, with the decision procedure and worked examples.

## When to pick GLASS (and when not to)

- **Pick GLASS** for interfaces that float over vivid photography, real-time camera viewfinders, album art, atmospheric gradients, or live motion — mobile apps, companion tools, creative players, personal worlds, floating HUDs, and interactive cards where **zero-blur optical refraction** is the hero.
- **Do NOT pick GLASS** for long-form writing editors, dense admin tables, or flat single-color enterprise forms (use `yoru-and-akari Console`, `KUNLUN`, or `PAPER`). If you want bright summer-poster frosted glass, use `Aozora 青空` instead.

## Six non-negotiable rules

1. **Zero blur by default — never regress into heavy frosted glass.** `dew` and `prism` both run at `blur = 0px / 0dp`. Clarity is established by curved edge refraction, bevel thickness, chromatic dispersion, and specular rim lighting — not a milky `blur(24px)` fog.
2. **Every glass surface must have something real to refract.** Never place `dew` or `prism` on a flat uniform grey/white slab. Always anchor glass over photography, sky/light columns, live camera frames, album artwork, or rich typography.
3. **Protect legibility without turning milky.** Because `blur = 0`, pair foreground ink with adaptive contrast (`--ink-1` + `--ink-shadow` on dark `nocturne` scenes; dark slate `--ink-1` + crisp white top rim on bright `daylight` scenes). Reserve `veil` (subtle translucent backing, still refracting edges) strictly for multi-paragraph modals and bottom sheets.
4. **Apple-crisp, interruptible spring physics.** Default motion is `stiffness = 380, damping = 28, mass = 0.85` (Compose: `dampingRatio = 0.72f, stiffness = 380f`). Every drag or layout transition must be interruptible mid-flight. On mobile, support free drag with rubber-band edge resistance — do NOT force corner snapping unless explicitly requested.
5. **No decorative clutter & self-hosted fonts.** Never add decorative short bars above titles, meaningless `01` labels, corner micro-captions, or emoji in UI chrome. Always bundle `fonts/` (`Geist` + `Geist Mono` + `Noto Sans SC`) so Chinese and Latin never fall back to OS fonts. Never ship SF Pro as a webfont or SF Symbols as assets — Apple's licences forbid web distribution (see `references/apple/design-resources.md`); Lucide is the approved icon set.
6. **GLASS material first, Apple behaviour second.** Material, opacity, refraction, dispersion, rim, glass coverage and visual hierarchy are decided by `tokens/` and `guidance/glass-vs-system.md` — never by "what Apple would do". Apple HIG is a reference for interaction only: springs, drag, snap, rubber-band, press feedback, interruptibility, layout transitions, hit targets and accessibility. Controls may be glass; keep the state legible with an inner tint layer inside the lens, not by replacing the lens with flat system chrome. `dew` and `prism` never regress to a hand-written `blur()`; `veil` is only for dense text.
