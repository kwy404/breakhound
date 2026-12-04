// The landing page, drawn as a courtroom sketch pad: the hero sketch, the
// cross examination demo (paste two versions of a function), the court
// transcript (a recorded terminal run), the order of proceedings, the eight
// counts of the indictment, the wall of precedents, the clerk's docket (CI)
// and the FAQ. Every number and finding comes from site/data, captured from a
// real run of breakhound on test/fixtures/buggy-lib (npm run demo).
import { artImg, icon, illustration } from './art.mjs';
import { GITHUB, SITE, esc, fmt } from './layout.mjs';

/** The oracles in order, the recorded function for each and its guide. */
export const ORACLES = [
  { rule: 'lone-surrogate-output', fn: 'truncate', guide: 'unicode-surrogate-pair-bugs', topic: 'unicode' },
  { rule: 'timezone-dependent', fn: 'yearLabel', guide: 'timezone-bugs-javascript', topic: 'time' },
  { rule: 'unexpected-crash', fn: 'initials', topic: 'invariants' },
  { rule: 'nan-leak', fn: 'average', topic: 'numbers' },
  { rule: 'roundtrip', fn: 'encodeBase', topic: 'invariants' },
  { rule: 'not-idempotent', fn: 'slugify', topic: 'invariants' },
  { rule: 'negative-zero-sign', fn: 'formatFixed', guide: 'negative-zero-javascript-bugs', topic: 'numbers' },
  { rule: 'nondeterministic', fn: 'label', topic: 'invariants' },
];

/** Merged pull requests by the author that each oracle comes from. */
export const PRECEDENTS = [
  { id: 'p1', repo: 'github/relative-time-element', pr: 384, rule: 'timezone-dependent' },
  { id: 'p2', repo: 'google/budoux', pr: 1411, rule: 'lone-surrogate-output' },
  { id: 'p3', repo: 'microsoft/vscode-js-debug', pr: 2423, rule: 'lone-surrogate-output' },
  { id: 'p4', repo: 'mozilla/pdf.js', pr: 22017, rule: 'negative-zero-sign' },
  { id: 'p5', repo: 'vuejs/core', pr: 15618, rule: 'unexpected-crash' },
];

/** Examples for the demo: an old and a new version of one function. */
function presets(t) {
  const n = t.demo.presetNotes;
  return [
    {
      id: 'truncate',
      label: 'truncate',
      old: `function truncate(text, max) {
  const chars = Array.from(text);
  if (chars.length <= max) return text;
  return chars.slice(0, Math.max(0, max - 1)).join('') + '...';
}`,
      new: `// ${n.truncate}
function truncate(text: string, max: number) {
  if (text.length <= max) return text;
  return text.slice(0, max - 1) + '...';
}`,
    },
    {
      id: 'formatPrice',
      label: 'formatPrice',
      old: `function formatPrice(cents) {
  return (cents / 100).toFixed(2);
}`,
      new: `// ${n.formatPrice}
function formatPrice(cents: number) {
  const whole = Math.trunc(cents / 100);
  const rest = Math.abs(cents % 100);
  return whole + '.' + String(rest).padStart(2, '0');
}`,
    },
    {
      id: 'parseTags',
      label: 'parseTags',
      old: `function parseTags(input) {
  return input.split(',').map((t) => t.trim()).filter(Boolean);
}`,
      new: `// ${n.parseTags}
function parseTags(input: string) {
  const [first, ...rest] = input.match(/[^,\\s][^,]*/g);
  return [first.trim(), ...rest.map((t) => t.trim())];
}`,
    },
    {
      id: 'blank',
      label: t.demo.yourCode,
      old: '',
      new: `// ${t.demo.blankComment}
function initials(name: string) {
  const [first, last] = name.trim().split(' ');
  return first[0].toUpperCase() + (last ? last[0].toUpperCase() : '');
}`,
    },
  ];
}

