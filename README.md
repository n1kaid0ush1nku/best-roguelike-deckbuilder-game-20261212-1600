# Gloamwick

A roguelike deckbuilder descent in the browser. The house has gone dark,
floor by floor; you are the Wickbearer, carrying the last lit lantern down
through the Flooded Stacks, the Brass Conservatory and the Unlit Roof.

## How a run works

- **Choose your road** on a branching map of 15 floors: combats, elites,
  hearths (heal or upgrade), pedlars (cards, relics, potions, card removal),
  unknown rooms, caches — and a boss waiting on floor 15.
- **Fight with a deck.** 3 Energy a turn, draw 5. Every enemy telegraphs its
  next intent (attack, block, buff or hex) before you commit, so turns are
  plans, not guesses.
- **Draft and build.** After each fight, choose 1 of 3 cards (42 distinct
  cards: attacks, skills and powers with Exhaust, Retain, poison, vulnerable,
  weak, thorns, regeneration and stranger combos). Elites and caches grant
  relics (14) that bend the rules; potions bail you out of bad turns.
- **Death ends the run.** Every seed deals a different map, draft and bestiary.

## Controls

- Mouse: click a card to play it; targeted cards then ask for an enemy.
- Keys: `1`–`9` play cards, `E` (or Space) ends the turn, `D` views the deck,
  `Esc` cancels, `M` mutes.

## Running it

Static files, no build step, no network, no assets — all art is inline SVG
and all sound is synthesised WebAudio.

```sh
cd game && python3 -m http.server 8080   # then open http://localhost:8080
```

Deterministic scenes for screenshots: `?shot=combat|map|reward|boss&seed=1`
(see `shots.json`).

## Layout

- `game/src/cards.js` — card, relic and potion definitions
- `game/src/enemies.js` — bestiary, intents, encounter tables
- `game/src/map.js` — seeded RNG and the 15-floor branching map
- `game/src/combat.js` — turn engine: energy, piles, statuses, resolution
- `game/src/render.js` — every screen as DOM, creature and card art
- `game/src/audio.js` — synthesised sound effects
- `game/src/main.js` — run orchestration, rooms, input, screenshot scenes
- `main.ts` — hands `game/` + `screenshots/` in and writes `dossier.json`

MIT licensed; see `LICENSE`.

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/n1kaid0ush1nku/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/n1kaid0ush1nku/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
