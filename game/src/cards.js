// Gloamwick card, relic and potion definitions.
// A card definition is data only: combat.js interprets the `fx` effect bag, so
// adding a card here (plus an `up` bag for its upgraded form) makes it playable,
// draftable in rewards and stockable in the shop with no other wiring.

export const RARITY_ORDER = { starter: 0, common: 1, uncommon: 2, rare: 3 };

// fx keys understood by combat.js:
//   dmg, hits, all (damage hits every enemy), block, draw, energy, heal,
//   weak, vuln, poison (applied to the target, or to all when `allStatus`),
//   strength, dex, thorns, regen, selfWeak, exhaust (card exhausts itself),
//   retain (card stays in hand at end of turn), power (a lasting flag id),
//   special (a named one-off resolved in combat.js)
export const CARD_DEFS = [
  // ---- starting deck -------------------------------------------------------
  { id: 'lantern-jab', name: 'Lantern Jab', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', icon: 'flame', hue: 24,
    text: 'Deal 6 damage.', fx: { dmg: 6 }, upText: 'Deal 9 damage.', up: { dmg: 9 } },
  { id: 'glass-guard', name: 'Glass Guard', cost: 1, type: 'skill', rarity: 'starter', target: 'self', icon: 'shield', hue: 190,
    text: 'Gain 5 Block.', fx: { block: 5 }, upText: 'Gain 8 Block.', up: { block: 8 } },
  { id: 'kindle', name: 'Kindle', cost: 0, type: 'skill', rarity: 'starter', target: 'self', icon: 'spark', hue: 42,
    text: 'Draw 2 cards. Exhaust.', fx: { draw: 2, exhaust: true }, upText: 'Draw 3 cards. Exhaust.', up: { draw: 3, exhaust: true } },
  { id: 'tallow-step', name: 'Tallow Step', cost: 1, type: 'skill', rarity: 'starter', target: 'self', icon: 'boot', hue: 160,
    text: 'Gain 4 Block. Draw 1 card.', fx: { block: 4, draw: 1 }, upText: 'Gain 7 Block. Draw 1 card.', up: { block: 7, draw: 1 } },

  // ---- common --------------------------------------------------------------
  { id: 'cinder-flick', name: 'Cinder Flick', cost: 0, type: 'attack', rarity: 'common', target: 'enemy', icon: 'spark', hue: 16,
    text: 'Deal 4 damage.', fx: { dmg: 4 }, upText: 'Deal 6 damage.', up: { dmg: 6 } },
  { id: 'twin-sparks', name: 'Twin Sparks', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'twin', hue: 30,
    text: 'Deal 4 damage twice.', fx: { dmg: 4, hits: 2 }, upText: 'Deal 5 damage twice.', up: { dmg: 5, hits: 2 } },
  { id: 'soot-veil', name: 'Soot Veil', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: 'veil', hue: 230,
    text: 'Gain 8 Block.', fx: { block: 8 }, upText: 'Gain 11 Block.', up: { block: 11 } },
  { id: 'wick-trim', name: 'Wick Trim', cost: 0, type: 'skill', rarity: 'common', target: 'self', icon: 'scissors', hue: 90,
    text: 'Draw 2 cards. Exhaust.', fx: { draw: 2, exhaust: true }, upText: 'Draw 2 cards.', up: { draw: 2 } },
  { id: 'ember-toss', name: 'Ember Toss', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'ember', hue: 8,
    text: 'Deal 7 damage. Apply 1 Weak.', fx: { dmg: 7, weak: 1 }, upText: 'Deal 9 damage. Apply 2 Weak.', up: { dmg: 9, weak: 2 } },
  { id: 'mirror-shard', name: 'Mirror Shard', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'shard', hue: 200,
    text: 'Deal 5 damage. Gain 4 Block.', fx: { dmg: 5, block: 4 }, upText: 'Deal 7 damage. Gain 6 Block.', up: { dmg: 7, block: 6 } },
  { id: 'oil-slick', name: 'Oil Slick', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', icon: 'drop', hue: 55,
    text: 'Apply 2 Vulnerable.', fx: { vuln: 2 }, upText: 'Apply 3 Vulnerable.', up: { vuln: 3 } },
  { id: 'ash-breath', name: 'Ash Breath', cost: 1, type: 'attack', rarity: 'common', target: 'all', icon: 'cloud', hue: 210,
    text: 'Deal 5 damage to ALL enemies.', fx: { dmg: 5, all: true }, upText: 'Deal 7 damage to ALL enemies.', up: { dmg: 7, all: true } },
  { id: 'steady-flame', name: 'Steady Flame', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: 'flame', hue: 36,
    text: 'Retain. Gain 7 Block.', fx: { block: 7, retain: true }, upText: 'Retain. Gain 10 Block.', up: { block: 10, retain: true } },
  { id: 'pocket-bellows', name: 'Pocket Bellows', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: 'bellows', hue: 28,
    text: 'Gain 2 Energy. Exhaust.', fx: { energy: 2, exhaust: true }, upText: 'Gain 2 Energy. Draw 1. Exhaust.', up: { energy: 2, draw: 1, exhaust: true } },
  { id: 'wax-dart', name: 'Wax Dart', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'dart', hue: 120,
    text: 'Deal 3 damage. Apply 3 Poison.', fx: { dmg: 3, poison: 3 }, upText: 'Deal 4 damage. Apply 4 Poison.', up: { dmg: 4, poison: 4 } },
  { id: 'brass-knuckle', name: 'Brass Knuckle', cost: 2, type: 'attack', rarity: 'common', target: 'enemy', icon: 'fist', hue: 44,
    text: 'Deal 13 damage.', fx: { dmg: 13 }, upText: 'Deal 17 damage.', up: { dmg: 17 } },
  { id: 'second-wind', name: 'Second Wind', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: 'wind', hue: 175,
    text: 'Gain 5 Block. Draw 2 cards.', fx: { block: 5, draw: 2 }, upText: 'Gain 8 Block. Draw 2 cards.', up: { block: 8, draw: 2 } },
  { id: 'guttering', name: 'Guttering', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'wave', hue: 265,
    text: 'Deal 6 damage. Apply 1 Vulnerable.', fx: { dmg: 6, vuln: 1 }, upText: 'Deal 8 damage. Apply 2 Vulnerable.', up: { dmg: 8, vuln: 2 } },

  // ---- uncommon ------------------------------------------------------------
  { id: 'prism-lance', name: 'Prism Lance', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'lance', hue: 285,
    text: 'Deal 14 damage. Apply 1 Vulnerable.', fx: { dmg: 14, vuln: 1 }, upText: 'Deal 18 damage. Apply 2 Vulnerable.', up: { dmg: 18, vuln: 2 } },
  { id: 'spark-storm', name: 'Spark Storm', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', icon: 'storm', hue: 48,
    text: 'Deal 8 damage to ALL enemies.', fx: { dmg: 8, all: true }, upText: 'Deal 11 damage to ALL enemies.', up: { dmg: 11, all: true } },
  { id: 'second-dawn', name: 'Second Dawn', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'sun', hue: 40,
    text: 'Heal 7 HP. Gain 6 Block. Exhaust.', fx: { heal: 7, block: 6, exhaust: true }, upText: 'Heal 10 HP. Gain 8 Block. Exhaust.', up: { heal: 10, block: 8, exhaust: true } },
  { id: 'brass-ribs', name: 'Brass Ribs', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', icon: 'ribs', hue: 38,
    text: 'Gain 3 Thorns.', fx: { thorns: 3 }, upText: 'Gain 4 Thorns.', up: { thorns: 4 } },
  { id: 'deep-breath', name: 'Deep Breath', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'wave', hue: 185,
    text: 'Gain 10 Block. Draw 1 card.', fx: { block: 10, draw: 1 }, upText: 'Gain 13 Block. Draw 1 card.', up: { block: 13, draw: 1 } },
  { id: 'venom-wick', name: 'Venom Wick', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', icon: 'drop', hue: 130,
    text: 'Your attacks apply 1 Poison.', fx: { power: 'venomWick' }, upText: 'Your attacks apply 2 Poison.', up: { power: 'venomWick2' } },
  { id: 'iron-wick', name: 'Iron Wick', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', icon: 'anvil', hue: 20,
    text: 'Gain 2 Strength.', fx: { strength: 2 }, upText: 'Gain 3 Strength.', up: { strength: 3 } },
  { id: 'fragile-sun', name: 'Fragile Sun', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'sun', hue: 52,
    text: 'Deal 20 damage. Gain 1 Weak.', fx: { dmg: 20, selfWeak: 1 }, upText: 'Deal 26 damage. Gain 1 Weak.', up: { dmg: 26, selfWeak: 1 } },
  { id: 'echo-chime', name: 'Echo Chime', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'bell', hue: 200,
    text: 'Draw 2 cards. Gain 1 Energy. Exhaust.', fx: { draw: 2, energy: 1, exhaust: true }, upText: 'Draw 3 cards. Gain 1 Energy. Exhaust.', up: { draw: 3, energy: 1, exhaust: true } },
  { id: 'siphon-flame', name: 'Siphon Flame', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'siphon', hue: 350,
    text: 'Deal 8 damage. Heal 3 HP.', fx: { dmg: 8, heal: 3 }, upText: 'Deal 11 damage. Heal 4 HP.', up: { dmg: 11, heal: 4 } },
  { id: 'frosted-pane', name: 'Frosted Pane', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'pane', hue: 195,
    text: 'Gain 8 Block. Apply 1 Weak to ALL enemies.', fx: { block: 8, weak: 1, allStatus: true }, upText: 'Gain 11 Block. Apply 2 Weak to ALL enemies.', up: { block: 11, weak: 2, allStatus: true } },
  { id: 'arc-thread', name: 'Arc Thread', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'arc', hue: 55,
    text: 'Deal 7 damage. Arcs 5 damage to another enemy.', fx: { dmg: 7, special: 'arc5' }, upText: 'Deal 9 damage. Arcs 7 damage to another enemy.', up: { dmg: 9, special: 'arc7' } },
  { id: 'moth-lantern', name: 'Moth Lantern', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', icon: 'moth', hue: 300,
    text: 'At the start of your turn, gain 3 Block.', fx: { power: 'mothLantern' }, upText: 'At the start of your turn, gain 5 Block.', up: { power: 'mothLantern2' } },
  { id: 'toxic-bloom', name: 'Toxic Bloom', cost: 1, type: 'skill', rarity: 'uncommon', target: 'enemy', icon: 'bloom', hue: 140,
    text: 'Apply 5 Poison.', fx: { poison: 5 }, upText: 'Apply 7 Poison.', up: { poison: 7 } },
  { id: 'counterweight', name: 'Counterweight', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'scale', hue: 215,
    text: 'Gain 6 Block. Gain 1 Dexterity.', fx: { block: 6, dex: 1 }, upText: 'Gain 9 Block. Gain 1 Dexterity.', up: { block: 9, dex: 1 } },
  { id: 'flurry-of-wicks', name: 'Flurry of Wicks', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'flurry', hue: 32,
    text: 'Deal 3 damage 3 times.', fx: { dmg: 3, hits: 3 }, upText: 'Deal 4 damage 3 times.', up: { dmg: 4, hits: 3 } },

  // ---- rare ----------------------------------------------------------------
  { id: 'sun-in-a-jar', name: 'Sun in a Jar', cost: 3, type: 'attack', rarity: 'rare', target: 'all', icon: 'jar', hue: 46,
    text: 'Deal 18 damage to ALL enemies. Exhaust.', fx: { dmg: 18, all: true, exhaust: true }, upText: 'Deal 24 damage to ALL enemies. Exhaust.', up: { dmg: 24, all: true, exhaust: true } },
  { id: 'eternal-flame', name: 'Eternal Flame', cost: 2, type: 'power', rarity: 'rare', target: 'self', icon: 'eternal', hue: 26,
    text: 'Gain 1 extra Energy each turn.', fx: { power: 'eternalFlame' }, upText: 'Gain 1 extra Energy each turn. Draw 1 more card.', up: { power: 'eternalFlame2' } },
  { id: 'phoenix-ledger', name: 'Phoenix Ledger', cost: 2, type: 'power', rarity: 'rare', target: 'self', icon: 'ledger', hue: 14,
    text: 'Gain 3 Regeneration.', fx: { regen: 3 }, upText: 'Gain 4 Regeneration.', up: { regen: 4 } },
  { id: 'glass-cathedral', name: 'Glass Cathedral', cost: 2, type: 'skill', rarity: 'rare', target: 'self', icon: 'cathedral', hue: 205,
    text: 'Gain 18 Block.', fx: { block: 18 }, upText: 'Gain 24 Block.', up: { block: 24 } },
  { id: 'executioners-wick', name: "Executioner's Wick", cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', icon: 'blade', hue: 355,
    text: 'Deal 12 damage. Double against Vulnerable enemies.', fx: { dmg: 12, special: 'execute' }, upText: 'Deal 16 damage. Double against Vulnerable enemies.', up: { dmg: 16, special: 'execute' } },
  { id: 'bottled-hour', name: 'Bottled Hour', cost: 0, type: 'skill', rarity: 'rare', target: 'self', icon: 'hourglass', hue: 270,
    text: 'Gain 2 Energy. Draw 2 cards. Exhaust.', fx: { energy: 2, draw: 2, exhaust: true }, upText: 'Gain 2 Energy. Draw 3 cards. Exhaust.', up: { energy: 2, draw: 3, exhaust: true } },
  { id: 'moth-swarm', name: 'Moth Swarm', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', icon: 'moth', hue: 315,
    text: 'Deal 3 damage 4 times. Apply 2 Poison.', fx: { dmg: 3, hits: 4, poison: 2 }, upText: 'Deal 4 damage 4 times. Apply 3 Poison.', up: { dmg: 4, hits: 4, poison: 3 } },
  { id: 'last-light', name: 'Last Light', cost: 1, type: 'skill', rarity: 'rare', target: 'self', icon: 'candle', hue: 40,
    text: 'Gain Block equal to half your missing HP.', fx: { special: 'lastLight' }, upText: 'Gain Block equal to your missing HP.', up: { special: 'lastLightUp' } },
  { id: 'alchemists-bell', name: "Alchemist's Bell", cost: 1, type: 'skill', rarity: 'rare', target: 'enemy', icon: 'bell', hue: 150,
    text: "Double the target's Poison.", fx: { special: 'doublePoison' }, upText: "Triple the target's Poison.", up: { special: 'triplePoison' } },
  { id: 'mirror-double', name: 'Mirror Double', cost: 2, type: 'power', rarity: 'rare', target: 'self', icon: 'mirror', hue: 190,
    text: 'Your first Attack each turn is played twice.', fx: { power: 'mirrorDouble' }, upText: 'Your first Attack each turn is played twice. Gain 1 Strength.', up: { power: 'mirrorDouble', strength: 1 } },
  { id: 'grand-illumination', name: 'Grand Illumination', cost: 2, type: 'skill', rarity: 'rare', target: 'self', icon: 'rays', hue: 50,
    text: 'Apply 2 Weak and 2 Vulnerable to ALL enemies. Draw 1.', fx: { weak: 2, vuln: 2, allStatus: true, draw: 1 }, upText: 'Apply 3 Weak and 3 Vulnerable to ALL enemies. Draw 1.', up: { weak: 3, vuln: 3, allStatus: true, draw: 1 } },
  { id: 'heart-of-the-house', name: 'Heart of the House', cost: 3, type: 'attack', rarity: 'rare', target: 'enemy', icon: 'heart', hue: 340,
    text: 'Deal 28 damage. Heal 6 HP.', fx: { dmg: 28, heal: 6 }, upText: 'Deal 36 damage. Heal 8 HP.', up: { dmg: 36, heal: 8 } },
];

