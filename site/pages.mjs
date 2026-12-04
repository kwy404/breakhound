// Guide pages (long reads with a margin notes column), the guide index and
// the 404 page. Every function takes the strings of one language.
import { artImg, icon, illustration } from './art.mjs';
import { GUIDES, HREFLANG, LANGS, SITE, dir, esc, fmt } from './layout.mjs';
import { ORACLES } from './home.mjs';

export const UPDATED = '2026-12-04';

function crumbs(items, t) {
  const lis = items
    .map(([label, href], i) => (i === items.length - 1 ? `<li><span aria-current="page">${label}</span></li>` : `<li><a href="${href}">${label}</a></li>`))
    .join('');
  return `<nav class="bh-crumbs" aria-label="${esc(t.ui.breadcrumb)}"><ol>${lis}</ol></nav>`;
}

function note([kind, label, html]) {
  const ic = { def: 'book', ev: 'pin', case: 'folder', cmd: 'terminal' }[kind];
  return `<aside class="bh-mnote bh-mnote-${kind}"><p class="bh-mnote-label">${icon(ic)}<span class="bh-hand">${label}</span></p><p>${html}</p></aside>`;
}

/** Renders one guide. `guide` holds the parsed source: meta and body html. */
export function guideBody(guide, all, t, notes, R) {
  const { meta } = guide;
  const g = GUIDES.find((x) => x.slug === meta.slug);
  const mine = notes[meta.slug] || {};
  const sections = [...guide.body.matchAll(/<section id="([^"]+)"><h2>([\s\S]*?)<\/h2>/g)].map((m) => [m[1], m[2]]);
  let body = guide.body.replace(/<section id="([^"]+)"><h2>([\s\S]*?)<\/h2>/g, (_, id, h) => {
    const n = mine[id] ? note(mine[id]) : '';
    return `<section id="${id}" class="bh-chapter"><h2><a href="#${id}" class="bh-anchor" aria-hidden="true" tabindex="-1">#</a>${h}</h2>${n}`;
  });
  body = body.replace(/<div class="callout"><p>([\s\S]*?)<\/p><\/div>/g, `<div class="bh-callout"><p class="bh-callout-title">${icon('isolation')}${t.ui.careTitle}</p><p>$1</p></div>`);
  const toc = [...sections, ['faq', t.guide.faq], ['related', t.guide.related]].map(([id, h]) => `<li><a href="#${id}">${h.replace(/<[^>]+>/g, '')}</a></li>`).join('');
  const faq = meta.faq
    .map((f, i) => `<details class="bh-q"${i === 0 ? ' open' : ''}><summary><span class="bh-q-no">Q${i + 1}</span><span class="bh-q-text">${f.q}</span>${icon('chevron', 'ic bh-chev')}</summary><div class="bh-q-a">${f.a}</div></details>`)
    .join('');
  const related = meta.related
    .map((slug) => {
      const r = all.find((x) => x.meta.slug === slug);
      const rg = GUIDES.find((x) => x.slug === slug);
      return `<a href="${slug}.html" class="bh-rel"><span class="bh-rel-no">${fmt(t.guide.relatedNo, { file: rg.file })}</span><strong>${esc(r.meta.h1)}</strong><span>${esc(r.meta.description)}</span></a>`;
    })
    .join('');
  const oracle = ORACLES.find((o) => o.guide === meta.slug);
  return `<div class="bh-progress" aria-hidden="true"></div>
<div class="bh-wrap">
  ${crumbs([['breakhound', './'], [t.nav.guides, 'guides.html'], [esc(meta.crumb), '']], t)}
  <header class="bh-cover">
    <div class="bh-cover-text">
      <p class="bh-docket"><span class="bh-docket-no">${fmt(t.guide.fileNo, { file: g.file })}</span><span class="bh-kicker">${icon(oracle ? oracle.rule : g.topic === 'ci' ? 'ci' : 'magnifier')}${t.topics[g.topic]}</span></p>
      <h1>${esc(meta.h1)}</h1>
      <p class="bh-lead">${meta.lead}</p>
      <p class="bh-cover-meta"><span>${t.guide.by} <a href="https://github.com/kwy404" rel="author">Alexandre Kohler</a></span><span>${t.guide.updated} <time datetime="${UPDATED}">${t.guide.updatedLabel}</time></span><span>${esc(meta.readTime)}</span></p>
    </div>
    <div class="bh-cover-art" aria-hidden="true">${illustration('reports', 'bh-spot')}</div>
  </header>
  <div class="bh-read">
    <article class="bh-read-main bh-prose">
      <aside class="bh-mnote bh-mnote-toc" aria-labelledby="toc-title"><p class="bh-mnote-label" id="toc-title">${icon('folder')}<span class="bh-hand">${t.guide.toc}</span></p><ol>${toc}</ol></aside>
${body}
      <section id="faq" class="bh-chapter"><h2><a href="#faq" class="bh-anchor" aria-hidden="true" tabindex="-1">#</a>${t.guide.faq}</h2><div class="bh-faq-list">${faq}</div></section>
      <aside class="bh-guide-cta" aria-label="${esc(t.guide.ctaAria)}">
        ${artImg(R, 'sniff', 110, 101, '')}
        <div><h2>${t.guide.ctaTitle}</h2><p>${t.guide.ctaLead}</p>
        <div class="bh-cmd"><span class="bh-cmd-ps" aria-hidden="true">$</span><code id="cta-cmd">npx breakhound ./my-lib</code><button type="button" class="bh-copy" v-copy-from="#cta-cmd" aria-label="${esc(t.ui.copyCmd)}">${icon('copy')}<span>${t.ui.copy}</span></button></div></div>
      </aside>
      <section id="related" class="bh-chapter"><h2><a href="#related" class="bh-anchor" aria-hidden="true" tabindex="-1">#</a>${t.guide.related}</h2><div class="bh-related">${related}</div></section>
    </article>
  </div>
</div>`;
}

