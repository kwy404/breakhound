// The breakhound courtroom sketch set. Icons come from glyphfox (extracted to
// site/icons.json by scripts/icons.mjs). Illustrations are drawn here by hand
// as charcoal lines over pastel fills that sit slightly off the lines, the way
// a courtroom artist blocks in colour. Colours are custom properties so one
// inline source follows the theme; standalone light and dark files are
// written by build-docs.mjs for <img> use.
import { readFileSync } from 'node:fs';

const ICONS = JSON.parse(readFileSync(new URL('./icons.json', import.meta.url), 'utf8'));

// Theme tokens used inside illustrations, with the light values as fallback.
const C = {
  ink: 'var(--sk-ink,#24232a)',
  paper: 'var(--sk-paper,#efebe2)',
  soft: 'var(--sk-soft,#57544f)',
  green: 'var(--sk-green,#2e5c4b)',
  crimson: 'var(--sk-crimson,#9b2f45)',
  ochre: 'var(--sk-ochre,#d49a3a)',
  blue: 'var(--sk-blue,#6c8fb5)',
  fur: 'var(--sk-fur,#a8643a)',
  muzzle: 'var(--sk-muzzle,#e3b98a)',
  wood: 'var(--sk-wood,#7a4e32)',
};

export const THEMES = {
  light: { ink: '#24232a', paper: '#efebe2', soft: '#57544f', green: '#2e5c4b', crimson: '#9b2f45', ochre: '#d49a3a', blue: '#6c8fb5', fur: '#a8643a', muzzle: '#e3b98a', wood: '#7a4e32' },
  dark: { ink: '#ede7da', paper: '#1c1c23', soft: '#a9a398', green: '#5f9e80', crimson: '#ec7d92', ochre: '#f0b85c', blue: '#93b4d8', fur: '#c27a4a', muzzle: '#e8c29a', wood: '#8a5a3a' },
};

/** A pastel block slightly off the line, then the charcoal line on top. */
function sk(d, fill, opts = {}) {
  const dx = opts.dx ?? 3;
  const dy = opts.dy ?? 3;
  const op = opts.op ?? 0.85;
  const w = opts.w ?? 3;
  const block = fill ? `<path d="${d}" fill="${fill}" opacity="${op}" transform="translate(${dx} ${dy})"/>` : '';
  return `${block}<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
/** A plain charcoal line. */
const line = (d, w = 2.4, color = C.ink, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
/** Diagonal pastel hatching inside a box. */
function hatch(x, y, w, h, color, gap = 9, op = 0.55, sw = 2) {
  const out = [];
  for (let i = -h; i < w; i += gap) out.push(`M${x + i} ${y + h}L${x + i + h} ${y}`);
  return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" overflow="hidden"><g opacity="${op}">${line(out.join(''), sw, color)}</g></svg>`;
}

