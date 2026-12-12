// Combat engine: turns, energy, piles, statuses and card resolution.
// It mutates the run/combat state it is handed and appends presentation
// events (damage numbers, log lines, sounds) for main.js to animate, so the
// rules here stay testable without a DOM.

import { cardView, potionById } from './cards.js';
import { chooseIntent } from './enemies.js';
import { shuffle } from './map.js';

export function hasRelic(run, id) {
  return run.relics.includes(id);
}

export function newCombat(run, enemies, rng) {
  const combat = {
    enemies,
    drawPile: shuffle(rng, run.deck),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    energy: 0,
    maxEnergy: 3,
    block: 0,
    turn: 0,
    strength: hasRelic(run, 'iron-sconce') ? 1 : 0,
    dexterity: hasRelic(run, 'glass-eye') ? 1 : 0,
    weak: 0,
    vuln: 0,
    poison: 0,
    thorns: hasRelic(run, 'thorn-crown') ? 2 : 0,
    regen: 0,
    powers: { venom: 0, mothBlock: 0, eternalEnergy: 0, eternalDraw: 0, mirror: false },
    attacksThisTurn: 0,
    selected: -1,
    over: false,
    log: [],
  };
  if (hasRelic(run, 'cracked-bell')) combat.block += 6;
  for (const enemy of enemies) chooseIntent(enemy, rng);
  return combat;
}

function log(events, text) {
  events.push({ type: 'log', text });
}

export function drawCards(run, combat, count, rng, events) {
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) return;
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) return;
      combat.drawPile = shuffle(rng, combat.discardPile);
      combat.discardPile = [];
      log(events, 'Discard shuffled back into the deck.');
    }
    combat.hand.push(combat.drawPile.pop());
    events.push({ type: 'sound', name: 'draw' });
  }
}

// Damage to an enemy, honouring Block. Returns HP actually lost.
export function damageEnemy(run, combat, enemy, amount, events, opts = {}) {
  if (enemy.hp <= 0) return 0;
  let dmg = Math.max(0, Math.floor(amount));
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  dmg -= blocked;
  enemy.hp = Math.max(0, enemy.hp - dmg);
  enemy.flash = Date.now();
  events.push({
    type: 'floater', target: `enemy-${enemy.uid}`,
    text: blocked && !dmg ? 'Blocked' : `-${dmg}`,
    kind: opts.poison ? 'poison' : blocked && !dmg ? 'block' : 'damage',
    delay: opts.delay || 0,
  });
  if (dmg > 0) events.push({ type: 'sound', name: dmg >= 15 ? 'bigHit' : 'hit' });
  else if (blocked) events.push({ type: 'sound', name: 'blocked' });
  if (enemy.hp <= 0) {
    events.push({ type: 'sound', name: 'death' });
    log(events, `${enemy.name} is snuffed out.`);
  }
  return dmg;
}

// Damage to the player, honouring Block and Vulnerable (already folded into
// `amount` by the caller when it comes from an enemy attack).
export function damagePlayer(run, combat, amount, events, opts = {}) {
  let dmg = Math.max(0, Math.floor(amount));
  const blocked = Math.min(combat.block, dmg);
  combat.block -= blocked;
  dmg -= blocked;
  run.hp = Math.max(0, run.hp - dmg);
  events.push({
    type: 'floater', target: 'player',
    text: blocked && !dmg ? 'Blocked' : `-${dmg}`,
    kind: opts.poison ? 'poison' : blocked && !dmg ? 'block' : 'hurt',
    delay: opts.delay || 0,
  });
  if (dmg > 0) {
    events.push({ type: 'sound', name: 'hurt' }, { type: 'shake', amount: dmg >= 12 ? 9 : 5 });
  } else if (blocked) events.push({ type: 'sound', name: 'blocked' });
  return dmg;
}

export function healPlayer(run, amount, events) {
  const healed = Math.min(run.maxHp - run.hp, amount);
  if (healed <= 0) return 0;
  run.hp += healed;
  events.push({ type: 'floater', target: 'player', text: `+${healed}`, kind: 'heal' });
  events.push({ type: 'sound', name: 'heal' });
  return healed;
}