export function homeJsonLd(t, url) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareSourceCode',
        name: 'breakhound',
        url,
        description: t.meta.appDesc,
        codeRepository: GITHUB,
        programmingLanguage: ['TypeScript', 'JavaScript'],
        runtimePlatform: 'Node.js',
        license: 'https://opensource.org/licenses/MIT',
        inLanguage: t.lang === 'pt' ? 'pt-BR' : t.lang,
        image: `${SITE}og.png`,
        author: { '@type': 'Person', name: 'Alexandre Kohler', url: 'https://github.com/kwy404', sameAs: ['https://github.com/kwy404', 'https://www.linkedin.com/in/alexandre-silva-173687256/'] },
      },
      {
        '@type': 'SoftwareApplication',
        name: 'breakhound',
        url,
        description: t.meta.appDesc,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Windows, macOS, Linux',
        softwareRequirements: 'Node.js 18.18 or later',
        downloadUrl: 'https://www.npmjs.com/package/breakhound',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      },
      { '@type': 'WebSite', name: 'breakhound', url },
      {
        '@type': 'FAQPage',
        mainEntity: t.faq.items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      },
    ],
  };
}

/** A section header: docket number, handwritten kicker, title and lead. */
function sectionHead(no, kicker, id, title, lead, iconName) {
  return `<header class="bh-sec-head bh-reveal">
  <p class="bh-docket"><span class="bh-docket-no">No. ${no}</span><span class="bh-kicker">${icon(iconName)}${kicker}</span></p>
  <h2 id="${id}">${title}</h2>
  ${lead ? `<p class="bh-lead">${lead}</p>` : ''}
</header>`;
}

const copyBtn = (target, t, label) => `<button type="button" class="bh-copy" v-copy-from="#${target}" aria-label="${esc(label || t.ui.copyCmd)}">${icon('copy')}<span>${t.ui.copy}</span></button>`;

/** The hero: the docket line, the H1, the command and the courtroom sketch. */
function hero(ctx) {
  const { t } = ctx;
  const h = t.hero;
  const facts = h.facts.map(([n, l]) => `<li><strong>${n}</strong><span>${l}</span></li>`).join('');
  return `<section class="bh-hero" aria-labelledby="hero-title">
  <div class="season-accent" data-season-slot="accent" aria-hidden="true"></div>
  <div class="bh-wrap bh-hero-in">
    <div class="bh-hero-text">
      <p class="bh-hero-docket"><span>${h.docketNo}</span><span class="bh-hand">${h.docket}</span><span class="season-icons" data-season-slot="icons" aria-hidden="true"></span></p>
      <p class="bh-kicker bh-hero-kicker">${icon('magnifier')}${h.kicker}</p>
      <h1 id="hero-title">${h.title}</h1>
      <p class="bh-hero-lead">${h.lead}</p>
      <div class="bh-cmd"><span class="bh-cmd-ps" aria-hidden="true">$</span><code id="hero-cmd">npx breakhound ./my-lib</code>${copyBtn('hero-cmd', t)}</div>
      <p class="bh-hero-ctas"><a class="bh-btn bh-btn-ink" href="#try">${icon('gavel')}${h.cta}</a><a class="bh-btn bh-btn-line" href="guides.html">${icon('book')}${h.ctaGuides}</a></p>
      <ul class="bh-hero-facts">${facts}</ul>
    </div>
    <figure class="bh-hero-art">
      <div class="bh-sketch-frame">${illustration('courtroom', 'bh-courtroom', esc(h.artAlt))}</div>
      <figcaption class="bh-hand">${h.caption}</figcaption>
    </figure>
  </div>
</section>`;
}

