# Slider

**Verdict:** `dew` groove + `prism` thumb · **Status:** production `web/GlassSlider.tsx`, preview in playground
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

- HIG Materials allows the transient exception: a slider's active element may "take on a Liquid
  Glass appearance… when a person activates it." `GlassSlider` applies that to the track and the
  thumb while dragging.
- A translucent resting track would destroy the fill read: the user could no longer see how much of
  the range is filled. Apple never does it, and neither should we.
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
- Reduced motion: no thumb scale; the transient glass still appears, because it is a state rather than motion, and the value still changes continuously.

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
  extending the hit area to 44 pt. `GlassSlider` already does: the transparent range input is 44 pt
  tall around the 28 pt track, so a finger does not have to find the exact 4 pt line.

## 8. Our component

**Decision (frozen).** A `dew` glass groove with an accent-filled rail and a `prism` thumb. The value
is read from the fill inside the lens; Apple supplies drag, velocity and keyboard steps.

```tsx
<GlassSlider
  value={value}
  onValueChange={setValue}
  min={0}
  max={100}
  step={1}
  label="曝光补偿"
  showValue
  tone="dark"          // light | dark
  glass="pressed"      // "pressed" (default) | "never"
  glassScope="control" // "control" (default) = track + thumb | "thumb" = thumb only
/>
```

- Touching anywhere on the groove sets the value, then the thumb follows the finger — Apple's slider behaviour, not a thumb-only drag. The native range stays underneath for keyboard and form semantics.
- File: `web/GlassSlider.tsx`. Drag, keyboard, screen readers and forms are handled by a native
  `<input type="range">` sitting invisibly over the drawn surface; the visuals only follow its value.
- Direction rule is structural: the fill starts at the leading edge, so minimum is always on the left.
- No snapping, ever. `onValueChangeEnd` fires on release for commit-style updates.
- Never use it for audio volume on iOS-like surfaces; use a volume control.
- Reduced motion: no thumb scale; the transient glass still appears instantly; the value still changes continuously.

**Status:** production component since 2026-12-09. Preview: glass-lab playground →
Components → 产品件预览.
