// Builds the docs site in docs/ from the sources in site/, in four languages.
//   site/i18n/<lang>.json      every visible string of the templates and scripts
//   site/guides/*.html         English guide sources: a meta comment, then prose
//   site/guides/<lang>/*.html  the same guides translated (pt, es, ja), plus notes.json
//   site/data/*                real output captured by scripts/build-demo.mjs
//   site/*.mjs                 layout, landing page, guide and index templates, art
// English is written to docs/, the other languages to docs/<lang>/.
// Code samples are highlighted at build time with Shiki (light-plus and
// dark-plus) so the pages ship no highlighter.
// Usage: npm run docs            (npm run demo first to refresh site/data)
//        npm run docs:check      fails when docs/ is stale or a string is missing
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { standalone } from '../site/art.mjs';
import { SEASONS, seasonFiles } from '../site/seasons-art.mjs';
import { ORACLES, homeBody, homeJsonLd } from '../site/home.mjs';
import { GUIDES, HREFLANG, LANGS, SITE, dir, esc, page } from '../site/layout.mjs';
import { NOTES } from '../site/notes.mjs';
import { UPDATED, guideBody, guideJsonLd, indexBody, indexJsonLd, notFoundBody } from '../site/pages.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const docs = join(root, 'docs');
const data = join(root, 'site', 'data');
const check = process.argv.includes('--check');

const shiki = await import('shiki');
const highlighter = await shiki.createHighlighter({ themes: ['light-plus', 'dark-plus'], langs: ['ts', 'js', 'yaml', 'bash', 'json', 'text'] });

// ---------- Strings ----------

const T = Object.fromEntries(LANGS.map((l) => [l, JSON.parse(readFileSync(join(root, 'site', 'i18n', `${l}.json`), 'utf8'))]));

/** Every key path of a strings object; arrays count their items. */
function keyPaths(value, prefix = '') {
  if (Array.isArray(value)) return [`${prefix}[${value.length}]`, ...value.flatMap((v, i) => keyPaths(v, `${prefix}[${i}]`))];
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => keyPaths(v, prefix ? `${prefix}.${k}` : k));
  return [prefix];
}
const enKeys = new Set(keyPaths(T.en));
const missing = [];
for (const l of LANGS.filter((x) => x !== 'en')) {
  const keys = new Set(keyPaths(T[l]));
  for (const k of enKeys) if (!keys.has(k)) missing.push(`${l}: missing ${k}`);
  for (const k of keys) if (!enKeys.has(k)) missing.push(`${l}: extra ${k}`);
  for (const k of keyPaths(T[l])) {
    const v = k.split(/\.|\[(\d+)\]/).filter(Boolean).reduce((o, p) => (o == null ? o : o[p]), T[l]);
    if (typeof v === 'string' && !v.trim()) missing.push(`${l}: empty ${k}`);
  }
}
const guideSrcDir = (l) => join(root, 'site', 'guides', l === 'en' ? '' : l);
for (const l of LANGS.filter((x) => x !== 'en')) {
  for (const g of GUIDES) if (!existsSync(join(guideSrcDir(l), `${g.slug}.html`))) missing.push(`${l}: missing guide ${g.slug}`);
  if (!existsSync(join(guideSrcDir(l), 'notes.json'))) missing.push(`${l}: missing guide notes.json`);
}
if (missing.length) {
  console.error(`i18n: ${missing.length} problem(s)\n${missing.map((m) => `  ${m}`).join('\n')}`);
  process.exit(1);
}
console.log(`i18n: ${LANGS.join(', ')} complete (${enKeys.size} keys each, ${GUIDES.length} guides each)`);
const locales = Object.fromEntries(LANGS.map((l) => [l, T[l].locale]));

// ---------- Code frames ----------

const FILE_ICONS = {
  ts: ['#3178c6', 'TS'],
  js: ['#c9a400', 'JS'],
  yaml: ['#cb171e', 'YML'],
  json: ['#8a6d00', '{}'],
  bash: ['#3f8f4f', '$_'],
  text: ['#6b7280', '>_'],
};
function fileIcon(lang) {
  const [color, label] = FILE_ICONS[lang] || FILE_ICONS.text;
  const size = label.length > 2 ? 5.2 : 6.4;
  return `<svg class="bh-file-ic" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect width="16" height="16" rx="3" fill="${color}"/><text x="8" y="11" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="${size}" font-weight="700" fill="#fff">${esc(label)}</text></svg>`;
}

