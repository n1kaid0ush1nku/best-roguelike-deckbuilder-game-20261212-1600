// Gloamwick — entry point and run orchestration.
// Owns the game state, routes between map / combat / reward / shop / rest /
// event screens, translates combat events into floating numbers and sound,
// and handles mouse + keyboard input. Rules live in combat.js, data in
// cards.js and enemies.js, the map in map.js, markup in render.js.

import {
  makeCard, cardView, starterDeck, draftChoices, randomRelic, randomPotion,
  cardPrice, relicById,
} from './cards.js';
import { makeEnemy } from './enemies.js';
import { generateMap, makeRng, nodeById, shuffle } from './map.js';
import {
  newCombat, startPlayerTurn, playCard, endTurnAndEnemyPhase, usePotion, hasRelic,
} from './combat.js';
import { encounterFor } from './enemies.js';
import { renderApp } from './render.js';
import { sfx, setMuted } from './audio.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
let rng = makeRng(1);
let userInteracted = false;
let fxCounter = 1;

const state = {
  screen: 'title',
  run: null,
  combat: null,
  combatKind: 'combat',
  reward: null,
  shop: null,
  event: null,
  overlay: null,
  fx: [],
  shake: false,
  busy: false,
  muted: false,
};

function render() {
  app.innerHTML = renderApp(state);
}

// ---- run lifecycle ---------------------------------------------------------

function newRun(seed) {
  rng = makeRng(seed);
  state.run = {
    seed,
    hp: 72,
    maxHp: 72,
    gold: 99,
    deck: starterDeck(),
    relics: [],
    potions: [randomPotion(rng).id],
    floor: 0,
    map: generateMap(rng),
    currentNodeId: null,
    kills: 0,
    removeCount: 0,
  };
  state.combat = null;
  state.reward = null;
  state.shop = null;
  state.event = null;
  state.overlay = null;
  state.fx = [];
  state.busy = false;
}

function grantRelic(id) {
  const run = state.run;
  if (!id || run.relics.includes(id)) return;
  run.relics.push(id);
  if (id === 'ember-heart') {
    run.maxHp += 10;
    run.hp = Math.min(run.maxHp, run.hp + 10);
  }
}

function heal(amount) {
  const run = state.run;
  run.hp = Math.min(run.maxHp, run.hp + amount);
}

// ---- combat event presentation ----------------------------------------------

function applyEvents(events) {
  state.fx = [];
  state.shake = false;
  for (const event of events) {
    if (event.type === 'log' && state.combat) {
      state.combat.log.push(event.text);
      if (state.combat.log.length > 40) state.combat.log.shift();
    } else if (event.type === 'floater') {
      state.fx.push({ ...event, id: fxCounter++, xoff: (rng() - 0.5) * 4 });
    } else if (event.type === 'shake') {
      state.shake = true;
    } else if (event.type === 'sound' && userInteracted) {
      if (sfx[event.name]) sfx[event.name]();
    }
  }
  if (state.shake) {
    setTimeout(() => { state.shake = false; render(); }, 420);
  }
}

function startCombat(kind) {
  const run = state.run;
  state.combatKind = kind;
  state.combat = newCombat(run, encounterFor(run.floor, kind, rng), rng);
  const events = [];
  startPlayerTurn(run, state.combat, rng, events);
  applyEvents(events);
  state.screen = 'combat';
}

