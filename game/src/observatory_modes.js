// Observatory modes: three named ways to hunt the same 570 differences.
// SURVEY is the classic clock, BLITZ halves the clock for double score,
// ZEN removes the clock and the misclick penalty entirely. Keys 1/2/3
// switch mode mid-run (the current set is re-dealt under the new rules);
// the HUD chips and the timer readout always name the active mode.

export const MODES = [
  {
    id: 'survey', key: '1', name: 'SURVEY',
    tagline: 'classic clock',
    budgetScale: 1, findBonus: 4, misclickCost: 5,
    hints: 3, scoreScale: 1, endlessClock: false,
  },
  {
    id: 'blitz', key: '2', name: 'BLITZ',
    tagline: 'half clock, double score',
    budgetScale: 0.45, findBonus: 2, misclickCost: 8,
    hints: 1, scoreScale: 2, endlessClock: false,
  },
  {
    id: 'zen', key: '3', name: 'ZEN',
    tagline: 'no clock, no penalty',
    budgetScale: 1, findBonus: 0, misclickCost: 0,
    hints: 5, scoreScale: 1, endlessClock: true,
  },
];

export function modeById(id) {
  return MODES.find((m) => m.id === id) || MODES[0];
}

export function modeByKey(key) {
  return MODES.find((m) => m.key === key) || null;
}

/** One-line rule summary for the footer, e.g. "BLITZ: find +2s, misclick -8s, score x2". */
export function modeRuleText(mode) {
  if (mode.endlessClock) return `${mode.name}: no clock, misclick free, ${mode.hints} hints`;
  const score = mode.scoreScale > 1 ? `, score x${mode.scoreScale}` : '';
  return `${mode.name}: find +${mode.findBonus}s, misclick -${mode.misclickCost}s${score}, ${mode.hints} hint${mode.hints === 1 ? '' : 's'}`;
}

/** Draw the three mode chips (active one filled) at the HUD's top-left. */
export function drawModeChips(ctx, x, y, activeMode) {
  const chipW = 158, chipH = 24, gap = 8;
  MODES.forEach((mode, i) => {
    const cx = x + i * (chipW + gap);
    const active = mode.id === activeMode.id;
    ctx.beginPath(); ctx.roundRect(cx, y, chipW, chipH, 8);
    ctx.fillStyle = active ? '#ffd60a' : 'rgba(10,30,56,0.92)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = active ? '#10233b' : 'rgba(159,216,242,0.65)';
    ctx.stroke();
    ctx.fillStyle = active ? '#10233b' : '#9fd8f2';
    ctx.font = '900 15px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${mode.key} ${mode.name}`, cx + chipW / 2, y + chipH / 2 + 1);
  });
  ctx.textAlign = 'left';
}