let codeId = 0;
let lang = 'en';
/** A code frame around Shiki output: editor (file tab), terminal or output. */
function frame(code, opts = {}) {
  const t = T[lang];
  const kind = opts.kind || 'editor';
  const fl = opts.lang || 'text';
  const title = opts.title || (kind === 'terminal' ? t.ui.terminalTitle : kind === 'output' ? t.ui.outputTitle : t.ui.snippet);
  const bad = new Set(opts.bad || []);
  const ok = new Set(opts.ok || []);
  const html = highlighter.codeToHtml(code, {
    lang: fl,
    themes: { light: 'light-plus', dark: 'dark-plus' },
    defaultColor: false,
    transformers: [
      {
        line(node, n) {
          if (bad.has(n)) this.addClassToHast(node, 'bad');
          if (ok.has(n)) this.addClassToHast(node, 'ok');
        },
      },
    ],
  });
  const inner = /<code>([\s\S]*)<\/code>/.exec(html)[1];
  const id = `code-${++codeId}`;
  const cls = ['bh-frame', `bh-frame-${kind}`, opts.compact ? 'bh-frame-compact' : ''].filter(Boolean).join(' ');
  const pre = ['shiki', opts.numbered ? 'numbered' : ''].filter(Boolean).join(' ');
  return `<figure class="${cls}" data-lang="${fl}"><div class="bh-frame-bar"><span class="bh-frame-tab">${fileIcon(kind === 'terminal' ? 'bash' : fl)}<span>${esc(title)}</span></span><button type="button" class="bh-copy bh-copy-sm" v-copy-from="#${id}" aria-label="${esc(`${t.ui.copyNamed} ${title}`)}"><svg class="ic" aria-hidden="true"><use href="#i-copy"/></svg><span>${t.ui.copy}</span></button></div><pre class="${pre}" tabindex="0"><code id="${id}">${inner}</code></pre></figure>`;
}

const unescape = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

/** Replaces source code blocks in guide bodies with highlighted frames. */
function renderBlocks(body) {
  return body.replace(/<pre data-kind="(\w+)"([^>]*)>\n([\s\S]*?)\n<\/pre>/g, (_, kind, attrs, code) => {
    const attr = (name) => (new RegExp(`data-${name}="([^"]*)"`).exec(attrs) || [])[1];
    const nums = (v) => (v ? v.split(',').map(Number) : []);
    return frame(unescape(code), { kind, lang: attr('lang') || 'text', title: attr('title'), numbered: /data-numbered/.test(attrs), bad: nums(attr('bad')), ok: nums(attr('ok')) });
  });
}

// ---------- ANSI terminal output ----------

const FG = { 30: 'k', 31: 'r', 32: 'g', 33: 'y', 34: 'b', 35: 'm', 36: 'c', 37: 'w', 90: 'k2', 91: 'r2', 92: 'g2', 93: 'y2', 94: 'b2', 95: 'm2', 96: 'c2', 97: 'w2' };
const BG = { 41: 'r', 42: 'g', 43: 'y', 44: 'b', 45: 'm', 46: 'c', 47: 'w', 100: 'k2' };

