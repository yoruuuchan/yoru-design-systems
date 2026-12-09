# Component index

One row per component: where Apple defines it, where the kit draws it, our verdict, and where
the live experiment lives. The verdict is the shortest possible answer to "should this be glass?"

| Component | Apple HIG | Apple kit artefact | Verdict | Dossier | Playground |
|---|---|---|---|---|---|
| Switch | [Toggles](https://developer.apple.com/design/human-interface-guidelines/toggles) | iOS 27 kit · Switch (solid track, 51×31 pt calibrated) | `keep-system` | [switch.md](../../components/switch.md) | Components → 开关 |
| Segmented control | [Segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls) | iOS 27 kit · Segmented control (pill; lives on bars) | `glass-container` | [segmented-control.md](../../components/segmented-control.md) | Components → 分段控件 |
| Slider | [Sliders](https://developer.apple.com/design/human-interface-guidelines/sliders) | iOS 27 kit · Slider (thin track, round thumb) | `keep-system` | [slider.md](../../components/slider.md) | Components → 滑杆 |
| Bottom sheet | [Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets) | iOS 27 kit · Sheet, grabber, medium/large detents | `glass-container` | [bottom-sheet.md](../../components/bottom-sheet.md) | Components → 底部弹出层 |
| Tab bar | [Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars) | iOS 27 kit · Tab bar on Liquid Glass, labels required | `glass-native` | [tab-bar.md](../../components/tab-bar.md) | Components → 标签栏 |
| Toolbar | [Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars) | iOS 27 kit · Toolbar, prominent trailing item | `glass-container` | [toolbar.md](../../components/toolbar.md) | Components → 第二批预览 |
| Search | [Search fields](https://developer.apple.com/design/human-interface-guidelines/search-fields) | iOS 27 kit · Search field, three iOS entry points | `glass-container` | [search.md](../../components/search.md) | Components → 第二批预览 |
| Button | [Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons) | iOS 27 kit · Filled / tinted / plain, four roles | `keep-system` | [button.md](../../components/button.md) | Components → 第二批预览 |
| Menu | [Menus](https://developer.apple.com/design/human-interface-guidelines/menus) | iOS 27 kit · Small / medium / large menu layouts | `glass-container` | [menu.md](../../components/menu.md) | Components → 第二批预览 |

## Why the verdicts differ

- `keep-system` — the control's job is to express a value or a state at a glance. Glass makes
  the state depend on the background, which is the one thing it must not do. Apple's own
  Material exception lets the *activated* element take glass; the resting element stays solid.
- `glass-container` — glass is the surface the control sits on (sheet, toolbar, card). The
  control itself keeps its system appearance. This is Apple's dominant use of Liquid Glass.
- `glass-native` — Apple ships the control surface as glass: the iOS 26+ tab bar is the clearest
  case, with tab items resting "on a Liquid Glass background that allows content beneath to peek
  through".

## Adding the next batch

1. Read the HIG page via its `.md` alternate and add the rules to
   [`hig.md`](hig.md) under "Component rules".
2. Check the kit for the real anatomy; record only numbers you can justify, and label
   calibrated values as calibrated.
3. Write the dossier from [`components/_TEMPLATE.md`](../../components/_TEMPLATE.md).
4. Add the playground experiment before deciding the verdict — the verdict must survive contact
   with a live background.
5. Add the row here and to the table in [`components/README.md`](../../components/README.md).
