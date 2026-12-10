# Component index

One row per component: where Apple defines it, where the kit draws it, our verdict, and where
the live experiment lives. The verdict is the shortest possible answer to "should this be glass?"

| Component | Apple HIG | Apple kit artefact | Verdict | Dossier | Playground |
|---|---|---|---|---|---|
| Switch | [Toggles](https://developer.apple.com/design/human-interface-guidelines/toggles) | iOS 27 kit · Switch (51×31 pt calibrated; GLASS makes it a dew lens) | `dew` lens | [switch.md](../../components/switch.md) | Components → 开关 |
| Segmented control | [Segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls) | iOS 27 kit · Segmented control (pill; lives on bars) | `dew`/`veil` lens | [segmented-control.md](../../components/segmented-control.md) | Components → 分段控件 |
| Slider | [Sliders](https://developer.apple.com/design/human-interface-guidelines/sliders) | iOS 27 kit · Slider (thin track, round thumb) | `dew` lens | [slider.md](../../components/slider.md) | Components → 滑杆 |
| Bottom sheet | [Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets) | iOS 27 kit · Sheet, grabber, medium/large detents | `dew`/`veil` lens | [bottom-sheet.md](../../components/bottom-sheet.md) | Components → 底部弹出层 |
| Tab bar | [Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars) | iOS 27 kit · Tab bar on Liquid Glass, labels required | `dew` lens bar | [tab-bar.md](../../components/tab-bar.md) | Components → 标签栏 |
| Toolbar | [Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars) | iOS 27 kit · Toolbar, prominent trailing item | `dew`/`veil` lens | [toolbar.md](../../components/toolbar.md) | Components → 第二批预览 |
| Search | [Search fields](https://developer.apple.com/design/human-interface-guidelines/search-fields) | iOS 27 kit · Search field, three iOS entry points | `dew`/`veil` lens | [search.md](../../components/search.md) | Components → 第二批预览 |
| Button | [Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons) | iOS 27 kit · Filled / tinted / plain, four roles | `dew` lens | [button.md](../../components/button.md) | Components → 第二批预览 |
| Menu | [Menus](https://developer.apple.com/design/human-interface-guidelines/menus) | iOS 27 kit · Small / medium / large menu layouts | `dew`/`veil` lens | [menu.md](../../components/menu.md) | Components → 第二批预览 |
| Popups & Popovers | [Popovers](https://developer.apple.com/design/human-interface-guidelines/popovers) | Anchored panels & accordions (`stretch`/`morph`/`grow`) | `veil` guardrail | [popup-and-popover.md](../../components/popup-and-popover.md) | Materials → `bilalgursen` → 浮层三态生长 |
| Wheel / Date Reel | [Pickers](https://developer.apple.com/design/human-interface-guidelines/pickers) | Cylindrical 3D reel wheels + reading band | `dew` + `prism` band | [inertia-reel.md](../../components/inertia-reel.md) | Materials → `bilalgursen` → 游走透镜与惯性 |
| Cohesion Dock & Gel Pull | [Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars) | Cohesive bars (`< 6 px`), volume-preserving drag, sweep | `dew`/`prism` lens | [cohesion-dock-and-pull.md](../../components/cohesion-dock-and-pull.md) | Materials → `bilalgursen` → 创意交互与源码对比 |

## Materials used in this index

- `dew` lens — everyday clear optical glass, zero blur. The default material for a control.
- `prism` lens — crystal lens for the moving part (thumb, selection pill).
- `veil` guardrail — the 4 px dense-text tier for sheets, menus and dense forms.

Apple's interaction rules (44 pt targets, drag, snap, keyboard) still apply on top of the material.
GLASS owns the material; Apple supplies only the behaviour.

## Adding the next batch

1. Read the HIG page via its `.md` alternate and add the rules to
   [`hig.md`](hig.md) under "Component rules".
2. Check the kit for the real anatomy; record only numbers you can justify, and label
   calibrated values as calibrated.
3. Write the dossier from [`components/_TEMPLATE.md`](../../components/_TEMPLATE.md).
4. Add the playground experiment before deciding the verdict — the verdict must survive contact
   with a live background.
5. Add the row here and to the table in [`components/README.md`](../../components/README.md).
