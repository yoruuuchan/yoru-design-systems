# Tab bar

**Verdict:** `dew` lens bar · **Status:** production `web/GlassTabBar.tsx`, preview in playground
playground (no production component yet)
**Playground:** Components → 标签栏

## 1. Apple HIG

Source: <https://developer.apple.com/design/human-interface-guidelines/tab-bars> (verified 2026-12-09)

- **Definition.** "A tab bar lets people navigate between top-level sections of your app";
  it helps people "understand the different types of information or functionality that an app
  provides" and preserves each section's navigation state.
- **Navigation, not actions.** "Use a tab bar to support navigation, not to provide actions.
  If you need to provide controls that act on elements in the current view, use a toolbar
  instead."
- **Always visible.** "Make sure the tab bar is visible when people navigate to different
  sections… If you hide the tab bar, people can forget which area of the app they're in."
  The exception is a modal view covering it.
- **Never disable.** "Don't disable or hide tab bar buttons, even when their content is
  unavailable… If a section is empty, explain why its content is unavailable."
- **Labels are required.** "Include tab labels… A tab label appears beneath or beside a tab bar
  icon"; compact views put the icon above the label, regular views side by side.
- **Count.** "it's generally easier to navigate among fewer tabs"; iPadOS default "five or fewer";
  "Avoid overflow tabs."
- **Optional parts.** A badge (red oval, count or `!`), an attached accessory (e.g. the Music
  mini player), and — new in iOS — a dedicated search tab at the trailing end.
- **Material.** On iOS, tab items "rest on a Liquid Glass background that allows content beneath
  to peek through."
- **Adaptation.** iOS floats the bar at the bottom; iPadOS puts it near the top, optionally
  convertible to a sidebar.

## 2. Apple UI Kit

| Property | Value (calibrated) |
|---|---|
| Height | 49 pt + bottom safe area (classic bar); our floating item is min 44 pt tall |
| Hit area | each tab is a 44 pt-tall button in both variants |
| Icon | ~25 pt, filled when selected (prefer filled SF Symbols) |
| Label | ~10 pt, always present, single word when possible |
| Colour | accent tint for the selected item only; monochrome otherwise |
| Background | iOS 26+: Liquid Glass; earlier: opaque bar with a hairline separator |
| Compact / regular | icon above label / icon beside label |

HIG warns: "Avoid applying a similar color to tab labels and content layer backgrounds… prefer a
monochromatic appearance for tab bars."

## 3. Real Apple examples

- **Music, Photos, App Store, Podcasts** — bottom bar, 4–5 tabs, each with its own navigation
  stack that survives switching.
- **Settings** — deliberately **no** tab bar: settings is a single hierarchy, not parallel
  sections. A good counter-example when someone asks for tabs "because apps have them".
- **iPadOS Files / Notes** — tab bar at the top with a sidebar toggle; the same model adapted to
  a larger size class.
- **iOS 26 minimised bar** — scrolling down minimises the floating bar to a compact pill;
  tapping a tab or scrolling to the top restores it.

## 4. Material

GLASS tier: `prism` for the floating bar over media, `dew` for a calmer canvas. The bar is one
of the few places Apple ships glass on the control itself.

- The bar is glass; the **tab items are not**. Selected item gets a tinted pill or a tint, not a
  second lens.
- The floating bar needs a rich background. Over a flat white list the glass reads as a grey
  smudge — fall back to the opaque bar.
- Keep the bar monochrome. Colour belongs to the selected item only.
- On scroll, use a scroll-edge blur behind the bar rather than a solid colour block (HIG Layout:
  "use a scroll edge effect to visually elevate controls above content").

## 5. Motion

| Stage | Behaviour | Reference |
|---|---|---|
| Switch tab | content cross-fades; the bar itself does not move | 150–200 ms cross-fade |
| Selection pill | travels between tabs when the variant has one | `layout 0.38s / bounce 0.14`; our playground dock uses 380/28 |
| Press | the pressed tab compresses slightly | `press 0.22s / bounce 0.18` |
| Minimise (iOS 26) | bar shrinks to a pill on scroll-down, restores on scroll-up | `morph 0.46s / bounce 0.2` from our spring set; Apple behaviour, not implemented in any reference we vendored |
| Reorder (iOS 26) | long-press enters reorder; tabs lift and follow | not implemented by us |

Rules:

- Never animate the content and the bar with different curves; they are one navigation event.
- Do not slide the whole bar between tabs. Only the selection indicator moves.
- Reduced motion: selection is instant (no pill travel); cross-fading the content is the host app's job.

## 6. Open-source references

| Repo | License | Source entry | What to take |
|---|---|---|---|
| [9und30/glassy-liquid](https://github.com/9und30/glassy-liquid) | MIT | `src/components/selector.ts` (`<glass-tab-bar>`), `src/components/progressive-blur.ts` | Floating glass bar, tab items on glass, scroll-edge blur in six bands |
| [tweeedlex/react-magic-ui](https://github.com/tweeedlex/react-magic-ui) | MIT | `src/components/topbar/Topbar.tsx`, `src/components/sidebar/Sidebar.tsx` | Bar composition (`Brand` / `Section` / `Actions`) and the sidebar-adaptable pattern |
| [jaydickinson/free-gsap-effects](https://github.com/jaydickinson/free-gsap-effects) | MIT (snippets) | `sliding-indicator-tabs/` | Indicator travel and stretch, container height sync |
| [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass) | MIT | `glass-tabs.tsx`, `glass-lens.tsx` (vendored in the lab) | A shared-layout lens that can serve both segmented controls and tab pills |

## 7. Our experiment

Playground page: **Components → 标签栏**.

1. **Classic opaque bar** — 49 pt, icon + label, tinted selection.
2. **iOS 26 floating capsule** — glass bar over a rich backdrop.
3. **Glass dock + sliding pill** — `layoutId` pill travelling between tabs, with press squash.

What the experiment proved:

- The floating capsule only works when content scrolls underneath it; on a static page it looks
  like a floating button, not navigation.
- A glass bar with a glass pill is one lens too many; the pill must be opaque.
- Labels are not optional at 4+ tabs — icon-only tabs were unreadable in testing.

## 8. Our component

**Decision (frozen).** A `dew` glass bar, floating or edge-to-edge; each item stays legible above
the lens. Apple supplies the 3–5 tab model, visibility and `aria-current` behaviour.

```tsx
<GlassTabBar
  items={[
    { value: 'home', label: '首页', icon: <Home /> },
    { value: 'favorites', label: '收藏', icon: <Heart />, badge: 3 },
    { value: 'camera', label: '相机', icon: <Camera /> },
    { value: 'profile', label: '我的', icon: <User /> },
  ]}
  value={tab}
  onChange={setTab}
  variant="floating"   // "floating" | "bar"
  tone="dark"
  aria-label="主导航"
/>
```

- File: `web/GlassTabBar.tsx`. A `<nav>` landmark; each tab is a button with `aria-current="page"`
  on the active one.
- 3–5 tabs; labels always; filled icons; badge for counts.
- Never hide or disable a tab; show an empty state inside the section instead.
- The floating capsule is glass; the items are not — the active item gets an accent-tinted pill.
- Floating variant requires content scrolling underneath; otherwise use `bar`.

**Status:** production component since 2026-12-09. Preview: glass-lab playground →
Components → 产品件预览.
