# Decisions

A short log of choices that shape the system. Each row is a decision that was actually made by the
owner of the product, not an implementation detail. Newest first.

| Date | Decision | Consequence |
|---|---|---|
| 2026-12-10 | **Keep the transient glass on press, on the whole control** (option A: track, fill and thumb all turn to glass while touched). | This is the default in `GlassSwitch`, `GlassSlider` and `GlassSegmented`. `glassScope="thumb"` exists as the quieter alternative but is not the product default. Do not re-open this question for each component. |
| 2026-12-09 | **Build the second batch of components** (toolbar, search, button, menu) rather than stopping after the first batch. | All four shipped as production components with dossiers. |
| 2026-12-09 | **Controls are solid at rest; glass is a transient state.** A resting switch, slider track or segmented control is never glass. | Encoded in `guidance/glass-vs-system.md` and in every control's default `glass="pressed"`. |

## How to use this file

- Add a row only when a question would otherwise be asked twice.
- Keep the decision phrased as the choice, not the rationale.
- If a later decision reverses an earlier one, add a new row and leave the old one in place.
