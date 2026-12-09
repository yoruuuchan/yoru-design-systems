# Component dossier template

Copy this file to `<component>.md` and keep the nine headings. Delete the instructions once the
section is written — a dossier with "TBD" in it is not a dossier.

**Verdict:** `keep-system` | `glass-container` | `glass-native` · **Status:** draft / frozen ·
**Playground:** the Components page name in the glass-lab

## 1. Apple HIG

- Source URL, verified date.
- Definition (quote Apple, do not paraphrase from memory).
- When to use it; when not to.
- Placement rules that constrain layout.
- States Apple describes.
- What the HIG is **silent** on (pressed, disabled, keyboard, haptics) — so later claims are not
  mistaken for Apple's.

## 2. Apple UI Kit

- Which kit and version (iOS 27, macOS 27, watchOS 26…).
- Measured anatomy: sizes, radii, spacing, type.
- **Label every number as calibrated** unless it is quoted from a HIG page. Apple publishes hit
  targets and type scales, not control heights or radius ladders.
- Light and dark variants; anything the kit does not ship (for example a glass switch).

## 3. Real Apple examples

Where the component actually appears in shipped Apple UI, and what it does there. Include one
counter-example: a place people expect it and Apple deliberately does not use it.

## 4. Material

- Verdict and the tier (`dew` / `prism` / `veil`) or "none".
- Which part may be glass (container? transient element? bar?), and which part must not.
- The failure mode you observed when glass is applied in the wrong place.

## 5. Motion

- The press / drag / snap / settle chain, with named springs from
  [`motion/README.md`](../motion/README.md).
- Velocity and threshold rules.
- Cancellation behaviour.
- What changes under Reduce Motion.

## 6. Open-source references

| Repo | License | Source entry | What to take |
|---|---|---|---|

Point at files, not just repositories. Note anything the repo does badly.

## 7. Our experiment

- Playground page and what can be compared there.
- What the experiment changed your mind about. If nothing did, say so.

## 8. Our component

- The frozen decision and the API signature.
- Semantics (roles, keyboard, form participation).
- Constraints that reviewers should enforce.
- Implementation status: production file, experiment only, or not built.
