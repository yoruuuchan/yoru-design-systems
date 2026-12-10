# Decisions

A short log of choices that shape the system. Each row is a decision that was actually made by the
owner of the product, not an implementation detail. Newest first.

| Date | Decision | Consequence |
|---|---|---|
| 2026-12-10 | **GLASS visual identity is authoritative; Apple HIG informs interaction only.** Material, opacity, refraction, dispersion, glass coverage and hierarchy are GLASS decisions. | The "default answer is no" rule is withdrawn. Controls may be glass; state legibility is solved with an inner tint layer, not by replacing the lens with flat system chrome. `dew`/`prism` stay zero-blur; `veil` stays for dense text. |
| 2026-12-10 | **Keep the transient glass on press, on the whole control** (option A: track, fill and thumb all turn to glass while touched). | `GlassSwitch`, `GlassSlider` and `GlassSegmented` keep the whole-control press state. `glassScope="thumb"` remains available as the quieter alternative. |
| 2026-12-09 | **Build the second batch of components** (toolbar, search, button, menu) rather than stopping after the first batch. | All four shipped as production components with dossiers. |
| 2026-12-09 | **Controls are solid at rest; glass is a transient state.** A resting switch, slider track or segmented control is never glass. | **Superseded on 2026-12-10.** This was an Apple-first rule; GLASS now owns the material and controls may be glass at rest. |

## How to use this file

- Add a row only when a question would otherwise be asked twice.
- Keep the decision phrased as the choice, not the rationale.
- If a later decision reverses an earlier one, add a new row and leave the old one in place.
