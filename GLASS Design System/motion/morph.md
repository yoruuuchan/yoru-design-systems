# Morph

One surface changing shape and content, instead of two components swapping places.

## Trigger

A control changes its role or size while staying the same object:

- toolbar ↔ search field
- menu growing out of its trigger
- collapsed card → expanded card
- Dynamic-Island-style capsule → panel
- tab bar minimising on scroll

## Response

The rule is **one container, one continuous surface**:

1. The outer surface animates its size, position and corner radius as a single layout change.
2. Match content timing to the size of the geometry shift:
   - **Small / similar-proportion swaps:** cross-fade inside the container (~120 ms out, ~160 ms in,
     at most a 2–4% scale difference).
   - **Large geometry or aspect-ratio jumps** (e.g. compact pill/card ↔ full panel, notch ↔ floating
     capsule): use a **three-phase sequence** so text never reflows or clips mid-stretch:
     1. **Clear old content (~0–100 ms):** fast fade-out (optional subtle `0.985` scale) before the
        shell moves far.
     2. **Morph the shell (staggered ~40–60 ms):** the single continuous container animates position,
        size, and concentric corner radius (any shared anchor element travels along the same layout path).
     3. **Reveal new content (final ~30%):** fade in with a light `±3 px` settle drift once the shell
        nears rest (never overshoot glyph shapes).
3. The glass stays attached to the container for the whole morph. If the lens disappears mid-flight
   and reappears, the illusion dies — this is why the glass must not be remounted between states.

Corner radius must stay **concentric** with the shape it belongs to (`R_inner = max(0, R_outer - inset)`,
HIG rule: nested elements follow the curvature of their container). If the height doubles, the radius
cannot stay at the smaller value or the shape looks bent.

## Settle

| Morph | Spring |
|---|---|
| Control ↔ search / toolbar expansion | `morph 0.46s / bounce 0.2` |
| Layout reflow of siblings | `layout 0.38s / bounce 0.14` |
| Menu growing out of a trigger | `morph` with a short `press` on the trigger first |

Siblings must move with the same spring as the morphing element, or the layout looks like two
events. Use one shared layout animation rather than animating each sibling separately.

## Cancellation

- If the user closes the morph before it finishes, retarget from the current frame; do not wait.
- Never queue a reverse morph behind the forward one — the classic bug is a search field that
  takes 900 ms to close because it finishes opening first.

## Accessibility

- Under Reduce Motion, replace the size/position morph with a cross-fade: old content out, new
  content in, layout changes instantly.
- Focus follows the content: opening search focuses the input (except on iPad with an on-screen
  keyboard, where autofocus hides the view — HIG Search fields).
- The container must keep its accessible name across the morph, or screen readers announce a
  different component.

## Implementation

```tsx
// One container. Content swaps inside it. `layout` does the FLIP work.
<motion.div layout transition={{ type: 'spring', stiffness: 380, damping: 28, mass: 0.85 }}>
  <AnimatePresence mode="popLayout" initial={false}>
    {open ? (
      <motion.div key="open" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
    ) : (
      <motion.button key="closed" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
    )}
  </AnimatePresence>
</motion.div>
```

- Use `layout` / `layoutId`, not width/height transitions.
- Keep the glass layer outside the `AnimatePresence`, so it never unmounts.
- `mode="popLayout"` avoids the moment where both children take layout space and the container
  jumps.
- For the tab-bar minimise, animating `scale` + `translateY` on the bar is enough; do not morph
  every tab item individually.

## References

| Source | What it shows |
|---|---|
| glassy-liquid `src/interaction/morph.ts`, `src/components/menu.ts` | Menu growing out of its trigger with the glass attached |
| glassy-liquid `src/components/selector.ts` | Bar behaviour shared by the tab bar and segmented control |
| react-magic-ui `src/components/select/Select.tsx` | Panel growth from the trigger without a layout library |
| our playground `ToolbarMorphDemo` | Capsule ↔ search field with icon fade and input growth |

## Anti-patterns

- Cross-fading two different components (two glass surfaces, two shadows) — the edges double.
- Unmounting the glass mid-morph.
- Animating `width`/`height` directly, forcing layout on every frame.
- Non-concentric radii: a pill morphing into a rectangle with the pill's radius.
- A reverse morph queued behind the opening morph.
- Morphing everything: if two elements are not the same object, cut instead of morph.