const BY_ID = new Map(CARD_DEFS.map((c) => [c.id, c]));
let uidCounter = 1;

// A card instance in a deck/hand: definition id + upgrade flag + unique id.
export function makeCard(id, upgraded = false) {
  return { uid: uidCounter++, id, upgraded: Boolean(upgraded) };
}

export function cardDef(card) {
  return BY_ID.get(card.id);
}

// The resolved view of a card instance: upgraded numbers and text folded in.
export function cardView(card) {
  const def = BY_ID.get(card.id);
  const fx = card.upgraded && def.up ? def.up : def.fx;
  return {
    ...def,
    fx,
    name: def.name + (card.upgraded ? '+' : ''),
    text: card.upgraded && def.upText ? def.upText : def.text,
    upgraded: card.upgraded,
    uid: card.uid,
  };
}

export function starterDeck() {
  const ids = [
    'lantern-jab', 'lantern-jab', 'lantern-jab', 'lantern-jab',
    'glass-guard', 'glass-guard', 'glass-guard', 'glass-guard',
    'kindle', 'tallow-step',
  ];
  return ids.map((id) => makeCard(id));
}

// Draftable pool weighted by rarity; `luck` nudges rare odds (elite/boss rewards).
export function draftChoices(rng, count, luck = 0) {
  const pool = CARD_DEFS.filter((c) => c.rarity !== 'starter');
  const picks = [];
  let guard = 0;
  while (picks.length < count && guard++ < 200) {
    const roll = rng();
    const rarity = roll < 0.06 + luck ? 'rare' : roll < 0.42 + luck ? 'uncommon' : 'common';
    const tier = pool.filter((c) => c.rarity === rarity);
    const pick = tier[Math.floor(rng() * tier.length)];
    if (!picks.some((p) => p.id === pick.id)) picks.push(pick);
  }
  return picks;
}

