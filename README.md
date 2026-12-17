# HOLDSTILL

![make.fun bounty](https://make.fun/badge/best-stealth-game-20261216-1200.svg)
![rank](https://make.fun/badge/best-stealth-game-20261216-1200/warcomander/holdstill-wardens-see-only-movement/rank.svg)
![reward](https://make.fun/badge/best-stealth-game-20261216-1200/warcomander/holdstill-wardens-see-only-movement/reward.svg)

Entry for the [make.fun best stealth game bounty](https://make.fun/bounty/best-stealth-game-20261216-1200).

**Wardens see only movement. Freeze inside their vision cone like market
statuary, or dash between sweeps — but move in a cone and the alarm fills.**

A noon spice-market heist, top-down: 30 heists across 6 districts (Spice
Rows, Fish Harbor, Textile Arcade, Fruit Court, Brass Bazaar, Captain's
Plaza), patrolled by 8 warden types whose vision cones are cut by 42 named
stalls. Steal the prime sack from 60 named spice sacks, answer YOUR CALL —
grab and dash for full price while every cone sees the run, or wrap it slow
for 60% and walk out silent — then reach the gate before the noon bell.
A sweep forecast names the warden who turns next and your dash window;
statue-testers and 5 captains slowly doubt a thief frozen too close.

- 30 heists, 6 districts, 5 captains, ghost grades
- 8 warden types, 42 named stalls, 60 spice sacks, 36 gadgets
- Coin lures turn wardens, smoke cakes break every cone for 3s
- Creeping fills alarm slowly, dashing fast, stillness drains it

## Play

Serve `game/` with any static server, or run `node serve.ts` and open
http://localhost:8080. No network requests, no build step.

Controls: WASD/arrows move, Shift dash, C creep, E pocket a sack,
Space or click throw a coin lure, Q smoke cake, 1/2 answer YOUR CALL,
N next heist, R restart heist. Standing still is the freeze.

## Layout

- `game/src/holdstill-main.js` — game loop, rendering, YOUR CALL panel
- `game/src/wardens-see-only-movement.js` — the one rule: movement is sight
- `game/src/sweep-forecast-and-grab-or-wrap.js` — forecast + priced choice
- `game/src/market-props-and-big-characters.js` — stalls, props, figures, cones
- `game/src/districts-6-heists-30.js`, `wardens-8-stalls-42-sacks-60-gadgets-36.js` — depth data
- `tests/logic-tests.mjs` — proves the title numbers and the freeze rule

MIT licensed. Original idea, art and names.
