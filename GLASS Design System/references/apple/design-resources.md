# Apple Design Resources

The second link of the reference chain. The HIG gives intent; the official kits give pixels.
This file records what Apple actually publishes, what it does not, and what may legally be used.

Verified 2026-12-09. Apple pages are client-rendered: append `.md` to a HIG or documentation
URL to fetch clean Markdown (for example
`https://developer.apple.com/design/human-interface-guidelines/materials.md`).

## Where to look

| Purpose | URL |
|---|---|
| Master index of kits, templates, fonts, tools, bezels | <https://developer.apple.com/design/resources/> |
| Dated changelog of every resource drop | <https://developer.apple.com/design/whats-new/> |
| HIG root | <https://developer.apple.com/design/human-interface-guidelines/> |
| Licensing Apple badges and logos | <https://developer.apple.com/licensing-trademarks/> |
| Product-image and marketing rules | <https://developer.apple.com/app-store/marketing/guidelines/> |

The **What's New feed is the only place Apple dates its design-resource releases**. Use it to
tell which guidance is Liquid-Glass-era and which has drifted.

## Current kits (as of 2026-12)

Apple does not synchronise versions across platforms. Do not assume a uniform number.

| Kit | Version | Formats |
|---|---|---|
| iOS / iPadOS | **27** | Figma Community, Sketch |
| macOS | **27** | Figma, Sketch |
| watchOS | **26** | Figma, Sketch |
| visionOS | **26** | Figma, Sketch |
| tvOS | **18** | Sketch library, Photoshop templates |
| App Icon Template | iOS/iPadOS/watchOS **27** | Figma, Sketch, Photoshop/Illustrator |
| SF Symbols | **27** (+ 27.3 beta) | macOS app, requires Sonoma or later |
| Fonts | SF Pro, SF Compact, SF Mono, New York, SF Arabic/Armenian/Georgian/Hebrew | `.dmg` installers |