export const RELICS = [
  { id: 'cracked-bell', name: 'Cracked Bell', icon: 'bell', hue: 44, text: 'Start each combat with 6 Block.' },
  { id: 'ember-heart', name: 'Ember Heart', icon: 'heart', hue: 12, text: '+10 Max HP. Heal 10 now.' },
  { id: 'brass-key', name: 'Brass Key', icon: 'key', hue: 42, text: 'Gain 1 Energy on your first turn of each combat.' },
  { id: 'moth-compass', name: 'Moth Compass', icon: 'compass', hue: 300, text: 'Draw 1 extra card on your first turn of each combat.' },
  { id: 'wax-seal', name: 'Wax Seal', icon: 'seal', hue: 350, text: 'Heal 4 HP after each combat.' },
  { id: 'gilded-ledger', name: 'Gilded Ledger', icon: 'ledger', hue: 48, text: 'Gain 40% more gold from combat.' },
  { id: 'iron-sconce', name: 'Iron Sconce', icon: 'sconce', hue: 24, text: 'Start each combat with 1 Strength.' },
  { id: 'thorn-crown', name: 'Thorn Crown', icon: 'crown', hue: 130, text: 'Gain 2 Thorns in every combat.' },
  { id: 'hagglers-coin', name: "Haggler's Coin", icon: 'coin', hue: 52, text: 'Shop prices are 25% lower.' },
  { id: 'anchor-stone', name: 'Anchor Stone', icon: 'anchor', hue: 210, text: 'Keep half your Block between turns.' },
  { id: 'venom-vial', name: 'Venom Vial', icon: 'drop', hue: 140, text: 'Your Poison deals 1 extra damage per tick.' },
  { id: 'second-shadow', name: 'Second Shadow', icon: 'shadow', hue: 260, text: 'Card rewards offer 4 choices instead of 3.' },
  { id: 'pilgrims-boots', name: "Pilgrim's Boots", icon: 'boot', hue: 90, text: 'Resting heals 50% of Max HP instead of 30%.' },
  { id: 'glass-eye', name: 'Glass Eye', icon: 'eye', hue: 195, text: 'Start each combat with 1 Dexterity.' },
];