function afterCombat() {
  const run = state.run;
  const combat = state.combat;
  if (combat.over === 'defeat') {
    state.screen = 'defeat';
    render();
    return;
  }
  run.kills += combat.enemies.length;
  if (state.combatKind === 'boss') {
    state.screen = 'victory';
    render();
    return;
  }
  if (hasRelic(run, 'wax-seal')) heal(4);
  const elite = state.combatKind === 'elite';
  let gold = elite ? 65 + Math.floor(rng() * 35) : 14 + Math.floor(rng() * 18) + run.floor;
  if (hasRelic(run, 'gilded-ledger')) gold = Math.round(gold * 1.4);
  run.gold += gold;
  let relic = null;
  if (elite) {
    const found = randomRelic(rng, run.relics);
    if (found) { relic = found.id; grantRelic(relic); }
  }
  const potion = rng() < 0.35 ? randomPotion(rng).id : null;
  const choices = draftChoices(rng, hasRelic(run, 'second-shadow') ? 4 : 3, elite ? 0.1 : 0);
  state.reward = {
    title: elite ? `Elite felled — floor ${run.floor}` : `Room cleared — floor ${run.floor}`,
    gold,
    relic,
    potion,
    potionTaken: false,
    cards: choices.map((c) => c.id),
  };
  state.screen = 'reward';
  if (userInteracted) sfx.reward();
  render();
}

function checkCombatEnd() {
  if (!state.combat || !state.combat.over || state.busy) return false;
  state.busy = true;
  render();
  setTimeout(() => {
    state.busy = false;
    afterCombat();
  }, 1050);
  return true;
}

// ---- rooms -------------------------------------------------------------------

function openShop() {
  const run = state.run;
  const discount = hasRelic(run, 'hagglers-coin');
  const relicPool = [];
  for (let i = 0; i < 2; i++) {
    const found = randomRelic(rng, [...run.relics, ...relicPool.map((r) => r.id)]);
    if (found) relicPool.push({ id: found.id, price: Math.round((145 + rng() * 45) * (discount ? 0.75 : 1)), sold: false });
  }
  state.shop = {
    cards: draftChoices(rng, 5, 0.04).map((def) => ({ id: def.id, price: cardPrice(def, rng, discount), sold: false })),
    relics: relicPool,
    potions: [0, 1].map(() => ({ id: randomPotion(rng).id, price: discount ? 36 : 48, sold: false })),
    removePrice: Math.round((75 + run.removeCount * 25) * (discount ? 0.75 : 1)),
    removed: false,
  };
  state.screen = 'shop';
}

