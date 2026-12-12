// The climb: a branching map of 15 floors through the drowned house.
// Floors 1-5 the Flooded Stacks, 6-10 the Brass Conservatory, 11-15 the
// Unlit Roof. Every path ends at the boss on floor 15, so the map always
// shows the road ahead and where the run will be decided.

export const FLOORS = 15;

export const ACTS = [
  { name: 'The Flooded Stacks', hue: 195, floors: 'Floors 1–5' },
  { name: 'The Brass Conservatory', hue: 36, floors: 'Floors 6–10' },
  { name: 'The Unlit Roof', hue: 275, floors: 'Floors 11–15' },
];

export function actForFloor(floor) {
  return ACTS[Math.min(2, Math.floor((floor - 1) / 5))];
}

export const NODE_KINDS = {
  combat: { label: 'Combat', icon: 'sword', hue: 12, blurb: 'A creature of the gloam bars the way.' },
  elite: { label: 'Elite', icon: 'skull', hue: 350, blurb: 'Something old and strong. Relic guaranteed.' },
  rest: { label: 'Hearth', icon: 'hearth', hue: 32, blurb: 'Rest by a living flame: heal or upgrade.' },
  shop: { label: 'Pedlar', icon: 'coin', hue: 48, blurb: 'Cards, relics and potions for gold.' },
  event: { label: 'Unknown', icon: 'question', hue: 265, blurb: 'A strange room. Anything could happen.' },
  treasure: { label: 'Cache', icon: 'chest', hue: 44, blurb: 'A sealed cache from a previous keeper.' },
  boss: { label: 'The Keeper of the Dark', icon: 'boss', hue: 320, blurb: 'Whatever snuffed the house waits here.' },
};

// Deterministic RNG (mulberry32) so a seed always deals the same run and the
// screenshot scenes are reproducible.
export function makeRng(seed) {
  let a = seed >>> 0 || 1;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(rng, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function kindForFloor(rng, floor) {
  if (floor === 1) return 'combat';
  if (floor === FLOORS) return 'boss';
  if (floor === FLOORS - 1) return rng() < 0.75 ? 'rest' : 'shop';
  if (floor === 8) return rng() < 0.5 ? 'treasure' : 'event';
  const roll = rng();
  if (floor >= 4 && roll < 0.13) return 'elite';
  if (roll < 0.24) return 'rest';
  if (roll < 0.33) return 'shop';
  if (roll < 0.48) return 'event';
  if (roll < 0.53) return 'treasure';
  return 'combat';
}

// Build the node graph. Each floor holds 3-4 rooms spread across four lanes;
// every room links forward to one or two rooms on the next floor, and the
// boss floor is a single room every path converges on.
export function generateMap(rng) {
  const nodes = [];
  const byFloor = [];
  let id = 0;
  for (let floor = 1; floor <= FLOORS; floor++) {
    const row = [];
    const lanes = floor === FLOORS ? [1.5] : pickLanes(rng, floor);
    for (const lane of lanes) {
      const node = {
        id: id++,
        floor,
        lane,
        kind: kindForFloor(rng, floor),
        next: [],
        visited: false,
        jitter: (rng() - 0.5) * 0.22,
      };
      nodes.push(node);
      row.push(node);
    }
    byFloor.push(row);
  }
  // Guarantee at least one hearth and one pedlar per act so routing matters.
  for (let act = 0; act < 3; act++) {
    const rows = byFloor.slice(act * 5, act * 5 + 5).flat().filter((n) => n.floor > 1 && n.floor < FLOORS);
    if (!rows.some((n) => n.kind === 'rest')) rows[Math.floor(rng() * rows.length)].kind = 'rest';
    if (!rows.some((n) => n.kind === 'shop')) rows[Math.floor(rng() * rows.length)].kind = 'shop';
  }
  for (let floor = 0; floor < FLOORS - 1; floor++) {
    const row = byFloor[floor];
    const nextRow = byFloor[floor + 1];
    for (const node of row) {
      const sorted = [...nextRow].sort(
        (a, b) => Math.abs(a.lane - node.lane) - Math.abs(b.lane - node.lane),
      );
      node.next.push(sorted[0].id);
      if (sorted[1] && rng() < 0.55 && Math.abs(sorted[1].lane - node.lane) <= 1.6) {
        node.next.push(sorted[1].id);
      }
    }
    // No orphan rooms: every room above must be reachable from somewhere.
    for (const above of nextRow) {
      if (!row.some((n) => n.next.includes(above.id))) {
        const nearest = [...row].sort(
          (a, b) => Math.abs(a.lane - above.lane) - Math.abs(b.lane - above.lane),
        )[0];
        nearest.next.push(above.id);
      }
    }
  }
  return { nodes, byFloor };
}

function pickLanes(rng, floor) {
  if (floor === 1) return [0.5, 1.5, 2.5];
  const count = rng() < 0.45 ? 4 : 3;
  if (count === 4) return [0, 1, 2, 3];
  const lanes = [0, 1, 2, 3];
  lanes.splice(Math.floor(rng() * 4), 1);
  return lanes;
}

export function nodeById(map, id) {
  return map.nodes.find((n) => n.id === id);
}

// Rooms the player may enter next: floor 1 at the start, otherwise the
// outgoing edges of the room they just cleared.
export function reachableNodes(map, currentId) {
  if (currentId === null || currentId === undefined) return map.byFloor[0];
  const current = nodeById(map, currentId);
  return current.next.map((id) => nodeById(map, id));
}
