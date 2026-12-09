# Press feedback

The cheapest interaction in the system and the one users feel most often. Apple is blunt about it:
"Always include a press state for a custom button. Without a press state, a button can feel
unresponsive."

## Trigger

`pointerdown` (or keyboard activation) on anything interactive: buttons, tabs, cards, rows,
switches, sliders.

## Response

The visual change must begin on the same frame as the press. Any delay over ~50 ms reads as lag,
and a delay over 100 ms reads as a broken control.

Four variants, in order of preference:

| Variant | Transform | Feels like | Use for |
|---|---|---|---|
| Squash | `scaleX 1.07`, `scaleY 0.91` | jelly, optical | glass buttons, pills, floating actions |
| Shrink | `scale 0.96` | generic, safe | icon buttons, list rows, segmented items |
| Sink | `translateY(1px)` + darker fill | physical key | solid system-like buttons |
| Glow | brightness/opacity only, no movement | light | large glass surfaces where scaling distorts content |

The glass-specific bonus, from glassy-liquid and react-magic-ui: the highlight can originate at
the touch point (`--rmu-px` / `--rmu-py`), and the thumb of a switch or the knob of a slider can
become a glass lens **while held**. This is the HIG-sanctioned transient glass state.

## Settle

- Press-in: fast and direct — a CSS `transform` transition of 120–160 ms,
  `cubic-bezier(0.2, 0.8, 0.2, 1)`, or `press 0.22s / bounce 0.18` when spring-driven.
- Release: spring back with a little more bounce than the press-in — `release 0.5s / bounce 0.38`
  for a gel feel, or the shared 380/28/0.85 for something calmer.
- Hover (pointer devices): 80–120 ms, subtle; it is not a press.

## Cancellation

- Pointer leaves the element while held: revert immediately, do not wait for release.
- Press turns into a drag: keep the pressed scale but stop the release animation; the drag's own
  settle takes over.
- Long-press context menus: the press feedback should already be visible before the menu appears.

## Accessibility

- The hit area is at least 44 × 44 pt even when the visual is smaller (HIG Accessibility).
- Keyboard activation must produce the same feedback as a pointer press. If the feedback is tied to
  `:active` only, keyboard users get nothing.
- Never communicate pressed state by motion alone when the state matters; pair it with a colour
  or shadow change.
- Reduce Motion: keep a colour/opacity change, drop the scale/translate.

## Implementation

```css
.button {
  transition: transform 160ms cubic-bezier(0.2, 0.8, 0.2, 1); /* release */
}
.button:active {
  transform: scale(0.96);
  transition-duration: 80ms; /* press-in is faster than release */
}
@media (prefers-reduced-motion: reduce) {
  .button:active { transform: none; filter: brightness(0.92); }
}
```

With Motion:

```tsx
<motion.button whileTap={{ scaleX: 1.07, scaleY: 0.91 }} transition={{ type: 'spring', stiffness: 460, damping: 22, mass: 0.7 }} />
```

## References

| Source | What it shows |
|---|---|
| glassy-liquid `src/interaction/press.ts` | Press illumination from the touch point, tap slop, press spring |
| react-magic-ui `src/components/switch/switch.css` | `--rmu-px/--rmu-py` touch-point lighting with pure CSS |
| react-magic-ui `Switch.tsx` | The thumb widening by 8 px while held |
| GLASS `web/Magnetic.tsx` | `whileTap: scaleX 1.07, scaleY 0.91` — the squash we standardised on |
| free-gsap-effects `ios-toggle-switch/assets/script.js` | `scaleX 1.16` with `transform-origin` on the heading side |

## Anti-patterns

- No press state at all (Apple's explicit warning).
- Delaying the press feedback until `pointerup`.
- Scaling a button that sits in a layout where scaling pushes neighbours.
- Press feedback on scroll start — it makes every scroll look like a tap.
- Different press feedback for pointer and keyboard.
- Pressing with motion only, then shipping a Reduce Motion build with no feedback at all.