const EVENTS = [
  {
    id: 'flooded-library',
    title: 'The Flooded Library',
    body: 'Water laps at the shelves, black and perfectly still. A single tome floats open, '
      + 'its pages dry, its ink still wet. Something has been reading here, recently, and left in a hurry.',
    choices: [
      { label: 'Take the sodden tome', desc: 'Add a powerful card to your deck.' },
      { label: 'Drink from the still water', desc: 'Heal 14 HP. It tastes of candle smoke and rain.' },
      { label: 'Leave it be', desc: 'Some books are bait. Walk on.' },
    ],
    apply(choice, run) {
      if (choice === 0) {
        const card = draftChoices(rng, 1, 0.35)[0];
        run.deck.push(makeCard(card.id));
        return `The pages turn themselves once, politely, and stop. You have learned ${card.name}.`;
      }
      if (choice === 1) { heal(14); return 'Warmth spreads from your throat to your fingertips. The lantern burns a little brighter.'; }
      return 'Behind you, very quietly, a page turns.';
    },
  },
  {
    id: 'tall-mirror',
    title: 'The Tall Mirror',
    body: 'A mirror taller than the room, though the ceiling disagrees. Your reflection holds a lantern too — '
      + 'but its flame is blue, and it is smiling a half-second before you do.',
    choices: [
      { label: 'Trade reflections', desc: 'Upgrade a random card in your deck.' },
      { label: 'Reach through for the coins', desc: 'Gain 90 gold. Lose 6 HP to the glass.' },
      { label: 'Cover it with your cloak', desc: 'Leave, unreflected.' },
    ],
    apply(choice, run) {
      if (choice === 0) {
        const plain = run.deck.filter((c) => !c.upgraded);
        if (!plain.length) return 'Your reflection shrugs: there is nothing left to improve.';
        const card = plain[Math.floor(rng() * plain.length)];
        card.upgraded = true;
        return `Your reflection nods, satisfied. ${cardView(card).name} gleams sharper than before.`;
      }
      if (choice === 1) {
        run.gold += 90;
        run.hp = Math.max(1, run.hp - 6);
        return 'The coins are real. So are the cuts. Worth it, probably.';
      }
      return 'Under the cloak, something knocks twice, then stops.';
    },
  },
  {
    id: 'wax-shrine',
    title: 'Shrine of Melted Keepers',
    body: 'Dozens of candle-keepers, melted into one another, hands raised around a wick the size of a '
      + 'child. It is unlit. The whole shrine leans toward your lantern like a plant toward a window.',
    choices: [
      { label: 'Light the great wick', desc: 'Lose 8 HP to the flare. Gain a relic.' },
      { label: 'Leave an offering of gold', desc: 'Pay 50 gold. Heal 20 HP.' },
      { label: 'Bow and back away', desc: 'Respect is also a kind of currency.' },
    ],
    apply(choice, run) {
      if (choice === 0) {
        run.hp = Math.max(1, run.hp - 8);
        const found = randomRelic(rng, run.relics);
        if (!found) return 'The wick catches, sighs, and gives you nothing but light.';
        grantRelic(found.id);
        return `The flare takes its tithe of skin and hair — and leaves you the ${found.name}.`;
      }
      if (choice === 1) {
        if (run.gold < 50) return 'You count your coins twice. The shrine waits. You do not have 50 gold.';
        run.gold -= 50;
        heal(20);
        return 'The melted keepers seem, very slightly, to relax. So do you.';
      }
      return 'You bow. Somewhere in the wax, something bows back.';
    },
  },
  {
    id: 'moth-parliament',
    title: 'The Moth Parliament',
    body: 'Ten thousand moths hold session around a chandelier, debating in wingbeats. '
      + 'The Speaker, a moth the size of a cat, regards your lantern with professional interest.',
    choices: [
      { label: 'Pay the light-tax', desc: 'Pay 40 gold. Gain a potion and heal 8 HP.' },
      { label: 'Argue your case', desc: 'A coin-flip of rhetoric: gain a rare card, or lose 7 HP.' },
      { label: 'Douse your lantern and slip past', desc: 'Leave in the dark, unnoticed.' },
    ],
    apply(choice, run) {
      if (choice === 0) {
        if (run.gold < 40) return 'The Parliament is unmoved by your empty purse. You are escorted out by wings.';
        run.gold -= 40;
        heal(8);
        if (run.potions.length < 3) run.potions.push(randomPotion(rng).id);
        return 'Motion carried. The moths gift you a draught and a escort of soft grey wings.';
      }
      if (choice === 1) {
        if (rng() < 0.5) {
          const card = draftChoices(rng, 1, 0.6)[0];
          run.deck.push(makeCard(card.id));
          return `Your speech on the rights of flames brings the house down. You learn ${card.name}.`;
        }
        run.hp = Math.max(1, run.hp - 7);
        return 'The Speaker rules against you. The bailiffs have very small, very determined teeth.';
      }
      return 'In the dark you are just another shadow. The debate rages on without you.';
    },
  },
  {
    id: 'ghost-pedlar',
    title: 'The Ghost Pedlar',
    body: 'A pedlar made of lamplight and habit arranges invisible wares. “One memory,” she says, '
      + '“for one burden. I collect the second. You will not miss it. That is the point.”',
    choices: [
      { label: 'Sell a burden', desc: 'Remove a card from your deck, free of charge.' },
      { label: 'Sell a memory instead', desc: 'Gain 75 gold. Lose 4 Max HP.' },
      { label: 'Keep both', desc: 'Walk on, carrying everything.' },
    ],
    apply(choice, run) {
      if (choice === 0) return '__remove__';
      if (choice === 1) {
        run.gold += 75;
        run.maxHp = Math.max(10, run.maxHp - 4);
        run.hp = Math.min(run.hp, run.maxHp);
        return 'You cannot remember what you sold. The coins, at least, are heavy and real.';
      }
      return '“Everyone says that,” she says, “the first time.”';
    },
  },
];