/** Sniff's head, drawn around (0, 0): ears, head, muzzle and cap. */
function sniffHead() {
  return `<g class="sniff-head">
${sk('M-62 -40C-104 -34 -122 40 -104 106C-96 132 -70 136 -62 112C-56 86 -58 30 -50 -18Z', C.fur)}
${sk('M62 -40C104 -34 122 40 104 106C96 132 70 136 62 112C56 86 58 30 50 -18Z', C.fur)}
${sk('M-52 -64C-58 -112 58 -112 52 -64L60 38C64 84 36 112 0 114C-36 112 -64 84 -60 38Z', C.fur)}
${sk('M-34 30C-36 8 36 8 34 30C44 62 36 104 0 108C-36 104 -44 62 -34 30Z', C.muzzle, { dx: 2, dy: 2 })}
${line('M-30 -50C-14 -58 14 -58 30 -50M-24 -38C-10 -44 10 -44 24 -38M-40 52C-46 70 -44 90 -34 102M40 52C46 70 44 90 34 102', 2)}
<ellipse cx="0" cy="34" rx="19" ry="13" fill="${C.ink}"/>
<ellipse cx="-6" cy="29" rx="6" ry="3" fill="${C.paper}" opacity=".7"/>
${line('M0 47V62C-8 72 -20 70 -24 62M0 62C8 72 20 70 24 62', 2.6)}
<g class="sniff-eyes"><circle cx="-24" cy="-12" r="7.5" fill="${C.ink}"/><circle cx="24" cy="-12" r="7.5" fill="${C.ink}"/><circle cx="-26" cy="-15" r="2.4" fill="${C.paper}"/><circle cx="22" cy="-15" r="2.4" fill="${C.paper}"/></g>
${line('M-36 -4C-28 4 -18 4 -12 -2M36 -4C28 4 18 4 12 -2', 2.4, C.crimson)}
${line('M-38 -26C-30 -32 -18 -32 -12 -28M38 -26C30 -32 18 -32 12 -28', 3)}
${sk('M-56 -66C-58 -122 58 -122 56 -66C30 -54 -30 -54 -56 -66Z', C.ochre)}
${sk('M-58 -66C-30 -40 30 -40 58 -66C30 -58 -30 -58 -58 -66Z', C.ochre, { dx: 2, dy: 2 })}
${line('M-20 -112C-24 -92 -24 -76 -22 -60M20 -112C24 -92 24 -76 22 -60M-54 -88H54', 1.8, C.wood)}
${sk('M0 -116C-12 -130 -26 -128 -24 -120C-22 -112 -8 -112 0 -116C8 -112 22 -112 24 -120C26 -128 12 -130 0 -116Z', C.wood, { dx: 1.5, dy: 1.5 })}
</g>`;
}

/** The magnifier, drawn around its lens centre. */
function magnifier(r = 34) {
  return `<g class="sniff-lens">
${line(`M${r * 0.62} ${r * 0.62}L${r * 1.7} ${r * 1.7}`, Math.max(5, r / 3.2), C.wood)}
<circle r="${r}" fill="${C.blue}" opacity=".3"/>
<circle r="${r}" fill="none" stroke="${C.ink}" stroke-width="${Math.max(3.5, r / 5)}"/>
${line(`M${-r * 0.6} ${-r * 0.15}A${r * 0.62} ${r * 0.62} 0 0 1 ${-r * 0.1} ${-r * 0.6}`, Math.max(2, r / 10), C.paper)}
</g>`;
}

/** Sniff in his coat, waist up, holding up the magnifier, at (0, 0). */
function sniffBust() {
  return `<g class="sniff">
${sk('M-110 250C-104 170 -64 130 0 128C64 130 104 170 110 250Z', C.green)}
${sk('M-34 132L0 196L34 132', C.paper, { dx: 2, dy: 2 })}
${line('M-60 150L-20 250M60 150L20 250', 2.2)}
${line('M0 196V250', 2)}
<circle cx="-8" cy="214" r="3.5" fill="${C.ink}"/><circle cx="-8" cy="236" r="3.5" fill="${C.ink}"/>
${sniffHead()}
<g class="sniff-arm" transform="translate(96 86)">
${sk('M-40 120C-30 80 -14 50 6 34L28 50C14 70 4 100 0 130Z', C.green)}
<g class="sniff-lens-wrap" transform="translate(26 -4)">${magnifier(36)}</g>
${sk('M-4 28C-4 14 20 10 26 22C32 34 22 46 10 46C0 46 -4 38 -4 28Z', C.fur, { dx: 2, dy: 2 })}
</g>
</g>`;
}

/** A small exhibit tag on a string, label centred. */
function tag(x, y, label, rot = -6) {
  return `<g transform="translate(${x} ${y}) rotate(${rot})">
${line('M-10 -2C-26 -12 -30 -30 -20 -40', 1.6, C.crimson)}
${sk('M0 -12H40L48 0L40 12H0Z', C.paper, { dx: 2, dy: 2, w: 2 })}
<circle cx="8" cy="0" r="3" fill="none" stroke="${C.ink}" stroke-width="1.6"/>
<text x="27" y="5" text-anchor="middle" font-family="Anonymous Pro, monospace" font-size="14" font-weight="700" fill="${C.ink}">${label}</text>
</g>`;
}

