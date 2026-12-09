# Apple HIG — index for GLASS

Apple's Human Interface Guidelines are the first link of the reference chain. This file is
the working index: what the HIG actually says about the controls we ship, and where it is
silent so we do not invent rules.

**How this was read.** Every page below was fetched on 2026-12-09 from
`developer.apple.com/design/human-interface-guidelines/`. HIG pages are client-rendered, so a
plain fetch returns only the `<title>`; Apple publishes a Markdown alternate at
`…/human-interface-guidelines/<slug>.md`, which returns the full article. Use that when you
re-verify a rule. All quotes below are first-party Apple; no secondary source was used.

## The two rules that govern the whole system

**1. Glass is a functional layer, not a texture.** From Materials:

> "Don't use Liquid Glass in the content layer… Instead, use standard materials for elements
> in the content layer, such as app backgrounds."

> "An exception to this is for controls in the content layer with a transient interactive
> element like sliders and toggles; in these cases, the element takes on a Liquid Glass
> appearance to emphasize its interactivity when a person activates it."

That exception is the most important sentence for this design system. Apple does put glass on
a switch or a slider — **while it is being touched**. It is a transient, activated state, not
the resting appearance. A resting glass switch is our invention, not Apple's.
([materials](https://developer.apple.com/design/human-interface-guidelines/materials))

**2. Motion is feedback, not decoration.** From Motion:

> "Add motion purposefully… Don't add motion for the sake of adding motion."

> "Let people cancel motion. As much as possible, don't make people wait for an animation to
> complete before they can do anything."

> "Strive for realistic feedback motion that follows people's gestures and expectations."

> "Aim for brevity and precision in feedback animations."
> ([motion](https://developer.apple.com/design/human-interface-guidelines/motion))

## Component rules

### Toggles
`https://developer.apple.com/design/human-interface-guidelines/toggles`

- **Definition** — "A toggle lets people choose between a pair of opposing states, like on and
  off, using a different appearance to indicate each state."
- **Use it** — "to help people choose between two opposing values that affect the state of
  content or a view."
- **Don't** — "if you need to support other types of actions — such as choosing from a list of
  items — use a different component, like a pop-up button."
- **iOS/iPadOS placement** — "Use the switch toggle style only in a list row"; "Outside of a
  list, use a button that behaves like a toggle, not a switch."
- **macOS placement** — "Use switches, checkboxes, and radio buttons in the window body, not
  the window frame. In particular, avoid using these components in a toolbar or status bar."
- **States** — "Make sure the visual differences in a toggle's state are obvious."
  **Do not rely on color alone**: "Avoid relying solely on different colors to communicate
  state, because not everyone can perceive the differences."
- **Silent on** — pressed, disabled, focused, keyboard, haptics, Reduce Motion, a11y values.

### Segmented controls
`https://developer.apple.com/design/human-interface-guidelines/segmented-controls`

- **Definition** — "a linear set of two or more segments, each of which functions as a button";
  all segments are usually equal in width.
- **Use it** — "to provide closely related choices that affect an object, state, or view";
  iOS: "to switch between closely related subviews."
- **Don't mix modes** — "Don't assign actions to segments in a control that otherwise
  represents selection state, and don't show a selection state for segments in a control that
  otherwise performs actions."
- **Count** — "no more than about five to seven segments in a wide interface and no more than
  about five segments on iPhone."
- **Composition** — keep segments the same size; "Prefer using either text or images — not a
  mix of both"; use nouns or noun phrases; text labels do not need introductory text.
- **Use instead** — "For switching between completely separate sections of an app, use a tab
  bar instead."
- **Silent on** — pressed, disabled, keyboard, haptics; only tvOS describes focus-driven
  selection.

### Sliders
`https://developer.apple.com/design/human-interface-guidelines/sliders`

- **Definition** — "a horizontal track with a control, called a thumb, that people can adjust
  between a minimum and maximum value"; the track fills up to the thumb.
- **Use it** — continuous values; "Consider supplementing a slider with a corresponding text
  field and stepper. Especially when a slider represents a wide range of values."
- **Hard exclusion (iOS/iPadOS)** — "Don't use a slider to adjust audio volume. If you need to
  provide volume control in your app, use a volume view."
- **Direction is a rule** — minimum on the leading side, maximum on the trailing side
  (bottom → top for vertical).
- **Tick marks** — use them for accuracy; "It's unnecessary to label every tick mark…
  labeling only the minimum and maximum values is sufficient."
- **Silent on** — pressed, disabled, keyboard, haptics.

### Sheets
`https://developer.apple.com/design/human-interface-guidelines/sheets`

- **Definition** — "A sheet helps people perform a scoped task that's closely related to their
  current context."
- **Use it** — requesting specific information, "a simple task that they can complete before
  returning to the parent view."
- **Don't** — "For complex or prolonged user flows, consider alternatives to sheets"
  (full-screen modal on iOS, new window on macOS).
- **One at a time** — "Display only one sheet at a time from the main interface… If something
  people do within a sheet results in another sheet appearing, close the first sheet before
  displaying the new one."
- **Resizable sheets (iOS/iPadOS)** — a grabber plus detents; "large is the height of a fully
  expanded sheet and medium is about half of the fully expanded height"; custom detents are
  allowed; people can tap the grabber "to cycle through the detents."
- **Dismiss** — "Support swiping to dismiss a sheet. People expect to swipe vertically to
  dismiss a sheet instead of tapping a dismiss button." With unsaved changes, confirm first.
- **Buttons** — Cancel leading, Done trailing; "If you provide a Done button, always pair it
  with a Cancel button"; never show Cancel + Done + Back together.
- **Accessibility** — the grabber "works with VoiceOver so people can resize the sheet without
  seeing the screen."

### Tab bars
`https://developer.apple.com/design/human-interface-guidelines/tab-bars`

- **Definition** — "A tab bar lets people navigate between top-level sections of your app" and
  preserves each section's navigation state.
- **Use it** — navigation only: "If you need to provide controls that act on elements in the
  current view, use a toolbar instead."
- **Keep it visible** — don't hide it; don't disable buttons: "Don't disable or hide tab bar
  buttons, even when their content is unavailable."
- **Count** — "it's generally easier to navigate among fewer tabs"; iPadOS default "five or
  fewer"; avoid overflow/More.
- **Anatomy** — always include labels; compact = icon above label, regular = side by side;
  optional badge and attached accessory; iOS can add a dedicated search tab at the trailing end.
- **Material** — on iOS, tab items "rest on a Liquid Glass background that allows content
  beneath to peek through" — the tab bar is one of the places Apple ships glass on the control.
- **Placement** — iOS floats above content at the bottom; iPadOS moves near the top, optionally
  convertible to a sidebar.

### Buttons · Toolbars · Search fields · Menus
The rules that matter most to this system:

- **Buttons** — "A button initiates an instantaneous action"; always include a press state;
  a hit region of at least 44×44 pt (60×60 in visionOS); use style, not size, to distinguish
  the preferred action; one or two prominent buttons per view; never a destructive primary;
  "Avoid creating a custom button that uses a white background fill and black text or icons.
  The system reserves this visual style to convey the toggled state."
  ([buttons](https://developer.apple.com/design/human-interface-guidelines/buttons))
- **Toolbars** — "provides convenient access to frequently used commands, controls,
  navigation, and search"; leading items are not customizable; trailing items stay visible;
  "Use the `.prominent` style for key actions such as Done or Submit" and put the single primary
  action on the trailing side; "Reduce the use of toolbar backgrounds and tinted controls… use a
  ScrollEdgeEffectStyle when necessary to distinguish the toolbar area from the content area";
  custom controls must be **concentric** with the bar's corner radius.
  ([toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars))
- **Search fields** — a Search icon, a Clear button and placeholder text; start search as
  people type; iOS allows exactly three entry points (tab, toolbar, inline); search at the
  bottom when it is a priority, at the top when content at the bottom matters more.
  ([search-fields](https://developer.apple.com/design/human-interface-guidelines/search-fields))
- **Menus** — space-efficient command lists; don't nest deeply ("Use submenus sparingly");
  unavailable items appear dimmed but the menu stays openable; toggled items use a changeable
  label or a checkmark. ([menus](https://developer.apple.com/design/human-interface-guidelines/menus))

## Cross-cutting foundations

### Materials (Liquid Glass)
`https://developer.apple.com/design/human-interface-guidelines/materials`

- Two variants: **regular** ("blurs and adjusts the luminosity of background content to
  maintain legibility"; for text-heavy surfaces like alerts and popovers) and **clear**
  ("highly translucent… for components that float above media backgrounds"). Most system
  components use `regular`.
- Dimming for `clear`: "If the underlying content is bright, consider adding a dark dimming
  layer of 35% opacity."
- Use sparingly: "Limit these effects to the most important functional elements in your app."
- Its appearance changes with system settings, including accessibility settings that "reduce
  transparency or increase contrast".
- Semantic choice: "Choose materials and effects based on semantic meaning and recommended
  usage. Avoid selecting a material or effect based on the apparent color it imparts."
- Vibrancy levels: label / secondaryLabel / tertiaryLabel / quaternaryLabel; avoid
  quaternary on `thin` and `ultraThin`.

### Layout and safe areas
`https://developer.apple.com/design/human-interface-guidelines/layout`

- Order by importance top-to-bottom, leading-to-trailing; align to show relationship; indent
  to show hierarchy.
- **Differentiate controls from content**: "Instead of applying a solid or semi-opaque
  background color beneath controls, use a scroll edge effect to visually elevate controls
  above content."
- Extend full-screen content underneath sidebars, toolbars and tab bars.
- Size classes, not device types: "Describe the actual space available."
- Dynamic Type: horizontally adjacent views may need to stack, rows may need to grow.

### Motion
`https://developer.apple.com/design/human-interface-guidelines/motion`

- Four properties: optional, cancellable, realistic, brief.
- Liquid Glass motion "responds to direct touch interaction with greater emphasis… but
  produces a more subdued effect when a person interacts using a trackpad."
- Generally avoid adding motion to frequent UI interactions — the system already animates
  standard controls.
- visionOS comfort rules (peripheral motion, 0.2 Hz oscillation) are noted for completeness;
  they do not bind our web targets.

### Accessibility
`https://developer.apple.com/design/human-interface-guidelines/accessibility`

- **Hit targets** — buttons need a hit region of at least 44×44 pt (60×60 visionOS). The
  Accessibility page's control-size table: iOS/iPadOS default 44×44, minimum 28×28; macOS
  28×28 / 20×20; tvOS 66×66 / 56×56; visionOS 60×60 / 28×28; watchOS 44×44 / 28×28. Spacing
  matters as much as size.
- **Text** — support at least 200% text scaling; iOS/iPadOS default 17 pt, minimum 11 pt.
- **Contrast** — WCAG AA: 4.5:1 up to 17 pt, 3:1 at 18 pt+, 3:1 for bold at any size.
- **Never color alone** — "Offer visual indicators, like distinct shapes or icons, in addition
  to color."
- **Gesture alternatives** — if a swipe dismisses a view, also provide a button.
- **Reduce Motion** — the requirement lives in Accessibility → Cognitive: "reduce automatic and
  repetitive animations, including zooming, scaling, and peripheral motion", by tightening
  springs, tracking gestures directly, avoiding z-axis depth changes, replacing transitions
  with fades, and avoiding blur in/out animations.
- **Reduce Transparency** — Apple gives almost nothing here. The only statement is in Materials:
  Liquid Glass appearance can differ when people "reduce transparency or increase contrast".
  **Do not attribute a detailed Reduce Transparency policy to Apple.**

## Where the HIG is silent — do not invent

| Component | pressed | disabled | focused | keyboard | haptics | Reduce Motion | a11y labels |
|---|---|---|---|---|---|---|---|
| Toggles | — | — | — | — | — | — | — |
| Segmented | — | — | tvOS only | — | — | — | partial |
| Sliders | — | — | — | — | — | — | — |
| Sheets | — | multi-step Done | — | — | — | — | grabber + VoiceOver |
| Tab bars | forbidden to hide/disable | — | tvOS | — | — | — | labels, contrast |
| Buttons | required | visionOS | visionOS | Return | visionOS has none | — | hit region |
| Toolbars | — | — | system-defined | — | — | — | distinguishability |
| Search fields | — | — | focus + keyboard | — | — | — | iPad autofocus exception |
| Menus | — | dimmed, inert | — | command display | — | — | tap target size |

If a rule is not in the table above and not in the page it links to, it is our opinion and
must be labelled as such in the dossier.

## Sources verified 2026-12-09

| Page | URL |
|---|---|
| Toggles | https://developer.apple.com/design/human-interface-guidelines/toggles |
| Segmented controls | https://developer.apple.com/design/human-interface-guidelines/segmented-controls |
| Sliders | https://developer.apple.com/design/human-interface-guidelines/sliders |
| Sheets | https://developer.apple.com/design/human-interface-guidelines/sheets |
| Tab bars | https://developer.apple.com/design/human-interface-guidelines/tab-bars |
| Buttons | https://developer.apple.com/design/human-interface-guidelines/buttons |
| Toolbars | https://developer.apple.com/design/human-interface-guidelines/toolbars |
| Search fields | https://developer.apple.com/design/human-interface-guidelines/search-fields |
| Menus | https://developer.apple.com/design/human-interface-guidelines/menus |
| Materials | https://developer.apple.com/design/human-interface-guidelines/materials |
| Motion | https://developer.apple.com/design/human-interface-guidelines/motion |
| Layout | https://developer.apple.com/design/human-interface-guidelines/layout |
| Accessibility | https://developer.apple.com/design/human-interface-guidelines/accessibility |