/** JSON-LD for a guide: the source graph with a fresh date and breadcrumb. */
export function guideJsonLd(meta, t) {
  const ld = structuredClone(meta.jsonld);
  const base = SITE + dir(t.lang);
  for (const node of ld['@graph']) {
    if (node['@type'] === 'TechArticle') {
      node.dateModified = UPDATED;
      node.author = { '@type': 'Person', name: 'Alexandre Kohler', url: 'https://github.com/kwy404', sameAs: ['https://github.com/kwy404', 'https://www.linkedin.com/in/alexandre-silva-173687256/'] };
    }
    if (node['@type'] === 'BreadcrumbList') {
      node.itemListElement = [
        { '@type': 'ListItem', position: 1, name: 'breakhound', item: base },
        { '@type': 'ListItem', position: 2, name: t.nav.guides, item: `${base}guides.html` },
        { '@type': 'ListItem', position: 3, name: meta.crumb, item: `${base}${meta.slug}.html` },
      ];
    }
  }
  return ld;
}

/** The guide index: every guide and every oracle, with a filter bar. */
export function indexBody(guides, t) {
  const x = t.index;
  const cards = [];
  for (const g of GUIDES) {
    const m = guides.find((y) => y.meta.slug === g.slug).meta;
    cards.push({ kind: 'guide', topic: g.topic, no: g.file, title: m.h1, sum: m.description, href: `${g.slug}.html`, foot: m.readTime, ic: ORACLES.find((o) => o.guide === g.slug)?.rule || (g.topic === 'ci' ? 'ci' : 'magnifier') });
  }
  ORACLES.forEach((o, i) => {
    const tr = t.oracles[o.rule];
    cards.push({ kind: 'oracle', topic: o.topic, no: `${t.ui.count} ${String(i + 1).padStart(2, '0')}`, title: tr.name, sum: `${tr.sum} ${fmt(x.oracleId, { rule: o.rule })}`, href: `./#case-${o.rule}`, foot: fmt(x.recorded, { fn: o.fn }), ic: o.rule });
  });
  const data = cards.map((c) => ({ kind: c.kind, topic: c.topic, text: `${c.title} ${c.sum} ${c.no} ${t.topics[c.topic]}`.toLowerCase() }));
  const html = cards
    .map(
      (c, i) => `<a href="${c.href}" class="bh-icard bh-icard-${c.kind}" v-show="cardMatch(${i}, q, kind, topic)">
  <span class="bh-icard-tab"><span>${c.no}</span><span class="bh-icard-kind">${c.kind === 'guide' ? x.guide : x.oracle}</span></span>
  <span class="bh-icard-body"><span class="bh-icard-head"><span class="bh-tile">${icon(c.ic)}</span><strong>${esc(c.title)}</strong></span><span class="bh-icard-sum">${esc(c.sum)}</span></span>
  <span class="bh-icard-foot"><span class="bh-tag">${t.topics[c.topic]}</span><span>${esc(c.foot)}</span></span>
</a>`,
    )
    .join('\n');
  const topicBtns = [['all', x.allTopics], ...Object.entries(t.topics)]
    .map(([k, v]) => `<button type="button" class="bh-chipbtn" :aria-pressed="topic === '${k}' ? 'true' : 'false'" aria-pressed="${k === 'all'}" @click="topic = '${k}'">${v}</button>`)
    .join('');
  const kindBtns = Object.entries(x.kinds)
    .map(([k, v]) => `<button type="button" class="bh-seg-btn" :aria-pressed="kind === '${k}' ? 'true' : 'false'" aria-pressed="${k === 'all'}" @click="kind = '${k}'"><span>${v}</span></button>`)
    .join('');
  return `<section class="bh-ix-hero">
  <div class="bh-wrap bh-ix-hero-in">
    <div>
      ${crumbs([['breakhound', './'], [t.nav.guides, '']], t)}
      <p class="bh-kicker">${icon('book')}${x.kicker}</p>
      <h1>${x.h1}</h1>
      <p class="bh-lead">${x.lead}</p>
    </div>
    ${illustration('reports', 'bh-spot bh-ix-art')}
  </div>
</section>
<div class="bh-ix" v-data="{ q: '', kind: 'all', topic: 'all' }">
  <script type="application/json" id="ix-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
  <div class="bh-filterbar">
    <div class="bh-wrap bh-filterbar-in">
      <label class="bh-ix-search">${icon('search')}<input type="text" inputmode="search" v-model="q" placeholder="${esc(x.searchPh)}" aria-label="${esc(x.searchAria)}"></label>
      <div class="bh-seg" role="group" aria-label="${esc(x.kindAria)}">${kindBtns}</div>
      <div class="bh-ix-topics" role="group" aria-label="${esc(x.topicAria)}">${topicBtns}</div>
      <p class="bh-ix-count" aria-live="polite"><strong v-text="cardCount(q, kind, topic)">${cards.length}</strong> ${x.of} ${cards.length} ${x.files}</p>
    </div>
  </div>
  <div class="bh-wrap">
    <div class="bh-icards">
${html}
    </div>
    <div class="bh-ix-empty" v-show="!cardCount(q, kind, topic)" style="display: none">${illustration('stand', 'bh-spot')}<p><strong>${x.emptyTitle}</strong> ${x.empty}</p><button type="button" class="bh-btn bh-btn-line" @click="q = ''; kind = 'all'; topic = 'all'">${x.clear}</button></div>
  </div>
</div>`;
}

