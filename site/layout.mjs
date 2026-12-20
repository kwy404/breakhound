// Shared page chrome for the breakhound site: head, top bar, language menu,
// search dialog and footer. Used by scripts/build-docs.mjs.
// Every page is built once per language. English lives at the root of docs/,
// the other languages in docs/<lang>/. `R` is the relative path from a page to
// the root (shared assets), and page links stay relative inside a language.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { artImg, icon, sprite } from './art.mjs';

// Pages ask for site.js, site.css, demo.js and seasons.js with ?v=<hash of their sources>, so a
// browser never mixes a cached old script with a new page. demo.js passes the same ?v= on to the
// worker it starts. seasons.js is generated from assets/seasons/seasons.js, so that is hashed.
const root = fileURLToPath(new URL('../', import.meta.url));
const ASSET_SOURCES = ['docs/site.js', 'docs/site.css', 'docs/demo.js', 'docs/demo-worker.js', 'assets/seasons/seasons.js'];
let version;
export function assetVersion() {
  if (version) return version;
  const h = createHash('sha256');
  for (const rel of ASSET_SOURCES) {
    const file = join(root, rel);
    if (existsSync(file)) h.update(readFileSync(file, 'utf8').replace(/\r\n/g, '\n'));
  }
  version = h.digest('hex').slice(0, 10);
  return version;
}

export const SITE = 'https://kwy404.github.io/breakhound/';
export const LANGS = ['en', 'pt', 'es', 'ja'];
export const HREFLANG = { en: 'en', pt: 'pt-BR', es: 'es', ja: 'ja' };
export const MONSOON_CSS = 'https://cdn.jsdelivr.net/npm/monsooncss@0.2.1/dist/monsoon.min.css';
export const VOODOO_JS = 'https://cdn.jsdelivr.net/npm/voodoojs@1.1.1/dist/voodoo.full.min.js';
export const GITHUB = 'https://github.com/kwy404/breakhound';
export const NPM = 'https://www.npmjs.com/package/breakhound';
export const AUTHOR_GH = 'https://github.com/kwy404';
export const AUTHOR_IN = 'https://www.linkedin.com/in/alexandre-silva-173687256/';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Fills {name} placeholders. */
export const fmt = (s, vars = {}) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
/** The folder of a language, with a trailing slash ('' for English). */
export const dir = (lang) => (lang === 'en' ? '' : `${lang}/`);

/** The guides, in reading order. */
export const GUIDES = [
  { slug: 'timezone-bugs-javascript', topic: 'time', file: 'G-01' },
  { slug: 'unicode-surrogate-pair-bugs', topic: 'unicode', file: 'G-02' },
  { slug: 'negative-zero-javascript-bugs', topic: 'numbers', file: 'G-03' },
  { slug: 'automated-testing-in-github-actions', topic: 'ci', file: 'G-04' },
];

export const MORE = [
  ['Monsoon', 'https://kwy404.github.io/monsoon/'],
  ['Voodoo.js', 'https://kwy404.github.io/Voodoo.js/'],
  ['glyphfox', 'https://kwy404.github.io/glyphfox/'],
  ['vueleap', 'https://kwy404.github.io/vueleap/'],
  ['graphemely', 'https://kwy404.github.io/graphemely/'],
  ['numberparrot', 'https://kwy404.github.io/numberparrot/'],
  ['edgegoat', 'https://kwy404.github.io/edgegoat/'],
  ['cookieowl', 'https://kwy404.github.io/cookieowl/'],
  ['installkite', 'https://kwy404.github.io/installkite/'],
  ['a11ymedic', 'https://kwy404.github.io/a11ymedic/'],
  ['kastor', 'https://kwy404.github.io/kastor/'],
];

// Applies the stored theme before the first paint. Voodoo's v-theme-toggle
// stores the choice in localStorage under voodoo:theme.
const THEME_SNIPPET = `<script>(function(){try{var t=localStorage.getItem('voodoo:theme');if(t&&t.charAt(0)==='"')t=JSON.parse(t);var r=document.documentElement;if(t==='light'||t==='dark'){r.setAttribute('data-theme',t);r.style.colorScheme='only '+t}else{r.removeAttribute('data-theme')}}catch(e){}})();</script>`;