/** The three exhibits on the evidence table. */
function exhibits() {
  // A: an emoji cut in two.
  const a = `<g transform="translate(60 456) rotate(-5)">
${sk('M0 0H100V70H0Z', C.paper, { w: 2.4 })}
<path d="M44 15A20 20 0 0 0 44 55Z" fill="${C.ochre}"/>
<path d="M56 19A20 20 0 0 1 56 59Z" fill="${C.ochre}"/>
${line('M44 15A20 20 0 0 0 44 55', 2.2)}${line('M56 19A20 20 0 0 1 56 59', 2.2)}
${line('M44 15L40 26L46 35L40 46L44 55', 2.2, C.crimson)}${line('M56 19L52 30L58 39L52 50L56 59', 2.2, C.crimson)}
<circle cx="34" cy="31" r="2.4" fill="${C.ink}"/><circle cx="66" cy="35" r="2.4" fill="${C.ink}"/>
</g>${tag(64, 450, 'A', -14)}`;
  // B: the lost minus sign.
  const b = `<g transform="translate(186 466) rotate(3)">
${sk('M0 0H112V58H0Z', C.paper, { w: 2.4 })}
<text x="56" y="25" text-anchor="middle" font-family="Anonymous Pro, monospace" font-size="17" fill="${C.ink}">-0.5</text>
<text x="56" y="49" text-anchor="middle" font-family="Anonymous Pro, monospace" font-size="17" fill="${C.crimson}">"0"</text>
${line('M18 31H94', 1.4, C.soft, ' stroke-dasharray="3 5"')}
</g>${tag(196, 464, 'B', -8)}`;
  // C: one instant, two clocks.
  const clock = (x, h, m, col) => `<g transform="translate(${x} 0)"><circle r="20" fill="${col}" opacity=".35" transform="translate(2 2)"/><circle r="20" fill="none" stroke="${C.ink}" stroke-width="2.4"/>${line(`M0 0L${(Math.sin(h) * 10).toFixed(1)} ${(-Math.cos(h) * 10).toFixed(1)}M0 0L${(Math.sin(m) * 15).toFixed(1)} ${(-Math.cos(m) * 15).toFixed(1)}`, 2.4)}</g>`;
  const c = `<g transform="translate(326 460) rotate(-3)">
${sk('M0 0H118V66H0Z', C.paper, { w: 2.4 })}
<g transform="translate(0 34)">${clock(32, 0.4, 3.1, C.blue)}${clock(86, 5.9, 3.1, C.crimson)}</g>
${line('M52 34H66', 1.6, C.soft)}
</g>${tag(336, 454, 'C', -10)}`;
  return a + b + c;
}

