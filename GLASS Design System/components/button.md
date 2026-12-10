# Button

**Verdict:** `dew` lens pill · **Status:** production `web/GlassButton.tsx`, preview in playground
**Playground:** Components → 第二批预览 → 按钮

## 1. Apple HIG

Source: <https://developer.apple.com/design/human-interface-guidelines/buttons> (verified 2026-12-09)

- **Definition.** "A button initiates an instantaneous action"; its three attributes are style,
  content, and role.
- **Roles.** Normal, Primary ("the default button"), Cancel, Destructive. "A primary button uses an
  app's accent color, whereas a destructive button uses the system red color."
- **One or two.** "use a button that has a prominent visual style for the most likely action in a
  view… Keep the number of prominent buttons to one or two per view."
- **Style, not size.** "Use style — not size — to visually distinguish the preferred choice among
  multiple options."
- **Never a destructive primary.** "Don't assign the primary role to a button that performs a
  destructive action, even if that action is the most likely choice."
- **Press state is mandatory.** "Always include a press state for a custom button. Without a press
  state, a button can feel unresponsive."
- **Hit region.** "a button needs a hit region of at least 44x44 pt — in visionOS, 60x60 pt."
- **Reserved look.** "Avoid creating a custom button that uses a white background fill and black
  text or icons. The system reserves this visual style to convey the toggled state."
- **Progress.** Use an activity indicator when the action does not finish instantly ("Checkout" →
  "Checking out…").

## 2. Apple UI Kit

Calibrated against the iOS 27 kit.

| Property | Value (calibrated / our implementation) |
|---|---|
| Filled | accent background, white label |
| Tinted | accent at 12–22% behind accent label |
| Plain | transparent background, accent label |
| Destructive | system red at 14–20% behind a red label; reserve a filled red fill for the single confirm action in an alert-like dialog |
| Height | our md 36 pt inside a 44 pt hit area; sm 30, lg 46 |
| Radius | capsule in toolbars/alerts; rounded rect in forms |
| Icon | 16–18 pt with 6 pt gap to the label |

## 3. Real Apple examples

- **Alerts** — one filled cancel/OK pair; the destructive one is red and never primary.
- **Notes edit mode** — a single prominent Done; no competing primary.
- **Photos delete** — red destructive inside the more menu, guarded by a confirmation.
- Counter-example: **Control Center** toggles are buttons-as-toggle, not buttons. Their filled /
  unfilled state is state, not style.

## 4. Material

GLASS tier: `dew` lens. The filled role is an accent-tinted lens, not a flat fill; the press squash is the GLASS press response.

- Press feedback is the material expression: the GLASS squash (`scaleX 1.07 / scaleY 0.91`).
- A glass button over a photo loses its role signal — you cannot tell filled from tinted when the
  background changes under it.
- The only glass near a button is the container it sits on (toolbar, sheet, dock).

## 5. Motion

| Stage | Behaviour | Reference |
|---|---|---|
| Press | squash horizontally, compress vertically, 160 ms out | GLASS press squash |
| Release | spring back, no overshoot beyond rest | `release 0.5 s / bounce 0.38`, or CSS 160 ms |
| Disabled | no motion, 40% opacity | — |
| Keyboard | Space/Enter produce the same press state | our implementation |

Reduced motion: opacity change instead of transform; the pressed state must still be visible.

## 6. Open-source references

| Repo | License | Source entry | What to take |
|---|---|---|---|
| [9und30/glassy-liquid](https://github.com/9und30/glassy-liquid) | MIT | `src/components/button.ts`, `src/interaction/press.ts` | Press illumination from the touch point; the prominent/cancel roles |
| [tweeedlex/react-magic-ui](https://github.com/tweeedlex/react-magic-ui) | MIT | `src/components/button/Button.tsx` | Variant/size API shape and the "one prominent action" policy in its `llms.txt` |
| GLASS `web/Magnetic.tsx` | MIT (this repo) | `Magnetic.tsx` | The squash values we standardised on (`1.07 / 0.91`) |
| [jaydickinson/free-gsap-effects](https://github.com/jaydickinson/free-gsap-effects) | MIT (snippets) | `copy-to-clipboard-button/` | Feedback for an action that completes instantly |

## 7. Our experiment

Playground page: **Components → 第二批预览 → 按钮**.

- Four roles plus a disabled button, then three sizes.
- Press each one: the squash is the feedback; nothing changes colour or material.
- What the experiment proved: squash reads as "responsive" at 30 pt and as "bouncy" at 46 pt; keep
  the same duration and it still feels like one system.

## 8. Our component

```tsx
<GlassButton variant="filled">完成</GlassButton>
<GlassButton variant="tinted">继续</GlassButton>
<GlassButton variant="plain" icon={<Share />}>分享</GlassButton>
<GlassButton variant="destructive" icon={<Trash2 />}>删除</GlassButton>
<GlassButton size="sm" | "md" | "lg" />
```

- File: `web/GlassButton.tsx`; a real `<button>` that forwards every native prop.
- No glass variant exists, by decision. `squash={false}` exists for full-width list buttons where a
  scale would look wrong.
- The destructive variant is a red tint with red text, not a filled red button: a filled red pill
  out-shouts the primary action, which is exactly what HIG warns against. Use a filled red fill only
  when that button is the single confirm action in an alert-like dialog.
- Contrast, measured: white on the accent measures 3.65:1 (`#0A84FF`) and 4.02:1 (`#007AFF`) — the
  same pair Apple ships, below WCAG AA for normal text. On surfaces where AA is a hard requirement,
  use the tinted variant (accent text on a dark surface measures 5.29:1) or raise the label to the
  18.66 px bold large-text threshold. Do not darken the accent just for this; it stops looking like
  the platform.
- Focus ring only for `:focus-visible`.
- One prominent button per view, trailing side, never destructive.
- Reduced motion: opacity feedback instead of the transform.

**Status:** production component since 2026-12-09.
