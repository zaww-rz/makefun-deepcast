# DEEPCAST — cast far for rare fish and risk the snap, or bank safe shallows: 24 species x 8 baits x 6 spots x 12 upgrades

[![CI](https://github.com/zaww-rz/makefun-deepcast/actions/workflows/verify.yml/badge.svg)](https://github.com/zaww-rz/makefun-deepcast/actions/workflows/verify.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/zaww-rz/makefun-deepcast/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/zaww-rz/makefun-deepcast/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A fishing game built around **one decision, every cast**: where on the meter
do you dare to release?

- **SAFE SHALLOWS** — stop the meter early. Small fish, sure coins, the line
  never snaps. Simulated: ~11 coins/cast, 0% snaps.
- **MIDWATER** — trout, bass, pike. ~65 coins/cast, lines start to complain.
- **THE DEEP** — push into the red. Violet Marlin, Ghost Sturgeon, the Aurora
  Leviathan… and a real chance the line **snaps** and takes your bait.
  Simulated: ~270 coins/cast, ~10% of lines snap — until you buy a steel
  leader and dare it properly (~1% snaps, ~315 coins/cast).

The numbers above are not marketing: `node test.mjs` simulates 4,000 bot
casts per zone and asserts the gradient (141 checks).

Entry for the make.fun bounty: https://make.fun/bounty/best-fishing-game-20261213-1200

## Content (counted by the tests, not just claimed)

- **24 species** — Puddle Guppy to Aurora Leviathan, 8 per zone, each with a
  favourite bait family, feeding time, weight range and fight strength.
- **8 baits** — free Garden Worm to the 12-coin Golden Fly; each pulls
  different zones and families.
- **6 spots** — Willow Dock to The Snapper Deep, each with its own palette,
  species mix, snap risk and dock price (up to x1.5).
- **12 upgrades** — line, reel, rod, charm, net and scale; six of them bend
  the cast-far decision itself. Plus a 24-species catch journal and a
  dockside shop that shows what the day was worth.
- **4 times of day** — dawn/day/dusk/night change the sky and which fish feed.

## How to play

- **Hold SPACE / mouse** to charge the cast meter, **release** in the zone
  you dare. Arrows and labels guide your first casts.
- Watch the bobber; press **SPACE** on the **!** to hook.
- **Hold** to reel, **ease off** when tension enters the red or the fish
  surges — greedy reeling in the deep is where lines snap. Too much slack
  and it slips away.
- **Q/E** bait · **1-6** spot · **J** journal · **B** shop · **M** mute.
- Playable in under 5 seconds: static files, no build, no network requests.

## Run it

```bash
node serve.ts        # then open http://localhost:8080
# or any static server over game/
```

`main.ts` (Node 22) hands the game in: it copies `game/` and `screenshots/`
to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with the
vendored `vendor/makefun-game.ts`, unchanged from the bounty kit.

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
node test.mjs        # 141 checks: counts, pools, snap gradient,
                     # 12,000 simulated casts proving the trade-off
```

Screenshots in `screenshots/` are real browser renders of the game's own
deterministic scenes (`shots.json`, `?shot=…&seed=7`): the cast decision
pushed into the red, a Violet Marlin fight in the amber, the catch journal,
and the dockside shop.

## Structure

- `game/src/data.js` — 24 species, 8 baits, 6 spots, 12 upgrades.
- `game/src/world.js` — pure seeded logic: cast zones, species pools,
  snap risk, fight simulation, zone EV.
- `game/src/render.js` — layered water with depth bands, parallax hills,
  light rays, silhouettes, rod bend, splash particles, HUD/meter/journal/shop.
- `game/src/main.js`, `input` in main, `audio.js`, `shots.js` — flow,
  keyboard/mouse, procedural sound, deterministic screenshot scenes.

## License

MIT — see [LICENSE](LICENSE).
