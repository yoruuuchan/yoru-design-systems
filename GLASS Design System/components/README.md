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

## The glass treatment

Every dossier states its GLASS treatment — which lens the control is made of. That is a GLASS
decision; Apple does not vote on it. What Apple supplies is the behaviour.

| Treatment | Meaning | Typical example |
|---|---|---|
| `dew` lens | Everyday clear optical glass, zero blur | Switch track, slider groove, button pill, search field |
| `prism` lens | High-refraction crystal, zero tint | Thumb, selection pill, hero focal lens |
| `veil` guardrail | 4 px dense-text tier | Bottom sheet, menu panel, dense form |

`Apple-like` means the interaction feels like a platform control. It does **not** describe the
material. The material is always a GLASS tier.

## First batch

| Component | Verdict | Status |
|---|---|---|
| [Switch](switch.md) | `dew` track + `prism` knob | production `web/GlassSwitch.tsx`, preview in playground |
| [Segmented control](segmented-control.md) | `dew` track + `prism` pill | production `web/GlassSegmented.tsx`, preview in playground |
| [Slider](slider.md) | `dew` groove + `prism` thumb | production `web/GlassSlider.tsx`, preview in playground |
| [Bottom sheet](bottom-sheet.md) | `veil` guardrail | production `web/GlassSheet.tsx` |
| [Tab bar](tab-bar.md) | `dew` lens bar | production `web/GlassTabBar.tsx`, preview in playground |
| [Toolbar](toolbar.md) | `dew` lens bar | production `web/GlassToolbar.tsx`, preview in playground |
| [Search](search.md) | `dew` lens field | production `web/GlassSearchField.tsx`, preview in playground |
| [Button](button.md) | `dew` lens pill | production `web/GlassButton.tsx`, preview in playground |
| [Menu](menu.md) | `veil` lens panel | production `web/GlassMenu.tsx`, preview in playground |
| [Popups, Popovers & Accordions](popup-and-popover.md) | `veil` guardrail + `stretch`/`morph`/`grow` | production `web/GlassMorphPopup.tsx` (decoupled), `bilalgursen` playground |
| [Inertia Reel](inertia-reel.md) | `dew` frame + `prism` (`0 px`) band | production `web/GlassInertiaWheel.tsx` (decoupled), `GlassDateReel` playground |
| [Cohesion Dock & Gel Pull](cohesion-dock-and-pull.md) | `dew`/`prism` SDF & rubber-band optics | production `web/GlassCohesionBar.tsx`, `GlassMagneticPull.tsx`, `GlassTransitionShell.tsx` |

Every control is a glass lens. The state is painted as an inner tint layer inside the lens, and
Apple supplies the interaction: press, drag, snap, spring, hit targets and accessibility. Both
previews run in the glass-lab playground (Components → 产品件预览 / 第二批预览), importing the
production files directly.

The verdict taxonomy and the worked examples live in
[`guidance/glass-vs-system.md`](../guidance/glass-vs-system.md).

## Writing a new dossier

1. Copy [`_TEMPLATE.md`](_TEMPLATE.md).
2. Read the HIG page first and quote it in the HIG section; do not paraphrase from memory.
3. Measure the official UI kit before writing numbers.
4. Add the open-source references with license and source entry points.
5. Run the experiment in the glass-lab playground and record what changed your mind.
6. Freeze the verdict. If the verdict changes later, change it here first.
