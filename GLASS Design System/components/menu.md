# Menu

**Verdict:** `veil` lens panel · **Status:** production `web/GlassMenu.tsx`, preview in playground
**Playground:** Components → 第二批预览 → 菜单

## 1. Apple HIG

Source: <https://developer.apple.com/design/human-interface-guidelines/menus> (verified 2026-12-09)

- **Definition.** "A menu reveals its options when people interact with it, making it a
  space-efficient way to present commands"; each menu item "represents a command, option, or state
  that affects the current selection or context."
- **Variants.** A pop-up or pull-down button reveals options related to its action; a context menu
  gives quick access to a few frequent actions; the menu bar carries all commands.
- **Keep it shallow.** "Use submenus sparingly. Each submenu adds complexity to the interface and
  hides the items it contains"; "restrict them to a single level."
- **Length.** "Be mindful of menu length… If a menu is too long, consider dividing it into separate
  menus." Long user-generated lists are the exception — scrolling is acceptable there.
- **Unavailable items stay visible.** "Show people when a menu item is unavailable. An unavailable
  menu item often appears dimmed and doesn't respond to interactions. If all of a menu's items are
  unavailable, the menu itself needs to remain available."
- **State items.** Use a changeable label ("Show Map" → "Hide Map"), a verb when needed, or "a
  checkmark to show that an attribute is currently in effect" on the leading edge.
- **Consistency.** "Apply a uniform visual treatment across menu items in the same group… provide
  icons for all menu items in a group, or none of them."
- **Labels.** Title-style capitalization; "Append an ellipsis to a menu item's label when the action
  requires more information before it can complete."

## 2. Apple UI Kit

Calibrated against the iOS 27 kit.

| Property | Value (calibrated / our implementation) |
|---|---|
| Panel | rounded ~14 pt, glass on iOS 26, drop shadow |
| Item height | 44 pt; our implementation matches, so a menu row and a toolbar button share the same target |
| Leading slot | 16 pt checkmark column, then optional icon |
| Separator | 1 pt line with 4 pt vertical margins |
| Destructive | system red label, same layout |
| Width | 220–300 pt; truncate, never wrap |

## 3. Real Apple examples

- **Photos → …** — Share / Duplicate / Add to Album / Hide / Delete, with Delete separated and red.
- **Files** — context menu with a disabled item when the selection is read-only.
- **Music track menu** — checkmark on the current item; the list can be longer than the viewport and
  scrolls.
- Counter-example: **Settings**. It uses navigation rows, not menus; a menu would hide options that
  deserve to be seen.

## 4. Material

GLASS tier: `veil` on the panel (glass with enough backing that text stays razor sharp).

- This is Apple's own use of glass on a menu, so the panel may be glass — and should be, if it floats
  over media.
- **Items are not glass.** A glass row inside a glass menu loses both the hover highlight and the
  destructive colour.
- Never animate the panel's blur; animate opacity and scale only.

## 5. Motion

| Stage | Behaviour | Reference |
|---|---|---|
| Open | panel fades and scales from its trigger corner | 140 ms, `scale 0.96 → 1`, origin top-leading |
| Close | reverse, faster (100 ms) | same curve |
| Keyboard | first item focused on open; arrows cycle; Enter selects; Esc closes and returns focus | our implementation |
| Selection | menu closes immediately; the action's feedback belongs to the caller | — |

Reduced motion: the panel appears instantly — no scale, no fade.

## 6. Open-source references

| Repo | License | Source entry | What to take |
|---|---|---|---|
| [9und30/glassy-liquid](https://github.com/9und30/glassy-liquid) | MIT | `src/components/menu.ts`, `src/interaction/morph.ts` | Menu growing out of its trigger while the glass stays attached |
| [tweeedlex/react-magic-ui](https://github.com/tweeedlex/react-magic-ui) | MIT | `src/components/select/Select.tsx` | Portal + scroll-lock helpers and the nesting rule |
| [jaydickinson/free-gsap-effects](https://github.com/jaydickinson/free-gsap-effects) | MIT (snippets) | `hamburger-fullscreen-menu/` | Focus trap and restore when a menu covers the screen |
| Radix UI primitives (via vaul dependency) | MIT | `@radix-ui/react-dropdown-menu` | The full a11y treatment if you need submenus, typeahead and collision flipping |

## 7. Our experiment

Playground page: **Components → 第二批预览 → 菜单**.

- Trigger + five items: checkmark, icon, separator, disabled item, destructive item.
- Keyboard: ArrowDown/ArrowUp cycle, Enter selects, Escape closes and refocuses the trigger.
- What the experiment proved: the panel can be glass and still readable as long as the items keep a
  solid hover highlight; the destructive item needs the separator more than the icon.

## 8. Our component

```tsx
<GlassMenu
  trigger={<GlassButton variant="tinted">更多</GlassButton>}
  items={[
    { id: 'favorite', label: '已收藏', checked: true },
    { id: 'rename', label: '重命名', icon: <Pencil /> },
    { id: 'copy', label: '拷贝', icon: <Copy />, separatorBefore: true },
    { id: 'export', label: '导出原图', disabled: true },
    { id: 'delete', label: '删除照片', destructive: true, separatorBefore: true },
  ]}
  onSelect={handleSelect}
  placement="bottom-start"   // or "bottom-end"
/>
```

- File: `web/GlassMenu.tsx`. The trigger is cloned to add `aria-haspopup`, `aria-expanded` and the
  click handler; the panel is `role="menu"` with `menuitem` rows.
- Keyboard and outside-click handling are built in; focus returns to the trigger on close.
- `focusOnOpen` (default `true`) moves focus to the first item. Set it to `false` when the menu is
  rendered as a still, for example in a gallery, so opening it cannot steal focus on page load.
- The panel is glass, the rows are not; one level only — no submenus.
- Caveat: the panel is absolutely positioned inside the trigger's wrapper. Inside an
  `overflow: hidden` container it will clip; a product that needs menus in scroll containers should
  portal it (Radix) rather than fight the CSS.
- Reduced motion: the panel appears instantly (no scale or fade).

**Status:** production component since 2026-12-09.