export function relicById(id) {
  return RELICS.find((r) => r.id === id);
}

export function randomRelic(rng, ownedIds) {
  const pool = RELICS.filter((r) => !ownedIds.includes(r.id));
  if (!pool.length) return null;
  return pool[Math.floor(rng() * pool.length)];
}

export const POTIONS = [
  { id: 'ember-draught', name: 'Ember Draught', icon: 'flask', hue: 18, text: 'Deal 12 damage to ALL enemies.' },
  { id: 'mending-oil', name: 'Mending Oil', icon: 'flask', hue: 140, text: 'Heal 12 HP.' },
  { id: 'quicksilver', name: 'Quicksilver', icon: 'flask', hue: 210, text: 'Gain 2 Energy and draw 2 cards.' },
  { id: 'stone-skin', name: 'Stone Skin', icon: 'flask', hue: 40, text: 'Gain 12 Block and 1 Strength.' },
];

export function potionById(id) {
  return POTIONS.find((p) => p.id === id);
}

export function randomPotion(rng) {
  return POTIONS[Math.floor(rng() * POTIONS.length)];
}

export function cardPrice(def, rng, discount) {
  const base = def.rarity === 'rare' ? 150 : def.rarity === 'uncommon' ? 82 : 48;
  return Math.round((base + rng() * 24 - 8) * (discount ? 0.75 : 1));
}
