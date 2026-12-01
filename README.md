[![Verdant Acres](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/cocolats18-svg/best-gardening-game-20261201-2200-entry/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/cocolats18-svg/best-gardening-game-20261201-2200-entry/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

# Verdant Acres — a year in the garden

Mabel the gardener has one allotment, four seasons and forty days. Hoe the
soil, plant six kinds of seed, keep the beds watered with the can in your
hand, and harvest ripe crops into the basket before the weeds, the aphids or
a dry spell get them. Sell the harvest at market, fill the day's order for
double pay, and meet both season goals before winter tucks the beds in.

Pure static files: open `game/index.html` in desktop Chrome and play — no build
step, no network requests, all art drawn on canvas and all sound synthesized
with WebAudio.

## How to play

- **Mouse** — click a bed to use the tool or seed in hand; click a seed, a tool
  or a button in the side panels.
- **1–6** — pick a seed: tomato, carrot, pumpkin, sunflower, strawberry, lettuce.
- **Q / W / E** — hoe, watering can, harvest basket.
- **R** — refill the watering can at the old stone well.
- **Space** — end the day: crops grow, the weather rolls, weeds creep in.
- **P / Esc** pauses, **M** mutes, **Enter** or click starts and restarts.

## The year

- Four seasons of ten days: Spring, Summer, Autumn, Winter. Each crop loves
  some seasons, tolerates others and refuses Winter — except hardy lettuce.
- Sunny days dry the soil; cloudy days are kind; rain waters every bed and
  refills the can for free.
- Watered soil grows a crop a stage a day. Dry soil for three days and the
  crop withers. Weeds block growth until pulled; aphids eat a ripe crop in
  two days unless shooed.
- The market order each day pays double for a few of one crop. The season
  goals are 60 crops harvested and 200 coins earned.

## Scoring

- A harvested crop is worth 5 points, its sale price in coins on top.
- A completed market order pays double and adds its reward to the score.
- The final score adds the coins left in the purse at year's end.

## Files

- `game/index.html` — the page, canvas and styles.
- `game/src/main.js` — bootstrap, fixed-step loop, `?shot=` screenshot scenes.
- `game/src/config.js` — every tuning number: crops, seasons, prices, goals.
- `game/src/garden.js` — the rules: plots, growth, water, weeds, pests, the market.
- `game/src/render.js` — the canvas art, the HUD, the calendar and the screens.
- `game/src/input.js` — keyboard and mouse input.
- `game/src/audio.js` — synthesized WebAudio sounds and the music-box melody.
- `game/src/shots.js` — deterministic scenes for the screenshots.
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to `/output`
  and writes `/output/dossier.json` with the vendored make.fun library.
- `serve.ts` — `node serve.ts` serves `game/` on http://localhost:8080 for local play.

## Screenshots

`1-start.jpg` (title over a fresh spring garden), `2-play.jpg` (summer, crops
at every stage, watering can in hand, calendar on screen), `3-harvest.jpg`
(autumn, beds full of ripe crops, basket full, order complete), `4-end.jpg`
(the year-end summary with the final score).
