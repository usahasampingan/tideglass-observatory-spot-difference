# Tideglass Observatory

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/usahasampingan/tideglass-observatory-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/usahasampingan/tideglass-observatory-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

A spot-the-difference hunt inside a glass observatory on the tide line:
dawn sky, sea horizon, glass dome, observation deck and tide pool, drawn
as two near-identical panels.

- **10 seeded sets, 130 differences** (6, 8, 10, 12, 13, 14, 15, 16, 17,
  19 per set), then endless sets past set 10.
- **7 mutation classes** — colour, vanish, shift, scale, rotate, count,
  label — tallied live in the category ledger strip.
- **Pixel-verified hitboxes**: both panels render offscreen and every
  difference must change enough pixels inside its >=30px-radius hitbox
  (with a spacing gate between differences) or the set is rerolled.
- **Twin 2x magnifier loupe** (L) on both panels at the same spot,
  ghost mirror crosshair, two-stage zone hints (H), streak timer
  (find +4s, misclick -5s), mouse + keyboard, WebAudio chimes,
  win/lose screens and seed replay (`?seed=` / R).

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Click either panel to mark a difference. Arrows/WASD + Enter hunt by
keyboard; P pauses, M mutes, N advances after a clear.

## Layout

- `game/` — static game, no build step, no network requests.
  Modules under `game/src/` are named for their job:
  `seeded_difference_generator.js`, `pixel_verified_hitboxes.js`,
  `observatory_scene_catalog.js`, `observatory_renderer.js`,
  `category_ledger.js`, `twin_magnifier_loupe.js`,
  `zone_hint_system.js`, `streak_timer_pressure.js`,
  `tideglass_audio.js`, `main.js`.
- `screenshots/` — four real renders of the game (cover first).
- `main.ts` — hands the entry in: copies `game/` + `screenshots/` to
  the output directory and writes `dossier.json` via the vendored
  `vendor/makefun-game.ts` (kit copy, unchanged).

MIT licensed; see `LICENSE`.
