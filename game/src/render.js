// Rendering: every screen of Gloamwick as DOM built from game state.
// main.js owns state and input; this file only turns state into HTML, with
// data-action attributes that main.js delegates clicks from. All art is
// inline SVG drawn here — the game ships no image or font files.

import { cardView, cardDef, relicById, potionById } from './cards.js';
import { intentSummary } from './enemies.js';
import { NODE_KINDS, actForFloor, reachableNodes, nodeById } from './map.js';

// Small geometric icon set, one path each on a 24x24 grid.
const ICONS = {
  flame: 'M12 2c1 4-3 5-3 8a3 3 0 0 0 6 0c0-1-.5-2-1-3 3 1 5 4 5 7a7 7 0 1 1-14 0c0-5 5-7 7-12z',
  shield: 'M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z',
  spark: 'M12 1l2.2 7.8L22 11l-7.8 2.2L12 21l-2.2-7.8L2 11l7.8-2.2z',
  boot: 'M7 2h6v9l7 4v4H7zM7 19h13v3H7z',
  twin: 'M8 3l2 6-2 6-2-6zM16 3l2 6-2 6-2-6zM4 20h16v2H4z',
  veil: 'M4 3c5 3 11 3 16 0v10c0 5-4 8-8 8s-8-3-8-8z',
  scissors: 'M6 3a3 3 0 1 0 3 3L20 3l1 2L10 12l11 7-1 2-11-7-1 4a3 3 0 1 1-2-5z',
  ember: 'M12 3a7 7 0 1 1-7 7c0-2 1-3 2-5 1 2 2 2 3 1 0-2 1-3 2-3zM9 21h6l-1-3H10z',
  shard: 'M13 2l7 10-8 10L5 12zM12 6l4 6-4 6-4-6z',
  drop: 'M12 2s7 8 7 13a7 7 0 1 1-14 0c0-5 7-13 7-13z',
  cloud: 'M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19.5 10 4.5 4.5 0 0 1 18 18z',
  bellows: 'M4 9l10-5v4l6-2v12l-6-2v4L4 15zM2 10h2v4H2z',
  dart: 'M3 21l4-1 11-11-3-3L4 17zM15 3l6 6-3 1-4-4z',
  fist: 'M7 11V6a2 2 0 0 1 4 0V5a2 2 0 0 1 4 0v1a2 2 0 0 1 4 2v6a7 7 0 0 1-7 7h-1a7 7 0 0 1-7-7v-2a2 2 0 0 1 3-1z',
  wind: 'M3 8h11a3 3 0 1 0-3-3M2 12h15a3 3 0 1 1-3 3M3 16h8',
  wave: 'M2 15c3-6 6-6 10 0s7 6 10 0v4c-3 3-7 3-10 0s-7-3-10 0zM2 8c3-5 6-5 10 0s7 5 10 0v3c-3 4-7 4-10 0S5 7 2 11z',
  lance: 'M20 2l2 2-9 9-2-2zM11 11l2 2-8 8-3-1 1-3z',
  storm: 'M13 1L4 14h6l-2 9 10-14h-6z',
  sun: 'M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM11 1h2v4h-2zM11 19h2v4h-2zM1 11h4v2H1zM19 11h4v2h-4zM4 4l3 3-1.5 1.5L3 6zM17 17l3 3-1 1-3-3zM20 4l1 2-3 2.5L16.5 7zM7 16.5L8.5 18 6 20.5 4.5 19z',
  ribs: 'M11 2h2v20h-2zM5 5c3 2 11 2 14 0l1 3c-4 2-12 2-16 0zM5 11c3 2 11 2 14 0l1 3c-4 2-12 2-16 0zM6 17c3 2 9 2 12 0l1 3c-4 2-10 2-14 0z',
  anvil: 'M3 7h18l-4 4h-3v4h4v4H6v-4h4v-4H6z',
  bell: 'M12 3a6 6 0 0 1 6 6c0 5 2 6 2 6H4s2-1 2-6a6 6 0 0 1 6-6zM10 18a2 2 0 0 0 4 0zM11 1h2v2h-2z',
  siphon: 'M5 3h4v8a3 3 0 0 0 6 0V3h4v8a7 7 0 0 1-14 0zM4 21h16v2H4z',
  pane: 'M4 2h16v20H4zM7 5v14h4V5zM13 5v6h4V5zM13 13v6h4v-6z',
  arc: 'M4 20C4 10 10 4 20 4l-2 5-3-1c-5 1-8 5-9 10zM3 17l4 4-5 1z',
  moth: 'M11 8C7 3 2 3 2 8c0 4 5 5 9 3zM13 8c4-5 9-5 9 0 0 4-5 5-9 3zM11 13c-4 0-7 2-6 5 1 3 5 2 6-1zM13 13c4 0 7 2 6 5-1 3-5 2-6-1zM11 6h2v13h-2z',
  bloom: 'M12 12a3 3 0 1 1 0-6 3 3 0 0 1 0 6zM12 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0zM12 12a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM12 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0zM11 18h2v5h-2z',
  scale: 'M11 3h2v15h-2zM4 6h16v2H4zM6 8L3 14h6zM3 14a3 3 0 0 0 6 0zM18 8l-3 6h6zM15 14a3 3 0 0 0 6 0zM8 20h8v2H8z',
  flurry: 'M4 4l6 6-2 2L2 6zM12 2l6 6-2 2-6-6zM4 13l6 6-2 2-6-6zM14 13l6 6-2 2-6-6z',
  jar: 'M8 2h8v3l2 3v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V8l2-3zM12 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  eternal: 'M12 1c2 5-4 6-4 10a4 4 0 0 0 8 0c0-2-1-3-2-4 4 2 6 5 6 8a8 8 0 1 1-16 0c0-6 6-8 8-14z',
  ledger: 'M5 2h14v20H5zM8 6h8v2H8zM8 10h8v2H8zM8 14h5v2H8z',
  cathedral: 'M12 1l3 5v3l5 3v10H4V12l5-3V6zM10 22v-7a2 2 0 0 1 4 0v7z',
  blade: 'M19 2c1 6-2 12-8 16l-2-2C13 10 16 6 19 2zM9 14l3 3-6 6-3-3z',
  hourglass: 'M6 2h12v3l-4 5 4 5v7H6v-7l4-5-4-5zM9 5l3 4 3-4zM9 19l3-4 3 4z',
  candle: 'M11 2h2v3h-2zM9 7c-1 2 1 3 3 3s4-1 3-3c2 1 3 3 3 5H6c0-2 1-4 3-5zM7 13h10v9H7z',
  mirror: 'M12 2a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM8 9l6-4-1 4-4 3zM11 16h2v6h-2z',
  rays: 'M12 10a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM11 1h2v6h-2zM4 5l2-1 3 5-2 1zM18 4l2 1-3 5-2-1zM1 13h6v2H1zM17 13h6v2h-6z',
  heart: 'M12 21S3 15 3 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 9 2.5C21 15 12 21 12 21z',
  key: 'M14 3a7 7 0 1 0 4 12l5 5-3 3-3-3-2 2-3-3 2-2-1-4a7 7 0 0 1 1-10zM10 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  compass: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zM15 9l-2 6-4-1 2-6z',
  seal: 'M12 2l2.5 3L18 4l-.5 3.5L21 9l-2.5 2.5L20 15l-3.5-.5L15 18l-3-1.5L9 18l-1.5-3.5L4 15l1.5-3.5L3 9l3.5-1.5L6 4l3.5 1z',
  sconce: 'M11 2h2v6h-2zM8 8h8l-1 5H9zM11 13h2v6h-2zM7 19h10v3H7z',
  crown: 'M3 8l5 4 4-7 4 7 5-4-2 11H5z',
  coin: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zM12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12z',
  anchor: 'M11 2h2v4h4v3h-4v9a5 5 0 0 0 5-5h3a8 8 0 0 1-16 0h3a5 5 0 0 0 5 5V9H7V6h4z',
  shadow: 'M7 21c-2-6 0-12 5-15 5 3 7 9 5 15l-3-2-2 2-2-2zM10 10a1.6 1.6 0 1 0 0 .1zM14 10a1.6 1.6 0 1 0 0 .1z',
  eye: 'M1 12S5 5 12 5s11 7 11 7-4 7-11 7S1 12 1 12zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z',
  flask: 'M10 2h4v2h-1v5l5 9a2 2 0 0 1-2 3H8a2 2 0 0 1-2-3l5-9V4h-1zM9 15h6l2 4H7z',
  sword: 'M20 2l2 2-10 10-2-2zM10 10l4 4-3 3-4-4zM7 17l-4 4-1-1 4-4z',
  skull: 'M12 2a8 8 0 0 1 8 8c0 3-2 5-4 6v4h-3v-3h-2v3H8v-4C6 15 4 13 4 10a8 8 0 0 1 8-8zM8.5 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM15.5 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  hearth: 'M4 21V10l8-6 8 6v11h-6v-6a2 2 0 0 0-4 0v6zM12 12c1 1.5-.5 2-.5 3a1.5 1.5 0 0 0 3 0c0-.6-.3-1-.6-1.4.9.5 1.6 1.4 1.6 2.4a2.5 2.5 0 1 1-5 0c0-1.6 1-2.4 1.5-4z',
  question: 'M11 17h2v4h-2zM12 2a7 7 0 0 1 7 7c0 5-6 5-6 9h-3c0-5 6-6 6-9a4 4 0 1 0-8 0H5a7 7 0 0 1 7-7z',
  chest: 'M3 8a9 5 0 0 1 18 0zM3 10h18v10H3zM10 10h4v5h-4z',
  boss: 'M12 1l3 6 6-2-3 6 5 4-7 1-1 7-3-6-3 6-1-7-7-1 5-4-3-6 6 2z',
  buff: 'M12 2l7 8h-4v12h-6V10H5z',
  hex: 'M12 1l9 6v10l-9 6-9-6V7zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10z',
  unknown: 'M11 17h2v4h-2zM12 2a7 7 0 0 1 7 7c0 5-6 5-6 9h-3c0-5 6-6 6-9a4 4 0 1 0-8 0H5a7 7 0 0 1 7-7z',
  deck: 'M6 2h13v20H6zM3 5h2v17H3zM9 6h7v2H9zM9 10h7v2H9z',
  potion: 'M10 2h4v3h-1v4l4 8a3 3 0 0 1-3 4h-4a3 3 0 0 1-3-4l4-8V5h-1z',
};

