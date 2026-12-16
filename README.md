# Tideglass Observatory

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/usahasampingan/tideglass-observatory-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/usahasampingan/tideglass-observatory-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A spot-the-difference hunt inside a glass observatory on the tide line:
dawn sky, sea horizon, glass dome, observation deck and tide pool, drawn
as two near-identical panels with 56 named props under eight sky moods,
each with its own backdrop motif (aurora ribbons, storm rain, ember ash,
violet rings, coral bloom, dawn rays, noon sparkle, deep starfield).

- **30 seeded sets, 570 differences** (8, 10, 11, 12, 13, 14, 14, 15,
  15, 16, 16, 17, 18, 20, 21, 21, 22, 22, 23, 23, 23, then nine sets
  of 24), then endless sets past set 30 at the 24-difference peak.
- **3 modes** (keys 1/2/3, switchable mid-run, shown as HUD chips):
  SURVEY classic clock (find +4s, misclick -5s, 3 hints), BLITZ half
  clock for double score (find +2s, misclick -8s, 1 hint), ZEN no clock
  and no misclick penalty (5 hints, `∞ ZEN` readout).
- **7 mutation classes** — colour, vanish, shift, scale, rotate, count,
  label — tallied live in the category ledger strip.
- **Pixel-verified hitboxes**: both panels render offscreen and every
  difference must change enough pixels inside its >=30px-radius hitbox
  (with a spacing gate between differences) or the set is rerolled.
- **Twin 2x magnifier loupe** (L) on both panels at the same spot,
  ghost mirror crosshair, two-stage zone hints (H), streak timer,
  mouse + keyboard, WebAudio chimes, win/lose screens and seed replay
  (`?seed=` / R, `?mode=blitz|zen|survey`).

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Click either panel to mark a difference. Keys 1/2/3 switch
SURVEY/BLITZ/ZEN (the set re-deals under the new rules). Arrows/WASD +
Enter hunt by keyboard; P pauses, M mutes, N advances after a clear.

## Layout

- `game/` — static game, no build step, no network requests.
  Modules under `game/src/` are named for their job:
  `seeded_difference_generator.js`, `pixel_verified_hitboxes.js`,
  `observatory_scene_catalog.js`, `observatory_renderer.js`,
  `observatory_modes.js` (SURVEY/BLITZ/ZEN rules + HUD chips),
  `category_ledger.js`, `twin_magnifier_loupe.js`,
  `zone_hint_system.js`, `streak_timer_pressure.js`,
  `tideglass_audio.js`, `main.js`.
- `screenshots/` — four real renders of the game (cover first).
- `main.ts` — hands the entry in: copies `game/` + `screenshots/` to
  the output directory and writes `dossier.json` via the vendored
  `vendor/makefun-game.ts` (kit copy, unchanged).

MIT licensed; see `LICENSE`.