// Forced dark browsers (Opera GX, Chromium auto dark, Samsung Internet):
// keep color-scheme at "only light" or "only dark" once the theme is known.
const FORCE_SNIPPET = `<script>/*cs-force*/(function(){var r=document.documentElement,q=matchMedia('(prefers-color-scheme: light)');function t(){var a=r.getAttribute('data-theme');if(a==='light'||a==='dark')return a;return q.matches?'light':'dark'}function p(){var c='only '+t(),m=document.querySelectorAll('meta[name=color-scheme]'),i;if(r.style.colorScheme!==c)r.style.colorScheme=c;if(!m.length&&document.head){var n=document.createElement('meta');n.name='color-scheme';document.head.appendChild(n);m=[n]}for(i=0;i<m.length;i++)if(m[i].content!==c)m[i].content=c}var z=document.createElement('style');z.textContent=':root[data-theme=light],:root.light{color-scheme:only light!important}:root[data-theme=dark],:root.dark{color-scheme:only dark!important}';(document.head||r).appendChild(z);p();new MutationObserver(p).observe(r,{attributes:true,attributeFilter:['data-theme','style']});if(q.addEventListener)q.addEventListener('change',p);document.addEventListener('DOMContentLoaded',p)})();</script>`;

// First visit to the English home page: follow the browser language once.
const LANG_SNIPPET = `<script>(function(){try{var k='breakhound:lang',s=localStorage.getItem(k);if(s)return;var l=(navigator.languages&&navigator.languages[0]||navigator.language||'').toLowerCase().slice(0,2);localStorage.setItem(k,'en');if(l==='pt'||l==='es'||l==='ja')location.replace(l+'/'+location.hash)}catch(e){}})();</script>`;

/** The document head. `p.path` is the page file inside a language folder. */
export function head(p, t) {
  const lang = t.lang;
  const url = SITE + dir(lang) + (p.path || '');
  const alts = p.noindex
    ? ''
    : `${LANGS.map((l) => `<link rel="alternate" hreflang="${HREFLANG[l]}" href="${SITE}${dir(l)}${p.path || ''}">`).join('\n')}\n<link rel="alternate" hreflang="x-default" href="${SITE}${p.path || ''}">\n`;
  const ld = p.jsonld ? `\n<script type="application/ld+json">\n${JSON.stringify(p.jsonld, null, 2)}\n</script>` : '';
  const R = p.R;
  const jaFonts = lang === 'ja' ? '&amp;family=Zen+Old+Mincho:wght@400;700&amp;family=Sawarabi+Gothic' : '';
  return `<!doctype html>
<html lang="${HREFLANG[lang]}" data-root="${R}" data-lang="${lang}">
<head>${FORCE_SNIPPET}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
${THEME_SNIPPET}${p.kind === 'home' && lang === 'en' ? `\n${LANG_SNIPPET}` : ''}
<script src="${R}seasons.js?v=${assetVersion()}"></script>
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
${p.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
${alts}<meta name="author" content="Alexandre Kohler">
<meta name="theme-color" content="#e6e1d5" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#141419" media="(prefers-color-scheme: dark)">
<script>(function(){var r=document.documentElement,m=document.querySelectorAll('meta[name="theme-color"]'),c=[],d,l,i;for(i=0;i<m.length;i++){c.push(m[i].content);var q=m[i].media||"";if(/dark/.test(q))d=m[i].content;else if(/light/.test(q))l=m[i].content}function s(){var t=r.getAttribute("data-theme");for(var j=0;j<m.length;j++)m[j].content=t==="dark"&&d?d:t==="light"&&l?l:c[j]}s();new MutationObserver(s).observe(r,{attributes:true,attributeFilter:["data-theme"]})})();</script>
<meta property="og:type" content="${p.ogType || 'website'}">
<meta property="og:site_name" content="breakhound">
<meta property="og:locale" content="${t.locale}">
${LANGS.filter((l) => l !== lang).map((l) => `<meta property="og:locale:alternate" content="${p.locales[l]}">`).join('\n')}
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}og.png">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(t.meta.ogAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(p.title)}">
<meta name="twitter:description" content="${esc(p.description)}">
<meta name="twitter:image" content="${SITE}og.png">
<meta name="twitter:image:alt" content="${esc(t.meta.ogAlt)}">
<link rel="icon" href="${R}favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anonymous+Pro:wght@400;700&amp;family=Libre+Caslon+Display&amp;family=Nanum+Pen+Script&amp;family=Public+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400${jaFonts}&amp;display=swap">
<link rel="stylesheet" href="${MONSOON_CSS}">
<link rel="stylesheet" href="${R}site.css?v=${assetVersion()}">
<script src="${VOODOO_JS}" data-manual defer></script>
<script type="application/json" id="bh-i18n">${JSON.stringify(t.js).replace(/</g, '\\u003c')}</script>
<script type="module" src="${R}site.js?v=${assetVersion()}"></script>${p.kind === 'home' ? `\n<script type="module" src="${R}demo.js?v=${assetVersion()}"></script>` : ''}${ld}
</head>`;
}

