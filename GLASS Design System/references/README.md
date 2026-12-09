# References

This folder is the evidence base for GLASS. It answers three questions that a material
system alone cannot:

1. **What would Apple actually use here?** — HIG semantics, official UI kits, real builds.
2. **How should it move?** — press, drag, snap, morph, release.
3. **What can we copy from open source?** — Web / React implementations that already solved it.

## The chain

```text
Apple HIG
  ↓  semantics: when, why, hierarchy, states, accessibility
Apple Design Resources / official UI kits
  ↓  measurements: sizes, radii, spacing, light/dark, component anatomy
Real Apple apps
  ↓  behaviour: how the rule looks once it ships
Open-source implementations
  ↓  engineering: engine, spring, pointer state machine, packaging
Experiment in the glass-lab playground
  ↓  hands-on comparison against the same optical parameters
Our component / pattern
  ↓  what this repository ships
```

Each step has one job. Do not skip downward: a Glass surface with no HIG rule behind it is
decoration, and a HIG summary with no implementation note is not usable by an agent.

## File map

| File | Answers |
|---|---|
| [`apple/hig.md`](apple/hig.md) | Component semantics, states, interaction and accessibility rules from Apple HIG |
| [`apple/design-resources.md`](apple/design-resources.md) | Official UI kits, SF Symbols, measurements, what may and may not be copied |
| [`apple/component-index.md`](apple/component-index.md) | One row per component: HIG page, UI kit source, glass verdict |
| [`open-source/INDEX.md`](open-source/INDEX.md) | Repositories worth reading or porting, with license, engine and source entry points |

## Rules for adding a reference

- **First-party first.** Cite `developer.apple.com` for Apple rules. If only a secondary
  source is available, label it `secondary` and link it; never present a blog as HIG.
- **Record the license before the technique.** A perfect implementation with an
  incompatible license is not a reference, it is a trap.
- **Separate fact from opinion.** Apple rules and measured behaviour go in the fact
  sections. "Worth copying", "avoid", "our take" are opinions and must be labelled.
- **Point at files, not at repositories.** `src/controls/switch.ts` beats "the source".
- **Mark unverified claims.** If a page was unreachable or a number is estimated, write
  `unverified` instead of filling the gap with a plausible value.
- **Keep experiments out of here.** Live experiments belong in the glass-lab playground;
  this folder only records what was learned and where to look again.
