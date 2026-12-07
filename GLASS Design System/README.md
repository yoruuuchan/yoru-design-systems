# GLASS Design System

**Zero-blur optical clear glass with crisp, interruptible spring physics — built for Web and Android native (Jetpack Compose).**

GLASS is the optical counterpart to `PAPER`. Where `PAPER` celebrates ink, tooth, and editorial stillness, `GLASS` celebrates light bending cleanly through crystal-clear thickness: `0px / 0dp` blur, deep beveled refraction, prismatic edge dispersion, tilt-reactive rim highlights, and tactile springs that stay responsive mid-flight.

---

## 1. Material Philosophy & Optical Tiers

Unlike traditional glassmorphism (which hides backgrounds behind `blur(20px–40px)` fog), GLASS keeps the center of every lens razor-clear and lets **edge refraction + bevel depth + specular highlight** define physical presence.

All numeric parameters live in [`tokens/optics.json`](tokens/optics.json) as the single cross-platform source of truth:

| Tier | Role | Blur | Refraction | Dispersion | Tint Alpha | Bevel Depth | When to use |
|---|---|---:|---:|---:|---:|---:|---|
| **`dew`** *(default)* | Everyday clear optical surface | `0px` / `0dp` | `85%` | `65%` | `5%` | `72%` | Buttons, bottom docks, floating toolbars, music/fitness cards, segmented controls |
| **`prism`** | High-refraction pure crystal | `0px` / `0dp` | `100%` | `100%` | `0%` | `92%` | Camera viewfinder HUDs, hero focal lenses, draggable loupes, morphing capsules |
| **`veil`** | Legibility guardrail | `4px` / `2dp` | `55%` | `20%` | `18%` | `42%` | Multi-paragraph dialogs and bottom sheets (`vaul`) over busy photography where dense copy must remain effortless to read |

### Background rule
Glass only reads as glass when light bends behind it. Pair GLASS surfaces with:
- Real-time camera feeds (`kasumi`)
- Album artwork / blurred color fields (`listening-bridge`)
- Sky gradients, photography, or high-contrast neon/editorial scenes (`yoru-site`, mobile companion apps)

Avoid placing `dew` or `prism` over flat uniform grey/white surfaces with nothing behind the rim.

---

## 2. Themes

- **`nocturne` (default, dark)** — Deep obsidian canvas (`#070A14`) where prismatic edge dispersion and crisp white Fresnel rims glow with maximum clarity.
- **`daylight` (light, `[data-theme="daylight"]`)** — High-key clear-sky canvas (`#EAF3FF`) using dark ink (`#0B1220`), crisp white specular rims (`rgba(255,255,255,0.85)`), and delicate top-edge sheen so text stays sharp against sunlight.

Floating theme toggles in specimens and UI kits honor `?theme=daylight|nocturne` and `localStorage` (`glass-ds-theme`).

---

## 3. Typography & Readability Guardrails

Self-hosted in [`fonts/`](fonts/):
- **UI / Display**: `Geist`, `Noto Sans SC`, system fallbacks
- **Numeric / HUD**: `Geist Mono`, `Noto Sans SC` with `font-variant-numeric: tabular-nums` (essential for `NumberFlow` rolling counters so digits never jitter horizontally)

### Keeping 0-blur text readable
1. Keep copy on `dew` and `prism` concise (icons, short labels, 1–2 metric lines, camera/playback telemetry).
2. On dark (`nocturne`) scenes, apply `--ink-1` (`#f8fafc`) with `--ink-shadow` (`0 1px 10px rgba(0, 0, 0, 0.58)`).
3. On bright (`daylight`) scenes, switch foreground to `--ink-1` (`#0b1220`) with `--ink-shadow` (`0 1px 0 rgba(255, 255, 255, 0.72)`).
4. For dense reading (settings forms, multi-sentence descriptions, scrollable bottom sheets), promote the container surface to `veil`.

---

## 4. Motion & Gesture Language