export function icon(name, cls = '') {
  const path = ICONS[name] || ICONS.spark;
  return `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
}

// ---- cards ---------------------------------------------------------------

export function cardHtml(card, opts = {}) {
  const view = cardView(card);
  const classes = [
    'card', `type-${view.type}`, `rarity-${view.rarity}`,
    opts.playable === false ? 'unplayable' : '',
    opts.selected ? 'selected' : '',
    opts.small ? 'card-small' : '',
    opts.static ? 'card-static' : '',
  ].join(' ');
  const action = opts.action ? `data-action="${opts.action}" data-index="${opts.index ?? ''}"` : '';
  const key = opts.keyHint ? `<span class="card-key">${opts.keyHint}</span>` : '';
  const targetHint = view.target === 'enemy' ? 'Target' : view.target === 'all' ? 'All enemies' : 'Self';
  return `<button type="button" class="${classes}" ${action} style="--hue:${view.hue}" title="${view.name} — ${targetHint}">
    <span class="card-cost" aria-label="Cost ${view.cost}">${view.cost}</span>
    <span class="card-name">${view.name}</span>
    <span class="card-art">${icon(view.icon, 'card-icon')}<span class="card-art-glow"></span></span>
    <span class="card-type">${view.type} · ${view.rarity}</span>
    <span class="card-text">${view.text}</span>
    ${key}
  </button>`;
}

// ---- creature art ----------------------------------------------------------
// Stylised silhouettes: a body plan per shape, glowing eyes, hue-driven palette.

function eyes(x1, x2, y, r = 4) {
  return `<circle cx="${x1}" cy="${y}" r="${r}" class="eye"/><circle cx="${x2}" cy="${y}" r="${r}" class="eye"/>`;
}

export function enemyArt(enemy) {
  const h = enemy.hue;
  const body = `hsl(${h} 38% 30%)`;
  const dark = `hsl(${h} 45% 18%)`;
  const light = `hsl(${h} 70% 58%)`;
  const shapes = {
    imp: `<path d="M62 58 L38 18 L78 40 Z" fill="${light}"/><path d="M138 58 L162 18 L122 40 Z" fill="${light}"/>
      <ellipse cx="100" cy="112" rx="46" ry="58" fill="${body}"/><path d="M58 150 q42 26 84 0 l-8 26 q-34 14-68 0z" fill="${dark}"/>
      ${eyes(84, 116, 96, 6)}<path d="M82 128 q18 12 36 0 l-6 12 h-24z" fill="${light}"/>
      <path d="M56 118 q-26 10-30 34 l18 4 q4-18 18-26z" fill="${dark}"/><path d="M144 118 q26 10 30 34 l-18 4 q-4-18-18-26z" fill="${dark}"/>`,
    hound: `<ellipse cx="100" cy="122" rx="58" ry="40" fill="${body}"/><circle cx="52" cy="92" r="30" fill="${body}"/>
      <path d="M34 70 L22 38 L52 58Z" fill="${dark}"/><path d="M66 66 L74 34 L88 60Z" fill="${dark}"/>
      <path d="M28 104 q-8 16 10 20 l26-4 q-4-14-18-18z" fill="${dark}"/>${eyes(46, 66, 88, 4.5)}
      <path d="M150 104 q30-16 34-40 l10 4 q-2 34-34 48z" fill="${dark}"/>
      <rect x="66" y="150" width="13" height="34" rx="6" fill="${dark}"/><rect x="122" y="150" width="13" height="34" rx="6" fill="${dark}"/>
      <path d="M74 92 q10 18 4 34 M98 88 q12 20 6 40 M122 92 q10 18 4 34" stroke="${light}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    bat: `<path d="M88 96 Q30 40 8 84 Q34 96 26 122 Q52 112 62 136 Q74 114 90 116Z" fill="${dark}"/>
      <path d="M112 96 Q170 40 192 84 Q166 96 174 122 Q148 112 138 136 Q126 114 110 116Z" fill="${dark}"/>
      <ellipse cx="100" cy="112" rx="30" ry="42" fill="${body}"/><path d="M82 78 L74 48 L96 66Z" fill="${dark}"/><path d="M118 78 L126 48 L104 66Z" fill="${dark}"/>
      ${eyes(90, 110, 100, 5)}<path d="M90 122 l5 10 5-8 5 8 5-10 q-10 5-20 0z" fill="${light}"/>`,
    mite: `<ellipse cx="100" cy="118" rx="56" ry="46" fill="${body}"/><path d="M52 96 a56 46 0 0 1 96 0 l-10 10 a44 36 0 0 0-76 0z" fill="${light}" opacity=".55"/>
      <path d="M100 74 v88 M66 84 q-8 40 2 78 M134 84 q8 40-2 78" stroke="${dark}" stroke-width="5" fill="none"/>
      ${eyes(82, 118, 112, 6)}<path d="M48 138 l-30 20 M52 156 l-24 26 M152 138 l30 20 M148 156 l24 26" stroke="${dark}" stroke-width="9" stroke-linecap="round"/>
      <path d="M84 66 q-6-24-24-32 M116 66 q6-24 24-32" stroke="${light}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    archivist: `<path d="M64 176 V84 a36 36 0 0 1 72 0 v92 q-18-10-36 0 q-18-10-36 0z" fill="${body}"/>
      <circle cx="100" cy="72" r="27" fill="${dark}"/>${eyes(90, 110, 70, 4.5)}
      <path d="M86 92 q14 8 28 0" stroke="${light}" stroke-width="4" fill="none"/>
      <rect x="58" y="116" width="84" height="52" rx="5" fill="#e9dcbc"/><path d="M100 116 v52" stroke="${dark}" stroke-width="4"/>
      <path d="M66 128 h26 M66 140 h26 M108 128 h26 M108 140 h26" stroke="${dark}" stroke-width="3.5"/>
      <path d="M64 96 q-26 18-24 46 l16 2 q2-22 14-32zM136 96 q26 18 24 46 l-16 2 q-2-22-14-32z" fill="${dark}"/>`,
    knight: `<path d="M64 180 L72 98 h56 l8 82z" fill="${body}"/><path d="M70 124 h60 M68 150 h64" stroke="${dark}" stroke-width="5"/>
      <path d="M72 98 V58 a28 30 0 0 1 56 0 v40z" fill="${light}"/><rect x="80" y="68" width="40" height="9" rx="4.5" fill="${dark}"/>
      <path d="M92 84 h16 M96 84 v10 M104 84 v10" stroke="${dark}" stroke-width="3.5"/>
      <path d="M100 34 q-6-24 12-34 q6 18-2 32 q-6 6-10 2z" fill="hsl(24 92% 56%)"/>
      <path d="M128 108 l48-40 9 10-46 42z" fill="#dfe8f2"/><path d="M124 116 l14 12-8 8-14-12z" fill="hsl(36 70% 42%)"/>
      <path d="M34 98 h38 v44 q0 24-19 34 q-19-10-19-34z" fill="${dark}" stroke="${light}" stroke-width="3"/>
      <path d="M53 112 c4 7-4 8-4 14 a4.6 4.6 0 0 0 9 0 c0-6-4-7-5-14z" fill="hsl(36 92% 58%)"/>${eyes(92, 108, 72, 3.2)}`,
    serpent: `<path d="M40 178 q60-14 56-52 q-3-30 34-34 q30-3 28-30" stroke="${body}" stroke-width="30" fill="none" stroke-linecap="round"/>
      <path d="M40 178 q60-14 56-52 q-3-30 34-34 q30-3 28-30" stroke="${light}" stroke-width="8" fill="none" stroke-linecap="round" opacity=".5"/>
      <ellipse cx="158" cy="56" rx="27" ry="20" fill="${body}"/>${eyes(150, 168, 50, 4.5)}
      <path d="M182 62 l18 4-16 6 M200 66 l10-6 M200 66 l10 8" stroke="hsl(350 80% 62%)" stroke-width="4" fill="none"/>
      <path d="M52 160 q40-8 44-38" stroke="${dark}" stroke-width="6" fill="none"/>`,
    golem: `<rect x="52" y="76" width="96" height="100" rx="10" fill="${body}"/><rect x="70" y="30" width="60" height="52" rx="8" fill="${light}"/>
      ${eyes(88, 112, 54, 5)}<path d="M84 70 h32" stroke="${dark}" stroke-width="5"/>
      <path d="M52 92 L18 130 l16 16 26-28zM148 92 l34 38-16 16-26-28z" fill="${dark}"/>
      <path d="M66 104 h68 M66 128 h68 M66 152 h44" stroke="${dark}" stroke-width="4" opacity=".6"/>
      <path d="M74 176 v14 M126 176 v14" stroke="${dark}" stroke-width="16"/>`,
    wraith: `<path d="M100 26 a42 46 0 0 1 42 46 v104 l-14-16-14 16-14-16-14 16-14-16-14 16 V72 a42 46 0 0 1 42-46z" fill="${body}" opacity=".92"/>
      <ellipse cx="100" cy="76" rx="28" ry="34" fill="${light}" opacity=".85"/>${eyes(90, 110, 72, 5)}
      <path d="M88 96 q12-8 24 0" stroke="${dark}" stroke-width="4" fill="none"/>
      <path d="M62 120 q-30 6-38 30 l20 6 q6-16 22-22zM138 120 q30 6 38 30 l-20 6 q-6-16-22-22z" fill="${dark}"/>
      <path d="M84 130 l16 26 16-26-16-10z" fill="${light}"/>`,
    witch: `<path d="M58 180 L84 84 h32 l26 96z" fill="${body}"/><circle cx="100" cy="66" r="24" fill="${light}"/>
      <path d="M48 52 h104 l-16-10 q6-26-14-40 q-4 22-22 30 q-24 10-52 20z" fill="${dark}"/>
      ${eyes(92, 108, 66, 4)}<path d="M90 82 q10 6 20 0" stroke="${dark}" stroke-width="4" fill="none"/>
      <circle cx="152" cy="108" r="17" fill="${light}"/><path d="M152 91 v-16 M140 128 q12 10 24 0" stroke="${dark}" stroke-width="5" fill="none"/>
      <path d="M122 104 q16-4 24 2" stroke="${body}" stroke-width="11" stroke-linecap="round"/>`,
    brute: `<ellipse cx="100" cy="118" rx="58" ry="62" fill="${body}"/><circle cx="100" cy="52" r="27" fill="${dark}"/>
      ${eyes(90, 110, 50, 5)}<path d="M84 68 q16 10 32 0 l-5 10 h-22z" fill="${light}"/>
      <rect x="72" y="104" width="56" height="48" rx="8" fill="${dark}"/><path d="M82 116 h36 M82 130 h36 M82 144 h36" stroke="hsl(24 95% 58%)" stroke-width="6"/>
      <path d="M46 96 q-30 22-26 58 l24 6 q2-30 18-44zM154 96 q30 22 26 58 l-24 6 q-2-30-18-44z" fill="${dark}"/>
      <path d="M78 30 q-8-20 6-28 q10 12 4 28zM104 28 q0-22 16-28 q6 16-4 30z" fill="hsl(24 90% 58%)"/>`,
    moth: `<path d="M92 92 Q24 30 10 78 Q40 92 30 126 Q62 116 84 132Z" fill="${dark}"/>
      <path d="M108 92 Q176 30 190 78 Q160 92 170 126 Q138 116 116 132Z" fill="${dark}"/>
      <circle cx="48" cy="86" r="13" fill="${light}" opacity=".8"/><circle cx="152" cy="86" r="13" fill="${light}" opacity=".8"/>
      <ellipse cx="100" cy="118" rx="24" ry="52" fill="${body}"/><circle cx="100" cy="62" r="20" fill="${body}"/>
      ${eyes(92, 108, 60, 5)}<path d="M88 46 q-14-22-32-26 M112 46 q14-22 32-26" stroke="${light}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    colossus: `<rect x="44" y="70" width="112" height="106" rx="14" fill="${body}"/><rect x="66" y="22" width="68" height="54" rx="10" fill="${dark}"/>
      ${eyes(86, 114, 48, 6)}<path d="M80 66 h40" stroke="${light}" stroke-width="6"/>
      <circle cx="100" cy="122" r="27" fill="${dark}"/><circle cx="100" cy="122" r="15" fill="hsl(24 90% 56%)"/>
      <path d="M44 88 L8 140 l22 18 26-40zM156 88 l36 52-22 18-26-40z" fill="${dark}"/>
      <path d="M58 84 h84 M58 160 h84" stroke="${light}" stroke-width="4" opacity=".5"/>`,
    widow: `<path d="M56 182 L82 78 h36 l26 104z" fill="${body}"/><circle cx="100" cy="60" r="25" fill="${light}"/>
      <path d="M70 52 a32 36 0 0 1 60 0 l10 44 q-40-16-80 0z" fill="${dark}" opacity=".85"/>
      ${eyes(91, 109, 62, 4.5)}<path d="M92 80 q8-6 16 0" stroke="${dark}" stroke-width="4" fill="none"/>
      <path d="M74 104 q-34 10-44 44 M80 126 q-30 18-32 48 M126 104 q34 10 44 44 M120 126 q30 18 32 48" stroke="${dark}" stroke-width="8" fill="none" stroke-linecap="round"/>
      <path d="M100 96 v40" stroke="hsl(40 90% 60%)" stroke-width="5"/><circle cx="100" cy="146" r="9" fill="hsl(40 90% 60%)"/>`,
    choir: `<circle cx="100" cy="86" r="44" fill="${body}"/><circle cx="48" cy="116" r="28" fill="${dark}"/><circle cx="152" cy="116" r="28" fill="${dark}"/>
      <path d="M58 118 a44 44 0 0 0 84 0 l10 22 H48z" fill="${light}"/><path d="M26 132 a28 28 0 0 0 44 0 l6 16 H20zM130 132 a28 28 0 0 0 44 0 l6 16 h-56z" fill="${body}"/>
      ${eyes(86, 114, 82, 6)}<circle cx="100" cy="152" r="10" fill="${dark}"/>
      <path d="M100 42 V22 M78 50 q-16-14-14-30 M122 50 q16-14 14-30" stroke="${light}" stroke-width="6" fill="none"/>`,
    lamplighter: `<path d="M62 186 L80 84 h40 l18 102z" fill="${body}"/>
      <path d="M84 92 l16 22 16-22 M100 114 v66" stroke="${light}" stroke-width="4" fill="none"/>
      <circle cx="100" cy="130" r="4" fill="hsl(42 92% 60%)"/><circle cx="100" cy="150" r="4" fill="hsl(42 92% 60%)"/>
      <circle cx="100" cy="58" r="27" fill="${dark}"/>
      <path d="M58 46 h84 l-12-16 H70z" fill="${dark}" stroke="${light}" stroke-width="2.5"/><rect x="82" y="6" width="36" height="26" rx="4" fill="${dark}" stroke="${light}" stroke-width="2.5"/>
      <rect x="82" y="24" width="36" height="6" fill="hsl(42 85% 52%)"/>
      ${eyes(90, 110, 58, 5)}<path d="M88 76 q12-8 24 0" stroke="${light}" stroke-width="4" fill="none"/>
      <path d="M122 96 q34 2 44 28" stroke="${body}" stroke-width="13" fill="none" stroke-linecap="round"/>
      <rect x="150" y="118" width="34" height="44" rx="6" fill="${dark}"/><rect x="157" y="126" width="20" height="28" rx="4" fill="hsl(42 95% 62%)"/>
      <path d="M167 118 v-12" stroke="${light}" stroke-width="5"/>
      <path d="M80 104 q-30 20-34 52" stroke="${body}" stroke-width="13" fill="none" stroke-linecap="round"/>`,
    mother: `<path d="M90 88 Q6 8 4 70 Q38 82 26 128 Q58 112 82 134Z" fill="${dark}"/>
      <path d="M110 88 Q194 8 196 70 Q162 82 174 128 Q142 112 118 134Z" fill="${dark}"/>
      <circle cx="42" cy="76" r="17" fill="${light}"/><circle cx="158" cy="76" r="17" fill="${light}"/>
      <circle cx="42" cy="76" r="7" fill="${dark}"/><circle cx="158" cy="76" r="7" fill="${dark}"/>
      <ellipse cx="100" cy="122" rx="30" ry="60" fill="${body}"/><circle cx="100" cy="56" r="24" fill="${body}"/>
      ${eyes(91, 109, 54, 5.5)}<path d="M86 38 q-18-28-40-34 M114 38 q18-28 40-34" stroke="${light}" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M84 120 q16 12 32 0 M84 142 q16 12 32 0" stroke="${light}" stroke-width="5" fill="none"/>`,
  };
  const art = shapes[enemy.shape] || shapes.imp;
  return `<svg class="creature" viewBox="0 0 200 200" role="img" aria-label="${enemy.name}">
    <ellipse cx="100" cy="186" rx="62" ry="10" fill="rgba(0,0,0,.45)"/>
    <circle cx="100" cy="104" r="82" fill="hsl(${h} 70% 55% / .14)"/>
    ${art}
  </svg>`;
}

