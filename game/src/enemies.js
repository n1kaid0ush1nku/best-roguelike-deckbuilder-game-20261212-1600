// Gloamwick bestiary: every creature that haunts the drowned house, its body
// plan (drawn as inline SVG by render.js), hit points and move list.
// A move is one telegraphed intent: the player always sees what comes next.

export const ENEMY_DEFS = [
  { id: 'soot-imp', name: 'Soot Imp', shape: 'imp', hue: 262, hp: [18, 24], tier: 1,
    moves: [
      { kind: 'attack', dmg: 6, label: 'Scratch' },
      { kind: 'attack', dmg: 4, hits: 2, label: 'Double Swipe' },
      { kind: 'buff', strength: 2, label: 'Stoke' },
    ] },
  { id: 'wax-hound', name: 'Wax Hound', shape: 'hound', hue: 36, hp: [24, 30], tier: 1,
    moves: [
      { kind: 'attack', dmg: 8, label: 'Melted Bite' },
      { kind: 'attack', dmg: 5, label: 'Snap', weak: 1 },
      { kind: 'block', block: 8, label: 'Harden' },
    ] },
  { id: 'gloam-bat', name: 'Gloam Bat', shape: 'bat', hue: 265, hp: [15, 20], tier: 1,
    moves: [
      { kind: 'attack', dmg: 5, label: 'Dive' },
      { kind: 'debuff', weak: 2, label: 'Shriek' },
      { kind: 'attack', dmg: 3, hits: 3, label: 'Flurry' },
    ] },
  { id: 'brass-mite', name: 'Brass Mite', shape: 'mite', hue: 44, hp: [20, 26], tier: 1,
    moves: [
      { kind: 'attack', dmg: 7, label: 'Pinch' },
      { kind: 'block', block: 10, label: 'Shell Up' },
      { kind: 'buff', strength: 1, block: 5, label: 'Wind Up' },
    ] },
  { id: 'drowned-archivist', name: 'Drowned Archivist', shape: 'archivist', hue: 195, hp: [32, 40], tier: 2,
    moves: [
      { kind: 'attack', dmg: 9, label: 'Ink Lash' },
      { kind: 'debuff', vuln: 2, label: 'Catalogue You' },
      { kind: 'attack', dmg: 6, label: 'Paper Cut', weak: 1 },
      { kind: 'block', block: 12, label: 'Book Wall' },
    ] },
  { id: 'candle-knight', name: 'Candle Knight', shape: 'knight', hue: 212, hp: [42, 50], tier: 2,
    moves: [
      { kind: 'attack', dmg: 11, label: 'Wax Lance' },
      { kind: 'block', block: 14, label: 'Raise Shield' },
      { kind: 'attack', dmg: 7, hits: 2, label: 'Twin Stabs' },
      { kind: 'buff', strength: 2, label: 'Relight' },
    ] },
  { id: 'ink-serpent', name: 'Ink Serpent', shape: 'serpent', hue: 230, hp: [34, 42], tier: 2,
    moves: [
      { kind: 'attack', dmg: 8, label: 'Coil Strike', poison: 2 },
      { kind: 'debuff', poison: 3, label: 'Spit Ink' },
      { kind: 'attack', dmg: 12, label: 'Crush' },
    ] },
  { id: 'paper-golem', name: 'Paper Golem', shape: 'golem', hue: 48, hp: [52, 62], tier: 2,
    moves: [
      { kind: 'attack', dmg: 13, label: 'Slam' },
      { kind: 'block', block: 16, label: 'Fold' },
      { kind: 'debuff', weak: 2, label: 'Dust Cloud' },
    ] },
  { id: 'mirror-wraith', name: 'Mirror Wraith', shape: 'wraith', hue: 190, hp: [36, 44], tier: 3,
    moves: [
      { kind: 'attack', dmg: 10, label: 'Shard Volley', hits: 2 },
      { kind: 'debuff', vuln: 2, weak: 1, label: 'Show Your End' },
      { kind: 'buff', strength: 3, label: 'Polish' },
      { kind: 'attack', dmg: 16, label: 'Shatter' },
    ] },
  { id: 'bell-witch', name: 'Bell Witch', shape: 'witch', hue: 300, hp: [44, 52], tier: 3,
    moves: [
      { kind: 'attack', dmg: 9, label: 'Toll', weak: 1 },
      { kind: 'debuff', vuln: 2, label: 'Funeral Peal' },
      { kind: 'attack', dmg: 6, hits: 3, label: 'Chime Storm' },
      { kind: 'block', block: 12, label: 'Veil of Sound' },
    ] },
  { id: 'furnace-brute', name: 'Furnace Brute', shape: 'brute', hue: 12, hp: [64, 76], tier: 3,
    moves: [
      { kind: 'attack', dmg: 16, label: 'Furnace Fist' },
      { kind: 'buff', strength: 3, label: 'Stoke the Fire' },
      { kind: 'attack', dmg: 9, hits: 2, label: 'Ember Fists' },
      { kind: 'block', block: 15, label: 'Iron Door' },
    ] },
  { id: 'moth-herald', name: 'Moth Herald', shape: 'moth', hue: 320, hp: [40, 48], tier: 3,
    moves: [
      { kind: 'attack', dmg: 8, label: 'Wing Beat', poison: 2 },
      { kind: 'debuff', weak: 2, vuln: 1, label: 'Dust of Omens' },
      { kind: 'attack', dmg: 14, label: 'Herald’s Dive' },
    ] },

  // ---- elites --------------------------------------------------------------
  { id: 'rust-colossus', name: 'Rust Colossus', shape: 'colossus', hue: 20, hp: [88, 98], tier: 4, elite: true,
    moves: [
      { kind: 'attack', dmg: 18, label: 'Rustfall Slam' },
      { kind: 'block', block: 22, label: 'Plate Shift' },
      { kind: 'attack', dmg: 10, hits: 2, label: 'Gear Grind' },
      { kind: 'buff', strength: 3, label: 'Pressure Builds' },
    ] },
  { id: 'widow-of-wicks', name: 'Widow of Wicks', shape: 'widow', hue: 275, hp: [74, 84], tier: 4, elite: true,
    moves: [
      { kind: 'attack', dmg: 12, label: 'Snuff', weak: 2 },
      { kind: 'debuff', poison: 4, vuln: 1, label: 'Black Wax' },
      { kind: 'attack', dmg: 7, hits: 3, label: 'Needle Hands' },
      { kind: 'block', block: 16, label: 'Mourning Veil' },
    ] },
  { id: 'choir-of-bells', name: 'Choir of Bells', shape: 'choir', hue: 200, hp: [80, 90], tier: 4, elite: true,
    moves: [
      { kind: 'attack', dmg: 8, hits: 3, label: 'Triple Toll' },
      { kind: 'debuff', vuln: 2, weak: 2, label: 'Dirge' },
      { kind: 'attack', dmg: 20, label: 'Final Peal' },
      { kind: 'buff', strength: 2, block: 10, label: 'Resonance' },
    ] },

  // ---- bosses --------------------------------------------------------------
  { id: 'hollow-lamplighter', name: 'The Hollow Lamplighter', shape: 'lamplighter', hue: 268, hp: [178, 178], tier: 5, boss: true,
    moves: [
      { kind: 'attack', dmg: 17, label: 'Extinguish' },
      { kind: 'attack', dmg: 8, hits: 3, label: 'Lantern Barrage' },
      { kind: 'debuff', weak: 2, vuln: 2, label: 'Darken the Room' },
      { kind: 'buff', strength: 3, block: 18, label: 'Gather the Dark' },
      { kind: 'attack', dmg: 26, label: 'Last Light, Stolen' },
    ] },
  { id: 'mother-of-moths', name: 'Mother of Moths', shape: 'mother', hue: 315, hp: [166, 166], tier: 5, boss: true,
    moves: [
      { kind: 'attack', dmg: 10, hits: 2, label: 'Wingbeat', poison: 2 },
      { kind: 'debuff', poison: 5, weak: 1, label: 'Spore Veil' },
      { kind: 'attack', dmg: 22, label: 'Devour the Flame' },
      { kind: 'block', block: 24, label: 'Cocoon' },
      { kind: 'buff', strength: 3, label: 'Brood Stirs' },
    ] },
];