function gainBlock(run, combat, amount, events, fromCard = false) {
  const total = amount + (fromCard ? combat.dexterity : 0);
  combat.block += total;
  events.push({ type: 'floater', target: 'player', text: `+${total} Block`, kind: 'block' });
  events.push({ type: 'sound', name: 'playSkill' });
}

// One attack hit against one enemy with Strength / Weak / Vulnerable folded in.
function attackHit(run, combat, enemy, base, events, delay) {
  let dmg = base + combat.strength;
  if (combat.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  return damageEnemy(run, combat, enemy, dmg, events, { delay });
}

function applyStatusToEnemy(enemy, fx, events) {
  if (fx.weak) { enemy.weak += fx.weak; floater(events, enemy, `${fx.weak} Weak`, 'status'); }
  if (fx.vuln) { enemy.vuln += fx.vuln; floater(events, enemy, `${fx.vuln} Vulnerable`, 'status'); }
  if (fx.poison) { enemy.poison += fx.poison; floater(events, enemy, `${fx.poison} Poison`, 'poison'); }
}

function floater(events, enemy, text, kind) {
  events.push({ type: 'floater', target: `enemy-${enemy.uid}`, text, kind });
}

const POWER_FLAGS = {
  venomWick: (c) => { c.powers.venom = Math.max(c.powers.venom, 1); },
  venomWick2: (c) => { c.powers.venom = Math.max(c.powers.venom, 2); },
  mothLantern: (c) => { c.powers.mothBlock += 3; },
  mothLantern2: (c) => { c.powers.mothBlock += 5; },
  eternalFlame: (c) => { c.powers.eternalEnergy += 1; },
  eternalFlame2: (c) => { c.powers.eternalEnergy += 1; c.powers.eternalDraw += 1; },
  mirrorDouble: (c) => { c.powers.mirror = true; },
};

// Resolve one card's effect bag. `target` is an enemy object or null.
function resolveFx(run, combat, view, target, rng, events) {
  const fx = view.fx;
  const living = () => combat.enemies.filter((e) => e.hp > 0);
  let delay = 0;

  if (fx.dmg) {
    const targets = fx.all ? living() : target && target.hp > 0 ? [target] : [];
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      for (const enemy of targets) {
        let base = fx.dmg;
        if (fx.special === 'execute' && enemy.vuln > 0) base *= 2;
        attackHit(run, combat, enemy, base, events, delay);
        delay += 130;
      }
    }
    if (fx.special && fx.special.startsWith('arc') && target) {
      const arcDmg = Number(fx.special.slice(3));
      const others = living().filter((e) => e.uid !== target.uid);
      if (others.length) {
        const victim = others[Math.floor(rng() * others.length)];
        attackHit(run, combat, victim, arcDmg, events, delay);
        log(events, `The arc jumps to ${victim.name}.`);
      }
    }
    if (combat.powers.venom > 0) {
      for (const enemy of targets) {
        if (enemy.hp > 0) {
          enemy.poison += combat.powers.venom;
          floater(events, enemy, `${combat.powers.venom} Poison`, 'poison');
        }
      }
    }
  }

  if (fx.weak || fx.vuln || fx.poison) {
    const targets = fx.allStatus ? living() : target && target.hp > 0 ? [target] : [];
    for (const enemy of targets) applyStatusToEnemy(enemy, fx, events);
  }

  if (fx.special === 'doublePoison' || fx.special === 'triplePoison') {
    if (target && target.hp > 0) {
      const factor = fx.special === 'doublePoison' ? 2 : 3;
      target.poison *= factor;
      floater(events, target, `Poison ×${factor}`, 'poison');
      events.push({ type: 'sound', name: 'poison' });
    }
  }
  if (fx.special === 'lastLight' || fx.special === 'lastLightUp') {
    const missing = run.maxHp - run.hp;
    gainBlock(run, combat, fx.special === 'lastLight' ? Math.ceil(missing / 2) : missing, events, true);
  }

  if (fx.block) gainBlock(run, combat, fx.block, events, true);
  if (fx.heal) healPlayer(run, fx.heal, events);
  if (fx.energy) {
    combat.energy += fx.energy;
    events.push({ type: 'floater', target: 'player', text: `+${fx.energy} Energy`, kind: 'energy' });
  }
  if (fx.strength) { combat.strength += fx.strength; log(events, `You gain ${fx.strength} Strength.`); }
  if (fx.dex) { combat.dexterity += fx.dex; log(events, `You gain ${fx.dex} Dexterity.`); }
  if (fx.thorns) { combat.thorns += fx.thorns; log(events, `Thorns ${combat.thorns}: attackers take damage.`); }
  if (fx.regen) { combat.regen += fx.regen; log(events, `Regeneration ${combat.regen}: heal each turn.`); }
  if (fx.selfWeak) { combat.weak += fx.selfWeak; log(events, 'The effort leaves you Weak.'); }
  if (fx.power && POWER_FLAGS[fx.power]) {
    POWER_FLAGS[fx.power](combat);
    events.push({ type: 'sound', name: 'playPower' });
    log(events, `${view.name} takes hold.`);
  }
  if (fx.draw) drawCards(run, combat, fx.draw, rng, events);
}

