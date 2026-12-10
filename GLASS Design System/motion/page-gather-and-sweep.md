# Page Gather, Lean & Optical Sweep

Whole-screen spatial feedback when an important commit arrives (`gatherPage` / `leanPage`), a notification stack drops in (`GlassToaster`), or a view transitions behind an optical distortion wave (`sweepPage` / `GlassTransitionShell`).

## Trigger

- **Gather / Lean:** Press-and-hold async confirmation (slider reaching end, primary commit action loading) or toast arrival.
- **Sweep:** Route/view state transition committed after async readiness.

## Architecture & Multi-Tier Strategy

| Layer | Full Desktop / Modern Chrome | Android WebView / Legacy Fallback (`<GlassTransitionShell>`) |
|---|---|---|
| Page Lean | WebGL2 full-screen quad (`glass-gather.ts` `leanPage`) pulls page depth toward trigger point (`at`) and radiates a post-commit crest ripple. | Spring container scale recession (`scale: 0.968`, rounded outer corner `22 px`) preserving layout without offscreen DOM capture overhead. |
| Transition Wave | Chrome View Transitions API (`document.startViewTransition`) + WebGL2 Distortion Wave shader (`glass-wave-renderer.ts`: OKLab multi-stop palette, separable Gaussian progressive blur ahead/behind front, twinkling dots). | WAAPI directional `clipPath` reveal (`from: center | top | bottom | left | right`) paired with a GPU-composited chromatic gradient sheen overlay. |

## Rules

1. **Use sparingly:** Full-screen `gather` / `sweep` is a hero signature moment (at most one key navigation/commit transition per screen), never attached to routine hover or minor filter toggles.
2. **Respect Android WebView & CPU budgets:** Never stall a view switch waiting on a heavyweight DOM screenshot when `capabilities.viewTransitions` is false or `recommendedQuality === 'css-fallback'`. Let `GlassTransitionShell` execute the WAAPI directional wipe directly (`420 ms` on balanced mobile, `520 ms` on desktop).
3. **Never leak scroll width on toast/sweep overlays:** Toast canvases (`HAZE`) and transition shells must clamp overflow (`overflow: hidden` / `fixedWidth` slack) so `document.documentElement.scrollWidth === window.innerWidth` on `360–412 px` phones.
4. **Reduce Motion:** Skip `gatherPage`, `leanPage`, and Distortion Wave shaders immediately under `prefers-reduced-motion: reduce`; apply the new view directly.

## References

| Source | What it shows |
|---|---|
| `bilalgursen/liquid-glass` `glass-gather.ts`, `glass-sweep.ts`, `glass-wave-model.ts`, `glass-wave-renderer.ts` | WebGL2 lean, View Transitions clip mask, and Distortion Waves port |
| `web/GlassTransitionShell.tsx` | Zero-dependency React 19 shell with auto ViewTransition / WAAPI WebView degradation |
| `web/glass-capabilities.ts` | Runtime probe for `document.startViewTransition`, `WebGL2`, GPU renderer & `isAndroidWebView` |
