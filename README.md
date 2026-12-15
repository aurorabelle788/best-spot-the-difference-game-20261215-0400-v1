[![Make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![Rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/aurorabelle788/best-spot-the-difference-game-20261215-0400-v1/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![Reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/aurorabelle788/best-spot-the-difference-game-20261215-0400-v1/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

# Twinlight Atelier

A spot-the-difference hunt across six hand-painted scenes. Every painting in
the atelier exists twice — an original and its twin — and the twin is lying:
a sail changed colour, a cat was swapped, a constellation star went out.
Ring every change before the light fades.

**Bounty:** https://make.fun/bounty/best-spot-the-difference-game-20261215-0400

## The paintings

1. **Harbour at Dawn** — 6 differences among boats, gulls and dock crates.
2. **Alpine Cabin** — 7 differences in snow, smoke and one snowman's scarf.
3. **Lantern Market** — 9 differences among stalls, signs and a market cat.
4. **The Fern House** — 10 differences in glass, leaves and small creatures.
5. **Desert Caravan** — 11 differences at dusk, where shadows lie.
6. **Observatory Night** — 12 differences under the aurora.

Differences are designed, not pixel noise: objects vanish, colours swap,
signs are re-lettered, reflections disappear, clocks jump an hour. Every
scene is painted procedurally on canvas from a fixed seed, so both panels
are identical except for exactly the changes you are hunting.

## How to play

- **Mouse:** click a changed spot in either painting. A gold ring lands on
  both panels with a sparkle burst and a chime that climbs with your streak.
- **Keyboard:** arrows / WASD move the crosshair, Tab swaps panel,
  Enter or Space marks the spot.
- **Timer:** the brass bar drains; each find buys +6 seconds, each mistake
  costs −8 seconds and breaks your streak.
- **Hint (H):** a breathing halo circles one unfound change for a few
  seconds and names its region. Costs 150 points; hints are limited.
- **Loupe:** hold Shift or press L for a ×2.25 brass magnifier.
- **P** pause · **M** mute · **R** restart painting · **?** help.

Finish a painting for a star rating based on time left and mistakes, then
move on to the next, harder canvas. Sound is synthesised live with WebAudio;
there are no audio files and no network requests.

## Run it

```sh
node serve.ts            # serves game/ at http://localhost:8080
```

Or open `game/index.html` through any static file server. Screenshot poses
are built in: `?shot=cover`, `?shot=harbour`, `?shot=hint`, `?shot=night`
freeze deterministic mid-hunt states.

Hand in the entry (copies `game/` + `screenshots/` and writes the dossier):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/src/scenes-*.js` — the six procedural paintings and their difference lists
- `game/src/paint-primitives.js` — the shared brush-box
- `game/src/levels-and-differences.js` — campaign order, timers, hit-testing
- `game/src/render-hud-and-panels.js` — HUD, markers, loupe, cards
- `game/src/sound-synth.js` — WebAudio chimes, thuds and fanfares
- `game/src/main-boot-and-shots.js` — state, input, screenshot poses
