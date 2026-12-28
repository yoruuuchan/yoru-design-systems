[中文](README.zh-CN.md)

# yoru-design-systems

Ten design systems for web pages, apps, videos, slides and social posts. Each one lives in its own folder and works as an installable Agent Skill. Hand the folder to an AI agent and it gets everything it needs to stay on style: a design guide, CSS tokens, specimen cards and components.

Every screenshot below is a real page from that system's folder, rendered as is. Click one to open its `SKILL.md`.

<table>
<tr>
<td align="center" width="33%"><a href="Aozora%20青空%20Design%20System/SKILL.md"><img src="docs/readme/aozora.png" width="270" alt="Aozora: a mobile app in bright liquid glass"></a><br><b>Aozora 青空</b><br>Summer-bright liquid glass</td>
<td align="center" width="33%"><a href="GLASS%20Design%20System/SKILL.md"><img src="docs/readme/glass.png" width="270" alt="GLASS: zero-blur optical glass cards over luminous twilight optics"></a><br><b>GLASS</b><br>Zero-blur optical glass + motion</td>
<td align="center" width="33%"><a href="KIHON%20基本%20Design%20System/SKILL.md"><img src="docs/readme/kihon.png" width="270" alt="KIHON: a calm video frame on brushed metal"></a><br><b>KIHON 基本</b><br>Machined metal, made for video</td>
</tr>
<tr>
<td align="center"><a href="KUNLUN%20Design%20System/SKILL.md"><img src="docs/readme/kunlun.png" width="270" alt="KUNLUN: a dark sci-fi operations landing page"></a><br><b>KUNLUN 昆仑</b><br>Industrial sci-fi terminal</td>
<td align="center"><a href="Mayonaka%20Design%20System/SKILL.md"><img src="docs/readme/mayonaka.png" width="270" alt="Mayonaka: a neon city pop music web app"></a><br><b>Mayonaka 真夜中</b><br>Vaporwave, city pop, pixels</td>
<td align="center"><a href="PAPER%20Design%20System/SKILL.md"><img src="docs/readme/paper.png" width="270" alt="PAPER: an editorial photo essay page"></a><br><b>PAPER</b><br>Editorial print, photography first</td>
</tr>
<tr>
<td align="center"><a href="RIFT%20Design%20System/SKILL.md"><img src="docs/readme/rift.png" width="270" alt="RIFT: a blue operations console with a live signal feed"></a><br><b>RIFT 裂隙</b><br>Blue cyber-glitch console</td>
<td align="center"><a href="core%20Design%20System/SKILL.md"><img src="docs/readme/core.png" width="270" alt="core: a poolcore archive page with tiled windows"></a><br><b>core</b><br>Weirdcore, poolcore, Y2K</td>
<td align="center"><a href="yoru-and-akari%20Console%20Design%20System/SKILL.md"><img src="docs/readme/console.png" width="270" alt="Console: a soft neumorphic chat console"></a><br><b>yoru-and-akari Console</b><br>Soft neumorphic companion console</td>
</tr>
<tr>
<td align="center"><a href="YORU%20Content%20Design%20System/SKILL.md"><img src="docs/readme/yoru-content.png" width="270" alt="YORU Content: a set of Xiaohongshu cards"></a><br><b>YORU Content</b><br>Xiaohongshu and WeChat publishing</td>
<td></td>
<td></td>
</tr>
</table>

## Picking a system

