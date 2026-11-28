[![u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/vickyair1/lullock/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/vickyair1/lullock/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock — the bedtime puzzle that dims you to sleep

A complete, original, playable web app that runs offline in desktop Chrome from its own files. An entry for [make.fun's "Lullock: the bedtime puzzle that dims you to sleep" bounty](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95).

One slow rotating puzzle: three rings turn gently around a moonlit dial. Drag a ring — or pick one with **1 / 2 / 3** and nudge it with **← / →** — until its star rests at the top. Each ring that settles dims the garden a little more and quiets the night sound a little further. When all three rest, the puzzle dissolves into a short breathing cue: breathe in for four, out for six, three slow breaths, then good night.

There is no score, no timer, no fail state and no fast action. The whole point is a calm wind-down for an adult who plays to switch off.

## What is in the game

- **A moonlit garden, drawn live**: indigo sky, slow stars, a soft moon, silhouetted hills and pines, fireflies drifting through the dark — all procedural canvas art, no image files.
- **Three slow rings**: each turns at its own gentle pace on its own, so the puzzle is always moving; drag any ring to turn it by hand. A ring settles with a soft chime and a warm glow when its star rests at the top.
- **Dimming and quieting that build together**: every settled ring deepens the dusk and lowers the ambient pad, smoothly, with no sudden jump in light or volume. A slow drift dims the scene a little even while you think.
- **A closing breathing cue**: when the last ring settles, a glowing circle breathes with you — in for four, out for six, three breaths — then "Good night." Begin again for a new puzzle, or stay a while and keep breathing.
- **Synthesised sound, no audio files**: a soft two-note night pad and a gentle settle chime, all made live with WebAudio. **M** or the small moon button quiets it entirely.
- **Keyboard and mouse**: drag rings with the mouse, **1 / 2 / 3** to choose a ring, **← / →** to turn it slowly, **M** to mute, **Enter** to begin.

## Play it

```sh
node serve.ts
# then open http://localhost:8080
```

No install, no network: serve `game/` with any static server and open `index.html`.

## Files

- `main.ts` — the handover program; `vendor/makefun-game.ts` is the kit's file, unchanged.
- `game/index.html` — the page; `game/src/` holds the game, one file per job: `config.js` (tuning and palette), `random.js` (seeded chance), `audio.js` (night pad, chime, quieting), `puzzle.js` (rings, turning, settling), `render.js` (the garden, the dial, the dusk), `breathing.js` (the closing cue), `input.js` (mouse and keys), `shots.js` (screenshot states), `main.js` (the session flow).
- `screenshots/` — four real renders of the app's own code: the puzzle turning, one ring settled, the dusk deepening, and the breathing cue.