/** Converts one ANSI colored text to an array of HTML lines. */
function ansiLines(text) {
  const st = { b: false, d: false, fg: '', bg: '' };
  const lines = [];
  for (const raw of text.replace(/\n$/, '').split('\n')) {
    let out = '';
    const re = /\u001b\[([0-9;]*)m/g;
    let last = 0;
    let m;
    const flush = (chunk) => {
      if (!chunk) return;
      const cls = [st.b && 'a-b', st.d && 'a-d', st.fg && `f-${st.fg}`, st.bg && `bg-${st.bg}`].filter(Boolean).join(' ');
      out += cls ? `<span class="${cls}">${esc(chunk)}</span>` : esc(chunk);
    };
    while ((m = re.exec(raw))) {
      flush(raw.slice(last, m.index));
      last = re.lastIndex;
      for (const p of (m[1] || '0').split(';').map(Number)) {
        if (p === 0) Object.assign(st, { b: false, d: false, fg: '', bg: '' });
        else if (p === 1) st.b = true;
        else if (p === 2) st.d = true;
        else if (p === 22) st.b = st.d = false;
        else if (FG[p]) st.fg = FG[p];
        else if (BG[p]) st.bg = BG[p];
        else if (p === 39) st.fg = '';
        else if (p === 49) st.bg = '';
      }
    }
    flush(raw.slice(last));
    lines.push(out);
  }
  return lines;
}

// ---------- Data ----------

const readData = (f) => readFileSync(join(data, f), 'utf8');
const report = JSON.parse(readData('report.json'));
const github = JSON.parse(readData('github.json'));
const version = readData('version.txt').trim();
const progress = JSON.parse(readData('progress.json'));

// Edge case pools for the demo, taken from the built library (npm run build
// first) so the page tries the same values as the CLI.
const { edgeValues } = await import(pathToFileURL(join(root, 'dist', 'index.js')).href);
function encodeValue(v) {
  if (typeof v === 'number') return Object.is(v, -0) ? { $n: '-0' } : Number.isFinite(v) ? v : { $n: String(v) };
  if (typeof v === 'bigint') return { $b: String(v) };
  if (v instanceof Date) return { $d: v.toISOString() };
  return v;
}
const pool = (shape, hint, max) => edgeValues(shape, hint).slice(0, max).map(encodeValue);
const edgePools = {
  string: pool({ kind: 'string' }, '', 72),
  url: pool({ kind: 'string' }, 'url', 40),
  email: pool({ kind: 'string' }, 'email', 40),
  path: pool({ kind: 'string' }, 'path', 40),
  json: pool({ kind: 'string' }, 'json', 40),
  isoDate: pool({ kind: 'string' }, 'date', 40),
  number: pool({ kind: 'number' }, '', 64),
  bigint: pool({ kind: 'bigint' }, '', 16),
  date: pool({ kind: 'date' }, '', 24),
};

const runData = {
  version,
  findings: report.findings.length,
  help: ansiLines(readData('help.txt')),
  progress: progress.map(([t, text]) => [t, ansiLines(text)[0]]),
  wide: ansiLines(readData('run-80.ansi')),
  narrow: ansiLines(readData('run-46.ansi')),
};

// ---------- Guides ----------

function readGuides(l) {
  return GUIDES.map((g) => {
    const src = readFileSync(join(guideSrcDir(l), `${g.slug}.html`), 'utf8').replace(/\r\n/g, '\n');
    const m = /^<!--meta\n([\s\S]*?)\n-->\n([\s\S]*)$/.exec(src);
    if (!m) throw new Error(`site/guides/${l}/${g.slug}.html: missing meta comment`);
    return { meta: JSON.parse(m[1]), body: m[2] };
  });
}
const guidesBy = Object.fromEntries(LANGS.map((l) => [l, readGuides(l)]));
const notesBy = Object.fromEntries(LANGS.map((l) => [l, l === 'en' ? NOTES : JSON.parse(readFileSync(join(guideSrcDir(l), 'notes.json'), 'utf8'))]));
for (const l of LANGS) {
  for (const slug of Object.keys(notesBy[l])) if (!GUIDES.find((g) => g.slug === slug)) throw new Error(`${l}: notes for unknown guide ${slug}`);
}

// ---------- Text rules ----------

// Hyphenated words never break at the hyphen: outside code, wrap them in a
// no wrap span. Only text inside <body>, never inside code, scripts or SVG.
const SKIP = new Set(['code', 'pre', 'script', 'style', 'textarea', 'kbd', 'svg', 'title', 'template', 'noscript']);
function keepHyphens(html) {
  const start = html.indexOf('<body');
  if (start < 0) return html;
  const head = html.slice(0, start);
  const parts = html.slice(start).split(/(<[^>]+>)/);
  const stack = [];
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (p.startsWith('<')) {
      const m = /^<(\/)?([a-zA-Z0-9-]+)/.exec(p);
      if (m && SKIP.has(m[2].toLowerCase()) && !p.endsWith('/>')) {
        if (m[1]) stack.pop();
        else stack.push(m[2]);
      }
      continue;
    }
    if (stack.length || !p.includes('-')) continue;
    parts[i] = p.replace(/(?<![\p{L}\p{N}_-])[\p{Script=Latin}\p{N}]+(?:-[\p{Script=Latin}\p{N}]+)+(?![\p{L}\p{N}_-])/gu, (w) => `<span class="bh-nw">${w}</span>`);
  }
  return head + parts.join('');
}