/** The language menu: a disclosure button with a list of links. */
function langMenu(p, t, all) {
  const items = LANGS.map((l) => {
    const href = `${p.R}${dir(l)}${p.path || ''}` || './';
    const cur = l === t.lang;
    return `<li><a href="${href}" hreflang="${HREFLANG[l]}" lang="${HREFLANG[l]}" data-lang-pick="${l}" class="bh-lang-item"${cur ? ' aria-current="true"' : ''}><span class="bh-lang-code">${l.toUpperCase()}</span><span class="bh-lang-name">${all[l].langName}</span>${cur ? icon('check', 'ic bh-lang-check') : ''}</a></li>`;
  }).join('');
  return `<div class="bh-lang" v-data="{ open: false }" @keydown.escape="open = false; $refs.lb.focus()" v-click-outside="open = false">
  <button type="button" class="bh-iconbtn bh-lang-btn" v-ref="lb" :aria-expanded="open ? 'true' : 'false'" aria-expanded="false" aria-controls="bh-lang-list" aria-label="${esc(t.nav.languageAria)}" @click="open = !open">${icon('globe')}<span class="bh-lang-cur">${t.lang.toUpperCase()}</span>${icon('chevron', 'ic bh-chev')}</button>
  <ul id="bh-lang-list" class="bh-lang-list" v-show="open" style="display:none" aria-label="${esc(t.nav.language)}">${items}</ul>
</div>`;
}