// The Wickbearer: hooded keeper with the last lit lantern in the house.
export function keeperArt(big = false) {
  return `<svg class="creature keeper ${big ? 'keeper-big' : ''}" viewBox="0 0 200 200" role="img" aria-label="The Wickbearer">
    <ellipse cx="96" cy="188" rx="56" ry="9" fill="rgba(0,0,0,.5)"/>
    <circle cx="150" cy="118" r="46" fill="hsl(42 95% 60% / .20)"/>
    <path d="M58 188 L72 88 a28 34 0 0 1 52 0 l12 100 q-20-9-39 0 q-19-9-39 0z" fill="hsl(222 42% 26%)"/>
    <path d="M72 96 a28 34 0 0 1 52 0 l4 30 q-30-14-60 0z" fill="hsl(222 48% 18%)"/>
    <circle cx="98" cy="72" r="21" fill="hsl(36 55% 72%)"/>
    <path d="M74 66 a26 28 0 0 1 48 0 l4-12 a30 32 0 0 0-56 0z" fill="hsl(222 48% 16%)"/>
    <circle cx="91" cy="72" r="3" fill="hsl(230 40% 16%)"/><circle cx="105" cy="72" r="3" fill="hsl(230 40% 16%)"/>
    <path d="M92 84 q6 4 12 0" stroke="hsl(230 40% 16%)" stroke-width="3" fill="none"/>
    <path d="M78 108 h40 l-4 34 h-32z" fill="hsl(190 45% 30%)"/>
    <path d="M124 104 q22 0 28 14" stroke="hsl(222 42% 26%)" stroke-width="12" fill="none" stroke-linecap="round"/>
    <rect x="136" y="114" width="30" height="40" rx="6" fill="hsl(36 60% 22%)"/>
    <rect x="142" y="121" width="18" height="26" rx="4" fill="hsl(44 96% 64%)"/>
    <path d="M151 128 c3 5-3 6-3 10 a3.4 3.4 0 0 0 7 0 c0-4-3-5-4-10z" fill="hsl(24 95% 52%)"/>
    <path d="M151 114 v-10" stroke="hsl(36 60% 30%)" stroke-width="5"/>
    <path d="M70 112 q-18 16-20 40" stroke="hsl(222 42% 26%)" stroke-width="12" fill="none" stroke-linecap="round"/>
  </svg>`;
}

