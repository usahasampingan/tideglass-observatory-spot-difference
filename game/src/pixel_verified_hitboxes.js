// Pixel-verified hitboxes: both panels are rendered offscreen and every
// difference must prove itself in pixels — enough changed pixels inside
// its hitbox, and no stray changes outside all hitboxes — or the whole
// set is rerolled with the next attempt seed.

import { SCENE_W, SCENE_H } from './observatory_scene_catalog.js';
import { generateSet } from './seeded_difference_generator.js';
import { paintPanel } from './observatory_renderer.js';

export const MIN_CHANGED_PIXELS = 140;
export const MAX_STRAY_PIXELS = 60;
const CHANNEL_DELTA = 36;

function renderOffscreen(set, mutated) {
  const canvas = document.createElement('canvas');
  canvas.width = SCENE_W; canvas.height = SCENE_H;
  paintPanel(canvas.getContext('2d'), set, mutated);
  return canvas;
}

/** Verify one generated set in pixels. Returns per-difference counts. */
export function verifySetPixels(set) {
  const a = renderOffscreen(set, false).getContext('2d').getImageData(0, 0, SCENE_W, SCENE_H).data;
  const b = renderOffscreen(set, true).getContext('2d').getImageData(0, 0, SCENE_W, SCENE_H).data;
  const changedIn = set.diffs.map(() => 0);
  let stray = 0;
  for (let y = 0; y < SCENE_H; y++) {
    for (let x = 0; x < SCENE_W; x++) {
      const i = (y * SCENE_W + x) * 4;
      const delta = Math.max(
        Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]),
      );
      if (delta <= CHANNEL_DELTA) continue;
      let claimed = false;
      for (let d = 0; d < set.diffs.length; d++) {
        const diff = set.diffs[d];
        const dx = x - diff.center.x, dy = y - diff.center.y;
        const reach = diff.hitRadius + 26; // shifted/scaled paint may spill a little
        if (dx * dx + dy * dy <= reach * reach) { changedIn[d]++; claimed = true; break; }
      }
      if (!claimed) stray++;
    }
  }
  const failures = set.diffs
    .filter((d, i) => changedIn[i] < MIN_CHANGED_PIXELS)
    .map((d, i) => ({ id: d.id, kind: d.kind, cls: d.cls, changed: changedIn[d.id] }));
  return { ok: failures.length === 0 && stray <= MAX_STRAY_PIXELS, changedIn, stray, failures };
}

/** Generate + verify, rerolling with the next attempt seed until fair. */
export function buildVerifiedSet(runSeed, setNumber, maxAttempts = 40) {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const set = generateSet(runSeed, setNumber, attempt);
    const report = verifySetPixels(set);
    if (report.ok) return { set, report, attempts: attempt + 1 };
  }
  throw new Error(`pixel verifier could not certify set ${setNumber} for seed ${runSeed}`);
}
