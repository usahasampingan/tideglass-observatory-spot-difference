// Zone hint system: two-stage hints. First press names the zone and the
// mutation class of one unfound difference and washes that band of both
// panels; second press tightens to a pulsing ring around the prop itself.

import { SCENE_W } from './observatory_scene_catalog.js';
import { CLASS_LABELS } from './observatory_scene_catalog.js';

const ZONE_BANDS = {
  SKY: [0, 150], SEA: [150, 240], DOME: [150, 378], DECK: [362, 452], 'TIDE POOL': [444, 520],
};

export function pickHintTarget(set, foundIds, rng) {
  const open = set.diffs.filter((d) => !foundIds.has(d.id));
  if (open.length === 0) return null;
  return open[Math.floor(rng() * open.length)];
}

export function hintText(hint) {
  if (!hint) return '';
  return hint.stage === 1
    ? `HINT: a ${CLASS_LABELS[hint.diff.cls]} hides in the ${hint.diff.zone}`
    : `HINT: ${CLASS_LABELS[hint.diff.cls]} — inside the pulsing ring`;
}

export function drawZoneHint(ctx, panelOrigins, hint, nowMs) {
  if (!hint) return;
  const pulse = 0.55 + 0.45 * Math.sin(nowMs / 220);
  for (const origin of panelOrigins) {
    ctx.save();
    if (hint.stage === 1) {
      const [y0, y1] = ZONE_BANDS[hint.diff.zone];
      ctx.fillStyle = `rgba(255,214,10,${0.10 + 0.07 * pulse})`;
      ctx.fillRect(origin.x, origin.y + y0, SCENE_W, y1 - y0);
      ctx.strokeStyle = `rgba(255,214,10,${0.55 + 0.4 * pulse})`;
      ctx.lineWidth = 3; ctx.setLineDash([12, 8]);
      ctx.strokeRect(origin.x + 3, origin.y + y0 + 3, SCENE_W - 6, y1 - y0 - 6);
    } else {
      const cx = origin.x + hint.diff.center.x;
      const cy = origin.y + hint.diff.center.y;
      const r = hint.diff.hitRadius + 26 + 7 * pulse;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.lineWidth = 4.5; ctx.strokeStyle = `rgba(255,214,10,${0.6 + 0.4 * pulse})`; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, r + 9, 0, Math.PI * 2);
      ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(16,35,59,0.8)'; ctx.stroke();
    }
    ctx.restore();
  }
}
