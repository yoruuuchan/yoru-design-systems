#!/usr/bin/env node
/**
 * check-contrast.mjs — Zero-dependency WCAG 2.1 contrast auditor for all ten
 * systems in yoru-design-systems (with alpha compositing and CSS var() resolution).
 *
 * Usage:
 *   node tools/check-contrast.mjs                      # Audit all 10 design systems
 *   node tools/check-contrast.mjs --system glass       # Filter by system name
 *   node tools/check-contrast.mjs --report             # Print report, always exit 0
 *   node tools/check-contrast.mjs --json               # Machine-readable JSON output
 *   node tools/check-contrast.mjs --fg "#55617C" --bg "#E8ECF3" [--base "#ffffff"] [--min 4.5]
 *
 * Exit codes: 0 = all AA checks passed (or --report), 1 = AA failure found, 2 = error.
 * Requires Node 18+.
 */

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));

// ---------- color math (WCAG 2.1 + Porter-Duff source-over alpha) ----------

const NAMED = {
  white: { r: 255, g: 255, b: 255, a: 1 },
  black: { r: 0, g: 0, b: 0, a: 1 },
  transparent: { r: 0, g: 0, b: 0, a: 0 },
};

function parseAlpha(raw) {
  if (raw === undefined || raw === null || raw === '') return 1;
  const s = String(raw).trim();
  const val = s.endsWith('%') ? parseFloat(s.slice(0, -1)) / 100 : parseFloat(s);
  if (!Number.isFinite(val)) throw new Error(`Invalid alpha: ${raw}`);
  return Math.max(0, Math.min(1, val));
}

function parseRgbChannel(raw) {
  const s = String(raw).trim();
  const val = s.endsWith('%') ? (parseFloat(s.slice(0, -1)) / 100) * 255 : parseFloat(s);
  if (!Number.isFinite(val)) throw new Error(`Invalid RGB channel: ${raw}`);
  return Math.max(0, Math.min(255, val));
}

function parseHue(raw) {
  const s = String(raw).trim().toLowerCase();
  let deg;
  if (s.endsWith('deg')) deg = parseFloat(s.slice(0, -3));
  else if (s.endsWith('turn')) deg = parseFloat(s.slice(0, -4)) * 360;
  else if (s.endsWith('rad')) deg = (parseFloat(s.slice(0, -3)) * 180) / Math.PI;
  else if (s.endsWith('grad')) deg = parseFloat(s.slice(0, -4)) * 0.9;
  else deg = parseFloat(s);
  if (!Number.isFinite(deg)) throw new Error(`Invalid hue: ${raw}`);
  return ((deg % 360) + 360) % 360;
}

function hslToRgb(h, sPct, lPct) {
  const s = Math.max(0, Math.min(100, sPct)) / 100;
  const l = Math.max(0, Math.min(100, lPct)) / 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 };
}

export function parseColor(input) {
  const s = String(input).trim().toLowerCase();
  if (NAMED[s]) return { ...NAMED[s] };

  let m = s.match(/^#([0-9a-f]{3}|[0-9a-f]{4})$/);
  if (m) {
    const h = m[1];
    return {
      r: parseInt(h[0] + h[0], 16),
      g: parseInt(h[1] + h[1], 16),
      b: parseInt(h[2] + h[2], 16),
      a: h.length === 4 ? parseInt(h[3] + h[3], 16) / 255 : 1,
    };
  }

  m = s.match(/^#([0-9a-f]{6}|[0-9a-f]{8})$/);
  if (m) {
    const h = m[1];
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
      a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1,
    };
  }

  m = s.match(/^rgba?\(\s*([^)]+)\s*\)$/);
  if (m) {
    const body = m[1].trim();
    const parts = body.includes(',')
      ? body.split(',').map((p) => p.trim())
      : body.replace(/\s*\/\s*/, ' ').split(/\s+/);
    if (parts.length < 3 || parts.length > 4) throw new Error(`Invalid rgb/rgba: ${input}`);
    return {
      r: parseRgbChannel(parts[0]),
      g: parseRgbChannel(parts[1]),
      b: parseRgbChannel(parts[2]),
      a: parseAlpha(parts[3]),
    };
  }

  m = s.match(/^hsla?\(\s*([^)]+)\s*\)$/);
  if (m) {
    const body = m[1].trim();
    const parts = body.includes(',')
      ? body.split(',').map((p) => p.trim())
      : body.replace(/\s*\/\s*/, ' ').split(/\s+/);
    if (parts.length < 3 || parts.length > 4) throw new Error(`Invalid hsl/hsla: ${input}`);
    const h = parseHue(parts[0]);
    const sat = parseFloat(parts[1].replace('%', ''));
    const lig = parseFloat(parts[2].replace('%', ''));
    if (!Number.isFinite(sat) || !Number.isFinite(lig)) throw new Error(`Invalid hsl/hsla: ${input}`);
    return { ...hslToRgb(h, sat, lig), a: parseAlpha(parts[3]) };
  }

  throw new Error(`Unrecognized color: ${input}`);
}