// ---------- Pages ----------

const out = {};
const searchBy = {};

for (const l of LANGS) {
  lang = l;
  const t = T[l];
  const R = l === 'en' ? '' : '../';
  const D = dir(l);
  const guides = guidesBy[l];
  const metas = Object.fromEntries(guides.map((g) => [g.meta.slug, g.meta]));
  const mk = (p, body) => page({ R, locales, ...p }, t, T, metas, body).replace(/\{\{R\}\}/g, R);
  codeId = 0;
  out[`${D}index.html`] = mk(
    { kind: 'home', path: '', nav: '', title: t.meta.homeTitle, description: t.meta.homeDesc, jsonld: homeJsonLd(t, SITE + D) },
    homeBody({ report, github, version, frame, t, R }),
  );
  for (const g of guides) {
    codeId = 0;
    out[`${D}${g.meta.slug}.html`] = mk(
      { kind: 'guide', path: `${g.meta.slug}.html`, nav: 'index', ogType: 'article', title: g.meta.title, description: g.meta.description, jsonld: guideJsonLd(g.meta, t) },
      guideBody({ ...g, body: renderBlocks(g.body) }, guides, t, notesBy[l], R),
    );
  }
  out[`${D}guides.html`] = mk({ kind: 'index', path: 'guides.html', nav: 'index', title: t.meta.guidesTitle, description: t.meta.guidesDesc, jsonld: indexJsonLd(guides, t) }, indexBody(guides, t));

  // The search index of this language.
  const s = t.search;
  const search = s.pages.map(([title, sub, url]) => ({ kind: 'Page', title, sub, url }));
  ORACLES.forEach((o, i) => search.push({ kind: 'Oracle', title: `${t.oracles[o.rule].name} (${o.rule})`, sub: `${s.caseLabel} ${String(i + 1).padStart(2, '0')}: ${t.oracles[o.rule].sum}`, url: `./#case-${o.rule}` }));
  for (const g of guides) {
    search.push({ kind: 'Guide', title: g.meta.h1, sub: g.meta.description, url: `${g.meta.slug}.html` });
    for (const m of g.body.matchAll(/<section id="([^"]+)"><h2>([\s\S]*?)<\/h2>/g)) search.push({ kind: 'Section', title: m[2].replace(/<[^>]+>/g, ''), sub: g.meta.crumb, url: `${g.meta.slug}.html#${m[1]}` });
    for (const f of g.meta.faq) search.push({ kind: 'Question', title: f.q.replace(/<[^>]+>/g, ''), sub: g.meta.crumb, url: `${g.meta.slug}.html#faq` });
  }
  for (const [q] of t.faq.items) search.push({ kind: 'Question', title: q, sub: s.homeFaq, url: './#faq' });
  searchBy[l] = search.map((e) => ({ ...e, kindLabel: s.kinds[e.kind] }));
}