/** The cross examination demo. */
function demo(ctx) {
  const { t, R } = ctx;
  const d = t.demo;
  const list = presets(t);
  const p = list[0];
  const presetBtns = list
    .map((x, i) => `<button type="button" class="bh-seg-btn" data-preset="${x.id}" aria-pressed="${i === 0}">${icon(x.id === 'blank' ? 'terminal' : 'folder')}<span>${esc(x.label)}</span></button>`)
    .join('');
  const editor = (id, file, tag, value, label, witness) => `<div class="bh-witness bh-witness-${tag}">
          <div class="bh-witness-bar"><span class="bh-witness-who bh-hand">${witness}</span><label class="bh-witness-file" for="${id}">${file}</label><span class="bh-pill bh-pill-${tag}">${label}</span></div>
          <textarea id="${id}" class="bh-editor" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off" rows="7" aria-label="${esc(fmt(d.edAria, { v: label }))}">${esc(value)}</textarea>
        </div>`;
  return `<section class="bh-sec bh-sec-demo" id="try" aria-labelledby="demo-title">
  <div class="bh-wrap">
    ${sectionHead('01', d.kicker, 'demo-title', d.title, d.lead, 'scroll')}
    <div class="bh-demo bh-reveal" data-demo>
      <span class="bh-demo-sniff" data-season-slot="sniff">${artImg(R, 'sniff', 120, 110, esc(d.sniffAlt))}</span>
      <div class="bh-demo-presets bh-seg" role="group" aria-label="${esc(d.presets)}">${presetBtns}</div>
      <div class="bh-demo-grid">
        <div class="bh-demo-eds">
          ${editor('demo-old', 'before.js', 'old', p.old, d.old, d.oldWitness)}
          ${editor('demo-new', 'after.js', 'new', p.new, d.new, d.newWitness)}
        </div>
        <div class="bh-reporter demo-out" data-demo-state="idle">
          <div class="bh-reporter-bar">
            <span class="bh-reporter-title">${icon('scroll')}<span>${d.outTitle}</span></span>
            <span class="bh-status" data-demo-status>${d.ready}</span>
          </div>
          <div class="bh-trail" aria-hidden="true"><span></span></div>
          <div class="bh-reporter-out" data-demo-out><p class="t-dim">${d.idle}</p><noscript><p class="t-dim">${d.noscript}</p></noscript></div>
          <div class="bh-gavel" aria-hidden="true">${illustration('gavel', 'bh-gavel-ill')}</div>
        </div>
      </div>
      <p class="bh-demo-note">${icon('isolation')}<span>${d.note}</span></p>
      <script type="application/json" id="demo-presets">${JSON.stringify(list).replace(/</g, '\\u003c')}</script>
    </div>
  </div>
</section>`;
}