export function composite(fg, bg = { r: 255, g: 255, b: 255, a: 1 }) {
  const a = fg.a;
  return {
    r: a * fg.r + (1 - a) * bg.r,
    g: a * fg.g + (1 - a) * bg.g,
    b: a * fg.b + (1 - a) * bg.b,
    a: 1,
  };
}

export function compositeStack(layers) {
  let acc = { r: 255, g: 255, b: 255, a: 1 };
  for (let i = 0; i < layers.length; i += 1) {
    const cur = typeof layers[i] === 'string' ? parseColor(layers[i]) : layers[i];
    acc = i === 0 && cur.a >= 1 ? { ...cur, a: 1 } : composite(cur, acc);
  }
  return acc;
}

function linearize(channel255) {
  const v = channel255 / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

export function luminance(c) {
  return 0.2126 * linearize(c.r) + 0.7152 * linearize(c.g) + 0.0722 * linearize(c.b);
}

export function contrastRatio(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

function formatHex(c) {
  const h = (n) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0');
  return `#${h(c.r)}${h(c.g)}${h(c.b)}`;
}

// ---------- CSS loader & custom property extractor ----------

async function loadCssBundle(entryPath, seen = new Set()) {
  const abs = path.resolve(entryPath);
  if (seen.has(abs)) return '';
  seen.add(abs);
  const raw = await readFile(abs, 'utf8');
  const dir = path.dirname(abs);
  const importRe = /@import\s+(?:url\(\s*)?["']([^"']+)["']\s*\)?[^;]*;/g;
  const chunks = [];
  let lastIdx = 0;
  for (const m of raw.matchAll(importRe)) {
    chunks.push(raw.slice(lastIdx, m.index));
    const target = m[1].trim();
    if (!/^https?:\/\//i.test(target) && !/(?:^|\/)fonts?(?:[-/.]|$)|noto-(?:sans|serif)-sc/i.test(target)) {
      const childPath = path.resolve(dir, target);
      try {
        chunks.push(await loadCssBundle(childPath, seen));
      } catch {
        // Skip optional non-token assets.
      }
    }
    lastIdx = m.index + m[0].length;
  }
  chunks.push(raw.slice(lastIdx));
  return chunks.join('\n');
}

function readCssBlocks(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const stack = [];
  const out = [];
  let buf = '';
  let quote = null;
  let parenDepth = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quote) {
      buf += ch;
      if (ch === quote && text[i - 1] !== '\\') quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      buf += ch;
      continue;
    }
    if (ch === '(') parenDepth += 1;
    else if (ch === ')' && parenDepth > 0) parenDepth -= 1;

    if (ch === '{' && parenDepth === 0) {
      stack.push({ prelude: buf.trim(), decls: [] });
      buf = '';
    } else if (ch === ';' && parenDepth === 0) {
      if (stack.length) stack[stack.length - 1].decls.push(buf);
      buf = '';
    } else if (ch === '}' && parenDepth === 0) {
      if (stack.length) {
        const frame = stack.pop();
        if (buf.trim()) frame.decls.push(buf);
        const decls = {};
        for (const d of frame.decls) {
          const idx = d.indexOf(':');
          if (idx > 0) {
            const prop = d.slice(0, idx).trim();
            const val = d.slice(idx + 1).trim();
            if (prop.startsWith('--')) decls[prop] = val;
          }
        }
        out.push({
          context: stack.map((f) => f.prelude.replace(/\s+/g, ' ')),
          selector: frame.prelude.replace(/\s+/g, ' '),
          decls,
        });
      }
      buf = '';
    } else {
      buf += ch;
    }
  }
  return out;
}

