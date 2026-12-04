// Extracts the glyphfox icons used by the site into site/icons.json, so the
// pages inline them as one sprite and never request an icon at runtime.
// glyphfox is not a dependency: install it without saving, then run this:
//   npm i --no-save glyphfox@1.4.0 && node scripts/icons.mjs
// Keys are the names the site templates use; values are glyphfox names.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { toSvg } from 'glyphfox';

const MAP = {
  magnifier: 'search-scan',
  paw: 'paw',
  folder: 'folder-open',
  tag: 'luggage-tag',
  pin: 'pin',
  terminal: 'terminal',
  play: 'play',
  replay: 'rotate-ccw',
  skip: 'skip-forward',
  copy: 'copy',
  check: 'check',
  arrow: 'arrow-right',
  search: 'search',
  sun: 'sun',
  moon: 'moon',
  system: 'monitor',
  menu: 'menu',
  close: 'x',
  book: 'book-open',
  filter: 'filter',
  external: 'external-link',
  globe: 'globe',
  chevron: 'chevron-down',
  gavel: 'hammer',
  quote: 'quote',
  scroll: 'quest-scroll',
  'lone-surrogate-output': 'scissors',
  'timezone-dependent': 'globe',
  'unexpected-crash': 'triangle-alert',
  'nan-leak': 'droplet',
  roundtrip: 'refresh',
  'not-idempotent': 'layers',
  'negative-zero-sign': 'plus-minus',
  nondeterministic: 'dice',
  types: 'file-code',
  inputs: 'braces',
  isolation: 'shield',
  report: 'clipboard-check',
  ci: 'workflow',
  github: 'brand-github',
  linkedin: 'brand-linkedin',
  npm: 'package',
};

const icons = {};
for (const [key, name] of Object.entries(MAP)) {
  const svg = toSvg(name, { size: 24 });
  const m = /^<svg([^>]*)>([\s\S]*)<\/svg>$/.exec(svg);
  if (!m) throw new Error(`glyphfox ${name}: unexpected markup`);
  const attrs = {};
  for (const a of m[1].matchAll(/([a-z-]+)="([^"]*)"/g)) if (['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin'].includes(a[1])) attrs[a[1]] = a[2];
  icons[key] = { glyph: name, attrs, body: m[2] };
}
writeFileSync(fileURLToPath(new URL('../site/icons.json', import.meta.url)), `${JSON.stringify(icons, null, 1)}\n`);
console.log(`icons: ${Object.keys(icons).length} written to site/icons.json`);