/** Large illustrations. Each body is drawn for its viewBox. */
const ILLUSTRATIONS = {
  // The hero: the court in session, Sniff in the witness box.
  courtroom: {
    viewBox: '0 0 640 560',
    body: () => `${hatch(0, 0, 640, 300, C.soft, 14, 0.12, 1.4)}
${line('M40 20V280M120 20V280M520 20V280M600 20V280', 1.6, C.soft)}
${line('M40 20C80 0 80 0 120 20M520 20C560 0 560 0 600 20', 1.6, C.soft)}
${sk('M150 70H490V214H150Z', C.wood, { op: 0.75 })}
${hatch(156, 76, 330, 132, C.ink, 12, 0.18, 1.4)}
${sk('M130 60H510V80H130Z', C.wood)}
<circle cx="320" cy="140" r="34" fill="${C.paper}" opacity=".9"/>
<circle cx="320" cy="140" r="34" fill="none" stroke="${C.ink}" stroke-width="2.6"/>
<circle cx="320" cy="140" r="25" fill="none" stroke="${C.ochre}" stroke-width="2" stroke-dasharray="3 5"/>
${line('M302 128H338M320 118V158M310 158H330M302 128L296 142H308ZM338 128L332 142H344Z', 2)}
<g class="gavel-head" transform="translate(220 46) rotate(-24)">${sk('M-30 -12H18V12H-30Z', C.wood, { w: 2.4 })}${line('M-6 12V44', 5, C.wood)}</g>
<g transform="translate(466 150) scale(.92)">${sniffBust()}</g>
${sk('M330 300H600V440H330Z', C.wood, { op: 1 })}
${hatch(336, 306, 258, 128, C.ink, 11, 0.16, 1.4)}
${line('M360 306V440M420 306V440M480 306V440M540 306V440', 1.4, C.soft)}
${sk('M320 288H610V306H320Z', C.wood, { op: 1 })}
${sk('M24 432H470V450H24Z', C.wood)}
${line('M44 450V540M450 450V540', 6, C.wood)}
${exhibits()}`,
  },
  // Sniff alone, waist up: brand, demo, terminal, board photo, closing.
  sniff: {
    viewBox: '-136 -150 326 300',
    body: () => `<circle cx="0" cy="10" r="128" fill="${C.ochre}" opacity=".22"/>${sniffBust()}`,
  },
  // A gavel striking its block.
  gavel: {
    viewBox: '0 0 220 160',
    body: () => `${sk('M40 118H180V138H40Z', C.wood)}
${sk('M58 104H162V118H58Z', C.wood, { dx: 2, dy: 2 })}
<g class="gavel-head" transform="rotate(-28 150 50)">
${line('M150 50L62 50', 9, C.wood)}
${sk('M136 22H176V78H136Z', C.wood)}
${line('M136 34H176M136 66H176', 2, C.ochre)}
</g>
${line('M18 92L34 98M22 70L38 82M196 92L182 98', 2.4, C.crimson)}`,
  },
  // The scales of justice, balanced: two answers that match.
  scales: {
    viewBox: '0 0 220 200',
    body: () => `${line('M110 30V170', 4)}
${sk('M70 170H150V184H70Z', C.wood)}
${line('M40 56H180', 3.4)}
<circle cx="110" cy="26" r="8" fill="${C.ochre}"/>
${line('M40 56L18 112M40 56L62 112M180 56L158 112M180 56L202 112', 1.6)}
${sk('M12 112H68C64 132 16 132 12 112Z', C.blue)}
${sk('M152 112H208C204 132 156 132 152 112Z', C.crimson)}
<text x="40" y="104" text-anchor="middle" font-family="Anonymous Pro, monospace" font-size="15" fill="${C.ink}">old</text>
<text x="180" y="104" text-anchor="middle" font-family="Anonymous Pro, monospace" font-size="15" fill="${C.ink}">new</text>`,
  },
  // An evidence bag with a numbered tag.
  exhibit: {
    viewBox: '0 0 220 170',
    body: () => `${sk('M40 30H170L178 150H32Z', C.blue, { op: 0.35 })}
${line('M40 30H170M46 46H164', 2, C.soft, ' stroke-dasharray="4 5"')}
<g transform="translate(70 70) rotate(-8)">${sk('M0 0H70V44H0Z', C.paper, { w: 2.4 })}${line('M10 14H58M10 26H44', 2)}${line('M10 36H30', 2, C.crimson)}</g>
${tag(150, 120, '07', 8)}`,
  },
  // The empty witness stand, for the 404 page.
  stand: {
    viewBox: '0 0 300 250',
    body: () => `${sk('M60 110H240V220H60Z', C.wood, { op: 0.8 })}
${hatch(66, 116, 168, 98, C.ink, 11, 0.16, 1.4)}
${sk('M48 96H252V112H48Z', C.wood)}
${line('M100 112V220M150 112V220M200 112V220', 1.4, C.soft)}
${line('M120 96V60C120 40 180 40 180 60V96', 3)}
<g transform="translate(220 64) rotate(18)">${magnifier(18)}</g>
<g fill="${C.soft}" opacity=".7">${[0, 1, 2, 3].map((i) => `<g transform="translate(${30 + i * 30} ${238 - (i % 2) * 8})"><ellipse cx="0" cy="0" rx="5" ry="4"/><circle cx="-5" cy="-6" r="2"/><circle cx="0" cy="-8" r="2"/><circle cx="5" cy="-6" r="2"/></g>`).join('')}</g>`,
  },
  // A stack of bound law reports, for the guide covers and the index.
  reports: {
    viewBox: '0 0 240 180',
    body: () => `${sk('M30 130H210V158H30Z', C.green)}
${sk('M40 102H200V130H40Z', C.crimson)}
${sk('M24 74H190V102H24Z', C.blue)}
${line('M60 130V158M180 130V158M70 102V130M170 102V130M50 74V102M160 74V102', 2, C.ochre)}
${line('M84 144H150M90 116H146M76 88H136', 2, C.paper)}
<g transform="translate(184 46) rotate(14)">${magnifier(20)}</g>`,
  },
  // A walking line of paw prints, a section divider.
  'paw-trail': {
    viewBox: '0 0 640 70',
    body: () => {
      const prints = [];
      for (let i = 0; i < 9; i++) {
        const x = 30 + i * 70;
        const y = i % 2 ? 46 : 22;
        prints.push(`<g transform="translate(${x} ${y}) rotate(90)" fill="${i === 8 ? C.crimson : C.soft}" opacity="${(0.3 + (i / 8) * 0.7).toFixed(2)}"><ellipse cx="0" cy="3" rx="6" ry="5"/><circle cx="-7" cy="-4" r="2.4"/><circle cx="-2.5" cy="-8" r="2.4"/><circle cx="2.5" cy="-8" r="2.4"/><circle cx="7" cy="-4" r="2.4"/></g>`);
      }
      return prints.join('');
    },
  },
};

