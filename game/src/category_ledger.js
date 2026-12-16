// Category ledger: the strip under the panels that tallies, per mutation
// class, how many differences are found out of how many the set holds —
// so the player always knows what kind of change is still hiding.

import { MUTATION_CLASSES, CLASS_LABELS } from './observatory_scene_catalog.js';

export function ledgerCounts(set, foundIds) {
  return MUTATION_CLASSES.map((cls) => {
    const inClass = set.diffs.filter((d) => d.cls === cls);
    return {
      cls,
      label: CLASS_LABELS[cls],
      total: inClass.length,
      found: inClass.filter((d) => foundIds.has(d.id)).length,
    };
  });
}

const CLASS_COLORS = {
  color: '#ff5d47', vanish: '#4cc9f0', shift: '#ffd60a', scale: '#80ed99',
  rotate: '#f72585', count: '#ffb703', label: '#c77dff',
};

export function drawCategoryLedger(ctx, x, y, w, set, foundIds) {
  const rows = ledgerCounts(set, foundIds);
  const cellW = w / rows.length;
  ctx.save();
  ctx.fillStyle = 'rgba(8,24,43,0.92)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 52, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(160,225,255,0.45)'; ctx.lineWidth = 1.6; ctx.stroke();
  rows.forEach((row, i) => {
    const cx = x + i * cellW;
    ctx.fillStyle = CLASS_COLORS[row.cls];
    ctx.beginPath(); ctx.arc(cx + 16, y + 17, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#eaf6ff';
    ctx.font = '800 13px system-ui, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(row.label, cx + 27, y + 17);
    ctx.font = '900 17px system-ui, sans-serif';
    ctx.fillStyle = row.total > 0 && row.found === row.total ? '#80ed99' : '#ffffff';
    ctx.fillText(`${row.found}/${row.total}`, cx + 16, y + 38);
    // pips: one per difference in the class
    for (let p = 0; p < row.total; p++) {
      ctx.beginPath();
      ctx.arc(cx + 62 + p * 13, y + 38, 4.4, 0, Math.PI * 2);
      if (p < row.found) { ctx.fillStyle = CLASS_COLORS[row.cls]; ctx.fill(); }
      else { ctx.strokeStyle = 'rgba(234,246,255,0.55)'; ctx.lineWidth = 1.4; ctx.stroke(); }
    }
    if (i > 0) {
      ctx.strokeStyle = 'rgba(160,225,255,0.18)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(cx, y + 8); ctx.lineTo(cx, y + 44); ctx.stroke();
    }
  });
  ctx.restore();
}