Key dates from the changelog: Liquid Glass entered the iOS/iPadOS kit on 2025-06-09 ("Rebuilt
from the ground up… includes liquid glass materials"); the 27 kits landed 2026-09-17. Resource
drops arrive roughly every 2–6 weeks, with WWDC (June) and the September OS launch as anchors.

Direct links for the two kits this system cares about:

- iOS/iPadOS 27 Figma — <https://www.figma.com/community/file/1651309003795292092/ios-and-ipados-27>
- iOS/iPadOS 27 Sketch — <https://www.sketch.com/s/04c24d8b-38fb-4afb-8836-36617e022f02>
- macOS 27 Figma — <https://www.figma.com/community/file/1651309434229735362/macos-27>

## SF Symbols

- "a library of over 7,000 symbols designed to integrate seamlessly with San Francisco"; nine
  weights, three scales defined "relative to the cap height of the San Francisco system font";
  monochrome, hierarchical, palette and multicolor modes.
- **Allowed** — display symbols in app UI; export templates and modify them to create custom
  symbols; an icon-only control still needs an accessibility label.
- **Forbidden** — using symbols, or "images that are confusingly similar", in app icons, logos
  or any trademarked use; customising symbols that depict Apple products or features; designing
  replicas of Apple hardware.
- The full licence text is **not on a public page**: it lives in the Xcode and Apple SDKs
  License Agreement and the SF Symbols app EULA. Do not quote forum summaries as the licence.

GLASS uses [Lucide](https://lucide.dev) icons on the web for exactly this reason: no SF Symbol
asset ships with this repository.

## Fonts — the clause that matters most

Apple's font licence limits SF Pro to "creating mock-ups of user interfaces to be used in
software products running on Apple's iOS, OS X or tvOS operating systems", for registered
developers. It is **not** a web font licence.

Therefore: **never ship SF Pro (or any Apple font) as a webfont or bundle it with a web
product.** GLASS self-hosts Geist, Geist Mono and Noto Sans SC and matches SF metrics through
the type scale, not through the typeface. This is a legal constraint, not a taste preference.

## Liquid Glass: where the official guidance lives

There is **no standalone HIG page** for Liquid Glass — `/human-interface-guidelines/liquid-glass`
returns 404. The guidance is distributed across:

- [Materials](https://developer.apple.com/design/human-interface-guidelines/materials) — the
  material definition, the `regular` / `clear` variants, and the "don't use it in the content
  layer" rule with its transient-control exception.
- [Color](https://developer.apple.com/design/human-interface-guidelines/color) — "Liquid Glass
  has no inherent color, and instead takes on colors from the content directly behind it";
  apply colour sparingly and prefer colouring the glyph over the background.
- [Adopting Liquid Glass](https://developer.apple.com/documentation/technologyoverviews) — the
  engineering side: automatic adoption, `UIDesignRequiresCompatibility`, and the sentence we
  build on: "for controls like sliders and toggles, the knob transforms into Liquid Glass during
  interaction".
- Per-component HIG pages for the controls themselves.

## What the kits document that a web system must mirror

Apple publishes far fewer numbers than people assume. The official HTML pages give:

| Class | Published values |
|---|---|
| Hit targets | iOS/iPadOS 44×44 pt default, 28×28 minimum; macOS 28/20; tvOS 66/56; visionOS 60/28; watchOS 44/28. Buttons: hit region ≥44×44 pt (60×60 visionOS) |
| Spacing | ~12 pt padding around elements with a bezel; ~24 pt around elements without one; tvOS safe area 60 pt top/bottom, 80 pt sides |
| Corner radii | **No radius ladder is published.** The rule is *concentricity*: nested elements must be concentric with their container. Only two numbers appear: an unspecified "increased" radius for sheets and list sections, and a 16 pt radius for a visionOS alert accessory |
| Type | 12 Dynamic Type steps at the default (Large) size, from Large Title 34/41 to Caption 2 11/13; minimum text sizes iOS 17 pt, macOS 13 pt |
| Colour | 12 system colours × 4 states (light, dark, increased-contrast light, increased-contrast dark), plus systemGray 1–6. Apple explicitly warns not to hard-code them: "The actual color values may fluctuate from release to release" |
| States | press state required on custom buttons; visionOS defines idle/hover/selected/unavailable; Liquid Glass makes the *material itself* state-dependent |
| Contrast | WCAG AA as Apple applies it: 4.5:1 up to 17 pt, 3:1 at 18 pt+, 3:1 for bold at any size |

**What is NOT published:** iOS control heights and corner radii as tokens (UISwitch 51×31 pt,
UISegmentedControl 32 pt, UISlider 28 pt thumb, UITabBar 49 pt). These are UIKit intrinsic
metrics and kit measurements, not HIG statements. Any dossier that quotes them must label them
as *calibrated against the kit*, not as an Apple rule.

Rule for this repository: when the HIG gives no number, either read it out of the kit and say so,
or do not write the number at all.

## What Apple forbids when imitating iOS

| Constraint | Source |
|---|---|
| No SF Symbols, or confusingly similar images, in app icons, logos or trademarked use | HIG SF Symbols |
| Don't customise symbols depicting Apple products | HIG SF Symbols |
| Don't build an app "confusingly similar to an existing Apple product, interface… or advertising theme" | App Review 5.2.5 |
| Don't "simply copy the latest popular app… or make some minor changes to another app's name or UI" | App Review 4.1 |
| Don't imitate Apple's packaging, website design, logos or typefaces | Apple Trademark Guidelines |
| Apple trademarks must not appear in app names or images | HIG Branding |
| Don't replicate Apple hardware in interface icons | HIG Icons |
| Product bezels: use as provided, no modification, no 3D rendering, no icons made from product images | Marketing Resources guidelines |
| SF Pro only for mock-ups of apps running on Apple OSes; not for web distribution | Apple font licence |

For this design system the practical consequences are: use our own icon set, use self-hosted
open fonts, do not ship bezel images as decoration, and never present GLASS as Apple's own work.

## Research workflow

1. Start at the hub and the What's New feed, not at a search engine.
2. Fetch HIG text through the `.md` suffix; read the page's change log first.
3. Separate three layers of truth: HIG = intent; Figma/Sketch kits = pixels and states; API
   docs and WWDC sessions = behaviour.
4. Version-pin everything: kit version, SF Symbols build, access date.
5. Treat Apple numbers as calibration, not tokens. Derive our own ladder and record what it was
   calibrated against.
6. Check the legal layer before shipping anything visual: trademark, App Review, product images,
   fonts.
7. Log unavailability explicitly. Figma canvases need an account; `.sketch` libraries need
   Sketch; the SF Symbols EULA needs an Apple ID.

## Gaps to keep open

- Figma/Sketch canvases were not opened; kit contents are described from Apple's own changelog.
- The SF Symbols EULA and the Xcode/SDK licence are behind a developer account.
- Apple's own version labels are inconsistent (the June 2026 changelog calls the beta
  "SF Symbols 8" while the download page says 27.3 beta).
- No published iOS radius or control-height table exists; anything more granular than the
  table above has to be measured in the kit.