/** The recorded terminal session, as the court transcript. */
function terminal(ctx) {
  const { report, version, t, R } = ctx;
  const m = t.term;
  const s = report.stats;
  const total = report.findings.length;
  const n = (x) => Number(x).toLocaleString(t.lang === 'pt' ? 'pt-BR' : t.lang);
  const welcome = m.welcome.map((l) => `<span class="t-dim">${esc(fmt(l, { version }))}</span>`).join('\n');
  return `<section class="bh-sec bh-sec-term" id="terminal" aria-labelledby="term-title">
  <div class="bh-wrap">
    ${sectionHead('02', m.kicker, 'term-title', m.title, fmt(m.lead, { version }), 'terminal')}
    <div class="bh-term-wrap bh-reveal">
      <span class="bh-term-sniff">${artImg(R, 'sniff', 110, 101, '')}</span>
      <div class="bh-term" :class="'is-' + T.state" data-term>
        <div class="bh-term-bar">
          <span class="bh-term-title">${icon('terminal')}<span>sniff@court: ~/transcript</span></span>
          <span class="bh-term-rec" title="${esc(fmt(m.recTitle, { version }))}"><span class="bh-rec-dot" aria-hidden="true"></span>${esc(fmt(m.rec, { version }))}</span>
          <span class="bh-term-actions">
            <button type="button" class="bh-term-btn" data-term-run :disabled="T.state === 'running'">${icon('play')}<span>${m.run}</span></button>
            <button type="button" class="bh-term-btn" data-term-skip v-show="T.state === 'running'">${icon('skip')}<span>${m.skip}</span></button>
            <button type="button" class="bh-term-btn" data-term-clear v-show="T.state !== 'running'">${icon('replay')}<span>${m.reset}</span></button>
          </span>
        </div>
        <div class="bh-term-body" data-term-body>
          <pre class="bh-term-out" data-term-out aria-label="${esc(m.outAria)}"><code>${welcome}

<noscript><span class="t-dim">${esc(m.noscript)}</span>
${report.findings.filter((f) => f.severity !== 'info').map((f) => `${f.severity.toUpperCase().padEnd(6)} ${f.rule.padEnd(22)} ${esc(f.function)}`).join('\n')}
</noscript></code></pre>
          <form class="bh-term-prompt" data-term-form autocomplete="off">
            <label for="term-cmd" class="bh-term-ps1"><span class="t-green">~/transcript</span> <span class="t-dim">$</span></label>
            <input id="term-cmd" class="bh-term-input" v-model="T.cmd" :disabled="T.state === 'running'" spellcheck="false" autocapitalize="off" placeholder="npx breakhound ./buggy-lib" aria-label="${esc(m.inputAria)}" aria-describedby="term-hint">
          </form>
        </div>
        <div class="bh-term-hints" id="term-hint">
          <span class="t-dim">${m.try}</span>
          <button type="button" class="bh-term-chip" data-term-cmd="npx breakhound ./buggy-lib">npx breakhound ./buggy-lib</button>
          <button type="button" class="bh-term-chip" data-term-cmd="npx breakhound --help">--help</button>
          <button type="button" class="bh-term-chip" data-term-cmd="ls">ls</button>
          <button type="button" class="bh-term-chip" data-term-cmd="clear">clear</button>
        </div>
        <div class="bh-term-status" aria-hidden="true">
          <span>${icon('ci')}main</span><span>buggy-lib@1.0.0</span><span>seed 42</span><span class="bh-term-status-end" v-text="T.state === 'running' ? T.phase : (T.state === 'done' ? '${esc(fmt(m.findings, { n: total }))}' : '${esc(m.ready)}')">${m.ready}</span>
        </div>
      </div>
      <p class="sr-only" aria-live="polite" v-text="T.announce"></p>
    </div>
    <dl class="bh-ledger bh-reveal" aria-label="${esc(m.ledgerAria)}">
      <div><dt>${m.ledger[0]}</dt><dd data-count="${s.analyzed}">${s.analyzed}</dd></div>
      <div><dt>${m.ledger[1]}</dt><dd data-count="${s.calls}">${n(s.calls)}</dd></div>
      <div><dt>${m.ledger[2]}</dt><dd data-count="${report.options.zones.length}">${report.options.zones.length}</dd></div>
      <div><dt>${m.ledger[3]}</dt><dd data-count="${total}">${total}</dd></div>
    </dl>
  </div>
</section>`;
}

/** The order of proceedings: four steps down a ruled docket. */
function procedure(ctx) {
  const { t } = ctx;
  const icons = ['types', 'inputs', 'isolation', 'report'];
  const items = t.proc.steps
    .map(([title, text], i) => `<li class="bh-proc-step bh-reveal" style="--i:${i}"><span class="bh-proc-no">${['I', 'II', 'III', 'IV'][i]}</span><span class="bh-proc-ic">${icon(icons[i])}</span><div class="bh-proc-body"><h3>${title}</h3><p>${text}</p></div></li>`)
    .join('');
  return `<section class="bh-sec bh-sec-proc" id="how" aria-labelledby="how-title">
  <div class="bh-wrap bh-proc-grid">
    <div>
      ${sectionHead('03', t.proc.kicker, 'how-title', t.proc.title, t.proc.lead, 'paw')}
      <div class="bh-proc-art bh-reveal">${illustration('exhibit', 'bh-spot')}</div>
    </div>
    <ol class="bh-proc">${items}</ol>
  </div>
</section>`;
}

function pickFinding(report, o) {
  return report.findings.find((f) => f.rule === o.rule && f.function === o.fn) || report.findings.find((f) => f.rule === o.rule);
}