const ROUGH = '<filter id="sk-rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter>';

/** Shared SVG defs: the icon sprite plus the sketch filter. */
export function sprite() {
  const symbols = Object.entries(ICONS)
    .map(([name, i]) => `<symbol id="i-${name}" viewBox="0 0 24 24" ${Object.entries(i.attrs).map(([k, v]) => `${k}="${v}"`).join(' ')}>${i.body}</symbol>`)
    .join('');
  return `<svg class="bh-sprite" aria-hidden="true" focusable="false"><defs>${ROUGH}</defs>${symbols}</svg>`;
}

/** An icon reference from the sprite. */
export function icon(name, cls = 'ic') {
  if (!ICONS[name]) throw new Error(`unknown icon ${name}`);
  return `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;
}

/** An inline illustration. `label` makes it an image with a name. */
export function illustration(name, cls = 'ill', label = '') {
  const art = ILLUSTRATIONS[name];
  if (!art) throw new Error(`unknown illustration ${name}`);
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true" focusable="false"';
  const [, , w, h] = art.viewBox.split(' ').map(Number);
  return `<svg class="${cls}" viewBox="${art.viewBox}" width="${w}" height="${h}" ${a11y}><g filter="url(#sk-rough)">${art.body()}</g></svg>`;
}

/** Standalone SVG files for <img> use, one per theme, colours resolved. */
export function standalone() {
  const files = {};
  for (const [theme, t] of Object.entries(THEMES)) {
    const resolve = (s) => s.replace(/var\(--sk-([a-z]+),#[0-9a-f]+\)/g, (_, k) => t[k]);
    for (const name of ['sniff', 'gavel', 'scales', 'exhibit', 'stand', 'reports', 'courtroom']) {
      const art = ILLUSTRATIONS[name];
      files[`art/${name}-${theme}.svg`] = resolve(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${art.viewBox}"><defs>${ROUGH}</defs><g filter="url(#sk-rough)">${art.body()}</g></svg>\n`);
    }
  }
  return files;
}

/** A themed illustration as two images; CSS shows the one for the theme. */
export function artImg(R, name, w, h, alt = '', cls = '', lazy = true) {
  const load = lazy ? ' loading="lazy" decoding="async"' : ' decoding="async"';
  return `<img class="bh-only-light ${cls}" src="${R}assets/art/${name}-light.svg" width="${w}" height="${h}" alt="${alt}"${load}><img class="bh-only-dark ${cls}" src="${R}assets/art/${name}-dark.svg" width="${w}" height="${h}" alt="" aria-hidden="true"${load}>`;
}
