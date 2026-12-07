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
| `GlassSurface.tsx` | Wrapper around `GlassLayer` enforcing zero-blur clear glass (`dew` / `prism`) and adaptive ink legibility. |
| `Magnetic.tsx` | Cursor magnetic pull + tactile jelly press squash (`scaleX 1.07, scaleY 0.91`). |
| `TextMorph.tsx` | Character-level `layoutId` spring morphing for short status labels and lens badges. |
| `GlassNumber.tsx` | Tabular-numeral Apple-style numeric roller powered by `@number-flow/react`. |
| `GlassSheet.tsx` | Multi-snap mobile bottom sheet powered by `vaul` using the `veil` readability guardrail. |
