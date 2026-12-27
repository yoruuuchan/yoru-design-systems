# Open-source references

Repositories worth reading or porting. Every entry records the same fields so a future
research pass can compare them without re-reading the repo.

**Field contract** — Repository · Live Demo · License · Framework · Dependencies ·
Components · Motion · Glass Technique · Worth studying · Apple pattern · Source entry.

Facts verified 2026-12-09 against GitHub API, raw source, npm registry and the live demo hosts.
Perf figures quoted by an author are labelled as author claims.

## Port priority

| Priority | Repository | What it is for |
|---|---|---|
| 1 | [bilalgursen/liquid-glass](#1-bilalgursenliquid-glass) | Primary WebGL2 optical reference implementation — multi-layer SDF refraction, cohesion/budding drops, closed-form springs, 3D reel & Distortion Waves |
| 2 | [9und30/glassy-liquid](#2-9und30glassy-liquid) | Material physics and the named spring vocabulary — the reference for *how glass moves* |
| 3 | [tweeedlex/react-magic-ui](#3-tweeedlexreact-magic-ui) | React component architecture, portable SVG rim lens (`lens.ts`), glass-nesting policy |
| 4 | [lemuayala/glass-ui](#4-lemuayalaglass-ui) | Playground product shape: one option schema → component + code + presets + agent handoff |
| 5 | [jaydickinson/free-gsap-effects](#5-jaydickinsonfree-gsap-effects) | Interaction choreography and concise agent-brief format |
| Ref | [Duoasa/Liquid-Glass-Design-Spec](#6-duoasaliquid-glass-design-spec) | Design-principles & macOS native reference (flatness/spacing hierarchy, concentric radii, feathered dark scrim, 3-phase morph) — not a Web/Android implementation source |

---

## 1. bilalgursen/liquid-glass

| Field | Value |
|---|---|
| Repository | https://github.com/bilalgursen/liquid-glass (synced to upstream `476bd84`, 2026-12-09) |
| Live Demo | https://liquidglass.onemorethink.dev/docs · Agent index: `https://liquidglass.onemorethink.dev/llms-full.txt` · Skill: `npx skills add bilalgursen/liquid-glass` |
| License | MIT (plus vendored MIT *Distortion Waves* model/renderer by Jakub Antalik) |
| Framework | React 19 + Tailwind CSS v4 + WebGL2 + Canvas2D + Chrome View Transitions + `@ui-sdk/core` / `@ui-sdk/react` |
| Components | `GlassLayer`, `GlassCard`, `GlassBadge`, `GlassButton`, `GlassActionButton`, `GlassButtonGroup`, `GlassTabs` (horizontal & vertical drag), `GlassLens`, `GlassPopup` (`stretch` / `morph` / `grow`), `GlassSelect`, `GlassDropdownMenu`, `GlassPopover`, `GlassMenu`, `GlassAccordion` (`pills` & `tiles`), `GlassDialog`, `GlassSearch`, `GlassInput` (+ Lué error pill), `GlassDateReel`, `GlassSlideToConfirm`, `GlassToaster`, `Switch`, `RangeSlider`, `Checkbox`, `gatherPage`/`leanPage`, `sweepPage`/`pullPage` |
| Motion | Closed-form analytical damped oscillator `stepSpring` in `engine.ts`; asymmetric `rubberBand` + volume-preserving stretch `(1+kx)/sqrt(1+ky)` (`PULL`); `COHESION` (`uNear[4]` < 6 px SDF merge across clear/tinted boundaries); `BUD` chain droplets (`uDrops[4]`); `GlassDateReel` exponential flick (`v * e^-3t`); `HAZE` multi-layer scroll backdrop mask |
| Glass technique | **Four distinct pipelines:** **(1)** Shared WebGL2 `engine.ts` + `dom-snapshot.ts` drawing DOM backgrounds + rim mirrors (`drawAround`) via `bezel` (Glisse), `edge`, and `radial` optics with `FROST_PASS` mipmap blur and scissor clipping; **(2)** UBO + Dual Canvas2D `controls/glass/runtime.ts` (`Switch`, `RangeSlider` `lensScale`, `Checkbox` — zero DOM snapshot overhead); **(3)** Full-screen `glass-gather.ts` (`gatherPage` / `leanPage`); **(4)** `glass-sweep.ts` + `glass-wave-renderer.ts` (Distortion Waves in OKLab + View Transitions, auto band fallback) |
| Decoupling in GLASS | Decoupled inside [`web/`](../../web/README.md) via `glass-engine.tsx` (`GlassOpticalProvider`), `GlassSurface.tsx` (CSS auto fallback), `glass-capabilities.ts` (SwiftShader / `isAndroidWebView` / SVG taint probe), and UI-SDK-free React 19 primitives (`GlassMagneticPull`, `GlassCohesionBar`, `GlassMorphPopup`, `GlassInertiaWheel`, `GlassTransitionShell`) |
| Known limits & WebView notes | ① `dom-snapshot.ts` ignores `box-shadow`, `::before`/`::after`, `conic-gradient`, CSS `rotate()` transforms, and `mask` (CORS images need clean headers; some WebViews taint SVG data-URI readback). ② `sweepPage` skips when `document.startViewTransition` is absent (`GlassTransitionShell` adds WAAPI fallback). ③ Mobile/Android WebView benchmarked at 45–56 FPS under `393×852`, `DPR 2.75`, 4× CPU throttle (`V2405A wv`), and 97–120 FPS on desktop RTX 5090 hardware GPU |
| Source entry | `repos/bilalgursen-liquid-glass/src/components/liquid-glass/` (`engine.ts`, `dom-snapshot.ts`, `glass-layer.tsx`, `glass-popup.tsx`, `glass-date-reel.tsx`, `glass-gather.ts`, `glass-sweep.ts`, `controls/glass/runtime.ts`); live workbench in `glass-lab/web/src/components/liquid-glass-lab/` |

## 2. 9und30/glassy-liquid

| Field | Value |
|---|---|
| Repository | https://github.com/9und30/glassy-liquid · 26★ · TypeScript · created 2026-10-17 |
| Version | `v0.1.0` (2026-10-18), npm `glassy-liquid@0.1.0` — single release, pre-1.0 |
| Live Demo | https://9und30.github.io/glassy-liquid/ (`/components.html`, `/playground.html`, `/theming.html`, `/accessibility.html`, `/browser-support.html`) |
| Docs for agents | `llms.txt` and `llms-full.txt` on the docs host (generated) |
| License | MIT (Copyright 2026 thirtynine) |
| Framework | Web Components (19 custom elements) + generated React 18/19, Vue 3, Svelte 4/5 bindings |
| Dependencies | **None at runtime.** Optional peers: `react >=18`, `vue ^3.3`, `svelte ^4||^5`. CDN bundle 36 kB gzip (author claim) |
| Components | `glass-scene`, `glass-surface`, `glass-button`, `glass-switch`, `glass-slider`, `glass-tab-bar`+`glass-tab`, `glass-segmented`+`glass-segment`, `glass-menu`+`glass-menu-item`+`-separator`+`-label`, `glass-toolbar`, `glass-group`, `glass-spacer`, `glass-search`, `glass-sheet`, `glass-progressive-blur` |
| Motion | Hand-written **analytic damped springs parameterised like SwiftUI** (`duration` + `bounce`), closed-form, retargetable mid-flight with velocity preserved. Named springs: `press 0.22/0.18`, `release 0.5/0.38`, `morph 0.46/0.2`, `layout`, `track 0.16/0`, `snap 0.42/0.24`, `toggle 0.36/0.26`. `rubberBand()` for iOS overscroll. One shared ticker that sleeps when idle |
| Glass technique | **Snell's-law ray trace through a curved rim** (`ior 1.5`, thickness, float 0.55; profiles `squircle\|convex\|lip\|flat`) reduced once to a 256-sample displacement LUT; flat centre = zero displacement. Four renderers: `backdrop` (Chromium `backdrop-filter: blur() url(#svg) saturate()` with a cached nine-slice `feImage → feDisplacementMap → feComponentTransfer`), `scene-gl` (WebKit/Firefox, shared WebGL context), `scene-dom` (filtered content layer), `css` (calibrated frost fallback). Materials `regular\|clear × light\|dark` as numeric specs |
| Worth studying | ① `optics.ts` + the LUT and nine-slice caching — the only physical model in this list. ② The spring table: eight named springs *are* a material voice; copy the names, not just the numbers. ③ Numeric material specs including fallback and reduced-transparency solids. ④ One binding-spec table generating React/Vue/Svelte with a parity test. ⑤ `glass-progressive-blur`: six stacked bands, cheap, already useful |
| Apple pattern | Liquid Glass `regular`/`clear`; tab bar on glass; segmented lens; toolbar groups; sheet detents + grabber; pull-down menus with `menuitemcheckbox`; search field; scroll-edge effect; switch/slider with a magnifying thumb; `prefers-reduced-transparency` → opaque solid |
| Source entry | `src/core/optics.ts` · `src/core/maps.ts` · `src/core/spring.ts` · `src/core/shape.ts` · `src/engine/materials.ts` · `src/engine/svg-filter.ts` · `src/engine/surface.ts` · `src/scene/gl.ts` · `src/scene/dom.ts` · `src/interaction/press.ts` · `thumb.ts` · `morph.ts` · `src/components/switch.ts` · `src/bindings/specs.ts` · `src/react/index.ts` |
| Take / avoid | **Take** the physics, the spring vocabulary, the numeric material specs, the codegen idea. **Avoid** the four-renderer matrix wholesale: split it into a Chromium `backdrop` default plus an opt-in `<glass-scene>` tier for media-backed screens. `url()` in `backdrop-filter` is Chromium-only; the DOM-filter path is CPU-bound in WebKit. The project does not accept external PRs — port, do not depend |

## 3. tweeedlex/react-magic-ui

| Field | Value |
|---|---|
| Repository | https://github.com/tweeedlex/react-magic-ui · 34★ · TypeScript · created 2025-11-01 |
| Version | no GitHub release; npm `react-magic-ui@1.1.1` (2026-11-09) |
| Live Demo | https://react-magic-ui-demo.netlify.app/ · Storybook https://react-magic-ui-docs.netlify.app/ |
| License | MIT (GitHub's detector says NOASSERTION; the LICENSE file is plain MIT) |
| Framework | React 18/19, ESM+CJS, **plain CSS** (no Tailwind required), `"use client"` bundle |
| Dependencies | `@fontsource-variable/inter`, `clsx`; peer `react >=18`, `react-dom >=18` |
| Components | `Button`, `Badge`, `Card`, `Input`, `Switch`, `Checkbox`, `Slider`, `Select`, `Tabs` (`List/Trigger/Content`), `Modal`, `Toast`, `Topbar`, `Sidebar`, `GlassText`, `Glass` |
| Motion | No animation library: CSS transitions on registered `@property` custom properties with one bouncy curve `cubic-bezier(.32,1.42,.52,1)`. Press lights up from the touch point (`--rmu-px/--rmu-py`); switch knob drags with pointer capture, **widens by 8px while held**, settles past halfway, suppresses the click after a drag; thumbs become clear-glass bubbles while held; Select panel grows out of its trigger; everything disabled under `prefers-reduced-motion` |
| Glass technique | `.rmu-glass` = tint + `backdrop-filter: blur(2px) saturate(180%) brightness(...)` + edge `box-shadow` + ink. The **rim lens** (`src/core/lens.ts`) canvas-draws a rounded-rect SDF displacement map into 4 corner tiles + 4 one-pixel strips, emits them as `feImage` PNG tiles merged over an `feFlood` middle, then runs three `feDisplacementMap` passes (scale ×(1±0.15)) + `feColorMatrix` + `feBlend screen` for chromatic split. Gated by Chromium UA + `CSS.supports("backdrop-filter","url(#a)")`, skipped under 32px |
| Worth studying | ① `lens.ts` — 285 dependency-free lines that give any design system a real rim lens through one CSS variable. ② `GlassDepthContext` auto-degrading nested glass to an "inner layer" — the cleanest expression of Apple's "don't stack glass" rule. ③ `material: glass\|frosted` so text panels never get the lens. ④ The 8px thumb-widen drag detail. ⑤ `llms.txt` as machine-readable design policy |
| Apple pattern | iOS 26 control set and its *policy*: one prominent action per bar, red = destructive role only, status colours only in toasts, switches green when on, badges as counts; Topbar/Sidebar (macOS/iPadOS bars); modal sheets; GlassText (lock-screen clock) |
| Source entry | `src/core/lens.ts` · `src/components/glass/Glass.tsx` + `glass.css` · `src/components/switch/Switch.tsx` + `switch.css` · `src/core/portal.ts` · `src/core/scroll-lock.ts` · `src/core/classes.ts` · `llms.txt` |
| Take / avoid | **Take** `lens.ts`, the glass-depth nesting model, the thumb-widen detail, and the nine rules. **Avoid** the `blur(2px)` look as a material system: the tint and edge shadow carry it, and it greys out on flat backgrounds (the README admits this). Lens is Chromium-only. There is no elevation/type/spacing token layer |

The nine rules in its `llms.txt`, condensed: never nest glass yourself; one prominent action per bar;
red is a role, not decoration; status colours only in toasts; badges are glass labels or red counts;
switches are green when on; text panels use `frosted`; uniform controlled prop names; `aria-label`
required on icon-only controls.

## 4. lemuayala/glass-ui

| Field | Value |
|---|---|
| Repository | https://github.com/lemuayala/glass-ui · 27★ · TypeScript · created 2026-04-27 |
| Version | `v0.7.1` (2026-11-29); `@lemuayala/glass-ui-core` + `-mcp` |
| Live Demo | https://glass-ui-play.vercel.app/ · playground https://glass-ui-play.vercel.app/play · shadcn registry `/r/registry.json` |
| License | MIT |
| Framework | Next.js 16 App Router + React 19 + Tailwind v4 + CVA; output targets **web and React Native/Expo** (`expo-blur` / NativeWind) |
| Dependencies | core: `class-variance-authority`, `clsx`, `tailwind-merge`; no peer deps. Site adds `animejs`, Radix, sonner |
| Components | 7 primitives, identical on web and native: `glass-card`, `glass-button`, `glass-input`, `glass-modal`, `glass-tabbar`, `glass-switch`, `glass-navbar` |
| Motion | Components are static. Motion lives in the landing (anime.js) and a `ScrollScene` primitive that writes scroll progress into `--p`. **No spring model, no press/drag physics** |
| Glass technique | Honest minimal CSS: `backdrop-blur-*` + translucency by intensity + `border-white/…` + `shadow-*` + tint compounds. No refraction, no specular rim, no SVG filter, no WebGL. Native parity is the point: same recipe → `expo-blur` |
| Worth studying | ① The **governance layer**: one closed `GlassOptions` enum schema flows unchanged into the component, the exported TSX, the shadcn JSON and the MCP response. ② The 6-preset table and per-component defaults. ③ `GLASS.md` as a portable agent handoff (tokens + TSX + usage + checklist). ④ Playground state URL-encoded so every experiment is a share link. ⑤ One core package generating CLI + registry + MCP + site so they cannot drift |
| Apple pattern | Settings-style grouped cards, tab bar, nav bar, switch, modal sheet — plus cross-platform parity (iOS look on Android/Expo), which none of the other three attempt |
| Source entry | `packages/core/src/variants.ts` · `presets.ts` · `types.ts` · `codegen.ts` · `registry.ts` · `integration-prompt.ts` · `packages/core/src/templates/*` · `packages/mcp/src/server.ts` · site `components/glass/generator.tsx` · `app/play/page.tsx` |
| Take / avoid | **Take** the option schema, presets, `GLASS.md`, registry route and single-source codegen. **Avoid** the visual ceiling: blur + tint + border reads as 2019 glassmorphism, and there is no motion language at all. This is a *playground and packaging* reference, not a material reference |

## 5. jaydickinson/free-gsap-effects

| Field | Value |
|---|---|
| Repository | https://github.com/jaydickinson/free-gsap-effects · 12★ · JavaScript · created 2026-07-05 |
| Version | no releases — rolling `main`; parent product is GSAP Vault |
| Live Demo | per-folder `index.html` runs standalone; canonical demos on gsapvault.com (`/effects/<slug>`, `/ui-elements/<slug>`) |
| License | MIT for the snippets (Copyright 2026 GSAP Vault). **GSAP itself is not MIT** — it has its own free licence; check it before shipping |
| Framework | vanilla HTML/CSS/JS, no build step, GSAP 3.15.0 from jsDelivr (+ ScrollTrigger, Draggable where needed) |
| Components / effects | 10 effects (parallax-hero, scroll-text-highlight, 3d-card-flip, image-clip-reveal, hover-underline, typewriter-text, scroll-progress, spotlight-background, tailwind-class-playground, css-scroll-reveal); 11 UI components (ios-toggle-switch, sliding-indicator-tabs, hamburger-fullscreen-menu, accordion-sidebar-nav, faq-disclosure-accordion, step-progress-indicator, skeleton-to-content-reveal, copy-to-clipboard-button, scrollspy-toc-rail, star-rating-input, announcement-banner-bar); 8 templates |
| Motion | GSAP tweens with iOS-flavoured easing, **not a spring engine**. `ios-toggle-switch`: Draggable + `back.out(1.7)` for the snap, track colour interpolated from drag progress. `sliding-indicator-tabs`: `power3.out` for the indicator slide/stretch, container height tween, directional panel swap, `overwrite: 'auto'`. Cleanup with `gsap.context()` + `gsap.matchMedia()`; `prefers-reduced-motion` static fallbacks throughout |
| Glass technique | **None.** No `backdrop-filter`, no tint/rim, no tokens |
| Worth studying | ① `START-HERE-AI.md` in every folder — a 9-point integration contract (inspect the host stack, read README + source, adapt rather than duplicate, preserve timing, scope selectors, register only needed plugins, keep ARIA/keyboard/reduced-motion, framework-appropriate cleanup, degrade without JS). ② The Draggable switch as a cross-check against pointer-math implementations. ③ The indicator stretch + container height sync in the tabs example |
| Apple pattern | Control feedback and transition choreography: switch drag-snap, sliding selection pill, fullscreen menu, disclosure, stepper, announcement bar — plus reduce-motion discipline. Nothing about materials, elevation or vibrancy |
| Source entry | any `<slug>/index.html` → `assets/script.js` (commented source) → `assets/style.css`. Start with `ios-toggle-switch/`, `sliding-indicator-tabs/`, `hamburger-fullscreen-menu/`; repo `README.md`; `skills/gsap-vault/SKILL.md` |
| Take / avoid | **Take** the agent-brief format and the interaction choreography. **Avoid** treating it as a glass or component-API reference: no material, no tokens, no component system, and per-folder duplication means you port patterns one at a time |

## 6. Duoasa/Liquid-Glass-Design-Spec

| Field | Value |
|---|---|
| Repository | https://github.com/Duoasa/Liquid-Glass-Design-Spec (verified 2026-12-27, 232★, MIT) |
| Scope & Framework | macOS 26+ native SwiftUI (`.glassEffect`) + AppKit (`NSWindow` / `NSVisualEffectView`), distilled from QuotaView. Explicitly **not** a Web/Android implementation spec (its web appendix only links back to `bilalgursen/liquid-glass`, which GLASS already integrates) |
| Worth studying | ① **Flatness & spacing hierarchy**: flatten peer readouts on one plane with a spacing ladder (`8 / 18 / 32 pt`) and hairline dividers instead of wrapping every metric in Bento glass cards; reserve lifted glass for interactive elements. ② **Concentric radius formula**: `R_inner = max(0, R_outer - inset)` with continuous curvature. ③ **Unbacked overlay legibility**: directional smoothstep feathered dark gradient (`floor ~0.18`) over `.clear` glass + filled-icon weight compensation over busy backgrounds. ④ **3-phase large morph choreography**: fade old content out → morph shell/liquid bridge → reveal new content on settle |
| Take / avoid | **Take** the four platform-agnostic design/layout/motion principles above (already folded into `guidance/glass-vs-system.md`, `motion/morph.md`, and `app-craft`). **Avoid** copying macOS-only SwiftUI/AppKit APIs, QuotaView's dark aurora paywall skin/tokens, or treating it as a rival design system to GLASS |

---

## Already vendored in the glass-lab

These six are installed in the lab (`Experiments/glass-lab/repos`, `web/node_modules`) and drive
the Materials section. They are the visual baseline our experiments sit next to.

| Repository | License | Contributes | Lab entry |
|---|---|---|---|
| [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass) | MIT | Primary WebGL2 optical engine (`engine.ts`), dual-material fusion, SDF droplets, `GlassDateReel`, `gatherPage`, Distortion Waves (`476bd84`) | `src/components/liquid-glass/*`, `BilalEngineBridge.tsx`, `liquid-glass-lab/` |
| [naughtyduk/liquidGL](https://github.com/naughtyduk/liquidGL) | MIT | Thick bevelled glass overlay usable on any page (WebGPU → WebGL2 → CSS) | `public/vendor/liquidGL.js` |
| [shuding/liquid-glass](https://github.com/shuding/liquid-glass) | MIT | ~300-line minimal reference — the cheapest honest comparison point | `public/sandboxes/shuding.html` |
| [0kzh/glisse](https://github.com/0kzh/glisse) | MIT | The calmest "Apple original" look of the six | npm `glisse@1.0.2` |
| [rdev/liquid-glass-react](https://github.com/rdev/liquid-glass-react) | MIT | Mouse-following jelly deformation on large cards; most-starred of the six | npm `liquid-glass-react@1.1.1` |
| [samasante/liquid-glass](https://github.com/samasante/liquid-glass) | MIT | DOM-based glass that keeps underlying text selectable and animatable | npm `@samasante/liquid-glass@0.1.1` |
| [Kyant0/AndroidLiquidGlass](https://github.com/Kyant0/AndroidLiquidGlass) | Apache-2.0 | Native Compose backdrop (`io.github.kyant0:backdrop:2.0.2`) behind the GLASS Android tier | `repos/Kyant0-AndroidLiquidGlass` |

## What to take from where

```text
WebGL2 refraction, SDF cohesion,
dom-snapshot, 3D reel & wave sweep ← bilalgursen/liquid-glass (#1)
Physics + spring vocabulary      ← glassy-liquid (#2)
Portable lens + nesting policy   ← react-magic-ui (#3)
Option schema + presets + GLASS.md + MCP ← glass-ui (#4)
Interaction choreography + agent brief    ← free-gsap-effects (#5)
```

Do not adopt any one of them wholesale. The material question is answered by the first two; the
product/governance question by the third; the motion question by the fourth plus our own
`motion/` patterns.