function splitSelectors(selectorList) {
  const out = [];
  let cur = '';
  let depth = 0;
  for (const ch of selectorList) {
    if (ch === '[' || ch === '(') depth += 1;
    else if ((ch === ']' || ch === ')') && depth > 0) depth -= 1;
    if (ch === ',' && depth === 0) {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

function extractVars(blocks, themes = []) {
  const vars = {};
  for (const b of blocks) {
    if (b.context.length !== 0) continue;
    const sels = splitSelectors(b.selector);
    if (sels.some((s) => s === ':root')) Object.assign(vars, b.decls);
  }
  for (const target of themes) {
    const normTarget = target.replace(/\s+/g, ' ').trim();
    for (const b of blocks) {
      if (b.context.length !== 0) continue;
      const sels = splitSelectors(b.selector);
      const matched = sels.some((s) => {
        const norm = s.replace(/\s+/g, ' ').trim();
        return norm === normTarget || norm === `:root${normTarget}` || norm === `html${normTarget}`;
      });
      if (matched) Object.assign(vars, b.decls);
    }
  }
  return vars;
}

function resolveVarValue(raw, vars) {
  let val = String(raw).trim();
  if (val.startsWith('--') && vars[val] !== undefined) val = vars[val].trim();
  const varRe = /var\(\s*(--[\w-]+)\s*(?:,\s*([^)]+))?\)/g;
  let safety = 0;
  while (val.includes('var(') && safety < 16) {
    safety += 1;
    let changed = false;
    val = val.replace(varRe, (_, name, fallback) => {
      changed = true;
      if (vars[name] !== undefined) return vars[name].trim();
      if (fallback !== undefined) return fallback.trim();
      throw new Error(`Undefined CSS variable: ${name}`);
    });
    if (!changed) break;
  }
  return val;
}

function evaluatePair({ fg, bg, base = '#ffffff', vars = {} }) {
  const resolve = (expr) => parseColor(resolveVarValue(expr, vars));
  const bgList = (Array.isArray(bg) ? bg : [bg]).map(resolve);
  const resolvedBg = compositeStack([resolve(base), ...bgList]);
  const resolvedFg = composite(resolve(fg), resolvedBg);
  return {
    ratio: contrastRatio(resolvedFg, resolvedBg),
    fgHex: formatHex(resolvedFg),
    bgHex: formatHex(resolvedBg),
  };
}

// ---------- semantic audit matrix for all 10 design systems ----------

const SYSTEMS = [
  {
    name: 'Aozora 青空',
    entry: 'Aozora 青空 Design System/styles.css',
    themes: [
      {
        name: 'daylight',
        selectors: [],
        pairs: [
          { label: 'text-strong / surface-page', fg: '--text-strong', bg: '--surface-page', min: 4.5 },
          { label: 'text-body / surface-page', fg: '--text-body', bg: '--surface-page', min: 4.5 },
          { label: 'text-muted / surface-page', fg: '--text-muted', bg: '--surface-page', min: 4.5 },
          { label: 'text-body / surface-page-tint', fg: '--text-body', bg: '--surface-page-tint', min: 4.5 },
          { label: 'text-muted / surface-page-tint', fg: '--text-muted', bg: '--surface-page-tint', min: 4.5 },
          { label: 'text-body / glass-card (over page-tint)', fg: '--text-body', bg: ['--surface-page-tint', '--surface-card'], min: 4.5 },
          { label: 'text-muted / glass-card (over page-tint)', fg: '--text-muted', bg: ['--surface-page-tint', '--surface-card'], min: 4.5 },
          { label: 'text-accent / surface-page', fg: '--text-accent', bg: '--surface-page', min: 4.5 },
          { label: 'text-on-brand / brand', fg: '--text-on-brand', bg: '--brand', min: 4.5 },
          { label: 'text-on-accent / accent', fg: '--text-on-accent', bg: '--accent', min: 4.5 },
          { label: 'text-danger / surface-page', fg: '--text-danger', bg: '--surface-page', min: 4.5 },
          { label: 'text-faint / surface-page (disabled/faint)', fg: '--text-faint', bg: '--surface-page', advisory: true },
        ],
      },
      {
        name: 'yozora',
        selectors: ['[data-theme="yozora"]'],
        pairs: [
          { label: 'text-strong / surface-page', fg: '--text-strong', bg: '--surface-page', min: 4.5 },
          { label: 'text-body / surface-page', fg: '--text-body', bg: '--surface-page', min: 4.5 },
          { label: 'text-muted / surface-page', fg: '--text-muted', bg: '--surface-page', min: 4.5 },
          { label: 'text-body / surface-elevated', fg: '--text-body', bg: '--surface-elevated', min: 4.5 },
          { label: 'text-body / glass-card (over night page)', fg: '--text-body', bg: ['--surface-page', '--surface-card'], min: 4.5 },
          { label: 'text-muted / glass-card (over night page)', fg: '--text-muted', bg: ['--surface-page', '--surface-card'], min: 4.5 },
          { label: 'text-accent / surface-page', fg: '--text-accent', bg: '--surface-page', min: 4.5 },
          { label: 'text-on-brand / brand', fg: '--text-on-brand', bg: '--brand', min: 4.5 },
          { label: 'text-on-accent / accent', fg: '--text-on-accent', bg: '--accent', min: 4.5 },
          { label: 'text-danger / surface-page', fg: '--text-danger', bg: '--surface-page', min: 4.5 },
          { label: 'text-faint / surface-page (disabled/faint)', fg: '--text-faint', bg: '--surface-page', advisory: true },
        ],
      },
    ],
  },
  {
    name: 'GLASS',
    entry: 'GLASS Design System/styles.css',
    themes: [
      {
        name: 'nocturne',
        selectors: ['[data-theme="nocturne"]'],
        pairs: [
          { label: 'ink-1 / bg-canvas', fg: '--ink-1', bg: '--bg-canvas', min: 4.5 },
          { label: 'ink-2 / bg-canvas', fg: '--ink-2', bg: '--bg-canvas', min: 4.5 },
          { label: 'ink-3 / bg-canvas', fg: '--ink-3', bg: '--bg-canvas', min: 4.5 },
          { label: 'ink-1 / bg-elevated', fg: '--ink-1', bg: '--bg-elevated', min: 4.5 },
          { label: 'ink-2 / bg-elevated', fg: '--ink-2', bg: '--bg-elevated', min: 4.5 },
          { label: 'ink-3 / bg-elevated', fg: '--ink-3', bg: '--bg-elevated', min: 4.5 },
          { label: 'accent-primary / bg-canvas', fg: '--accent-primary', bg: '--bg-canvas', min: 4.5 },
          { label: 'state-ok / bg-canvas', fg: '--state-ok', bg: '--bg-canvas', min: 4.5 },
          { label: 'state-warn / bg-canvas', fg: '--state-warn', bg: '--bg-canvas', min: 4.5 },
          { label: 'state-danger / bg-canvas', fg: '--state-danger', bg: '--bg-canvas', min: 4.5 },
        ],
      },
      {
        name: 'daylight',
        selectors: ['[data-theme="daylight"]'],
        pairs: [
          { label: 'ink-1 / bg-canvas', fg: '--ink-1', bg: '--bg-canvas', min: 4.5 },
          { label: 'ink-2 / bg-canvas', fg: '--ink-2', bg: '--bg-canvas', min: 4.5 },
          { label: 'ink-3 / bg-canvas', fg: '--ink-3', bg: '--bg-canvas', min: 4.5 },
          { label: 'ink-1 / bg-elevated', fg: '--ink-1', bg: '--bg-elevated', min: 4.5 },
          { label: 'ink-2 / bg-elevated', fg: '--ink-2', bg: '--bg-elevated', min: 4.5 },
          { label: 'ink-3 / bg-elevated', fg: '--ink-3', bg: '--bg-elevated', min: 4.5 },
          { label: 'accent-primary / bg-elevated', fg: '--accent-primary', bg: '--bg-elevated', min: 4.5 },
          { label: 'state-ok / bg-elevated', fg: '--state-ok', bg: '--bg-elevated', min: 4.5 },
          { label: 'state-warn / bg-elevated', fg: '--state-warn', bg: '--bg-elevated', min: 4.5 },
          { label: 'state-danger / bg-elevated', fg: '--state-danger', bg: '--bg-elevated', min: 4.5 },
        ],
      },
    ],
  },
  {
    name: 'KIHON 基本',
    entry: 'KIHON 基本 Design System/styles.css',
    themes: [
      {
        name: 'gin (light)',
        selectors: [],
        pairs: [
          { label: 'ink / bg', fg: '--ink', bg: '--bg', min: 4.5 },
          { label: 'ink-muted / bg', fg: '--ink-muted', bg: '--bg', min: 4.5 },
          { label: 'ink-muted / surface-card', fg: '--ink-muted', bg: '--surface-card', min: 4.5 },
          { label: 'ink-muted / surface-well', fg: '--ink-muted', bg: '--surface-well', min: 4.5 },
          { label: 'accent / surface-card', fg: '--accent', bg: '--surface-card', min: 4.5 },
          { label: 'accent-ink / accent', fg: '--accent-ink', bg: '--accent', min: 4.5 },
          { label: 'negative / surface-card', fg: '--negative', bg: '--surface-card', min: 4.5 },
          { label: 'ink-faint / bg (faint)', fg: '--ink-faint', bg: '--bg', advisory: true },
        ],
      },
      {
        name: 'kuro (dark)',
        selectors: ['[data-k-theme="kuro"]'],
        pairs: [
          { label: 'ink / bg', fg: '--ink', bg: '--bg', min: 4.5 },
          { label: 'ink-muted / bg', fg: '--ink-muted', bg: '--bg', min: 4.5 },
          { label: 'ink-muted / surface-card', fg: '--ink-muted', bg: '--surface-card', min: 4.5 },
          { label: 'ink-muted / surface-control', fg: '--ink-muted', bg: '--surface-control', min: 4.5 },
          { label: 'accent / surface-card', fg: '--accent', bg: '--surface-card', min: 4.5 },
          { label: 'accent-ink / accent', fg: '--accent-ink', bg: '--accent', min: 4.5 },
          { label: 'negative / surface-card', fg: '--negative', bg: '--surface-card', min: 4.5 },
          { label: 'ink-faint / bg (faint)', fg: '--ink-faint', bg: '--bg', advisory: true },
        ],
      },
    ],
  },
  {
    name: 'KUNLUN 昆仑',
    entry: 'KUNLUN Design System/styles.css',
    themes: [
      {
        name: 'void (dark)',
        selectors: [],
        pairs: [
          { label: 'text-primary / bg-base', fg: '--text-primary', bg: '--bg-base', min: 4.5 },
          { label: 'text-secondary / bg-panel', fg: '--text-secondary', bg: '--bg-panel', min: 4.5 },
          { label: 'text-tertiary / bg-panel', fg: '--text-tertiary', bg: '--bg-panel', min: 4.5 },
          { label: 'text-link / bg-panel', fg: '--text-link', bg: '--bg-panel', min: 4.5 },
          { label: 'text-signal / bg-panel', fg: '--text-signal', bg: '--bg-panel', min: 4.5 },
          { label: 'text-warn / bg-panel', fg: '--text-warn', bg: '--bg-panel', min: 4.5 },
          { label: 'text-danger / bg-panel', fg: '--text-danger', bg: '--bg-panel', min: 4.5 },
          { label: 'text-success / bg-panel', fg: '--text-success', bg: '--bg-panel', min: 4.5 },
          { label: 'text-inverse / accent', fg: '--text-inverse', bg: '--accent', min: 4.5 },
          { label: 'text-disabled / bg-panel (disabled)', fg: '--text-disabled', bg: '--bg-panel', advisory: true },
        ],
      },
      {
        name: 'snowline (light)',
        selectors: ['[data-theme="snowline"]'],
        pairs: [
          { label: 'text-primary / bg-base', fg: '--text-primary', bg: '--bg-base', min: 4.5 },
          { label: 'text-secondary / bg-panel', fg: '--text-secondary', bg: '--bg-panel', min: 4.5 },
          { label: 'text-tertiary / bg-panel', fg: '--text-tertiary', bg: '--bg-panel', min: 4.5 },
          { label: 'text-link / bg-panel', fg: '--text-link', bg: '--bg-panel', min: 4.5 },
          { label: 'text-signal / bg-panel', fg: '--text-signal', bg: '--bg-panel', min: 4.5 },
          { label: 'text-warn / bg-panel', fg: '--text-warn', bg: '--bg-panel', min: 4.5 },
          { label: 'text-danger / bg-panel', fg: '--text-danger', bg: '--bg-panel', min: 4.5 },
          { label: 'text-success / bg-panel', fg: '--text-success', bg: '--bg-panel', min: 4.5 },
          { label: 'text-inverse / accent', fg: '--text-inverse', bg: '--accent', min: 4.5 },
          { label: 'lcd-ink / lcd-bg', fg: '--lcd-ink', bg: '--lcd-bg', min: 4.5 },
          { label: 'lcd-ink-dim / lcd-bg', fg: '--lcd-ink-dim', bg: '--lcd-bg', min: 4.5 },
          { label: 'text-disabled / bg-panel (disabled)', fg: '--text-disabled', bg: '--bg-panel', advisory: true },
        ],
      },
    ],
  },
  {
    name: 'Mayonaka 真夜中',
    entry: 'Mayonaka Design System/styles.css',
    themes: [
      {
        name: 'dark',
        selectors: [],
        pairs: [
          { label: 'text-primary / bg-base', fg: '--text-primary', bg: '--bg-base', min: 4.5 },
          { label: 'text-secondary / bg-base', fg: '--text-secondary', bg: '--bg-base', min: 4.5 },
          { label: 'text-secondary / bg-card', fg: '--text-secondary', bg: '--bg-card', min: 4.5 },
          { label: 'text-muted / bg-base', fg: '--text-muted', bg: '--bg-base', min: 4.5 },
          { label: 'text-muted / bg-card', fg: '--text-muted', bg: '--bg-card', min: 4.5 },
          { label: 'text-accent / bg-base', fg: '--text-accent', bg: '--bg-base', min: 4.5 },
          { label: 'text-link / bg-base', fg: '--text-link', bg: '--bg-base', min: 4.5 },
          { label: 'success / bg-base', fg: '--success', bg: '--bg-base', min: 4.5 },
          { label: 'warning / bg-base', fg: '--warning', bg: '--bg-base', min: 4.5 },
          { label: 'danger / bg-base', fg: '--danger', bg: '--bg-base', min: 4.5 },
        ],
      },
    ],
  },
  {
    name: 'PAPER',
    entry: 'PAPER Design System/styles.css',
    themes: [
      {
        name: 'editorial (light)',
        selectors: [],
        pairs: [
          { label: 'text-display / surface-page', fg: '--text-display', bg: '--surface-page', min: 4.5 },
          { label: 'text-body / surface-page', fg: '--text-body', bg: '--surface-page', min: 4.5 },
          { label: 'text-secondary / surface-page', fg: '--text-secondary', bg: '--surface-page', min: 4.5 },
          { label: 'text-muted / surface-page', fg: '--text-muted', bg: '--surface-page', min: 4.5 },
          { label: 'text-muted / surface-raised', fg: '--text-muted', bg: '--surface-raised', min: 4.5 },
          { label: 'text-accent / surface-page', fg: '--text-accent', bg: '--surface-page', min: 4.5 },
          { label: 'text-on-dark / surface-dark', fg: '--text-on-dark', bg: '--surface-dark', min: 4.5 },
          { label: 'text-on-dark-muted / surface-dark', fg: '--text-on-dark-muted', bg: '--surface-dark', min: 4.5 },
          { label: 'text-faint / surface-page (faint)', fg: '--text-faint', bg: '--surface-page', advisory: true },
        ],
      },
      {
        name: 'analog (light)',
        selectors: ['[data-mode="analog"]'],
        pairs: [
          { label: 'text-body / surface-page', fg: '--text-body', bg: '--surface-page', min: 4.5 },
          { label: 'text-secondary / surface-page', fg: '--text-secondary', bg: '--surface-page', min: 4.5 },
          { label: 'text-muted / surface-page', fg: '--text-muted', bg: '--surface-page', min: 4.5 },
          { label: 'text-accent / surface-page', fg: '--text-accent', bg: '--surface-page', min: 4.5 },
          { label: 'text-faint / surface-page (faint)', fg: '--text-faint', bg: '--surface-page', advisory: true },
        ],
      },
      {
        name: 'midnight (dark)',
        selectors: ['[data-theme="midnight"]'],
        pairs: [
          { label: 'text-display / surface-page', fg: '--text-display', bg: '--surface-page', min: 4.5 },
          { label: 'text-body / surface-page', fg: '--text-body', bg: '--surface-page', min: 4.5 },
          { label: 'text-secondary / surface-page', fg: '--text-secondary', bg: '--surface-page', min: 4.5 },
          { label: 'text-muted / surface-page', fg: '--text-muted', bg: '--surface-page', min: 4.5 },
          { label: 'text-muted / surface-raised', fg: '--text-muted', bg: '--surface-raised', min: 4.5 },
          { label: 'text-accent / surface-page', fg: '--text-accent', bg: '--surface-page', min: 4.5 },
          { label: 'text-faint / surface-page (faint)', fg: '--text-faint', bg: '--surface-page', advisory: true },
        ],
      },
    ],
  },
  {
    name: 'RIFT 裂隙',
    entry: 'RIFT Design System/styles.css',
    themes: [
      {
        name: 'dark',
        selectors: ['[data-theme="dark"]'],
        pairs: [
          { label: 'ink-1 / bg-base', fg: '--ink-1', bg: '--bg-base', min: 4.5 },
          { label: 'ink-2 / bg-surface', fg: '--ink-2', bg: '--bg-surface', min: 4.5 },
          { label: 'ink-3 / bg-surface', fg: '--ink-3', bg: '--bg-surface', min: 4.5 },
          { label: 'ink-3 / bg-elevated', fg: '--ink-3', bg: '--bg-elevated', min: 4.5 },
          { label: 'ink-on-accent / royal', fg: '--ink-on-accent', bg: '--royal', min: 4.5 },
          { label: 'ok / bg-surface', fg: '--ok', bg: '--bg-surface', min: 4.5 },
          { label: 'warn / bg-surface', fg: '--warn', bg: '--bg-surface', min: 4.5 },
          { label: 'bad / bg-surface', fg: '--bad', bg: '--bg-surface', min: 4.5 },
          { label: 'ink-4 / bg-surface (disabled/faint)', fg: '--ink-4', bg: '--bg-surface', advisory: true },
        ],
      },
      {
        name: 'light',
        selectors: ['[data-theme="light"]'],
        pairs: [
          { label: 'ink-1 / bg-base', fg: '--ink-1', bg: '--bg-base', min: 4.5 },
          { label: 'ink-2 / bg-surface', fg: '--ink-2', bg: '--bg-surface', min: 4.5 },
          { label: 'ink-3 / bg-surface', fg: '--ink-3', bg: '--bg-surface', min: 4.5 },
          { label: 'ink-3 / bg-elevated', fg: '--ink-3', bg: '--bg-elevated', min: 4.5 },
          { label: 'ink-on-accent / royal', fg: '--ink-on-accent', bg: '--royal', min: 4.5 },
          { label: 'ok / bg-surface', fg: '--ok', bg: '--bg-surface', min: 4.5 },
          { label: 'warn / bg-surface', fg: '--warn', bg: '--bg-surface', min: 4.5 },
          { label: 'bad / bg-surface', fg: '--bad', bg: '--bg-surface', min: 4.5 },
          { label: 'ink-4 / bg-surface (disabled/faint)', fg: '--ink-4', bg: '--bg-surface', advisory: true },
        ],
      },
    ],
  },
  {
    name: 'core',
    entry: 'core Design System/styles.css',
    themes: [
      {
        name: 'frost (light)',
        selectors: [],
        pairs: [
          { label: 'text-body / surface-page', fg: '--text-body', bg: '--surface-page', min: 4.5 },
          { label: 'text-muted / surface-page', fg: '--text-muted', bg: '--surface-page', min: 4.5 },
          { label: 'text-muted / surface-card', fg: '--text-muted', bg: '--surface-card', min: 4.5 },
          { label: 'text-link / surface-page', fg: '--text-link', bg: '--surface-page', min: 4.5 },
          { label: 'titlebar-fg / titlebar-bg', fg: '--titlebar-fg', bg: '--titlebar-bg', min: 4.5 },
          { label: 'select-fg / select-bg', fg: '--select-fg', bg: '--select-bg', min: 4.5 },
          { label: 'text-warn / surface-card', fg: '--text-warn', bg: '--surface-card', min: 4.5 },
          { label: 'text-faint / surface-page (faint)', fg: '--text-faint', bg: '--surface-page', advisory: true },
        ],
      },
      {
        name: 'nightpool (dark)',
        selectors: ['[data-theme="nightpool"]'],
        pairs: [
          { label: 'text-body / surface-page', fg: '--text-body', bg: '--surface-page', min: 4.5 },
          { label: 'text-muted / surface-page', fg: '--text-muted', bg: '--surface-page', min: 4.5 },
          { label: 'text-muted / surface-card', fg: '--text-muted', bg: '--surface-card', min: 4.5 },
          { label: 'text-link / surface-page', fg: '--text-link', bg: '--surface-page', min: 4.5 },
          { label: 'titlebar-fg / titlebar-bg', fg: '--titlebar-fg', bg: '--titlebar-bg', min: 4.5 },
          { label: 'select-fg / select-bg', fg: '--select-fg', bg: '--select-bg', min: 4.5 },
          { label: 'text-warn / surface-card', fg: '--text-warn', bg: '--surface-card', min: 4.5 },
          { label: 'text-faint / surface-page (faint)', fg: '--text-faint', bg: '--surface-page', advisory: true },
        ],
      },
    ],
  },
  {
    name: 'YORU Content',
    entry: 'YORU Content Design System/styles.css',
    themes: [
      {
        name: 'signal (default)',
        selectors: ['[data-yoru="signal"]', '[data-yoru]'],
        pairs: [
          { label: 'text-title / surface-page', fg: '--text-title', bg: '--surface-page', min: 4.5 },
          { label: 'text-body / surface-page', fg: '--text-body', bg: '--surface-page', min: 4.5 },
          { label: 'text-body / paper-1', fg: '--text-body', bg: '--paper-1', min: 4.5 },
          { label: 'text-muted / surface-page', fg: '--text-muted', bg: '--surface-page', min: 4.5 },
          { label: 'text-accent / surface-page', fg: '--text-accent', bg: '--surface-page', min: 4.5 },
          { label: 'text-accent / surface-accent', fg: '--text-accent', bg: '--surface-accent', min: 4.5 },
          { label: 'text-inverse / yoru-blue', fg: '--text-inverse', bg: '--yoru-blue', min: 4.5 },
          { label: 'ok / ok-soft', fg: '--ok', bg: '--ok-soft', min: 4.5 },
          { label: 'warn / warn-soft', fg: '--warn', bg: '--warn-soft', min: 4.5 },
          { label: 'stop / stop-soft', fg: '--stop', bg: '--stop-soft', min: 4.5 },
          { label: 'note / note-soft', fg: '--note', bg: '--note-soft', min: 4.5 },
          { label: 'text-faint / surface-page (faint)', fg: '--text-faint', bg: '--surface-page', advisory: true },
        ],
      },
      {
        name: 'lab',
        selectors: ['[data-yoru="lab"]', '[data-yoru]'],
        pairs: [
          { label: 'text-accent / surface-page', fg: '--text-accent', bg: '--surface-page', min: 4.5 },
          { label: 'text-accent / surface-accent', fg: '--text-accent', bg: '--surface-accent', min: 4.5 },
        ],
      },
      {
        name: 'studio',
        selectors: ['[data-yoru="studio"]', '[data-yoru]'],
        pairs: [
          { label: 'text-accent / surface-page', fg: '--text-accent', bg: '--surface-page', min: 4.5 },
          { label: 'text-accent / surface-accent', fg: '--text-accent', bg: '--surface-accent', min: 4.5 },
        ],
      },
      {
        name: 'special',
        selectors: ['[data-yoru="special"]', '[data-yoru]'],
        pairs: [
          { label: 'text-accent / surface-page', fg: '--text-accent', bg: '--surface-page', min: 4.5 },
          { label: 'text-accent / surface-accent', fg: '--text-accent', bg: '--surface-accent', min: 4.5 },
        ],
      },
    ],
  },
  {
    name: 'yoru-and-akari Console',
    entry: 'yoru-and-akari Console Design System/styles.css',
    themes: [
      {
        name: 'akari (light)',
        selectors: ['[data-theme="akari"]'],
        pairs: [
          { label: 'ink-1 / bg-base', fg: '--ink-1', bg: '--bg-base', min: 4.5 },
          { label: 'ink-2 / bg-surface', fg: '--ink-2', bg: '--bg-surface', min: 4.5 },
          { label: 'ink-3 / bg-base', fg: '--ink-3', bg: '--bg-base', min: 4.5 },
          { label: 'ink-3 / bg-surface', fg: '--ink-3', bg: '--bg-surface', min: 4.5 },
          { label: 'ink-3 / bg-sunken', fg: '--ink-3', bg: '--bg-sunken', min: 4.5 },
          { label: 'ink-2 / glass-bg (over bg-base)', fg: '--ink-2', bg: ['--bg-base', '--glass-bg'], min: 4.5 },
          { label: 'ink-on-primary / primary-500', fg: '--ink-on-primary', bg: '--primary-500', min: 4.5 },
          { label: 'primary-700 / primary-100', fg: '--primary-700', bg: '--primary-100', min: 4.5 },
          { label: 'success-700 / success-100', fg: '--success-700', bg: '--success-100', min: 4.5 },
          { label: 'warning-700 / warning-100', fg: '--warning-700', bg: '--warning-100', min: 4.5 },
          { label: 'error-700 / error-100', fg: '--error-700', bg: '--error-100', min: 4.5 },
          { label: 'ink-4 / bg-surface (disabled/placeholder)', fg: '--ink-4', bg: '--bg-surface', advisory: true },
        ],
      },
      {
        name: 'yoru (dark)',
        selectors: ['[data-theme="yoru"]'],
        pairs: [
          { label: 'ink-1 / bg-base', fg: '--ink-1', bg: '--bg-base', min: 4.5 },
          { label: 'ink-2 / bg-surface', fg: '--ink-2', bg: '--bg-surface', min: 4.5 },
          { label: 'ink-3 / bg-base', fg: '--ink-3', bg: '--bg-base', min: 4.5 },
          { label: 'ink-3 / bg-surface', fg: '--ink-3', bg: '--bg-surface', min: 4.5 },
          { label: 'ink-3 / bg-elevated', fg: '--ink-3', bg: '--bg-elevated', min: 4.5 },
          { label: 'ink-2 / glass-bg (over bg-base)', fg: '--ink-2', bg: ['--bg-base', '--glass-bg'], min: 4.5 },
          { label: 'ink-on-primary / primary-500', fg: '--ink-on-primary', bg: '--primary-500', min: 4.5 },
          { label: 'primary-700 / primary-100', fg: '--primary-700', bg: '--primary-100', min: 4.5 },
          { label: 'success-700 / success-100', fg: '--success-700', bg: '--success-100', min: 4.5 },
          { label: 'warning-700 / warning-100', fg: '--warning-700', bg: '--warning-100', min: 4.5 },
          { label: 'error-700 / error-100', fg: '--error-700', bg: '--error-100', min: 4.5 },
          { label: 'ink-4 / bg-surface (disabled/placeholder)', fg: '--ink-4', bg: '--bg-surface', advisory: true },
        ],
      },
    ],
  },
];

// ---------- CLI ----------

function parseArgs(argv) {
  const opts = { report: false, json: false, min: 4.5, base: '#ffffff' };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--system') opts.system = argv[++i];
    else if (a === '--report') opts.report = true;
    else if (a === '--json') opts.json = true;
    else if (a === '--fg') opts.fg = argv[++i];
    else if (a === '--bg') opts.bg = argv[++i];
    else if (a === '--base') opts.base = argv[++i];
    else if (a === '--min') opts.min = Number(argv[++i]);
    else if (a === '--help' || a === '-h') opts.help = true;
    else throw new Error(`Unknown argument: ${a}`);
  }
  return opts;
}

function grade(ratio) {
  if (ratio >= 7.0) return 'AAA';
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3.0) return 'AA-lg';
  return 'LOW';
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log('Usage: node tools/check-contrast.mjs [--system <name>] [--report] [--json]');
    console.log('       node tools/check-contrast.mjs --fg "<color>" --bg "<color>" [--base "#ffffff"] [--min 4.5]');
    return;
  }

  if (opts.fg || opts.bg) {
    if (!opts.fg || !opts.bg) throw new Error('Both --fg and --bg are required.');
    const bgList = opts.bg.split('|').map((s) => s.trim()).filter(Boolean);
    const ev = evaluatePair({ fg: opts.fg, bg: bgList, base: opts.base });
    const pass = ev.ratio >= opts.min;
    console.log(
      `${pass ? 'PASS' : 'FAIL'}  ${ev.ratio.toFixed(2).padStart(5)}:1 (${grade(ev.ratio).padEnd(5)} min ${opts.min.toFixed(1)})  ` +
        `${opts.fg} on ${opts.bg}  [${ev.fgHex} on ${ev.bgHex}]`
    );
    process.exitCode = pass || opts.report ? 0 : 1;
    return;
  }

  const filter = opts.system ? opts.system.toLowerCase() : null;
  const targets = filter ? SYSTEMS.filter((s) => s.name.toLowerCase().includes(filter)) : SYSTEMS;
  if (!targets.length) throw new Error(`No design system matched: ${opts.system}`);

  const report = [];
  let totalChecked = 0;
  let totalFailed = 0;

  for (const sys of targets) {
    const css = await loadCssBundle(path.join(ROOT, sys.entry));
    const blocks = readCssBlocks(css);
    const sysResult = { system: sys.name, themes: [] };

    for (const theme of sys.themes) {
      const vars = extractVars(blocks, theme.selectors);
      const rows = [];
      for (const pair of theme.pairs) {
        const ev = evaluatePair({ fg: pair.fg, bg: pair.bg, vars });
        const min = pair.min ?? 4.5;
        const status = pair.advisory ? 'INFO' : ev.ratio >= min ? 'PASS' : 'FAIL';
        if (!pair.advisory) {
          totalChecked += 1;
          if (status === 'FAIL') totalFailed += 1;
        }
        rows.push({
          label: pair.label,
          ratio: Number(ev.ratio.toFixed(2)),
          grade: grade(ev.ratio),
          min: pair.advisory ? null : min,
          status,
          fgHex: ev.fgHex,
          bgHex: ev.bgHex,
        });
      }
      sysResult.themes.push({ theme: theme.name, rows });
    }
    report.push(sysResult);
  }

  if (opts.json) {
    console.log(JSON.stringify({ checked: totalChecked, failed: totalFailed, systems: report }, null, 2));
  } else {
    for (const sys of report) {
      console.log(`\n=== ${sys.system} ===`);
      for (const t of sys.themes) {
        const fails = t.rows.filter((r) => r.status === 'FAIL').length;
        console.log(`  [${t.theme}]${fails ? ` (${fails} below AA)` : ' (all AA pass)'}`);
        for (const r of t.rows) {
          const badge = r.status.padEnd(4);
          console.log(
            `    ${badge}  ${r.ratio.toFixed(2).padStart(5)}:1 (${r.grade.padEnd(5)})  ` +
              `${r.label.padEnd(44)} ${r.fgHex} on ${r.bgHex}`
          );
        }
      }
    }
    console.log(`\nSummary: ${totalChecked - totalFailed}/${totalChecked} AA pairs passed (${totalFailed} below AA across ${report.length} systems).`);
  }

  process.exitCode = totalFailed && !opts.report ? 1 : 0;
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  process.exitCode = 2;
});