const BY_ID = new Map(ENEMY_DEFS.map((e) => [e.id, e]));
let enemyUid = 1;

export function enemyDef(id) {
  return BY_ID.get(id);
}

// Spawn a combat-ready enemy. `scale` grows hp/damage as the run climbs so the
// same creature on floor 12 is not the pushover it was on floor 2.
export function makeEnemy(id, rng, scale = 0) {
  const def = BY_ID.get(id);
  const base = def.hp[0] + Math.floor(rng() * (def.hp[1] - def.hp[0] + 1));
  const hp = Math.round(base * (1 + scale * 0.045));
  return {
    uid: enemyUid++,
    id: def.id,
    name: def.name,
    shape: def.shape,
    hue: def.hue,
    elite: Boolean(def.elite),
    boss: Boolean(def.boss),
    hp,
    maxHp: hp,
    block: 0,
    strength: 0,
    weak: 0,
    vuln: 0,
    poison: 0,
    intent: null,
    lastMove: -1,
    moveScale: scale,
    flash: 0,
  };
}

// Pick the next telegraphed move: weighted random, never the same move three
// times running, bosses lean into their big hit when hurt.
export function chooseIntent(enemy, rng) {
  const def = BY_ID.get(enemy.id);
  const moves = def.moves;
  let idx = Math.floor(rng() * moves.length);
  if (idx === enemy.lastMove && moves.length > 1 && rng() < 0.75) {
    idx = (idx + 1 + Math.floor(rng() * (moves.length - 1))) % moves.length;
  }
  if (enemy.boss && enemy.hp < enemy.maxHp * 0.4 && rng() < 0.45) {
    const big = moves.reduce((best, m, i) => ((m.dmg || 0) > (moves[best].dmg || 0) ? i : best), 0);
    idx = big;
  }
  enemy.lastMove = idx;
  const move = { ...moves[idx] };
  if (move.dmg) move.dmg += Math.floor(enemy.moveScale * 0.3);
  if (move.block) move.block += Math.floor(enemy.moveScale * 0.5);
  enemy.intent = move;
  return move;
}