/** The eight counts of the indictment, each a numbered exhibit sheet. */
function cases(ctx) {
  const { t } = ctx;
  const c = t.cases;
  const cards = ORACLES.map((o, i) => {
    const f = pickFinding(ctx.report, o);
    const tr = t.oracles[o.rule];
    const num = String(i + 1).padStart(2, '0');
    const evidence = f.evidence
      .slice(0, 3)
      .map((e) => `<li>${e.tz ? `<span class="bh-tz">TZ=${esc(e.tz)}</span>` : ''}<code>${esc(e.call)}</code><span class="bh-arrow" aria-hidden="true">${icon('arrow')}</span><code class="bh-res">${esc(e.result)}</code></li>`)
      .join('');
    const test = ctx.frame(f.test.trimEnd(), { lang: 'ts', title: `${f.function}.test.ts`, kind: 'editor', numbered: true });
    return `<article class="bh-count bh-reveal" style="--i:${i % 2}" id="case-${o.rule}" data-sev="${f.severity}" v-show="sev === 'all' || sev === '${f.severity}'">
  <div class="bh-count-tab"><span class="bh-count-no">${c.count || t.ui.count} ${num}</span><code class="bh-count-rule">${o.rule}</code></div>
  <div class="bh-count-sheet">
    <header class="bh-count-head">
      <span class="bh-tile">${icon(o.rule)}</span>
      <div class="bh-minw"><h3>${tr.name}</h3><p>${tr.sum}</p></div>
      <span class="bh-stamp bh-stamp-${f.severity}" aria-label="${esc(`${t.sev.aria}: ${t.sev[f.severity]}`)}">${t.sev[f.severity]}</span>
    </header>
    <dl class="bh-count-facts">
      <div><dt>${c.accused}</dt><dd><code>${esc(f.signature)}</code></dd></div>
      <div><dt>${c.exhibit}</dt><dd><span class="bh-evtag">${icon('tag')}<code>${esc(f.input.join(', ') || c.noArgs)}</code></span></dd></div>
      <div><dt>${c.testimony}</dt><dd><ul class="bh-count-ev">${evidence}</ul></dd></div>
      <div><dt>${c.verdict}</dt><dd>${esc(fmt(tr.verdict, { fn: f.function }))}. <span class="bh-muted">${c.expected} ${esc(tr.expected)}</span></dd></div>
    </dl>
    <details class="bh-count-test">
      <summary>${icon('book')}<span>${c.test}</span> <span class="bh-muted">${fmt(c.confidence, { c: t.sev[f.confidence] || f.confidence })}</span>${icon('chevron', 'ic bh-chev')}</summary>
      ${test}
    </details>
    ${o.guide ? `<a class="bh-count-link" href="${o.guide}.html">${c.notes} ${icon('arrow')}</a>` : ''}
  </div>
</article>`;
  }).join('\n');
  const counts = ctx.report.counts;
  const by = (sev) => ORACLES.filter((o) => pickFinding(ctx.report, o).severity === sev).length;
  const seg = (key, label, n) => `<button type="button" class="bh-seg-btn" :aria-pressed="sev === '${key}' ? 'true' : 'false'" aria-pressed="${key === 'all'}" @click="sev = '${key}'"><span>${label}</span><span class="bh-seg-n">${n}</span></button>`;
  return `<section class="bh-sec bh-sec-cases" id="cases" aria-labelledby="cases-title" v-data="{ sev: 'all' }">
  <div class="bh-wrap">
    ${sectionHead('04', c.kicker, 'cases-title', c.title, c.lead, 'folder')}
    <div class="bh-filter">
      <div class="bh-seg" role="group" aria-label="${esc(c.filterAria)}">${icon('filter', 'ic bh-seg-ic')}${seg('all', c.all, 8)}${seg('high', c.high, by('high'))}${seg('medium', c.medium, by('medium'))}</div>
      <span class="bh-filter-note">${fmt(c.note, counts)}</span>
    </div>
    <div class="bh-counts">
${cards}
    </div>
  </div>
</section>`;
}