// ---- shared chrome ---------------------------------------------------------

function hpBar(hp, maxHp, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div><span>${hp} / ${maxHp}</span></div>`;
}

function statusChips(list) {
  const chips = list.filter((s) => s.value > 0).map(
    (s) => `<span class="chip chip-${s.kind}" title="${s.title}">${icon(s.icon, 'chip-icon')}${s.label} ${s.value}</span>`,
  );
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '';
}

export function topBar(state) {
  const { run } = state;
  const act = actForFloor(Math.max(1, run.floor));
  const relics = run.relics.map((id) => {
    const r = relicById(id);
    return `<span class="relic" style="--hue:${r.hue}" title="${r.name}: ${r.text}">${icon(r.icon)}</span>`;
  }).join('');
  const potions = [0, 1, 2].map((i) => {
    const id = run.potions[i];
    if (!id) return '<span class="potion-slot empty" title="Empty potion slot"></span>';
    const p = potionById(id);
    const usable = state.screen === 'combat';
    return `<button type="button" class="potion-slot" style="--hue:${p.hue}" ${usable ? `data-action="potion" data-index="${i}"` : 'disabled'}
      title="${p.name}: ${p.text}${usable ? ' (click to drink)' : ''}">${icon(p.icon)}</button>`;
  }).join('');
  return `<header class="topbar">
    <div class="brand">${icon('flame', 'brand-icon')}<span>GLOAMWICK</span></div>
    <div class="top-stat" title="${act.name}">${icon('deck')}<b>Floor ${run.floor}</b><small>${act.name}</small></div>
    <div class="top-stat hp-stat">${icon('heart')}${hpBar(run.hp, run.maxHp, 'top-hp')}</div>
    <div class="top-stat gold-stat">${icon('coin')}<b>${run.gold}</b><small>gold</small></div>
    <button type="button" class="top-button" data-action="view-deck" title="View your deck (D)">${icon('deck')} Deck ${run.deck.length}</button>
    <div class="relic-row" title="Relics">${relics || '<span class="relic-none">no relics yet</span>'}</div>
    <div class="potion-row">${potions}</div>
    <button type="button" class="top-button icon-only" data-action="mute" title="Toggle sound">${state.muted ? 'Muted' : 'Sound'}</button>
  </header>`;
}

function floaters(state) {
  const { combat } = state;
  return state.fx.map((f) => {
    let x = 12;
    let y = 36;
    if (f.target.startsWith('enemy-') && combat) {
      const idx = combat.enemies.findIndex((e) => `enemy-${e.uid}` === f.target);
      const count = Math.max(1, combat.enemies.length);
      const spacing = count >= 4 ? 16 : 21;
      x = Math.min(87, 62 + (idx - (count - 1) / 2) * spacing + 5);
      y = 20;
    }
    const still = state.shotMode ? ' floater-static' : '';
    return `<div class="floater floater-${f.kind}${still}" style="left:${x + (f.xoff || 0)}%;top:${y}%;animation-delay:${f.delay || 0}ms">${f.text}</div>`;
  }).join('');
}

// ---- screens ---------------------------------------------------------------

function titleScreen(state) {
  const preview = ['sun-in-a-jar', 'mirror-double', 'prism-lance'].map((id, i) =>
    cardHtml({ uid: -i, id, upgraded: i === 2 }, { static: true }),
  ).join('');
  return `<main class="screen title-screen">
    <div class="title-copy">
      <p class="eyebrow">A roguelike deckbuilder descent</p>
      <h1>GLOAMWICK</h1>
      <p class="title-sub">The house has gone dark, floor by floor. You are the Wickbearer,
      carrying the last lit lantern down through the Flooded Stacks, the Brass Conservatory
      and the Unlit Roof. Build your deck as you climb, read every enemy's intent,
      and face whatever snuffed the lights on floor 15.</p>
      <div class="title-actions">
        <button type="button" class="btn btn-primary btn-big" data-action="new-run">Light the lantern — new run</button>
        <span class="seed-note">Seed ${state.run.seed} · 15 floors · death ends the run</span>
      </div>
      <div class="howto">
        <div>${icon('deck')}<b>Draft</b><span>Win fights, choose 1 of 3 cards, shape a deck that combos.</span></div>
        <div>${icon('sword')}<b>Read intents</b><span>Every enemy telegraphs its next move. Spend 3 Energy wisely.</span></div>
        <div>${icon('question')}<b>Choose the road</b><span>Elites, hearths, pedlars and strange rooms — you pick the path.</span></div>
      </div>
      <p class="controls-note">Mouse: click a card, then a target. Keys: 1–9 play cards · E end turn · D deck · Esc cancel</p>
    </div>
    <div class="title-art">${keeperArt(true)}<div class="title-cards">${preview}</div></div>
  </main>`;
}

function mapScreen(state) {
  const { run } = state;
  const reachable = new Set(reachableNodes(run.map, run.currentNodeId).map((n) => n.id));
  const pos = (n) => ({
    x: 17 + n.lane * 22.5 + n.jitter * 6,
    y: 95.5 - (n.floor - 1) * (91 / 14),
  });
  const lines = [];
  for (const node of run.map.nodes) {
    const a = pos(node);
    for (const nextId of node.next) {
      const b = pos(nodeById(run.map, nextId));
      const live = reachable.has(nextId) && (run.currentNodeId === node.id || run.currentNodeId === null);
      const walked = node.visited && nodeById(run.map, nextId).visited;
      lines.push(`<line x1="${a.x * 10}" y1="${a.y * 5.6}" x2="${b.x * 10}" y2="${b.y * 5.6}"
        class="map-line ${live ? 'live' : ''} ${walked ? 'walked' : ''}"/>`);
    }
  }
  const nodes = run.map.nodes.map((node) => {
    const p = pos(node);
    const kind = NODE_KINDS[node.kind];
    const isReachable = reachable.has(node.id);
    const isCurrent = run.currentNodeId === node.id;
    const cls = ['map-node', `node-${node.kind}`, isReachable ? 'reachable' : '',
      node.visited ? 'visited' : '', isCurrent ? 'current' : ''].join(' ');
    return `<button type="button" class="${cls}" style="left:${p.x}%;top:${p.y}%;--hue:${kind.hue}"
      ${isReachable ? `data-action="enter-node" data-index="${node.id}"` : 'disabled'}
      title="Floor ${node.floor} — ${kind.label}: ${kind.blurb}">
      ${icon(kind.icon)}<span class="node-floor">${node.floor}</span>
    </button>`;
  }).join('');
  const legend = Object.entries(NODE_KINDS).map(([key, kind]) =>
    `<div class="legend-row"><span class="legend-dot" style="--hue:${kind.hue}">${icon(kind.icon)}</span>
     <b>${kind.label}</b><span>${kind.blurb}</span></div>`).join('');
  const act = actForFloor(Math.max(1, run.floor));
  return `${topBar(state)}<main class="screen map-screen">
    <section class="map-panel">
      <div class="map-head"><h2>Choose your road</h2>
        <span>${run.currentNodeId === null ? 'Floor 1 awaits — pick a door.' : `Cleared floor ${run.floor}. The lantern gutters… choose the next room.`}</span></div>
      <div class="map-board">
        <svg class="map-lines" viewBox="0 0 1000 560" preserveAspectRatio="none">${lines.join('')}</svg>
        <div class="act-band act-3">III · The Unlit Roof</div>
        <div class="act-band act-2">II · The Brass Conservatory</div>
        <div class="act-band act-1">I · The Flooded Stacks</div>
        ${nodes}
      </div>
    </section>
    <aside class="map-side">
      <div class="side-card"><h3>${act.name}</h3><p>${act.floors} · You are bound for the boss on floor 15.
        Glowing rooms are within reach; every road ends at the Keeper of the Dark.</p></div>
      <div class="side-card legend"><h3>Rooms</h3>${legend}</div>
      <div class="side-card"><h3>Your deck</h3><p>${run.deck.length} cards · ${run.relics.length} relics · ${run.gold} gold.
        Press <b>D</b> to inspect the deck before committing.</p></div>
    </aside>
  </main>`;
}

function enemyHtml(state, enemy) {
  const { combat } = state;
  const intent = intentSummary(enemy);
  const selectedView = combat.selected >= 0 ? cardView(combat.hand[combat.selected]) : null;
  const targetable = selectedView && selectedView.target === 'enemy' && enemy.hp > 0;
  const dead = enemy.hp <= 0;
  const recent = Date.now() - enemy.flash < 450;
  return `<div class="enemy ${enemy.boss ? 'enemy-boss' : ''} ${enemy.elite ? 'enemy-elite' : ''}
      ${targetable ? 'targetable' : ''} ${dead ? 'dead' : ''} ${recent && !dead ? 'hit-flash' : ''}"
      ${targetable ? `data-action="target-enemy" data-index="${enemy.uid}"` : ''}>
    ${dead ? '' : `<div class="intent intent-${intent.icon}" title="${enemy.name} intends: ${enemy.intent.label}">
      ${icon(intent.icon)}<b>${intent.big}</b><small>${intent.small}</small></div>`}
    <div class="enemy-art">${enemyArt(enemy)}</div>
    <div class="enemy-name">${enemy.name}${enemy.elite ? ' <em>ELITE</em>' : ''}${enemy.boss ? ' <em>BOSS</em>' : ''}</div>
    ${hpBar(enemy.hp, enemy.maxHp)}
    <div class="enemy-meta">
      ${enemy.block > 0 ? `<span class="chip chip-block">${icon('shield', 'chip-icon')}Block ${enemy.block}</span>` : ''}
      ${statusChips([
        { kind: 'strength', icon: 'buff', label: 'Str', value: enemy.strength, title: 'Strength: attacks deal more' },
        { kind: 'weak', icon: 'hex', label: 'Weak', value: enemy.weak, title: 'Weak: attacks deal 25% less' },
        { kind: 'vuln', icon: 'shard', label: 'Vuln', value: enemy.vuln, title: 'Vulnerable: takes 50% more attack damage' },
        { kind: 'poison', icon: 'drop', label: 'Poison', value: enemy.poison, title: 'Poison: takes damage each turn, then fades' },
      ])}
    </div>
  </div>`;
}

function combatScreen(state) {
  const { run, combat } = state;
  const act = actForFloor(Math.max(1, run.floor));
  const selectedView = combat.selected >= 0 ? cardView(combat.hand[combat.selected]) : null;
  const orbs = Array.from({ length: Math.max(combat.maxEnergy, combat.energy) }, (_, i) =>
    `<span class="orb ${i < combat.energy ? 'full' : 'spent'}"></span>`).join('');
  const hand = combat.hand.map((card, i) => {
    const view = cardView(card);
    return cardHtml(card, {
      action: 'card', index: i, keyHint: i + 1,
      playable: view.cost <= combat.energy,
      selected: combat.selected === i,
    });
  }).join('');
  const logLines = combat.log.slice(-4).map((l) => `<div>${l}</div>`).join('');
  const hint = selectedView
    ? `Choose a target for <b>${selectedView.name}</b> — click a glowing enemy, or Esc to cancel.`
    : 'Click a card to play it. Targeted cards then ask for an enemy. <b>E</b> ends the turn.';
  return `${topBar(state)}<main class="screen combat-screen act-hue" style="--act-hue:${act.hue}">
    <div class="battlefield ${state.shake ? 'shake' : ''}">
      <div class="room-label">Floor ${run.floor} · ${act.name} · Turn ${combat.turn}</div>
      <div class="player-side">
        <div class="player-art">${keeperArt()}</div>
        <div class="enemy-name">The Wickbearer</div>
        ${hpBar(run.hp, run.maxHp)}
        <div class="enemy-meta">
          ${combat.block > 0 ? `<span class="chip chip-block">${icon('shield', 'chip-icon')}Block ${combat.block}</span>` : ''}
          ${statusChips([
            { kind: 'strength', icon: 'buff', label: 'Str', value: combat.strength, title: 'Strength' },
            { kind: 'dex', icon: 'boot', label: 'Dex', value: combat.dexterity, title: 'Dexterity: Block cards give more' },
            { kind: 'weak', icon: 'hex', label: 'Weak', value: combat.weak, title: 'Weak' },
            { kind: 'vuln', icon: 'shard', label: 'Vuln', value: combat.vuln, title: 'Vulnerable' },
            { kind: 'poison', icon: 'drop', label: 'Poison', value: combat.poison, title: 'Poison' },
            { kind: 'thorns', icon: 'crown', label: 'Thorns', value: combat.thorns, title: 'Thorns' },
            { kind: 'regen', icon: 'heart', label: 'Regen', value: combat.regen, title: 'Regeneration' },
          ])}
        </div>
      </div>
      <div class="enemy-side">${combat.enemies.map((e) => enemyHtml(state, e)).join('')}</div>
      <div class="combat-log">${logLines}</div>
      ${floaters(state)}
    </div>
    <div class="hand-zone">
      <div class="energy-box" title="Energy: spend it on cards, refills each turn">
        <div class="orbs">${orbs}</div>
        <div class="energy-num">${combat.energy}<small>/${combat.maxEnergy} Energy</small></div>
        <button type="button" class="pile" data-action="view-pile" data-index="draw" title="Draw pile">
          ${icon('deck')}<b>${combat.drawPile.length}</b><small>Draw</small></button>
      </div>
      <div class="hand">${hand || '<div class="hand-empty">Your hand is empty — end the turn.</div>'}</div>
      <div class="turn-box">
        <button type="button" class="btn btn-end" data-action="end-turn">End Turn<span>E</span></button>
        <div class="pile-row">
          <button type="button" class="pile" data-action="view-pile" data-index="discard" title="Discard pile">
            ${icon('deck')}<b>${combat.discardPile.length}</b><small>Discard</small></button>
          <button type="button" class="pile" data-action="view-pile" data-index="exhaust" title="Exhausted cards">
            ${icon('ember')}<b>${combat.exhaustPile.length}</b><small>Exhaust</small></button>
        </div>
      </div>
    </div>
    <div class="hint-bar">${hint}</div>
  </main>`;
}

function rewardScreen(state) {
  const { reward } = state;
  const cards = reward.cards.map((id, i) =>
    `<div class="reward-choice">${cardHtml({ uid: -10 - i, id, upgraded: false }, { action: 'take-card', index: i })}
     <span>Add to deck</span></div>`).join('');
  const relic = reward.relic ? relicById(reward.relic) : null;
  const potion = reward.potion ? potionById(reward.potion) : null;
  return `${topBar(state)}<main class="screen panel-screen">
    <section class="panel reward-panel">
      <p class="eyebrow">${reward.title}</p>
      <h2>Spoils of the room</h2>
      <div class="spoils">
        <span class="spoil">${icon('coin')} <b>+${reward.gold} gold</b></span>
        ${relic ? `<span class="spoil relic-spoil" style="--hue:${relic.hue}">${icon(relic.icon)} <b>${relic.name}</b> — ${relic.text}</span>` : ''}
        ${potion ? `<button type="button" class="spoil spoil-button" data-action="take-potion" ${reward.potionTaken ? 'disabled' : ''}>
          ${icon(potion.icon)} <b>${reward.potionTaken ? 'Taken' : `Take ${potion.name}`}</b> — ${potion.text}</button>` : ''}
      </div>
      <h3>Choose a card for your deck</h3>
      <div class="reward-cards">${cards}</div>
      <button type="button" class="btn" data-action="skip-card">Skip — keep the deck lean</button>
    </section>
  </main>`;
}

function shopScreen(state) {
  const { run, shop } = state;
  const cards = shop.cards.map((item, i) => {
    const def = cardDef({ id: item.id });
    return `<div class="shop-item ${item.sold ? 'sold' : ''}">
      ${cardHtml({ uid: -20 - i, id: item.id, upgraded: false }, { static: true })}
      <button type="button" class="btn btn-buy" data-action="buy-card" data-index="${i}"
        ${item.sold || run.gold < item.price ? 'disabled' : ''}>${item.sold ? 'Sold' : `${icon('coin')} ${item.price}`}</button>
      <small>${def.rarity}</small></div>`;
  }).join('');
  const wares = [
    ...shop.relics.map((item, i) => {
      const r = relicById(item.id);
      return `<div class="ware ${item.sold ? 'sold' : ''}" style="--hue:${r.hue}">${icon(r.icon)}
        <div><b>${r.name}</b><span>${r.text}</span></div>
        <button type="button" class="btn btn-buy" data-action="buy-relic" data-index="${i}"
          ${item.sold || run.gold < item.price ? 'disabled' : ''}>${item.sold ? 'Sold' : item.price}</button></div>`;
    }),
    ...shop.potions.map((item, i) => {
      const p = potionById(item.id);
      return `<div class="ware ${item.sold ? 'sold' : ''}" style="--hue:${p.hue}">${icon(p.icon)}
        <div><b>${p.name}</b><span>${p.text}</span></div>
        <button type="button" class="btn btn-buy" data-action="buy-potion" data-index="${i}"
          ${item.sold || run.gold < item.price || run.potions.length >= 3 ? 'disabled' : ''}>${item.sold ? 'Sold' : item.price}</button></div>`;
    }),
  ].join('');
  return `${topBar(state)}<main class="screen panel-screen">
    <section class="panel shop-panel">
      <p class="eyebrow">Floor ${run.floor} · a pedlar in the dark</p>
      <h2>“Coin for light, keeper?”</h2>
      <div class="shop-cards">${cards}</div>
      <div class="shop-wares">${wares}
        <div class="ware">${icon('scissors')}<div><b>Card removal</b><span>Thin the deck: remove one card forever.</span></div>
          <button type="button" class="btn btn-buy" data-action="buy-remove"
            ${shop.removed || run.gold < shop.removePrice ? 'disabled' : ''}>${shop.removed ? 'Done' : shop.removePrice}</button></div>
      </div>
      <button type="button" class="btn btn-primary" data-action="leave-room">Leave the pedlar</button>
    </section>
  </main>`;
}

function restScreen(state) {
  const { run } = state;
  const healPct = run.relics.includes('pilgrims-boots') ? 50 : 30;
  const healAmt = Math.floor(run.maxHp * healPct / 100);
  return `${topBar(state)}<main class="screen panel-screen">
    <section class="panel rest-panel">
      <p class="eyebrow">Floor ${run.floor} · a living hearth</p>
      <h2>The flame steadies</h2>
      <p class="panel-copy">For once, nothing is trying to snuff you. The lantern drinks deep,
      and so can you. Choose one — the dark will not wait for both.</p>
      <div class="rest-choices">
        <button type="button" class="choice-card" data-action="rest-heal">
          ${icon('heart', 'choice-icon')}<b>Rest</b>
          <span>Heal ${healAmt} HP (${healPct}% of max). You are at ${run.hp}/${run.maxHp}.</span></button>
        <button type="button" class="choice-card" data-action="rest-upgrade">
          ${icon('anvil', 'choice-icon')}<b>Forge</b>
          <span>Upgrade a card in your deck — stronger numbers, same cost, forever.</span></button>
      </div>
    </section>
  </main>`;
}

function eventScreen(state) {
  const { run, event } = state;
  const body = event.resolved
    ? `<p class="panel-copy">${event.resolved}</p>
       <button type="button" class="btn btn-primary" data-action="leave-room">Walk on</button>`
    : `<p class="panel-copy">${event.body}</p>
       <div class="event-choices">${event.choices.map((c, i) =>
         `<button type="button" class="choice-row" data-action="event-choice" data-index="${i}">
            <b>${c.label}</b><span>${c.desc}</span></button>`).join('')}</div>`;
  return `${topBar(state)}<main class="screen panel-screen">
    <section class="panel event-panel">
      <p class="eyebrow">Floor ${run.floor} · an unknown room</p>
      <h2>${event.title}</h2>
      ${body}
    </section>
  </main>`;
}

function treasureScreen(state) {
  const { run, reward } = state;
  const relic = reward.relic ? relicById(reward.relic) : null;
  return `${topBar(state)}<main class="screen panel-screen">
    <section class="panel rest-panel">
      <p class="eyebrow">Floor ${run.floor} · a sealed cache</p>
      <h2>Left by a previous keeper</h2>
      <div class="spoils">
        <span class="spoil">${icon('coin')} <b>+${reward.gold} gold</b></span>
        ${relic ? `<span class="spoil relic-spoil" style="--hue:${relic.hue}">${icon(relic.icon)} <b>${relic.name}</b> — ${relic.text}</span>` : ''}
      </div>
      <p class="panel-copy">A note inside, in a careful hand: “If you are reading this, the light
      went further than I did. Spend it well.”</p>
      <button type="button" class="btn btn-primary" data-action="leave-room">Take it and climb</button>
    </section>
  </main>`;
}

function endScreen(state) {
  const { run } = state;
  const won = state.screen === 'victory';
  return `<main class="screen panel-screen end-screen">
    <section class="panel end-panel">
      <p class="eyebrow">${won ? 'Floor 15 · dawn, of a sort' : `Floor ${run.floor} · the light goes out`}</p>
      <h2>${won ? 'The house relights' : 'Snuffed'}</h2>
      <p class="panel-copy">${won
        ? 'The Keeper of the Dark folds like a burnt page. One by one, windows wake across the house — and every flame in them is yours.'
        : 'The lantern gutters, sighs, and goes dark. Somewhere below, another keeper is already striking a match.'}</p>
      <div class="end-stats">
        <div><b>${run.floor}</b><span>floor reached</span></div>
        <div><b>${run.deck.length}</b><span>cards in deck</span></div>
        <div><b>${run.relics.length}</b><span>relics carried</span></div>
        <div><b>${run.kills}</b><span>creatures snuffed</span></div>
        <div><b>${run.gold}</b><span>gold unspent</span></div>
        <div><b>${run.seed}</b><span>run seed</span></div>
      </div>
      <button type="button" class="btn btn-primary btn-big" data-action="new-run">Light another lantern</button>
    </section>
  </main>`;
}

function overlayHtml(state) {
  const { overlay, run } = state;
  if (!overlay) return '';
  const cards = overlay.cards.map((card, i) => {
    const clickable = overlay.kind === 'upgrade' || overlay.kind === 'remove';
    return cardHtml(card, {
      small: true,
      static: !clickable,
      action: clickable ? `overlay-${overlay.kind}` : null,
      index: i,
    });
  }).join('');
  return `<div class="overlay" data-action="close-overlay">
    <section class="overlay-panel" >
      <div class="overlay-head"><h3>${overlay.title}</h3>
        <span>${overlay.cards.length} cards</span>
        <button type="button" class="btn btn-small" data-action="close-overlay">Close · Esc</button></div>
      ${overlay.note ? `<p class="overlay-note">${overlay.note}</p>` : ''}
      <div class="overlay-cards">${cards || '<p class="overlay-note">Nothing here.</p>'}</div>
    </section>
  </div>`;
}

export function renderApp(state) {
  let screen = '';
  switch (state.screen) {
    case 'title': screen = titleScreen(state); break;
    case 'map': screen = mapScreen(state); break;
    case 'combat': screen = combatScreen(state); break;
    case 'reward': screen = rewardScreen(state); break;
    case 'shop': screen = shopScreen(state); break;
    case 'rest': screen = restScreen(state); break;
    case 'event': screen = eventScreen(state); break;
    case 'treasure': screen = treasureScreen(state); break;
    case 'victory':
    case 'defeat': screen = endScreen(state); break;
    default: screen = titleScreen(state);
  }
  return screen + overlayHtml(state);
}