function openEvent() {
  const def = EVENTS[Math.floor(rng() * EVENTS.length)];
  state.event = { ...def, resolved: null };
  state.screen = 'event';
}

function openTreasure() {
  const run = state.run;
  const gold = 40 + Math.floor(rng() * 40);
  run.gold += gold;
  const found = randomRelic(rng, run.relics);
  if (found) grantRelic(found.id);
  state.reward = { gold, relic: found ? found.id : null };
  state.screen = 'treasure';
  if (userInteracted) sfx.coin();
}

function enterNode(id) {
  const run = state.run;
  const node = nodeById(run.map, id);
  if (!node) return;
  node.visited = true;
  run.currentNodeId = id;
  run.floor = node.floor;
  if (userInteracted) sfx.click();
  if (node.kind === 'combat' || node.kind === 'elite' || node.kind === 'boss') startCombat(node.kind);
  else if (node.kind === 'shop') openShop();
  else if (node.kind === 'rest') state.screen = 'rest';
  else if (node.kind === 'event') openEvent();
  else if (node.kind === 'treasure') openTreasure();
  render();
}

// ---- overlays ------------------------------------------------------------------

function sortedDeck() {
  const order = { attack: 0, skill: 1, power: 2 };
  return [...state.run.deck].sort((a, b) => {
    const va = cardView(a);
    const vb = cardView(b);
    return order[va.type] - order[vb.type] || va.name.localeCompare(vb.name);
  });
}

function openOverlay(kind) {
  const run = state.run;
  if (kind === 'deck') {
    state.overlay = { kind: 'view', title: 'Your deck', cards: sortedDeck(), note: 'Every card you carry into the dark.' };
  } else if (kind === 'draw' || kind === 'discard' || kind === 'exhaust') {
    const pile = kind === 'draw' ? shuffle(rng, state.combat.drawPile)
      : kind === 'discard' ? state.combat.discardPile : state.combat.exhaustPile;
    const titles = { draw: 'Draw pile (shuffled)', discard: 'Discard pile', exhaust: 'Exhausted this combat' };
    state.overlay = { kind: 'view', title: titles[kind], cards: pile };
  } else if (kind === 'upgrade') {
    state.overlay = {
      kind: 'upgrade', title: 'Forge: choose a card to upgrade',
      cards: run.deck.filter((c) => !c.upgraded),
      note: 'Upgraded cards keep their cost and hit harder, block more, or draw deeper.',
    };
  } else if (kind === 'remove-shop' || kind === 'remove-event') {
    state.overlay = {
      kind: 'remove', title: 'Choose a card to remove forever',
      cards: sortedDeck(), after: kind === 'remove-shop' ? 'shop' : 'map',
      note: 'A lean deck draws its best cards more often.',
    };
  }
  render();
}

// ---- input ---------------------------------------------------------------------

function clickCard(index) {
  const combat = state.combat;
  if (!combat || state.busy || combat.over) return;
  const card = combat.hand[index];
  if (!card) return;
  const view = cardView(card);
  if (view.cost > combat.energy) {
    if (userInteracted) sfx.error();
    return;
  }
  if (view.target === 'enemy') {
    combat.selected = combat.selected === index ? -1 : index;
    if (userInteracted) sfx.select();
    render();
    return;
  }
  const events = [];
  playCard(state.run, combat, index, null, rng, events);
  applyEvents(events);
  if (!checkCombatEnd()) render();
}

function clickEnemy(uid) {
  const combat = state.combat;
  if (!combat || state.busy || combat.selected < 0) return;
  const events = [];
  playCard(state.run, combat, combat.selected, uid, rng, events);
  applyEvents(events);
  if (!checkCombatEnd()) render();
}