/** The wall of precedents, linking counts to the merged fixes they come from. */
function board(ctx) {
  const { t, R } = ctx;
  const b = t.board;
  // Positions on a 1200 by 660 board: x is the center, y the top, w the width.
  const pos = {
    'timezone-dependent': [140, 40], 'lone-surrogate-output': [400, 40], 'unexpected-crash': [800, 40], 'nan-leak': [1060, 40],
    roundtrip: [140, 500], 'not-idempotent': [400, 500], 'negative-zero-sign': [800, 500], nondeterministic: [1060, 500],
    p1: [150, 262, 200], p2: [600, 28, 186], p3: [378, 282, 196], p4: [600, 512, 186], p5: [1050, 262, 200], note: [828, 292, 170], sniff: [600, 196, 180],
  };
  const pin = (id) => [pos[id][0], pos[id][1] + 9];
  const links = [];
  for (const o of ORACLES) links.push({ a: o.rule, b: 'sniff', kind: 'thread' });
  for (const p of PRECEDENTS) links.push({ a: p.id, b: p.rule, kind: 'red' });
  links.push({ a: 'note', b: 'sniff', kind: 'thread' });
  const related = {};
  for (const l of links) {
    (related[l.a] ||= new Set([l.a])).add(l.b);
    (related[l.b] ||= new Set([l.b])).add(l.a);
  }
  const rel = Object.fromEntries(Object.entries(related).map(([k, v]) => [k, [...v]]));
  const place = (id, w = 180) => {
    const [x, y, ww] = pos[id];
    const width = ww || w;
    return `style="--x:${(((x - width / 2) / 1200) * 100).toFixed(3)}%;--y:${((y / 660) * 100).toFixed(3)}%;--w:${((width / 1200) * 100).toFixed(3)}%"`;
  };
  const hover = (id) => `@mouseenter="on = '${id}'" @mouseleave="on = ''" @focusin="on = '${id}'" @focusout="on = ''" :class="{ 'is-hot': on === '${id}', 'is-dim': on && !linked(on, '${id}') }"`;
  const strings = links
    .map((l) => {
      const [x1, y1] = pin(l.a);
      const [x2, y2] = pin(l.b);
      const sag = l.kind === 'red' ? 26 : 16;
      return `<path class="bh-str bh-str-${l.kind}" d="M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag} ${x2} ${y2}" :class="{ 'is-hot': on === '${l.a}' || on === '${l.b}' }"/>`;
    })
    .join('');
  const caseCards = ORACLES.map(
    (o, i) => `<a href="#case-${o.rule}" class="bh-bd bh-bd-case" ${place(o.rule)} ${hover(o.rule)}><span class="bh-bd-pin" aria-hidden="true"></span><span class="bh-bd-no">${t.ui.count} ${String(i + 1).padStart(2, '0')}</span><span class="bh-bd-ic">${icon(o.rule)}</span><strong>${t.oracles[o.rule].name}</strong><code>${o.fn}</code></a>`,
  ).join('');
  const clips = PRECEDENTS.map((p) => {
    const ci = ORACLES.findIndex((o) => o.rule === p.rule) + 1;
    return `<a href="https://github.com/${p.repo}/pull/${p.pr}" class="bh-bd bh-bd-clip" ${place(p.id)} ${hover(p.id)}><span class="bh-bd-pin" aria-hidden="true"></span><span class="bh-bd-merged">${b.merged}</span><strong>${p.repo}#${p.pr}</strong><span class="bh-bd-note">${b.notes[p.id]}</span><span class="bh-bd-link">${fmt(b.links, { n: String(ci).padStart(2, '0') })}</span></a>`;
  }).join('');
  return `<section class="bh-sec bh-sec-board" id="board" aria-labelledby="board-title">
  <div class="bh-wrap">
    ${sectionHead('05', b.kicker, 'board-title', b.title, b.lead, 'pin')}
    <div class="bh-board" v-data="{ on: '' }" data-rel='${JSON.stringify(rel)}'>
      <svg class="bh-board-strings" viewBox="0 0 1200 660" preserveAspectRatio="none" aria-hidden="true">${strings}</svg>
      <div class="bh-bd bh-bd-photo" ${place('sniff')} ${hover('sniff')} tabindex="0"><span class="bh-bd-pin" aria-hidden="true"></span>${artImg(R, 'sniff', 150, 138, esc(b.photoAlt))}<span class="bh-bd-caption bh-hand">${b.photoCaption}</span></div>
      <div class="bh-bd bh-bd-sticky" ${place('note')} ${hover('note')} tabindex="0"><span class="bh-bd-pin" aria-hidden="true"></span><strong>130</strong><span>${b.sticky}</span></div>
      ${caseCards}
      ${clips}
    </div>
  </div>
</section>`;
}