/** The sticky top bar. `p.nav` marks the active nav item. */
export function topbar(p, t, all) {
  const NAV = [
    ['try', t.nav.try, './#try'],
    ['terminal', t.nav.terminal, './#terminal'],
    ['cases', t.nav.cases, './#cases'],
    ['ci', t.nav.ci, './#ci'],
    ['index', t.nav.guides, 'guides.html'],
  ];
  const links = NAV.map(([key, label, href]) => `<a href="${href}" class="bh-navlink"${key === p.nav ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  return `<a href="#main" class="bh-skip">${t.nav.skip}</a>
<header class="bh-top" v-data="{ open: false }" @keydown.escape="open = false">
  <div class="bh-wrap bh-top-in">
    <a href="./" class="bh-brand" aria-label="${esc(t.nav.home)}">${artImg(p.R, 'sniff', 44, 40, '', 'bh-brand-img', false)}<span class="bh-brand-text"><span class="bh-brand-name">breakhound</span><span class="bh-brand-tag">${t.nav.brandTag}</span></span></a>
    <nav id="bh-nav" class="bh-nav" :class="{ 'is-open': open }" aria-label="${esc(t.nav.main)}" @click="open = false">${links}</nav>
    <div class="bh-top-right">
      <button type="button" class="bh-searchbtn" data-search-open v-hotkey="mod+k" aria-haspopup="dialog" aria-label="${esc(t.nav.searchAria)}">${icon('search')}<span class="bh-search-label">${t.nav.search}</span><kbd class="bh-kbd">Ctrl K</kbd></button>
      ${langMenu(p, t, all)}
      <a class="bh-iconbtn bh-hide-xs" href="https://github.com/sponsors/kwy404" rel="noopener" aria-label="Sponsor" title="Sponsor"><svg class="ic" viewBox="0 0 24 24" style="fill:#ea4aaa;stroke:none" aria-hidden="true" focusable="false"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.2 0 4 1.2 5.4 3.1 1.4-1.9 3.2-3.1 5.4-3.1 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z"/></svg></a><a href="${GITHUB}" class="bh-iconbtn bh-hide-xs" aria-label="${esc(t.nav.github)}">${icon('github')}</a>
      <button type="button" class="bh-iconbtn bh-theme" v-theme-toggle aria-label="${esc(t.nav.theme)}" title="${esc(t.nav.theme)}">${icon('sun', 'ic bh-ti-light')}${icon('moon', 'ic bh-ti-dark')}</button>
      <button type="button" class="bh-iconbtn bh-navbtn" aria-controls="bh-nav" :aria-expanded="open ? 'true' : 'false'" aria-expanded="false" @click="open = !open" aria-label="${esc(t.nav.menu)}">${icon('menu')}</button>
    </div>
  </div>
</header>`;
}

/** The Ctrl K search dialog, filled by site.js from search.json. */
export function searchDialog(t) {
  const s = t.search;
  return `<dialog id="search" class="bh-dialog" aria-label="${esc(t.nav.searchAria)}">
  <div class="bh-palette" v-data="{ q: '', sel: 0 }" @keydown.down.prevent="sel = Math.min(sel + 1, hits(q, S.ready).length - 1)" @keydown.up.prevent="sel = Math.max(sel - 1, 0)" @keydown.enter.prevent="go(q, sel)">
    <label class="bh-palette-search">${icon('search')}<input id="search-input" class="bh-palette-input" v-model="q" @input="sel = 0" placeholder="${esc(s.placeholder)}" autocomplete="off" spellcheck="false" aria-label="${esc(s.aria)}" aria-controls="search-results" role="combobox" aria-expanded="true" aria-autocomplete="list"></label>
    <div id="search-results" class="bh-palette-list" role="listbox" aria-label="${esc(s.results)}">
      <p class="bh-palette-heading" v-if="!q">${s.suggestions}</p>
      <a v-for="(r, i) in hits(q, S.ready)" :key="r.url" :href="r.url" class="bh-palette-item" role="option" :aria-selected="i === sel ? 'true' : 'false'" @mouseenter="sel = i"><span class="bh-hit-kind" v-text="r.kindLabel"></span><span class="bh-hit-text"><span class="bh-hit-title" v-text="r.title"></span><span class="bh-hit-sub" v-text="r.sub"></span></span></a>
      <p class="bh-palette-empty" v-if="q && !hits(q, S.ready).length">${s.empty}</p>
    </div>
    <div class="bh-palette-foot"><span><kbd class="bh-kbd">Enter</kbd> ${s.open}</span><span><kbd class="bh-kbd">Esc</kbd> ${s.close}</span></div>
  </div>
  <form method="dialog" class="bh-dialog-backdrop"><button aria-label="${esc(s.closeAria)}">${s.closeLabel}</button></form>
</dialog>`;
}

/** The footer, the same on every page. */
export function footer(p, t, guideMetas) {
  const f = t.foot;
  const guides = GUIDES.map((g) => `<li><a href="${g.slug}.html">${esc(guideMetas[g.slug].crumb)}</a></li>`).join('');
  const more = MORE.map(([n, u]) => `<li><a href="${u}">${n}</a><small>${t.more[n]}</small></li>`).join('');
  const links = f.links.map(([label, href]) => `<li><a href="${href}">${label}</a></li>`).join('');
  return `<footer class="bh-foot">
  <div class="bh-wrap">
    <div class="bh-foot-grid">
      <div class="bh-foot-about">
        <a href="./" class="bh-brand">${artImg(p.R, 'sniff', 52, 48, '', 'bh-brand-img')}<span class="bh-brand-name">breakhound</span></a>
        <p>${f.about}</p>
        <p class="bh-foot-links"><a href="${GITHUB}">${icon('github')}GitHub</a><a href="${NPM}">${icon('npm')}npm</a><a href="${GITHUB}/blob/main/CHANGELOG.md">${icon('book')}${f.changelog}</a></p>
      </div>
      <nav aria-labelledby="f-proc"><h2 id="f-proc" class="bh-foot-title">${f.proceedings}</h2><ul>${links}</ul></nav>
      <nav aria-labelledby="f-guides"><h2 id="f-guides" class="bh-foot-title">${f.guides}</h2><ul>${guides}</ul></nav>
      <nav aria-labelledby="f-more"><h2 id="f-more" class="bh-foot-title">${f.more}</h2><ul class="bh-foot-more">${more}</ul></nav>
    </div>
    <div class="bh-foot-bottom">
      <p>${f.madeBy} <a href="${AUTHOR_GH}" rel="me noopener">Alexandre Kohler</a><a href="${AUTHOR_GH}" class="bh-foot-ic" rel="me noopener" aria-label="${esc(f.authorGh)}">${icon('github')}</a><a href="${AUTHOR_IN}" class="bh-foot-ic" rel="me noopener" aria-label="${esc(f.authorIn)}">${icon('linkedin')}</a></p>
      <p>${f.builtWith}</p>
    </div>
  </div>
</footer>`;
}

/** Wraps a page body with the shared chrome. */
export function page(p, t, all, guideMetas, body) {
  return `${head(p, t)}
<body class="bh-body page-${p.kind}">
${sprite()}
${topbar(p, t, all)}
<main id="main">
${body}
</main>
${footer(p, t, guideMetas)}
${searchDialog(t)}
</body>
</html>
`;
}
