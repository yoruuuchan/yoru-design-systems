# Glass and system controls

Where glass belongs, and where a control must stay solid. This is the decision layer between the
[Glass tiers](../../README.md#1-material-philosophy--optical-tiers) and the
[component dossiers](../components/README.md).

## The default: glass is a container

Apple is explicit — Liquid Glass "forms a distinct functional layer for controls and navigation
elements… that floats above the content layer", and the HIG says **"Don't use Liquid Glass in the
content layer."** The one exception is a control with a transient interactive element (a slider,
a toggle) that "takes on a Liquid Glass appearance… when a person activates it."

So the default answer to "should this control be glass?" is **no**. The burden of proof is on the
glass, not on the solid control.

## Three legal positions for glass

| Position | What it means | Examples |
|---|---|---|
| **Container** | The surface behind controls is glass; controls keep their system appearance | Bottom sheet, toolbar, card, floating dock, tab bar |
| **Transient element** | A control's active part becomes glass *while held* and returns to solid on release | Slider thumb, switch knob, press highlight |
| **Glass-native bar** | Apple ships the bar itself as glass; the items inside stay system | iOS 26 tab bar |

Nothing else. In particular: a resting switch, a resting slider track, a segmented control track,
a text field, or a list row is **not** a legal glass surface.

This is implemented, not just written down: `<GlassSwitch>`, `<GlassSlider>` and
`<GlassSegmented>` in `web/` are solid at rest and turn to glass only while they are touched.

## The decision procedure

Ask in order, stop at the first "no":

1. **Is this control expressing a persistent state or a value?** (switch, slider, segmented)
   → keep it solid. Glass makes the state a function of the background.
2. **Is the glass the surface the control sits on?** (sheet, toolbar, card)
   → allowed. Use `dew`, or `veil` if paragraphs are involved.
3. **Does Apple ship this element as glass?** (iOS 26 tab bar)
   → allowed, and only for that element.
4. **Does the control become interactive only while touched?** (thumb, knob, press highlight)
   → allowed as a transient state, never as the resting state.
5. **Is the background rich enough to refract?** (flat grey/white surfaces)
   → if not, glass will look like dirty plastic. Use a solid surface.

## Verdicts in this repository

| Component | Verdict | Why |
|---|---|---|
| Switch | `keep-system` | State must be legible at a glance. Glass only on the thumb while held |
| Segmented control | `glass-container` | Sits on a bar; the track stays solid; a lens pill only over media on a solid track |
| Slider | `keep-system` | Fill read is the whole point; lens only on the held thumb |
| Bottom sheet | `glass-container` | The canonical case: glass back panel, system controls inside |
| Tab bar | `glass-native` | Apple ships the bar as glass; items stay system |
| Toolbar | `glass-container` | Buttons and toggles inside are tinted, not glass |
| Search | `glass-container` | The field is solid; the bar behind it may be glass |
| Button | `keep-system` | Press feedback and tint carry it; never glass |
| Menu | `glass-container` | The panel may be glass; the rows inside stay solid |

## Worked examples

**Good — glass sheet with system controls**

```text
Glass Bottom Sheet (veil)
└─ row "Notifications"      ← plain label
   └─ UISwitch-style switch  ← solid track
```

**Good — glass toolbar with tinted toggles**

```text
Glass Toolbar (dew)
├─ back button        ← system
├─ title
└─ toggle button      ← tinted background when active, not a glass lens
```

**Good — transient lens on a held thumb**

```text
Slider (solid track)
└─ thumb              ← becomes a glass lens only while dragging
```

**Bad — every control glass**

```text
Glass card
└─ glass switch on a glass row on a glass sheet
```

Three lenses with no edge left to define hierarchy; the switch's on/off colour now depends on the
photo behind it. This is the failure mode the whole document exists to prevent.

## Readability guardrails

- `dew` and `prism` run at 0 blur, so they never hide the background. That is the point, and it is
  also the risk: text needs adaptive ink (`--ink-1` + `--ink-shadow`) and an edge to separate it
  from the photo.
- `veil` (4 px blur, 18% tint) exists for multi-paragraph content and dense form controls. Use it
  for any sheet, dialog or card where reading is the primary task.
- Never place glass over a flat uniform surface. GLASS rule #2: "Every glass surface must have
  something real to refract."

## Accessibility

- Glass must degrade under `prefers-reduced-transparency` to an opaque surface, and under
  `prefers-contrast: more` to a higher-contrast one. Apple's own variants change with these
  settings; ours must too.
- State must never be communicated by colour alone (HIG Toggles), which is one more reason the
  switch track stays solid and its thumb position carries the state.
- A control that is glass while held must still be fully operable with keyboard and screen reader,
  where "held" does not exist.