/** Converts the GitHub job summary markdown that breakhound writes into HTML. */
function summaryHtml(md, ctx) {
  const inline = (s) =>
    esc(s)
      .replace(/`([^`]+)`/g, (_, c) => `<code>${c}</code>`)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  const out = [];
  const lines = md.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (!l.trim()) continue;
    if (l.startsWith('```')) {
      const lang = l.slice(3).trim() || 'text';
      const code = [];
      while (++i < lines.length && !lines[i].startsWith('```')) code.push(lines[i]);
      out.push(ctx.frame(code.join('\n'), { lang, title: lang === 'ts' ? ctx.t.ci.vitest : ctx.t.ci.reproduction, kind: 'editor', compact: true }));
    } else if (l.startsWith('### ')) out.push(`<h4>${inline(l.slice(4))}</h4>`);
    else if (l.startsWith('## ')) out.push(`<h3>${inline(l.slice(3))}</h3>`);
    else if (l.startsWith('| ')) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) rows.push(lines[i++]);
      i--;
      const cells = (r) => r.split('|').slice(1, -1).map((c) => c.trim());
      const [h, , ...body] = rows;
      out.push(`<div class="bh-gh-table"><table><thead><tr>${cells(h).map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
    } else if (l.startsWith('<details>')) out.push('<details class="bh-gh-details">');
    else if (l.startsWith('</details>')) out.push('</details>');
    else if (l.startsWith('<summary>')) out.push(`<summary>${l.replace(/<\/?summary>/g, '').replace(/<\/?strong>/g, '')}</summary>`.replace(/^<summary>(\w+) /, '<summary><span class="bh-sev bh-sev-$1">$1</span> '));
    else if (l.startsWith('- ')) out.push(`<ul><li>${inline(l.slice(2))}</li></ul>`);
    else out.push(`<p>${inline(l)}</p>`);
  }
  return out.join('\n');
}

/** The clerk's docket: the CI step and a mock job summary. */
function ci(ctx) {
  const { t } = ctx;
  const m = t.ci;
  const yaml = `name: breakhound
on: [push, pull_request]

jobs:
  sniff:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci --ignore-scripts
      # annotations and a job summary are written automatically
      - run: npx breakhound . --fail-on high`;
  const gh = ctx.github;
  const anns = gh.annotations
    .map((a) => {
      const r = /^::(\w+) title=([^:]+)::(.*)$/.exec(a);
      if (!r) return '';
      const [, level, title, msg] = r;
      const [fn, ...rest] = msg.split(': ');
      return `<li class="bh-ann bh-ann-${level}"><span class="bh-ann-ic" aria-hidden="true"></span><div><p class="bh-ann-title"><span class="bh-ann-level">${level}</span>${esc(title)}</p><p class="bh-ann-msg"><code>${esc(fn)}</code> ${esc(rest.join(': ')).replace(/\(input: (.*)\)$/, '(input: <code>$1</code>)')}</p></div></li>`;
    })
    .join('');
  const counts = ctx.report.counts;
  const log = ctx.frame(
    `$ npx breakhound . --fail-on high
breakhound v${ctx.version}  buggy-lib@1.0.0 (local)
23 functions analyzed, 1 skipped | 4444 calls | 6 time zones | seed 42

HIGH (5)
  [lone-surrogate-output] initials returns a string with a lone surrogate
  [lone-surrogate-output] truncate returns a string with a lone surrogate
  [timezone-dependent] yearLabel returns different results in different time zones
  [unexpected-crash] initials throws TypeError
  [unexpected-crash] mapWords throws TypeError

MEDIUM (5)
  ...

Summary: ${counts.high} high, ${counts.medium} medium, ${counts.low} low, ${counts.info} info
Error: Process completed with exit code ${gh.exitCode}.`,
    { lang: 'text', title: 'sniff', kind: 'output', compact: true },
  );
  const notes = m.notes.map((x) => `<li>${icon('check')}<span>${fmt(x, { code: gh.exitCode })}</span></li>`).join('');
  return `<section class="bh-sec bh-sec-ci" id="ci" aria-labelledby="ci-title">
  <div class="bh-wrap">
    ${sectionHead('06', m.kicker, 'ci-title', m.title, m.lead, 'ci')}
    <div class="bh-ci-grid">
      <div class="bh-ci-left">
        ${ctx.frame(yaml, { lang: 'yaml', title: '.github/workflows/breakhound.yml', kind: 'editor', numbered: true, ok: [14] })}
        <ul class="bh-ci-notes">${notes}</ul>
      </div>
      <div class="bh-gh" v-tabs>
        <div class="bh-gh-top"><span class="bh-gh-x" aria-hidden="true">${icon('close')}</span><div><p class="bh-gh-job">breakhound <span>/</span> sniff</p><p class="bh-gh-meta">${m.meta}</p></div></div>
        <div class="bh-gh-tabs" role="tablist" aria-label="${esc(m.tabsAria)}">
          <button type="button" class="bh-gh-tab" v-tab="summary">${m.summary}</button>
          <button type="button" class="bh-gh-tab" v-tab="annotations">${m.annotations} <span class="bh-gh-count">${gh.annotations.length}</span></button>
          <button type="button" class="bh-gh-tab" v-tab="log">${m.log}</button>
        </div>
        <p class="bh-gh-note">${icon('quote')}${t.ui.recordedNote}</p>
        <div class="bh-gh-panel" v-tab-panel="summary" lang="en"><div class="bh-gh-md">${summaryHtml(gh.summary, ctx)}</div></div>
        <div class="bh-gh-panel" v-tab-panel="annotations" lang="en" hidden><ul class="bh-anns">${anns}</ul></div>
        <div class="bh-gh-panel" v-tab-panel="log" lang="en" hidden>${log}</div>
      </div>
    </div>
  </div>
</section>`;
}

function faq(ctx) {
  const { t } = ctx;
  const items = t.faq.items
    .map(([q, a], i) => `<details class="bh-q"${i === 0 ? ' open' : ''} name="faq"><summary><span class="bh-q-no">Q${i + 1}</span><span class="bh-q-text">${q}</span>${icon('chevron', 'ic bh-chev')}</summary><div class="bh-q-a"><p>${esc(a)}</p></div></details>`)
    .join('');
  return `<section class="bh-sec bh-sec-faq" id="faq" aria-labelledby="faq-title">
  <div class="bh-wrap bh-faq-grid">
    <div>
      ${sectionHead('07', t.faq.kicker, 'faq-title', t.faq.title, '', 'quote')}
      <div class="bh-faq-art bh-reveal">${illustration('scales', 'bh-spot')}</div>
    </div>
    <div class="bh-faq-list">${items}</div>
  </div>
</section>`;
}

function closing(ctx) {
  const { t } = ctx;
  return `<section class="bh-sec bh-sec-close" aria-labelledby="close-title">
  <div class="bh-wrap">
    <div class="bh-close">
      <div class="bh-close-art">${illustration('gavel', 'bh-spot')}</div>
      <div class="bh-close-text">
        <p class="bh-hand bh-close-rest">${t.close.rest}</p>
        <h2 id="close-title">${t.close.title}</h2>
        <p>${t.close.lead}</p>
        <div class="bh-cmd"><span class="bh-cmd-ps" aria-hidden="true">$</span><code id="close-cmd">npx breakhound ./my-lib</code>${copyBtn('close-cmd', t)}</div>
      </div>
    </div>
  </div>
</section>`;
}

export function homeBody(ctx) {
  const trail = `<div class="bh-wrap bh-trail-wrap">${illustration('paw-trail', 'bh-pawtrail')}</div>`;
  return [hero(ctx), demo(ctx), terminal(ctx), trail, procedure(ctx), cases(ctx), board(ctx), ci(ctx), faq(ctx), closing(ctx)].join('\n');
}