export function indexJsonLd(guides, t) {
  const base = SITE + dir(t.lang);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: t.index.collection,
        url: `${base}guides.html`,
        description: t.meta.guidesDesc,
        inLanguage: HREFLANG[t.lang],
        isPartOf: { '@type': 'WebSite', name: 'breakhound', url: base },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: GUIDES.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: `${base}${g.slug}.html`, name: guides.find((x) => x.meta.slug === g.slug).meta.h1 })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'breakhound', item: base },
          { '@type': 'ListItem', position: 2, name: t.nav.guides, item: `${base}guides.html` },
        ],
      },
    ],
  };
}

/**
 * The 404 page. GitHub Pages serves one 404 for every path, so it holds the
 * text in every language and shows the one that matches the path or the
 * browser. Links are rooted at /breakhound/ by the build.
 */
export function notFoundBody(all) {
  const block = (l) => {
    const t = all[l];
    const x = t.nf;
    const home = `/breakhound/${dir(l)}`;
    return `<div class="bh-nf-lang" lang="${HREFLANG[l]}" data-nf-lang="${l}"${l === 'en' ? '' : ' hidden'}>
      <p class="bh-kicker">${icon('paw')}${x.kicker}</p>
      <h1>${x.h1}</h1>
      <p class="bh-lead">${x.lead}</p>
      <div class="bh-nf-term"><pre><code><span class="t-green">~/court</span> <span class="t-dim">$</span> npx breakhound ./this-page
<span class="t-red">${esc(x.termErr)}</span>
<span class="t-dim">${esc(x.termHint)}</span></code></pre></div>
      <p class="bh-nf-moved" data-moved hidden></p>
      <div class="bh-nf-cta"><a class="bh-btn bh-btn-ink" href="${home}">${icon('terminal')}${x.home}</a><a class="bh-btn bh-btn-line" href="${home}guides.html">${icon('book')}${x.guides}</a></div>
    </div>`;
  };
  const moved = Object.fromEntries(LANGS.map((l) => [l, { lead: all[l].nf.moved, to: all[l].nf.movedTo }]));
  return `<section class="bh-nf">
  <div class="bh-wrap bh-nf-in">
    <div class="bh-nf-art" aria-hidden="true">${illustration('stand', 'bh-spot')}</div>
    <div>
    ${LANGS.map(block).join('\n')}
    </div>
  </div>
</section>
<script type="application/json" id="nf-moved">${JSON.stringify(moved).replace(/</g, '\\u003c')}</script>
<script>
(function () {
  var langs = ['pt', 'es', 'ja'];
  var m = /^\\/breakhound\\/(pt|es|ja)\\//.exec(location.pathname);
  var lang = m ? m[1] : '';
  if (!lang) {
    try { lang = localStorage.getItem('breakhound:lang') || ''; } catch (e) {}
    if (langs.indexOf(lang) < 0) lang = (navigator.language || '').toLowerCase().slice(0, 2);
  }
  if (langs.indexOf(lang) < 0) lang = 'en';
  var blocks = document.querySelectorAll('[data-nf-lang]');
  for (var i = 0; i < blocks.length; i++) blocks[i].hidden = blocks[i].getAttribute('data-nf-lang') !== lang;
  if (lang !== 'en') document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang;
  // Guides that were merged into the home page.
  var moved = {
    'find-bugs-automatically-javascript': ['#try', 0],
    'fuzz-testing-typescript': ['#how', 1],
    'property-based-testing-without-writing-tests': ['#cases', 2],
    'roundtrip-testing-encode-decode': ['#case-roundtrip', 3],
  };
  var text = JSON.parse(document.getElementById('nf-moved').textContent)[lang];
  var slug = location.pathname.replace(/^.*\\//, '').replace(/\\.html$/, '');
  var to = moved[slug];
  var el = document.querySelector('[data-nf-lang="' + lang + '"] [data-moved]');
  if (!to || !el) return;
  var a = document.createElement('a');
  a.href = '/breakhound/' + (lang === 'en' ? '' : lang + '/') + to[0];
  a.textContent = text.to[to[1]];
  el.append(text.lead + ' ', a, '.');
  el.hidden = false;
})();
</script>`;
}
