[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/wk051420062-source/makefun-clockwork-lighthouse/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/wk051420062-source/makefun-clockwork-lighthouse/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Clockwork Lighthouse

A complete, original point-and-click adventure game, built for the make.fun
bounty **“Make the best point and click game”**
(https://make.fun/bounty/best-point-and-click-game-20261206-2000).

## The game

You are **Wren**, apprentice to old Marlow, keeper of a lighthouse on a
stormy coast. Tonight the great lamp has gone dark, and the ship *Meridian*
is out in the storm. Restore the light before she runs aground.

Four hand-painted scenes, one inventory chain, no dead ends:

1. **Keeper's Cottage** — take the Brass Key, the Oil Can, the Flint Striker
   and the Crusty Bread; read Marlow's note.
2. **Storm Cliff Path** — unlock the lighthouse door with the Key; feed the
   grey gull Bread and she drops a Brass Gear.
3. **Engine Room** — oil the furnace and light it with Flint; fit the Gear
   in the gearbox; turn the Crank to send power upward.
4. **Lamp Room** — oil the great lamp, strike the Flint, and the light
   returns. Win screen with your time and action count.

Every hotspot answers with a line when the wrong item is used, and the
objective line in the top bar always says what to do next.

## How to play

- **Mouse:** click to walk; click a glowing hotspot to examine or use it.
  Click an inventory item to select it, then click a hotspot to use it on
  that thing. Click the dialogue bar to advance a line.
- **Keyboard:** Tab cycles hotspots, Enter uses the focused one, ←/→ walk,
  Esc pauses, M mutes.
- **Sound:** all effects are synthesised with WebAudio (clicks, chimes,
  thunder, rain) — no audio files, no network requests.

## Play it

```sh
node serve.ts            # serves game/ on http://localhost:8080
```

Open http://localhost:8080 in a desktop browser. The game is static files
under `game/` only: `index.html` plus ES modules, no build step, no network.

## Screenshots

`shots.json` lists the four staged shots (`?shot=start|play|puzzle|end`,
`&seed=1`); the renders are in `screenshots/`:

1. `1-start.jpg` — the cottage, Marlow's line, Key and Bread in the pack
2. `2-play.jpg` — the storm cliff path, gull and lighthouse door
3. `3-puzzle.jpg` — the engine room, furnace lit, Gear and Flint in hand
4. `4-end.jpg` — the lamp lit, “THE LIGHT IS BACK!”

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to `/output` and writes `/output/dossier.json` with the vendored
`vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

| Path | What it is |
| --- | --- |
| `game/index.html` | Page shell, canvas, status line |
| `game/src/main.js` | Boot, game loop, screens, input routing |
| `game/src/world.js` | Scenes, hotspots, inventory, puzzle chain |
| `game/src/render.js` | All painted art: four scenes, characters, UI |
| `game/src/input.js` | Mouse + keyboard |
| `game/src/audio.js` | Synthesised WebAudio effects |
| `game/src/shots.js` | Deterministic screenshot staging |
| `game/src/config.js` | Tuning, palette, copy |
| `main.ts` | Hand-in program (kit starter, unchanged) |
| `vendor/makefun-game.ts` | make.fun library, copied from the kit unchanged |
| `serve.ts` | Local static server for play-testing |
| `shots.json` | Screenshot list |
| `screenshots/` | Four real renders of the game's own code |

MIT licensed (see `LICENSE`). All art, story, dialogue and names are
original — no copied commercial game.