| System | Look | Themes | Use it for |
|---|---|---|---|
| [Aozora 青空](<Aozora 青空 Design System/SKILL.md>) | Summer-bright iOS 26 liquid glass, like a Japanese clear-sky poster | daylight / yozora 夜空 (dark) | Mobile app UI and fresh, airy product pages. Anything that should feel like a Pocari Sweat ad |
| [GLASS](<GLASS Design System/SKILL.md>) | Zero-blur optical clear glass (`dew` / `prism` / `veil`) with beveled refraction, chromatic dispersion, and Apple-crisp spring physics | nocturne (dark) / daylight (light) | Web React apps (`bilalgursen/liquid-glass` + `motion`) and native Android Compose apps (`Kyant0 Backdrop` + gyro specular): viewfinders, music/lyrics HUDs, status monitors, tactile tools |
| [KIHON 基本](<KIHON 基本 Design System/SKILL.md>) | Machined anodized metal, the restraint of a camera body, a knurl motif | 银 gin (light) / 玄 kuro (dark) | Remotion videos: product explainers, data cards, walkthroughs. Also the default when no particular style is wanted |
| [KUNLUN 昆仑](<KUNLUN Design System/SKILL.md>) | Industrial terminal with chamfered panels and instrument readouts | void (dark) / snowline 雪线 (light) | Dashboards, ops and monitoring panels, AI chat consoles, dev tools |
| [Mayonaka 真夜中](<Mayonaka Design System/SKILL.md>) | Vaporwave, city pop, pixel art, glitch | Dark only | Portfolios, music and creative pages, anything retro-futurist |
| [PAPER](<PAPER Design System/SKILL.md>) | Editorial layout meets analog print, photography first | editorial / analog × light / midnight 午夜蓝 (dark) | Art books, photo essays, interviews, personal creative sites, slide decks |
| [RIFT 裂隙](<RIFT Design System/SKILL.md>) | A blue cyber-glitch operating console | Dark + light | Technical product sites, control-room looks, sign-in and console templates |
| [core](<core Design System/SKILL.md>) | Weirdcore, poolcore, dreamcore, Y2K | frost (light) / nightpool (dark) | Experimental pages, archives, blogs, slide decks with an uncanny mood |
| [yoru-and-akari Console](<yoru-and-akari Console Design System/SKILL.md>) | Soft neumorphism and liquid glass for a companion console | akari (light) / yoru (dark) | The yoru-and-akari companion console and anything in its product family |
| [YORU Content](<YORU Content Design System/SKILL.md>) | A publishing pipeline rather than a UI kit | — | Xiaohongshu card sets and WeChat articles. It has a required headless render and self-test loop, so read its `README.md` before changing anything |

## How to use one

Give the folder to your agent as a skill, or point the agent at its `SKILL.md`. Either way, the agent should read `SKILL.md` first: it is the entry point and tells the agent what to read next.

## Local previews

From the folder of **one system**, run `python -m http.server 8000 --bind 127.0.0.1`. Open [the local directory](http://127.0.0.1:8000/) and choose a page under `ui_kits/` or `templates/`. For example, GLASS has `ui_kits/showcase/` and PAPER has `templates/photo-essay/PhotoEssay.dc.html`. Keep the folder structure intact so relative imports resolve. For YORU Content exports, follow [the publishing guide](<YORU Content Design System/README.md>).

To check previews in a Git checkout, reuse YORU Content’s pinned Playwright. From the repository root, run the following commands. The first two install the test dependencies once.

```sh
npm ci --prefix "YORU Content Design System"
node "YORU Content Design System/node_modules/playwright/cli.js" install --only-shell chromium
node tools/check-previews.mjs
```

The check only serves tracked files to the browser and reports empty previews, script failures, broken images and external requests. It skips the original `uploads/` and the font studies in `explorations/`. Stage any new assets before running it.

To audit WCAG 2.1 color contrast (including alpha-composited translucent surfaces) across all ten design systems and themes with zero dependencies:

```sh
node tools/check-contrast.mjs            # fails on pairs below WCAG AA (4.5:1)
node tools/check-contrast.mjs --report   # full table, always exits 0
node tools/check-contrast.mjs --system console
```

## What's in each folder

- `SKILL.md`: the entry point for agents. Always read it first.
- `styles.css`: the single CSS entry. It `@import`s everything under `tokens/`.
- `tokens/`: CSS custom properties. Console keeps them in `colors_and_type.css` instead.
- Themes: systems with two themes scope the second one to `[data-theme="..."]` on `<html>` (Aozora `yozora`, GLASS `daylight`, PAPER `midnight`, KUNLUN `snowline`, core `nightpool`). The default theme never changes. Kits, slides and templates have a floating toggle driven by `?theme=<name>` and `localStorage`. Each theme's approved proposal is kept in that system's `proposals/`.
- Specimen cards (`foundations/`, `guidelines/`, `cards/` or `preview/`): one small HTML page per visual building block.
- `components/`: React primitives, each with `<Name>.jsx` and `<Name>.prompt.md`, plus `.d.ts` where present.
- Keep `_ds_bundle.js` and `assets/vendor/` where present. Many previews load these directly. `_ds_manifest.json` and `_adherence.oxlintrc.json` support Claude Design tooling.

## License

[MIT](LICENSE).