// Play the hand card at `index`. Returns false (and changes nothing) when the
// card is unaffordable or needs a target that was not supplied.
export function playCard(run, combat, index, targetUid, rng, events) {
  const card = combat.hand[index];
  if (!card || combat.over) return false;
  const view = cardView(card);
  if (view.cost > combat.energy) {
    events.push({ type: 'sound', name: 'error' });
    log(events, 'Not enough Energy.');
    return false;
  }
  let target = null;
  if (view.target === 'enemy') {
    target = combat.enemies.find((e) => e.uid === targetUid && e.hp > 0) || null;
    if (!target) return false;
  }
  combat.energy -= view.cost;
  combat.hand.splice(index, 1);
  combat.selected = -1;
  events.push({ type: 'sound', name: view.type === 'attack' ? 'playAttack' : view.type === 'power' ? 'playPower' : 'playSkill' });
  log(events, `You play ${view.name}${target ? ` on ${target.name}` : ''}.`);

  const isAttack = view.type === 'attack';
  const mirrored = isAttack && combat.powers.mirror && combat.attacksThisTurn === 0;
  resolveFx(run, combat, view, target, rng, events);
  if (mirrored && combat.enemies.some((e) => e.hp > 0)) {
    log(events, 'The Mirror Double repeats it.');
    const again = target && target.hp > 0 ? target : combat.enemies.find((e) => e.hp > 0) || null;
    resolveFx(run, combat, view, again, rng, events);
  }
  if (isAttack) combat.attacksThisTurn++;

  if (view.type === 'power' || view.fx.exhaust) combat.exhaustPile.push(card);
  else combat.discardPile.push(card);
  checkOver(run, combat, events);
  return true;
}

export function usePotion(run, combat, potionId, rng, events) {
  const def = potionById(potionId);
  if (!def || combat.over) return false;
  log(events, `You drink ${def.name}.`);
  if (potionId === 'ember-draught') {
    for (const enemy of combat.enemies.filter((e) => e.hp > 0)) {
      damageEnemy(run, combat, enemy, 12, events);
    }
  } else if (potionId === 'mending-oil') healPlayer(run, 12, events);
  else if (potionId === 'quicksilver') { combat.energy += 2; drawCards(run, combat, 2, rng, events); }
  else if (potionId === 'stone-skin') { gainBlock(run, combat, 12, events); combat.strength += 1; }
  checkOver(run, combat, events);
  return true;
}

export function checkOver(run, combat, events) {
  if (combat.over) return combat.over;
  if (run.hp <= 0) {
    combat.over = 'defeat';
    events.push({ type: 'sound', name: 'defeat' });
  } else if (combat.enemies.every((e) => e.hp <= 0)) {
    combat.over = 'victory';
    events.push({ type: 'sound', name: 'victory' });
    log(events, 'The room goes quiet. The lantern burns on.');
  }
  return combat.over;
}

