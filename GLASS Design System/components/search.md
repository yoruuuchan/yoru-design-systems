# Search

**Verdict:** `dew` lens field · **Status:** production `web/GlassSearchField.tsx`, preview in playground
**Playground:** Components → 第二批预览 → 搜索

## 1. Apple HIG

Source: <https://developer.apple.com/design/human-interface-guidelines/search-fields> (verified 2026-12-09)

- **Definition.** "A search field lets people search a collection of content for specific terms
  they enter"; it "displays a Search icon, a Clear button, and placeholder text."
- **Placeholder.** "Use placeholder text to help people know what they can search for."
- **Start immediately.** "If possible, start search immediately when a person types."
- **iOS has exactly three entry points** — "As a tab in a tab bar; In a toolbar at the bottom or top
  of the screen; Directly inline with content."
- **Placement rule.** "Place search at the bottom if there's room… Place search at the top when it's
  important to defer to content at the bottom of the screen, or there's no bottom toolbar."
- **Inline.** "position an inline search field above the list it searches."
- **Suggestions.** Show recent searches before typing and predictive suggestions while typing;
  "Simplify search results. Provide the most relevant search results first."
- **Autofocus exception.** Focus the field on entry, except on iPad when only a virtual keyboard is
  available — there it is better to leave it unfocused so the keyboard does not cover the view.
- **Silent on** pressed/disabled and haptics; Esc is our addition, not a HIG rule.

## 2. Apple UI Kit

Calibrated against the iOS 27 kit.

| Property | Value (calibrated / our implementation) |
|---|---|
| Field height | 36 pt |
| Radius | 10 pt |
| Fill | white at 82% in light (a solid field on glass), neutral grey `rgba(118,118,128,0.24)` in dark |
| Leading icon | 16 pt magnifier, ~55% opacity |
| Clear button | 22 pt circle, trailing, only when there is text |
| Cancel | plain accent text, appears while active |
| Glass | none on the field; the bar it sits in may be glass |

## 3. Real Apple examples

- **Photos** — a dedicated search tab in iOS 26, with a search field on a landing page.
- **Settings** — inline search pinned above the list it filters.
- **App Store** — search tab; suggestions before typing, results after.
- **Safari** — the address bar is a text field, not a search field; do not copy its behaviour here.

## 4. Material

GLASS tier: `dew` lens on the field itself; switch to `veil` only when the field sits inside a dense form.

- A translucent input destroys text legibility and cursor contrast. Apple never makes one glass.
- If the field sits on a glass toolbar, the toolbar's tint must be strong enough for the neutral
  field fill to read as a field.
- Over a photo without a bar: use `veil` behind the whole search area, not a glass field.

## 5. Motion

| Stage | Behaviour | Reference |
|---|---|---|
| Focus | ring appears only for keyboard focus (`:focus-visible`), never for a pointer press | our implementation |
| Clear | button fades in as soon as text exists | 140 ms opacity |
| Cancel | appears next to the field while active | 160 ms |
| Escape | clears text first, then cancels | our implementation |
| Submit | `Enter` fires `onSubmit`, focus stays for refinement | platform behaviour |

Reduced motion: everything is already opacity-based; nothing changes.

## 6. Open-source references

| Repo | License | Source entry | What to take |
|---|---|---|---|
| [9und30/glassy-liquid](https://github.com/9und30/glassy-liquid) | MIT | `src/components/search.ts` | Search field placed inside a glass toolbar, clear button behaviour |
| [tweeedlex/react-magic-ui](https://github.com/tweeedlex/react-magic-ui) | MIT | `src/components/input/Input.tsx` | Controlled input contract and focus ring treatment |
| [lemuayala/glass-ui](https://github.com/lemuayala/glass-ui) | MIT | `packages/core/src/variants.ts` (`glass-input`) | Field appearance as a preset, plus the reminder that the input is a lens, and `veil` is the fallback for dense forms |
| [jaydickinson/free-gsap-effects](https://github.com/jaydickinson/free-gsap-effects) | MIT (snippets) | `typewriter-text/` | Search suggestion / empty-state motion, if you need it |

## 7. Our experiment

Playground page: **Components → 第二批预览 → 搜索**.

- Field inside a glass card, filtering six photo names live.
- Type to filter; clear; Esc clears; Cancel resets; Enter submits.
- What the experiment proved: the neutral field fill is what makes the glass card behind it feel like
  a container — a glass field would remove the only solid reference point in the card.

## 8. Our component

```tsx
<GlassSearchField
  value={query}
  onValueChange={setQuery}
  onSubmit={run}
  placeholder="搜索照片、地点"
  showCancel
  tone="dark"
/>
```

- File: `web/GlassSearchField.tsx`, a real text input with `role="searchbox"`. `type="search"` is
  deliberately not used: Chromium then paints its own clear button next to ours, so the field would
  show two crosses.
- Clear button is keyboard reachable only when it exists; Escape clears then cancels.
- The field is solid by design; put it on `GlassToolbar` or a `veil` surface.
- Search starts as people type; there is no debounce in the component — add one at the data layer.

**Status:** production component since 2026-12-09.
