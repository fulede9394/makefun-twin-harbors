# Twin Harbors — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/fulede9394/makefun-twin-harbors/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/fulede9394/makefun-twin-harbors/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A desktop spot-the-difference game: two near-identical harbour pictures
side by side, painted entirely with canvas code. Click a difference on
either picture and it is ringed on both.

## How it plays

- Three harbours, rising difficulty: **Dusk Harbor** (5 differences),
  **Market Morning** (7), **Lantern Night** (9). Same quay, new light,
  new tricks each time.
- Differences are painted by design: a flag repainted, the harbour cat
  gone, the church clock telling another time, a lamp out, a reflection
  missing, an extra barrel on the dock.
- HUD shows how many differences are **still hiding**, found count,
  elapsed time and score. A find scores 200; a wrong click costs 50 and
  shakes the board; a hint (3 per level) pulses a dashed ring around a
  remaining difference for 100 points. Clearing a level adds a time bonus.
- Keyboard: **H** hint, **R** restart, **1–3** jump to a level,
  **Enter** confirm. Mouse clicks either panel.
- Win screens list what you spotted; clearing all three harbours shows
  the grand total.

## Structure

- `game/index.html` — page, HUD and overlay.
- `game/src/main.js` — game state, input, scoring, render loop, and the
  staged `?shot=` states used for screenshots.
- `game/src/scene.js` — the harbour painter; the right panel is the same
  drawing with a set of mutation keys applied, one per difference.
- `game/src/levels.js` — palettes, seeds, difference sets and targets.
- `game/src/audio.js` — synthesised WebAudio effects, no audio files.
- `main.ts` — copies `game/` and `screenshots/` to the output directory
  and writes `dossier.json` via `vendor/makefun-game.ts`.

No network requests, no libraries, no assets: every pixel is drawn by
the game's own code, deterministically from each level's seed.