function endTurn() {
  const combat = state.combat;
  if (!combat || state.busy || combat.over) return;
  if (userInteracted) sfx.endTurn();
  const events = [];
  endTurnAndEnemyPhase(state.run, combat, rng, events);
  applyEvents(events);
  if (!checkCombatEnd()) render();
}

const actions = {
  'new-run': () => {
    const seed = params.has('seed') && state.screen !== 'title'
      ? Number(params.get('seed')) + Math.floor(Math.random() * 100000)
      : 1000 + Math.floor(Math.random() * 900000);
    newRun(seed);
    state.screen = 'map';
    if (userInteracted) sfx.reward();
    render();
  },
  'enter-node': (el) => enterNode(Number(el.dataset.index)),
  card: (el) => clickCard(Number(el.dataset.index)),
  'target-enemy': (el) => clickEnemy(Number(el.dataset.index)),
  'end-turn': () => endTurn(),
  potion: (el) => {
    const index = Number(el.dataset.index);
    const id = state.run.potions[index];
    if (!id || state.screen !== 'combat' || state.busy) return;
    state.run.potions.splice(index, 1);
    const events = [];
    usePotion(state.run, state.combat, id, rng, events);
    applyEvents(events);
    if (!checkCombatEnd()) render();
  },
  'view-deck': () => openOverlay('deck'),
  'view-pile': (el) => openOverlay(el.dataset.index),
  'close-overlay': () => { state.overlay = null; render(); },
  'overlay-upgrade': (el) => {
    const card = state.overlay.cards[Number(el.dataset.index)];
    if (card) card.upgraded = true;
    state.overlay = null;
    state.screen = 'map';
    if (userInteracted) sfx.playPower();
    render();
  },
  'overlay-remove': (el) => {
    const card = state.overlay.cards[Number(el.dataset.index)];
    const after = state.overlay.after;
    if (card) {
      const at = state.run.deck.findIndex((c) => c.uid === card.uid);
      if (at >= 0) state.run.deck.splice(at, 1);
    }
    if (after === 'shop') {
      state.run.gold -= state.shop.removePrice;
      state.shop.removed = true;
      state.run.removeCount++;
      state.screen = 'shop';
    } else {
      state.screen = 'map';
    }
    state.overlay = null;
    if (userInteracted) sfx.coin();
    render();
  },
  'take-card': (el) => {
    const id = state.reward.cards[Number(el.dataset.index)];
    if (id) state.run.deck.push(makeCard(id));
    state.screen = 'map';
    if (userInteracted) sfx.reward();
    render();
  },
  'skip-card': () => { state.screen = 'map'; render(); },
  'take-potion': () => {
    if (state.reward.potion && !state.reward.potionTaken && state.run.potions.length < 3) {
      state.run.potions.push(state.reward.potion);
      state.reward.potionTaken = true;
      if (userInteracted) sfx.coin();
    }
    render();
  },
  'buy-card': (el) => {
    const item = state.shop.cards[Number(el.dataset.index)];
    if (!item || item.sold || state.run.gold < item.price) return;
    state.run.gold -= item.price;
    item.sold = true;
    state.run.deck.push(makeCard(item.id));
    if (userInteracted) sfx.coin();
    render();
  },
  'buy-relic': (el) => {
    const item = state.shop.relics[Number(el.dataset.index)];
    if (!item || item.sold || state.run.gold < item.price) return;
    state.run.gold -= item.price;
    item.sold = true;
    grantRelic(item.id);
    if (userInteracted) sfx.coin();
    render();
  },
  'buy-potion': (el) => {
    const item = state.shop.potions[Number(el.dataset.index)];
    if (!item || item.sold || state.run.gold < item.price || state.run.potions.length >= 3) return;
    state.run.gold -= item.price;
    item.sold = true;
    state.run.potions.push(item.id);
    if (userInteracted) sfx.coin();
    render();
  },
  'buy-remove': () => openOverlay('remove-shop'),
  'leave-room': () => { state.screen = 'map'; render(); },
  'rest-heal': () => {
    const pct = hasRelic(state.run, 'pilgrims-boots') ? 0.5 : 0.3;
    heal(Math.floor(state.run.maxHp * pct));
    state.screen = 'map';
    if (userInteracted) sfx.heal();
    render();
  },
  'rest-upgrade': () => openOverlay('upgrade'),
  'event-choice': (el) => {
    const choice = Number(el.dataset.index);
    const result = state.event.apply(choice, state.run);
    if (result === '__remove__') {
      openOverlay('remove-event');
      return;
    }
    state.event.resolved = result;
    if (userInteracted) sfx.reward();
    render();
  },
  mute: () => {
    state.muted = !state.muted;
    setMuted(state.muted);
    render();
  },
};