// The 404 page is served at any missing path, so its links are rooted.
// Only plain attributes: Voodoo bindings such as :href hold expressions.
lang = 'en';
const rootLinks = (html) => html.replace(/(?<=\s)(href|src)="(?![a-z]+:|#|\/)([^"]*)"/g, (_, a, v) => `${a}="/breakhound/${v.replace(/^\.\//, '')}"`);
out['404.html'] = rootLinks(
  page({ R: '', locales, kind: 'notfound', path: '404.html', noindex: true, title: T.en.meta.nfTitle, description: T.en.meta.nfDesc }, T.en, T, Object.fromEntries(guidesBy.en.map((g) => [g.meta.slug, g.meta])), notFoundBody(T)).replace(/\{\{R\}\}/g, ''),
);
for (const k of Object.keys(out)) out[k] = keepHyphens(out[k]);

// ---------- Sitemap ----------

const paths = ['', 'guides.html', ...GUIDES.map((g) => `${g.slug}.html`)];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${paths
  .flatMap((p) =>
    LANGS.map(
      (l) => `  <url>
    <loc>${SITE}${dir(l)}${p}</loc>
    <lastmod>${UPDATED}</lastmod>
${LANGS.map((a) => `    <xhtml:link rel="alternate" hreflang="${HREFLANG[a]}" href="${SITE}${dir(a)}${p}"/>`).join('\n')}
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${p}"/>
  </url>`,
    ),
  )
  .join('\n')}
</urlset>
`;

// ---------- Write, or check that docs/ is current ----------

const files = {
  ...out,
  ...Object.fromEntries(LANGS.map((l) => [`${dir(l)}search.json`, `${JSON.stringify(searchBy[l])}\n`])),
  'assets/run.json': `${JSON.stringify(runData)}\n`,
  // ASCII only: every non ASCII code unit (emoji included) is a \u escape.
  'assets/edge-values.json': `${JSON.stringify(edgePools).replace(/[^\x20-\x7e]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`)}\n`,
  'sitemap.xml': sitemap,
  'robots.txt': `User-agent: *\nAllow: /\nDisallow: /404.html\n\nSitemap: ${SITE}sitemap.xml\n`,
  '.nojekyll': '',
};
for (const [name, svg] of Object.entries(standalone())) files[`assets/${name}`] = svg;
// Special dates: the art lives in assets/seasons/<id>/ (keys starting with
// ../ are relative to the repository root) and is copied into the site.
for (const [name, svg] of Object.entries(seasonFiles())) {
  files[`../assets/seasons/${name}`] = svg;
  files[`assets/seasons/${name}`] = svg;
}
// seasons.js ships without its comments and indentation to stay under 3 kB.
files['seasons.js'] = `${readFileSync(join(root, 'assets', 'seasons', 'seasons.js'), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .split('\n')
  .map((l) => l.trim())
  .filter(Boolean)
  .join('\n')}\n`;

// House rules for every generated file.
const problems = [];
for (const [name, content] of Object.entries(files)) {
  if (/[\u2013\u2014\u2015]/.test(content)) problems.push(`${name}: contains an en or em dash`);
  if (/\p{Extended_Pictographic}/u.test(content.replace(/\\u\{1F600\}/g, ''))) problems.push(`${name}: contains an emoji`);
  if (/tailwind/i.test(content)) problems.push(`${name}: names another CSS framework`);
  if (name.endsWith('.html')) {
    // Voodoo reads { expressions } in text, so braces must stay inside code.
    const text = content.replace(/<(script|style|pre|code|kbd|samp|textarea|template|noscript)\b[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '');
    const brace = /.{0,40}[{}].{0,40}/.exec(text);
    if (brace) problems.push(`${name}: braces outside code would be read by Voodoo: ${brace[0]}`);
    if (/\{\{R\}\}/.test(content)) problems.push(`${name}: unresolved asset root`);
    if ((content.match(/<h1[\s>]/g) || []).length !== (name === '404.html' ? LANGS.length : 1)) problems.push(`${name}: needs exactly one h1`);
    const title = /<title>([^<]*)<\/title>/.exec(content)?.[1] || '';
    if (title.length > 60) problems.push(`${name}: title longer than 60 characters (${title.length})`);
    const desc = /<meta name="description" content="([^"]*)"/.exec(content)?.[1] || '';
    if (desc.length > 160) problems.push(`${name}: description longer than 160 characters (${desc.length})`);
  }
}
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}

if (check) {
  const stale = Object.entries(files).filter(([name, content]) => !existsSync(join(docs, name)) || readFileSync(join(docs, name), 'utf8') !== content);
  if (stale.length) {
    console.error(`docs/ is out of date, run npm run docs:\n${stale.map(([n]) => `  ${n}`).join('\n')}`);
    process.exit(1);
  }
  console.log('docs/ is up to date');
} else {
  rmSync(join(docs, 'assets', 'art'), { recursive: true, force: true });
  rmSync(join(docs, 'assets', 'seasons'), { recursive: true, force: true });
  for (const id of Object.keys(SEASONS)) rmSync(join(root, 'assets', 'seasons', id), { recursive: true, force: true });
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(join(docs, name, '..'), { recursive: true });
    writeFileSync(join(docs, name), content);
  }
  console.log(`built ${Object.keys(out).length} pages and ${Object.keys(files).length - Object.keys(out).length} other files in docs/ and assets/seasons/`);
}
