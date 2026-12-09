# Slider

**Verdict:** `keep-system` · **Status:** dossier frozen, experiment live in the glass-lab playground
**Playground:** Components → 滑杆

## 1. Apple HIG

Source: <https://developer.apple.com/design/human-interface-guidelines/sliders> (verified 2026-12-09)

- **Definition.** "A slider is a horizontal track with a control, called a thumb, that people
  can adjust between a minimum and maximum value"; "the portion of track between the minimum
  value and the thumb fills with color."
- **Supplement it.** "Consider supplementing a slider with a corresponding text field and
  stepper. Especially when a slider represents a wide range of values."
- **Hard exclusion (iOS/iPadOS).** "Don't use a slider to adjust audio volume. If you need to
  provide volume control in your app, use a volume view, which is customizable and includes a
  volume-level slider and a control for changing the active audio output device."
- **Direction is a rule.** Minimum value on the leading side, maximum on the trailing side
  (bottom / top for vertical sliders).
- **Tick marks** increase clarity and accuracy; "It's unnecessary to label every tick mark…
  labeling only the minimum and maximum values is sufficient."
- **Live feedback.** macOS: "Consider giving live feedback as the value of a slider changes."
- **Silent on** pressed, disabled, keyboard, haptics.

## 2. Apple UI Kit

Calibrated against the iOS 27 kit; Apple publishes no control-size table.

| Property | Value (calibrated) |
|---|---|
| Track | 4 pt tall, rounded, neutral grey |
| Fill | tinted from the leading edge to the thumb |
| Thumb | 28 pt circle, white, soft shadow; grows slightly while held |
| Icons | optional leading/trailing glyphs that illustrate min/max |
| macOS | lozenge-shaped thumb, optional tick marks |
| watchOS | discrete steps with side buttons by default |

## 3. Real Apple examples

- **Control Center** — brightness and volume are custom full-width sliders, not `UISlider`s.
  They fill from the bottom and the thumb disappears while dragging: a different control with a
  different job.
- **Photos** — edit parameters (Exposure, Brilliance, Highlights) use sliders with a value
  readout; precise adjustment is possible because the value is displayed.
- **Settings → Display & Brightness** — text size slider with a live sample above it.
- **Music / Podcasts** — playback scrubbing is *not* a slider; it is a scrubber with a tracking
  thumb and time labels, and it tolerates a much larger travel distance.

## 4. Material

GLASS tier: none on the track; the thumb may take `prism` **only while held**.

- HIG Materials allows the transient exception: a slider's thumb may "take on a Liquid Glass
  appearance… when a person activates it." That is the entire legal surface for glass on a slider.
- A translucent track destroys the fill read: the user can no longer see how much of the range is
  filled. Apple never does it, and neither should we.
- Inside a glass sheet: the slider stays opaque, exactly like the switch.

## 5. Motion

| Stage | Behaviour | Reference |
|---|---|---|
| Press | thumb scales up (~1.1×) and, in the glass variant, becomes a lens | `press 0.22s / bounce 0.18` |
| Drag | value follows the finger 1:1, no smoothing lag; fill updates every frame | direct assignment, no spring |
| Release | stays where the finger left it; no snapping | `release` only for the thumb scale |
| Ends | optional small rubber band when dragging past the ends | `rubberBand()` |
| Keyboard | arrow keys step by 1/20 of the range | our implementation |

Rules:

- Never animate the value toward the finger. A spring on the fill reads as lag and makes precise
  values impossible.
- Animate only the thumb's size/shape, never its position.
- Reduced motion: no scale, no lens; value still changes continuously.

## 6. Open-source references

| Repo | License | Source entry | What to take |
|---|---|---|---|
| [9und30/glassy-liquid](https://github.com/9und30/glassy-liquid) | MIT | `src/components/slider.ts`, `src/interaction/thumb.ts` | The held-thumb lens, its exact release behaviour, keyboard steps |
| [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass) | MIT | `controls/RangeSlider.tsx` (vendored in the lab) | The press-lens range slider used in our experiment |
| [tweeedlex/react-magic-ui](https://github.com/tweeedlex/react-magic-ui) | MIT | `src/components/slider/Slider.tsx` | The React contract (`value` / `defaultValue` / `onValueChange` / `onValueCommit`) |
| [lemuayala/glass-ui](https://github.com/lemuayala/glass-ui) | MIT | `packages/core/src/variants.ts` | How a slider's tint/blur knobs are exposed as a closed option schema |

## 7. Our experiment

Playground page: **Components → 滑杆**.

1. **System** — calibrated 28 pt thumb, two sliders.
2. **Glass lens** — `RangeSlider`: the held thumb becomes a refracting lens.
3. **Magnetic ends** — snap to 0 / 100 within 6% of either end, with a readout.

What the experiment proved:

- The lens thumb is beautiful over photos and unreadable over text — it hides the value.
- Magnetism at the ends is a small, cheap win for values with real endpoints (mute, max). At
  more than ~10% it starts to feel like the control is fighting the finger.
- The 28 pt thumb is already at the edge of comfortable; do not shrink it below 28 pt without
  extending the hit area to 44 pt.

## 8. Our component

**Decision (frozen).** `keep-system`: opaque track, tinted fill, 28 pt thumb; the held thumb may
become a lens only in the `glassThumb` variant.

```tsx
<Slider
  value={value}
  onValueChange={setValue}
  min={0}
  max={100}
  step={1}
  label="曝光补偿"
  showValue
  snapEnds={false}      // 6% magnetic ends, off by default
  glassThumb="never"    // "never" | "pressed"
/>
```

- Semantics: `role="slider"` with `aria-valuemin/max/now`, arrow keys, and a text field when the
  value must be exact.
- Never use it for audio volume on iOS-like surfaces; use a volume control.
- Direction: minimum on the leading side, always.
- Reduced motion: no lens, no scale.

**Status:** reference implementation in the playground (`playground/apple-controls.tsx` →
`SystemSlider`) plus the vendored `RangeSlider`. Promotion into `web/GlassSlider.tsx` waits for a
product that genuinely needs the lens.
