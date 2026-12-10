# GLASS · Web Production Modules

Drop-in TypeScript / React 19 + Tailwind CSS v4 primitives matching the `GLASS Design System` optical and spring contracts.

## Install

```bash
# 1. Optical glass controls (React 19 + Tailwind v4 + WebGL2)
npx shadcn@latest add https://liquidglass.onemorethink.dev/r/liquid-glass.json

# 2. Approved GLASS motion & gesture stack
npm install motion vaul @number-flow/react @formkit/auto-animate
# Optional: when a screen requires explicit drag-to-reorder lists
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
```

For vanilla HTML / non-React pages (such as static personal worlds), use `../assets/vendor/liquidGL.js` with `getLiquidGLOptions('dew' | 'prism', 'nocturne' | 'daylight')` from `optics.ts`.

## Files

| File | Purpose |
|---|---|
| `optics.ts` | Authoritative optical presets (`dew`, `prism`, `veil`) mapped to `bilalgursen/liquid-glass` & `liquidGL`, plus Apple-crisp spring constants (`380 / 28 / 0.85`). |
| `glass-surfaces.ts` | Canonical `dew`/`prism`/`veil` surfaces ported from `tokens/glass.css`: zero blur, saturation/contrast lift, chromatic rim, specular knob, inner state tints. |
| `glass-controls.ts` | GLASS control tokens (optical accents, rim recipes, nocturne + daylight), the named springs, and the lens surface every control sits on. |
| `GlassSwitch.tsx` | Switch (51×31 md): a `dew` glass track with an inner state tint and a `prism` knob. A real checkbox underneath. |
| `GlassSlider.tsx` | Slider on a native range input: solid track at rest, track and thumb turn to glass while dragging. Keyboard and forms work natively. |
| `GlassSegmented.tsx` | Segmented control on a solid track; touching lifts the selection pill into a glass lens that follows the finger and snaps on release. |
| `GlassTabBar.tsx` | Tab bar in two Apple-real forms: the iOS 26 floating glass capsule and the classic edge-to-edge bar. Tab items stay system. |
| `GlassToolbar.tsx` | Glass or solid toolbar with `GlassToolbarButton`: leading navigation, centred title, one prominent trailing action. |
| `GlassSearchField.tsx` | iOS search field (solid neutral fill) with clear, cancel, Esc and Enter wired; it sits on a glass toolbar rather than being glass. |
| `glass-icons.tsx` | `SizedIcon` normalises any icon to the exact slot size, so glyphs never overflow and sit low against a label. |
| `GlassButton.tsx` | System button with the four Apple roles and the GLASS squash press; deliberately has no glass variant. |
| `GlassMenu.tsx` | Glass command menu with checkmarks, disabled and destructive items, arrow-key navigation, Esc and outside-click close. |
| `GlassSurface.tsx` | Wrapper around `GlassLayer` enforcing zero-blur clear glass (`dew` / `prism`) and adaptive ink legibility. |
| `Magnetic.tsx` | Cursor magnetic pull + tactile jelly press squash (`scaleX 1.07, scaleY 0.91`). |
| `TextMorph.tsx` | Character-level `layoutId` spring morphing for short status labels and lens badges. |
| `GlassNumber.tsx` | Tabular-numeral Apple-style numeric roller powered by `@number-flow/react`. |
| `GlassSheet.tsx` | Multi-snap mobile bottom sheet powered by `vaul` using the `veil` readability guardrail. |

All interactive components claim a 44 pt target even when the visible pill is smaller: the button keeps a 36 pt pill inside a 44 pt button, the range input is 44 pt tall around the 28 pt track, menu rows are 44 pt, and the tab items are 44 pt in both variants.

## Controls: the lens rule

Every control is a glass lens. `dew` and `prism` are zero-blur optical glass, so the material is the
rim, the saturation lift and the specular highlight — never a frosted `blur()`. State is painted as an
inner tint layer inside the lens (mint for on, accent for value, accent tint for selection), which
keeps the state readable while the lens stays clear. `veil` is reserved for dense text.

Apple supplies the behaviour: press, drag, snap, spring, 44 pt hit targets, keyboard and
screen-reader semantics. It does not supply the material.