GLASS pairs optical clarity with **Apple-crisp, physically interruptible motion**:

| Token | Web (`motion`) | Android (Compose) | Use |
|---|---|---|---|
| **Primary Crisp Spring** | `stiffness: 380, damping: 28, mass: 0.85` | `spring(dampingRatio = 0.72f, stiffness = 380f)` | Tabs, shared layout, card expand/collapse, release settle |
| **Tap Press Squash** | `whileTap: { scaleX: 1.07, scaleY: 0.91 }` (`stiffness: 460, damping: 22`) | `animateFloatAsState` (`dampingRatio = 0.58f, stiffness = 480f`) | Tactile glass button / capsule press feedback |
| **Magnetic Hover (Desktop)** | `intensity: 0.42, range: 120` | — | Primary floating action pills on pointer devices |
| **Rubber-Band Drag** | Overdrag damping factor `0.32` past bounds | Soft asymptotic resistance past bounds | Free-dragging floating lenses; **no forced corner snap by default** |
| **Gyroscope Specular (Android)** | — | `Sensor.TYPE_GRAVITY` → `HighlightStyle.Default(angle)` | Subtle rim highlight sweep as the phone tilts in hand |

### Approved Cross-Platform Stack

**Web (React 19 + Tailwind CSS v4)** — see [`web/README.md`](web/README.md):
- Optical glass controls: **`bilalgursen/liquid-glass`** (`GlassLayer` with `bendMode: 'bezel'`, `blur: 0`)
- Vanilla HTML / non-React pages: **`naughtyduk/liquidGL`** (`frost: 0`, WebGPU → WebGL2 → CSS automatic fallback)
- Motion core & interruptible springs: **`motion`** (`motion/react`)
- Bottom sheets: **`vaul`** (multi-snap points + follow-finger velocity dismiss)
- Numeric counters: **`@number-flow/react`**
- Micro-interactions: **`Magnetic`** & **`TextMorph`** (bundled directly in `web/`, MIT)
- List layout & reorder: **`@formkit/auto-animate`** (zero-config add/remove) and **`@dnd-kit/*`** (drag reorder with FLIP)

**Android Native (Kotlin + Jetpack Compose, Android 13+/API 33+)** — see [`android/README.md`](android/README.md):
- Optical glass engine: **`io.github.kyant0:backdrop:2.0.2`** (`Kyant0/AndroidLiquidGlass`, Apache-2.0)
- Dynamic tilt highlight: **`GyroHighlight.kt`** feeding live phone tilt angle into `HighlightStyle.Default(angle = gyroAngle)`
- Motion core: Compose `Animatable` + `SpringSpec` + `VelocityTracker` + `animateContentSize`

---

## 5. Folder Map

```text
GLASS Design System/
├── SKILL.md                    # Agent entry point
├── README.md                   # This design guide
├── styles.css                  # Single CSS entry importing tokens/*
├── tokens/
│   ├── optics.json             # Cross-platform optical & spring truth
│   ├── fonts.css               # Self-hosted Geist + Geist Mono + Noto Sans SC
│   ├── colors.css              # nocturne (default) + daylight themes
│   ├── typography.css          # Type scale & tabular numbers
│   ├── spacing.css             # 4px base spacing scale
│   ├── radius.css              # Squircle & capsule radii
│   ├── shadow.css              # Ambient depth & Fresnel rim helpers
│   ├── glass.css               # Optical CSS variables + graceful CSS fallback
│   └── motion.css              # Spring & duration variables
├── fonts/                      # Self-hosted woff2 font files
├── assets/vendor/liquidGL.js   # MIT WebGPU/WebGL optical renderer for standalone HTML
├── web/                        # React 19 + Motion drop-in primitives
├── android/                    # Jetpack Compose + Kyant0 Backdrop + Gyro primitives
├── foundations/                # Standalone HTML specimen cards
└── ui_kits/showcase/           # Live rendered showcase screen (nocturne + daylight)
```
