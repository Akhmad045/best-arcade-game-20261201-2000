[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Akhmad045/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Akhmad045/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

# Aurora Harvest — Catch the Bright, Dodge the Void

An arcade game for the [make.fun "Make the best arcade game" bounty](https://make.fun/bounty/best-arcade-game-20261201-2000).

A lantern-skiff sails a night sky under the aurora. Star-shards rain down — catch the bright ones, dodge the void ones. Golden comets pay 50, edge lanes pay double, and every five catches in a row raises your multiplier. Clear a wave's quota and the sky gets faster, thicker, and windier: storm orbs drift in from wave three, gusts from wave four. Three lanterns stand between you and the dark.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server, e.g. `node serve.ts`). No network, no build step, no libraries — vanilla JavaScript canvas, a hand-written arcade simulation, and procedural WebAudio sounds.

| Action | Key | What it does |
| --- | --- | --- |
| Sail | ← / → or A / D | Steer the skiff (it answers in the same frame) |
| Sail | Mouse | The skiff follows your pointer |
| Start / restart | Space, Enter, or click | Instant restart, no waiting |
| Pause | P or Esc | Pause the game |
| Mute | M | Silence the aurora |

## The rules

- **Catch:** star-shards (10 points), golden comets (50 points, fast, zigzag). A catch in the outer lanes pays double — the gold ×2 marks show where.
- **Combo:** every 5 catches in a row raises the multiplier (up to ×8). A bright shard that hits the ground breaks the streak, but never costs a life.
- **Dodge:** void shards (black core, red rim) and storm orbs (from wave 3) cost one lantern on touch. You get 1.5 seconds of mercy after a hit, and the screen tells you exactly what killed you — "VOID SHARD" or "STORM ORB".
- **Waves:** catch the quota (10 + wave × 3) to clear a wave for a 100 × wave bonus. Each wave falls faster and spawns more void; wind gusts arrive from wave 4.
- **Game over:** at zero lanterns the screen shows your final score, the wave you reached, and your best — Space sails again at once.

## The code

One job per file, named for what it does, under `game/src/`: `config` (tuning + palette), `random` (seeded RNG), `input` (keyboard + pointer), `audio` (procedural WebAudio), `shards` (spawn + fall + wind), `skiff` (movement + catch net), `score` (points, combo, lives, waves), `world` (rules + collisions + events), `render` (canvas drawing, aurora, HUD), `shots` (staged screenshot scenes + autopilot), `main` (boot + loop). The four screenshots are real renders of the game's own code (`?shot=start|play|wave|end&seed=1`), taken with Playwright's bundled Chromium.

Referral: `4g7knchf`