// Encounter tables by depth: which packs can ambush you on a given floor.
export function encounterFor(floor, kind, rng) {
  const scale = Math.max(0, floor - 1);
  const pick = (ids) => ids[Math.floor(rng() * ids.length)];
  if (kind === 'boss') return [makeEnemy(pick(['hollow-lamplighter', 'mother-of-moths']), rng, 2)];
  if (kind === 'elite') {
    const elite = pick(['rust-colossus', 'widow-of-wicks', 'choir-of-bells']);
    const pack = [makeEnemy(elite, rng, scale)];
    if (floor >= 9 && rng() < 0.6) pack.push(makeEnemy(pick(['gloam-bat', 'brass-mite', 'moth-herald']), rng, scale));
    return pack;
  }
  const early = [
    ['soot-imp'], ['wax-hound'], ['gloam-bat', 'gloam-bat'], ['brass-mite'],
    ['soot-imp', 'gloam-bat'], ['wax-hound', 'soot-imp'],
  ];
  const mid = [
    ['drowned-archivist'], ['candle-knight'], ['ink-serpent'], ['paper-golem'],
    ['soot-imp', 'soot-imp', 'gloam-bat'], ['wax-hound', 'brass-mite'],
    ['drowned-archivist', 'gloam-bat'], ['candle-knight', 'brass-mite'],
  ];
  const late = [
    ['mirror-wraith'], ['bell-witch'], ['furnace-brute'], ['moth-herald'],
    ['mirror-wraith', 'gloam-bat'], ['bell-witch', 'soot-imp'],
    ['ink-serpent', 'ink-serpent'], ['paper-golem', 'moth-herald'],
    ['furnace-brute', 'brass-mite'], ['candle-knight', 'bell-witch'],
  ];
  const table = floor <= 4 ? early : floor <= 9 ? mid : late;
  return pick(table).map((id) => makeEnemy(id, rng, scale));
}

// The intent chip the player reads before committing: icon kind + headline
// number (damage total, block, or the status it threatens).
export function intentSummary(enemy) {
  const m = enemy.intent;
  if (!m) return { icon: 'unknown', big: '?', small: '' };
  if (m.kind === 'attack') {
    const per = Math.max(0, Math.floor((m.dmg + enemy.strength) * (enemy.weak > 0 ? 0.75 : 1)));
    return {
      icon: 'sword',
      big: m.hits > 1 ? `${per}×${m.hits}` : `${per}`,
      small: m.weak ? `+${m.weak} Weak` : m.poison ? `+${m.poison} Poison` : m.label,
    };
  }
  if (m.kind === 'block') return { icon: 'shield', big: `${m.block}`, small: m.label };
  if (m.kind === 'buff') return { icon: 'buff', big: m.strength ? `+${m.strength}` : '', small: m.label };
  const bits = [];
  if (m.weak) bits.push(`${m.weak} Weak`);
  if (m.vuln) bits.push(`${m.vuln} Vuln`);
  if (m.poison) bits.push(`${m.poison} Poison`);
  return { icon: 'hex', big: bits.join(' · ') || m.label, small: m.label };
}
