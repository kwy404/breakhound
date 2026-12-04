// The cross examination demo on the home page. The two editors hold an old
// and a new version of one function; every edit reruns the comparison in a
// worker (demo-worker.js) on the edge case pools in assets/edge-values.json,
// which the site build takes from the breakhound library itself. Strings come
// from the page language (site/i18n/<lang>.json, key js.demo).

const root = document.querySelector('[data-demo]');
if (root) {
  const $ = (s) => root.querySelector(s);
  const J = JSON.parse(document.getElementById('bh-i18n')?.textContent || '{}');
  const D = J.demo || {};
  const ROOT = document.documentElement.dataset.root || '';
  const LOCALE = document.documentElement.lang || 'en';
  const fmt = (s, v = {}) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m));
  const num = (n) => n.toLocaleString(LOCALE);
  const oldEd = $('#demo-old');
  const newEd = $('#demo-new');
  const out = $('[data-demo-out]');
  const panel = $('.demo-out');
  const status = $('[data-demo-status]');
  const gavel = $('.bh-gavel');
  const presets = JSON.parse($('#demo-presets').textContent);
  const live = document.createElement('p');
  live.className = 'sr-only';
  live.setAttribute('aria-live', 'polite');
  root.append(live);

  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const calls = (n) => `${num(n)} ${n === 1 ? D.callWord : D.callsWord}`;
  const closed = () => (J.closed && (J.closed[document.documentElement.dataset.season] || J.closed.default)) || '';
  let pools = null;
  let worker = null;
  let timer = 0;
  let stopTimer = 0;
  let lastCall = '';
  let runId = 0;
  let lastVerdict = '';

  function setState(state, text) {
    panel.dataset.demoState = state;
    status.textContent = text;
  }

  /** The gavel strikes when the verdict changes. */
  function strike(verdict) {
    if (!gavel || verdict === lastVerdict) return;
    lastVerdict = verdict;
    gavel.classList.remove('is-strike');
    void gavel.offsetWidth;
    gavel.classList.add('is-strike');
  }

  function loadPools() {
    if (!pools) pools = fetch(`${ROOT}assets/edge-values.json`).then((r) => r.json());
    return pools;
  }

  function stop() {
    clearTimeout(stopTimer);
    if (worker) worker.terminate();
    worker = null;
  }

  function errorView(which, message) {
    const where = which === 'old' ? D.whereOld : D.whereNew;
    return `<div class="dr-wait"><p class="dr-wait-title">${esc(fmt(D.waitTitle, { where }))}</p><p><code>${esc(message)}</code></p><p class="t-dim">${esc(D.waitNote)}</p></div>`;
  }

  function row(kind, label, c, i) {
    return `<li class="dr-row" style="--i:${i}"><span class="dr-kind dr-${kind}">${esc(label)}</span><code class="dr-call">${esc(c.call)}</code><span class="dr-cmp"><span class="dr-side"><b>${esc(D.old)}</b><code>${esc(c.before)}</code></span><span class="dr-side dr-new"><b>${esc(D.new)}</b><code>${esc(c.after)}</code></span></span></li>`;
  }

  function why(b) {
    const tpl = D.why && D.why[b.rule];
    return tpl ? fmt(tpl, { err: b.err || '', a: b.a || '', b: b.b || '' }) : b.why;
  }

  function doneView(r) {
    const total = r.counts.throws + r.counts.differs + r.counts.accepts;
    const newBugs = r.bugs.filter((b) => b.inOld !== true);
    const parts = [];
    let i = 0;
    if (r.compared) {
      const head = total
        ? `<strong>${esc(total === 1 ? D.differOne : fmt(D.differ, { n: num(total) }))}</strong> ${esc(fmt(D.inCalls, { calls: calls(r.calls) }))}`
        : `<strong>${esc(fmt(D.same, { n: num(r.inputs) }))}</strong> ${esc(closed())}`;
      const bugLine = newBugs.length ? ` ${esc(newBugs.length === 1 ? D.newBug : fmt(D.newBugs, { n: num(newBugs.length) }))}` : '';
      parts.push(`<div class="dr-sum"><span class="bh-stamp ${total ? 'bh-stamp-high' : 'bh-stamp-ok'}">${esc(total ? D.breaking : D.clean)}</span><p>${head}${bugLine}</p></div>`);
      strike(total ? 'breaking' : 'clean');
      if (total) {
        parts.push(`<h3 class="dr-h">${esc(D.breakingH)}</h3><ul class="dr-list">`);
        for (const kind of ['throws', 'differs', 'accepts']) for (const c of r.changes[kind]) parts.push(row(kind, D[kind], c, i++));
        parts.push('</ul>');
        const shown = r.changes.throws.length + r.changes.differs.length + r.changes.accepts.length;
        if (total > shown) parts.push(`<p class="dr-more">${esc(fmt(D.more, { n: num(total - shown) }))}</p>`);
      }
    } else {
      const found = r.bugs.length;
      parts.push(
        `<div class="dr-sum"><span class="bh-stamp ${found ? 'bh-stamp-high' : 'bh-stamp-ok'}">${esc(found ? D.bugsStamp : D.clean)}</span><p>${
          found
            ? `<strong>${esc(found === 1 ? D.bugFound : fmt(D.bugsFound, { n: num(found) }))}</strong> ${esc(fmt(D.inCalls, { calls: calls(r.calls) }))}`
            : `<strong>${esc(fmt(D.noBugs, { calls: calls(r.calls) }))}</strong> ${esc(closed())}`
        } ${esc(D.pasteOld)}</p></div>`,
      );
      strike(found ? 'bugs' : 'clean');
    }
    if (r.bugs.length) {
      parts.push(`<h3 class="dr-h">${esc(fmt(D.bugsIn, { what: r.compared ? D.theNew : r.name }))}</h3><ul class="dr-list">`);
      for (const b of r.bugs) {
        const tag = b.inOld === null ? '' : b.inOld ? `<span class="dr-tag">${esc(D.alsoOld)}</span>` : `<span class="dr-tag dr-tag-new">${esc(D.newIn)}</span>`;
        const more = b.count > 1 ? `, ${b.count === 2 ? D.moreInput : fmt(D.moreInputs, { n: num(b.count - 1) })}` : '';
        parts.push(
          `<li class="dr-row dr-bug" style="--i:${i++}"><span class="dr-kind dr-bugk">${esc((D.titles && D.titles[b.rule]) || b.title)}</span>${tag}<code class="dr-call">${esc(b.call)}</code><span class="dr-cmp"><span class="dr-side dr-new"><b>${esc(D.gives)}</b><code>${esc(b.result)}</code></span></span><span class="dr-why">${esc(why(b) + more)}.</span></li>`,
        );
      }
      parts.push('</ul>');
    }
    return parts.join('');
  }

  async function run() {
    const id = ++runId;
    stop();
    if (!newEd.value.trim()) {
      setState('idle', D.ready);
      out.innerHTML = `<div class="dr-wait"><p class="dr-wait-title">${esc(D.pasteNew)}</p><p class="t-dim">${esc(D.pasteNewNote)}</p></div>`;
      return;
    }
    setState('running', D.sniffing);
    const data = await loadPools();
    if (id !== runId) return;
    const started = performance.now();
    worker = new Worker(`${ROOT}demo-worker.js${new URL(import.meta.url).search}`);
    worker.onmessage = (e) => {
      const m = e.data;
      if (id !== runId) return;
      if (m.type === 'progress') lastCall = m.current;
      else if (m.type === 'start') status.textContent = fmt(D.inputs, { n: num(m.total) });
      else if (m.type === 'error') {
        stop();
        setState('error', D.waiting);
        out.innerHTML = errorView(m.which, m.message);
      } else if (m.type === 'done') {
        stop();
        // Let the trail animation finish one stride, so the result does not flash.
        const wait = Math.max(0, 280 - (performance.now() - started));
        setTimeout(() => {
          if (id !== runId) return;
          setState('done', fmt(D.calls, { n: num(m.calls) }));
          out.innerHTML = doneView(m);
          out.scrollTop = 0;
          live.textContent = out.querySelector('.dr-sum p')?.textContent || '';
        }, wait);
      }
    };
    worker.onerror = (e) => {
      e.preventDefault();
      stop();
      setState('error', D.waiting);
      out.innerHTML = errorView('new', e.message || D.couldNotRun);
    };
    worker.postMessage({ oldCode: oldEd.value, newCode: newEd.value, pools: data });
    stopTimer = setTimeout(() => {
      if (id !== runId) return;
      stop();
      setState('error', D.stopped);
      out.innerHTML = `<div class="dr-wait"><p class="dr-wait-title">${esc(D.stopTitle)}</p><p>${esc(D.stopBody)}${lastCall ? ` ${esc(D.near)} <code>${esc(lastCall)}</code>` : ''}.</p><p class="t-dim">${esc(D.stopNote)}</p></div>`;
    }, 4000);
  }

  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(run, 450);
  }

  for (const ed of [oldEd, newEd]) {
    ed.addEventListener('input', () => {
      for (const b of root.querySelectorAll('[data-preset]')) b.setAttribute('aria-pressed', 'false');
      schedule();
    });
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-preset]');
    if (!b) return;
    const p = presets.find((x) => x.id === b.dataset.preset);
    if (!p) return;
    for (const x of root.querySelectorAll('[data-preset]')) x.setAttribute('aria-pressed', String(x === b));
    oldEd.value = p.old;
    newEd.value = p.new;
    if (p.id === 'blank') {
      newEd.focus();
      newEd.select();
    }
    run();
  });

  // First result without a click: run once the page is idle.
  (window.requestIdleCallback || ((f) => setTimeout(f, 200)))(run, { timeout: 1200 });
}