// Start of the player's turn: Block fades (Anchor Stone keeps half), poison
// ticks, powers pay out, Energy refills and a fresh hand is drawn.
export function startPlayerTurn(run, combat, rng, events) {
  combat.turn++;
  combat.attacksThisTurn = 0;
  combat.selected = -1;
  if (combat.turn > 1) {
    combat.block = hasRelic(run, 'anchor-stone') ? Math.floor(combat.block / 2) : 0;
  }
  if (combat.poison > 0) {
    damagePlayer(run, combat, combat.poison, events, { poison: true });
    log(events, `Poison bites for ${combat.poison}.`);
    combat.poison = Math.max(0, combat.poison - 1);
    if (checkOver(run, combat, events)) return;
  }
  if (combat.regen > 0) healPlayer(run, combat.regen, events);
  if (combat.powers.mothBlock > 0) combat.block += combat.powers.mothBlock;
  combat.maxEnergy = 3 + combat.powers.eternalEnergy;
  combat.energy = combat.maxEnergy;
  if (combat.turn === 1 && hasRelic(run, 'brass-key')) combat.energy += 1;
  let draw = 5 + combat.powers.eternalDraw;
  if (combat.turn === 1 && hasRelic(run, 'moth-compass')) draw += 1;
  drawCards(run, combat, draw, rng, events);
  log(events, `— Turn ${combat.turn}: your move. —`);
}

// End the player's turn, then run every living enemy's telegraphed intent in
// order, then hand the turn back. All presentation flows through `events`.
export function endTurnAndEnemyPhase(run, combat, rng, events) {
  if (combat.over) return;
  const kept = [];
  for (const card of combat.hand) {
    if (cardView(card).fx.retain) kept.push(card);
    else combat.discardPile.push(card);
  }
  combat.hand = kept;
  combat.selected = -1;
  if (combat.weak > 0) combat.weak--;
  if (combat.vuln > 0) combat.vuln--;
  events.push({ type: 'sound', name: 'enemyTurn' });

  for (const enemy of combat.enemies) {
    if (enemy.hp <= 0 || combat.over) continue;
    enemy.block = 0;
    if (enemy.poison > 0) {
      const tick = enemy.poison + (hasRelic(run, 'venom-vial') ? 1 : 0);
      damageEnemy(run, combat, enemy, tick, events, { poison: true });
      log(events, `Poison burns ${enemy.name} for ${tick}.`);
      enemy.poison = Math.max(0, enemy.poison - 1);
      if (checkOver(run, combat, events)) return;
      if (enemy.hp <= 0) continue;
    }
    const move = enemy.intent;
    if (move) {
      log(events, `${enemy.name}: ${move.label}.`);
      if (move.kind === 'attack') {
        const hits = move.hits || 1;
        for (let h = 0; h < hits; h++) {
          let dmg = move.dmg + enemy.strength;
          if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
          if (combat.vuln > 0) dmg = Math.floor(dmg * 1.5);
          damagePlayer(run, combat, dmg, events, { delay: h * 160 });
          if (combat.thorns > 0 && enemy.hp > 0) {
            damageEnemy(run, combat, enemy, combat.thorns, events, { delay: h * 160 + 60 });
          }
          if (checkOver(run, combat, events)) return;
        }
        if (move.weak) { combat.weak += move.weak; log(events, `You gain ${move.weak} Weak.`); }
        if (move.poison) { combat.poison += move.poison; log(events, `You gain ${move.poison} Poison.`); }
      } else if (move.kind === 'block') {
        enemy.block += move.block;
        floater(events, enemy, `+${move.block} Block`, 'block');
        events.push({ type: 'sound', name: 'blocked' });
      } else if (move.kind === 'buff') {
        if (move.strength) { enemy.strength += move.strength; floater(events, enemy, `+${move.strength} Strength`, 'status'); }
        if (move.block) { enemy.block += move.block; floater(events, enemy, `+${move.block} Block`, 'block'); }
        events.push({ type: 'sound', name: 'playPower' });
      } else if (move.kind === 'debuff') {
        if (move.weak) combat.weak += move.weak;
        if (move.vuln) combat.vuln += move.vuln;
        if (move.poison) combat.poison += move.poison;
        events.push({ type: 'floater', target: 'player', text: 'Hexed!', kind: 'status' });
        events.push({ type: 'sound', name: 'poison' });
      }
    }
    if (enemy.weak > 0) enemy.weak--;
    if (enemy.vuln > 0) enemy.vuln--;
    if (enemy.hp > 0) chooseIntent(enemy, rng);
    if (checkOver(run, combat, events)) return;
  }
  startPlayerTurn(run, combat, rng, events);
}