app.addEventListener('click', (event) => {
  userInteracted = true;
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  // Clicking inside the overlay panel should not close it; only the backdrop.
  if (action === 'close-overlay' && el.classList.contains('overlay') && event.target !== el) return;
  if (actions[action]) actions[action](el, event);
});

window.addEventListener('keydown', (event) => {
  userInteracted = true;
  if (event.key === 'Escape') {
    if (state.overlay) { state.overlay = null; render(); }
    else if (state.combat && state.combat.selected >= 0) { state.combat.selected = -1; render(); }
    return;
  }
  if (state.overlay) return;
  if (event.key >= '1' && event.key <= '9' && state.screen === 'combat') {
    clickCard(Number(event.key) - 1);
  } else if ((event.key === 'e' || event.key === 'E' || event.key === ' ') && state.screen === 'combat') {
    event.preventDefault();
    endTurn();
  } else if ((event.key === 'd' || event.key === 'D') && state.run) {
    openOverlay('deck');
  } else if (event.key === 'm' || event.key === 'M') {
    actions.mute();
  } else if (event.key === 'Enter' && state.screen === 'title') {
    actions['new-run']();
  }
});

// ---- deterministic screenshot scenes (?shot=combat|map|reward|boss&seed=1) -----

function richRun(seed) {
  newRun(seed);
  const run = state.run;
  run.hp = 54;
  run.gold = 187;
  run.relics = ['cracked-bell', 'brass-key', 'moth-compass', 'wax-seal'];
  run.potions = ['ember-draught', 'quicksilver'];
  run.deck = [
    ...starterDeck(),
    makeCard('prism-lance', true), makeCard('spark-storm'), makeCard('venom-wick'),
    makeCard('twin-sparks'), makeCard('deep-breath'), makeCard('moth-swarm'),
    makeCard('oil-slick'), makeCard('steady-flame'),
  ];
  return run;
}

function stageCombat(enemies, handIds, tweak) {
  const run = state.run;
  state.combat = newCombat(run, enemies, rng);
  const combat = state.combat;
  combat.hand = handIds.map((h) => (Array.isArray(h) ? makeCard(h[0], h[1]) : makeCard(h)));
  combat.drawPile = run.deck.slice(0, 8);
  combat.discardPile = run.deck.slice(8, 14);
  combat.exhaustPile = [makeCard('kindle')];
  tweak(combat);
  state.screen = 'combat';
}

