# Components

Apple-faithful component dossiers. A dossier is written before a component is built, and
it is the contract the component is reviewed against.

Every dossier has the same eight sections, in this order:

| Section | Must answer |
|---|---|
| **Apple HIG** | What the control is for, when to use it, when not to, states and accessibility |
| **Apple UI Kit** | Measured anatomy: sizes, radii, spacing, type, light/dark variants |
| **Real Apple Examples** | Where it actually appears in shipped Apple UI, and how it behaves there |
| **Material** | Which GLASS tier applies (`dew` / `prism` / `veil`), or none at all |
| **Motion** | Press, drag, snap, release: named springs and measured behaviour |
| **Open-source References** | Repositories, license, source files worth reading, and what to take |
| **Our Experiment** | What was tried in the glass-lab playground and what it proved |
| **Our Component** | The API, the files, and the decision that is now frozen |

## The glass verdict

Not every Apple-like control should be glass. Every dossier must state one verdict, and
the verdict must be defensible from Apple's own UI:

| Verdict | Meaning | Typical example |
|---|---|---|
| `keep-system` | The control stays solid; glass belongs to its container at most | Switch, Slider |
| `glass-container` | Glass is the surface, the control inside is unchanged | Bottom sheet, toolbar, card, segmented control on a bar |
| `glass-native` | The control surface itself may be glass, because Apple ships it that way | iOS 26 tab bar |

`Apple-like` does **not** mean "every control becomes glass". The default answer is
`keep-system`; the burden of proof is on the glass.

## First batch

| Component | Verdict | Status |
|---|---|---|
| [Switch](switch.md) | `keep-system` + pressed glass | production `web/GlassSwitch.tsx`, preview in playground |
| [Segmented control](segmented-control.md) | `glass-container` | production `web/GlassSegmented.tsx`, preview in playground |
| [Slider](slider.md) | `keep-system` + pressed glass | production `web/GlassSlider.tsx`, preview in playground |
| [Bottom sheet](bottom-sheet.md) | `glass-container` | production `web/GlassSheet.tsx` |
| [Tab bar](tab-bar.md) | `glass-native` | production `web/GlassTabBar.tsx`, preview in playground |
| [Toolbar](toolbar.md) | `glass-container` | production `web/GlassToolbar.tsx`, preview in playground |
| [Search](search.md) | `glass-container` | production `web/GlassSearchField.tsx`, preview in playground |
| [Button](button.md) | `keep-system` | production `web/GlassButton.tsx`, preview in playground |
| [Menu](menu.md) | `glass-container` | production `web/GlassMenu.tsx`, preview in playground |

The first batch of controls (2026-12-09) shares one rule: **solid at rest, glass while pressed**.
The second batch follows the container rule: **toolbar, search and menu get glass on the surface,
never on the control; a button is never glass**. Both previews run in the glass-lab playground
(Components → 产品件预览 / 第二批预览), importing the production files directly.

The verdict taxonomy and the worked examples live in
[`guidance/glass-vs-system.md`](../guidance/glass-vs-system.md).

## Writing a new dossier

1. Copy [`_TEMPLATE.md`](_TEMPLATE.md).
2. Read the HIG page first and quote it in the HIG section; do not paraphrase from memory.
3. Measure the official UI kit before writing numbers.
4. Add the open-source references with license and source entry points.
5. Run the experiment in the glass-lab playground and record what changed your mind.
6. Freeze the verdict. If the verdict changes later, change it here first.