function setupShot(kind, seed) {
  state.shotMode = true;
  const run = richRun(seed);
  if (kind === 'title') {
    state.screen = 'title';
    return;
  }
  if (kind === 'shop') {
    run.floor = 8;
    openShop();
    return;
  }
  if (kind === 'rest') {
    run.floor = 9;
    state.screen = 'rest';
    return;
  }
  if (kind === 'event') {
    run.floor = 7;
    openEvent();
    return;
  }
  if (kind === 'map') {
    // Walk a plausible road to floor 7 so visited/reachable states both show.
    let node = run.map.byFloor[0][1];
    while (node.floor < 7) {
      node.visited = true;
      run.currentNodeId = node.id;
      run.floor = node.floor;
      node = nodeById(run.map, node.next[node.next.length - 1]);
    }
    node.visited = true;
    run.currentNodeId = node.id;
    run.floor = node.floor;
    state.screen = 'map';
  } else if (kind === 'reward') {
    run.floor = 6;
    run.relics.push('anchor-stone');
    state.reward = {
      title: 'Elite felled — floor 6',
      gold: 86,
      relic: 'anchor-stone',
      potion: 'mending-oil',
      potionTaken: false,
      cards: ["executioners-wick", 'eternal-flame', 'flurry-of-wicks'],
    };
    state.screen = 'reward';
  } else if (kind === 'boss') {
    run.floor = 15;
    run.hp = 38;
    run.gold = 64;
    run.relics.push('iron-sconce');
    const boss = makeEnemy('hollow-lamplighter', rng, 2);
    boss.hp = 132;
    boss.block = 18;
    boss.strength = 2;
    boss.vuln = 1;
    boss.poison = 4;
    state.combatKind = 'boss';
    stageCombat([boss],
      ['sun-in-a-jar', 'glass-cathedral', ['twin-sparks', true], 'siphon-flame', 'echo-chime'],
      (combat) => {
        boss.intent = { kind: 'attack', dmg: 24, label: 'Last Light, Stolen' };
        combat.turn = 7;
        combat.energy = 3;
        combat.maxEnergy = 3;
        combat.block = 8;
        combat.strength = 3;
        combat.thorns = 3;
        combat.regen = 2;
        combat.drawPile = run.deck.slice(0, 9);
        combat.discardPile = run.deck.slice(9, 16);
        combat.log = [
          'The Hollow Lamplighter: Gather the Dark.',
          'Poison burns The Hollow Lamplighter for 4.',
          '— Turn 7: your move. —',
          'It means to steal the last light. Block, or end it.',
        ];
        state.fx = [{ target: `enemy-${boss.uid}`, text: '-18', kind: 'damage', delay: 0, xoff: 0 }];
      });
  } else {
    // combat (the cover): three enemies, readable intents, a selected card.
    run.floor = 6;
    const knight = makeEnemy('candle-knight', rng, 4);
    knight.hp = 31;
    knight.block = 10;
    knight.strength = 1;
    const imp = makeEnemy('soot-imp', rng, 4);
    imp.hp = 14;
    imp.weak = 1;
    const archivist = makeEnemy('drowned-archivist', rng, 4);
    archivist.hp = 26;
    archivist.vuln = 2;
    archivist.poison = 3;
    stageCombat([imp, knight, archivist],
      ['mirror-double', ['prism-lance', true], 'spark-storm', 'steady-flame', 'bottled-hour'],
      (combat) => {
        knight.intent = { kind: 'attack', dmg: 10, label: 'Wax Lance' };
        imp.intent = { kind: 'attack', dmg: 6, hits: 2, label: 'Double Swipe' };
        archivist.intent = { kind: 'debuff', vuln: 2, label: 'Catalogue You' };
        combat.turn = 3;
        combat.energy = 2;
        combat.maxEnergy = 3;
        combat.block = 11;
        combat.strength = 2;
        combat.selected = 1;
        combat.log = [
          'You play Oil Slick on Drowned Archivist.',
          'Candle Knight: Raise Shield.',
          '— Turn 3: your move. —',
        ];
        state.fx = [
          { target: `enemy-${archivist.uid}`, text: '2 Vulnerable', kind: 'status', delay: 0, xoff: 0 },
          { target: 'player', text: '+11 Block', kind: 'block', delay: 120, xoff: 0 },
        ];
      });
  }
}

// ---- boot ------------------------------------------------------------------------

const shot = params.get('shot');
const seed = Number(params.get('seed')) || 1;
if (shot) {
  setupShot(shot, seed);
} else {
  newRun(params.has('seed') ? seed : 1000 + Math.floor(Math.random() * 900000));
  state.screen = 'title';
}
render();

// Exposed for debugging and automated checks; not used by the game itself.
window.__gloamwick = state;
