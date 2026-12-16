// Tideglass Observatory — spot-the-difference across 30 seeded sets,
// 570 pixel-verified differences (8 to 24 per set), then endless.
// Three modes (1 SURVEY / 2 BLITZ / 3 ZEN), twin 2x loupe, category
// ledger, two-stage zone hints, streak timer, eight sky motifs.

import { SCENE_W, SCENE_H, CLASS_LABELS } from './observatory_scene_catalog.js';
import { generateSet, diffCountForSet, TOTAL_DIFFS, TOTAL_SETS, mulberry32 } from './seeded_difference_generator.js';
import { MODES, modeById, modeByKey, modeRuleText, drawModeChips } from './observatory_modes.js';
import { buildVerifiedSet, verifySetPixels } from './pixel_verified_hitboxes.js';
import { paintPanel } from './observatory_renderer.js';
import { drawCategoryLedger } from './category_ledger.js';
import { drawTwinLoupe } from './twin_magnifier_loupe.js';
import { pickHintTarget, hintText, drawZoneHint } from './zone_hint_system.js';
import { StreakTimer } from './streak_timer_pressure.js';
import { TideglassAudio } from './tideglass_audio.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const PANEL_ORIGINS = [{ x: 24, y: 96 }, { x: 656, y: 96 }];

const canvas = document.getElementById('game');
canvas.width = VIEW_W; canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const audio = new TideglassAudio();
const params = new URLSearchParams(location.search);

let session = null;

function panelCanvas(set, mutated) {
  const c = document.createElement('canvas');
  c.width = SCENE_W; c.height = SCENE_H;
  paintPanel(c.getContext('2d'), set, mutated);
  return c;
}

function startSet(runSeed, setNumber, carry = {}) {
  const { set } = buildVerifiedSet(runSeed, setNumber);
  const mode = modeById(carry.modeId || session?.mode?.id || params.get('mode'));
  session = {
    runSeed, setNumber, set, mode,
    panels: [panelCanvas(set, false), panelCanvas(set, true)],
    foundIds: new Set(),
    foundOrder: [],
    timer: new StreakTimer(set.diffs.length, mode),
    hintsLeft: mode.hints,
    hint: null,
    loupe: false,
    pointer: { x: SCENE_W / 2, y: SCENE_H / 2 },
    pointerPanel: 1,
    phase: 'playing', // playing | clear | victory | lose
    paused: false,
    frozen: false,
    score: carry.score || 0,
    totalFound: carry.totalFound || 0,
    misclicks: [],
    toast: '',
    toastUntil: 0,
    lastFindAt: 0,
  };
  announce(`Set ${setNumber} in ${mode.name} mode: find ${set.diffs.length} differences.`);
  return session;
}

function announce(text) { if (statusEl) statusEl.textContent = text; }
function toast(text, ms = 2600) {
  session.toast = text;
  session.toastUntil = performance.now() + ms;
}
function leftCount() { return session.set.diffs.length - session.foundIds.size; }

function applyFind(diff, { silent = false } = {}) {
  session.foundIds.add(diff.id);
  session.foundOrder.push(diff.id);
  session.totalFound += 1;
  const gained = session.timer.onFind();
  session.score += gained;
  session.lastFindAt = performance.now();
  if (session.hint && session.hint.diff.id === diff.id) session.hint = null;
  if (!silent) {
    audio.find(session.timer.streak);
    const bonus = session.mode.endlessClock ? '' : `  (+${session.mode.findBonus}s)`;
    toast(`Found ${CLASS_LABELS[diff.cls]} in the ${diff.zone}  +${gained}${session.timer.streak > 1 ? `  streak x${session.timer.streak}` : ''}${bonus}`);
  }
  if (leftCount() === 0) {
    session.phase = session.setNumber === TOTAL_SETS ? 'victory' : 'clear';
    if (!silent) audio.clear();
    announce(session.phase === 'victory'
      ? `Observatory mastered: all ${TOTAL_DIFFS} differences found.`
      : `Set ${session.setNumber} clear.`);
  }
}

function markAt(point) {
  if (!session || session.phase !== 'playing' || session.paused) return;
  audio.ensure();
  let best = null; let bestDist = Infinity;
  for (const diff of session.set.diffs) {
    const dx = point.x - diff.center.x, dy = point.y - diff.center.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= diff.hitRadius && dist < bestDist) { best = diff; bestDist = dist; }
  }
  if (best && !session.foundIds.has(best.id)) { applyFind(best); return; }
  if (best) { toast('Already marked — keep hunting.'); return; }
  session.timer.onMisclick();
  session.misclicks.push({ x: point.x, y: point.y, at: performance.now() });
  audio.misclick();
  toast(session.mode.endlessClock
    ? 'Not a difference  (ZEN: no penalty, streak broken)'
    : `Not a difference  (-${session.mode.misclickCost}s, streak broken)`);
  if (session.timer.expired) loseSet();
}

function loseSet() {
  session.phase = 'lose';
  audio.lose();
  announce(`Time up. ${leftCount()} differences remained.`);
}

function useHint() {
  if (!session || session.phase !== 'playing' || session.paused) return;
  audio.ensure();
  if (session.hintsLeft <= 0) { toast('No hints left this set.'); return; }
  if (session.hint && session.hint.stage === 1 && !session.foundIds.has(session.hint.diff.id)) {
    session.hint.stage = 2;
  } else {
    const rng = mulberry32((session.runSeed ^ (session.setNumber * 131) ^ (session.foundIds.size * 17) ^ session.hintsLeft) >>> 0);
    const target = pickHintTarget(session.set, session.foundIds, rng);
    if (!target) return;
    session.hint = { diff: target, stage: 1 };
  }
  session.hintsLeft -= 1;
  audio.hint();
  toast(hintText(session.hint), 4200);
}

function nextSet() {
  startSet(session.runSeed, session.setNumber + 1, session);
}
function retrySet() {
  const carry = { score: session.score, totalFound: session.totalFound - session.foundIds.size, modeId: session.mode.id };
  startSet(session.runSeed, session.setNumber, carry);
}
/** Switch SURVEY/BLITZ/ZEN: re-deal the current set under the new rules,
 *  keeping the run score and the found-so-far total honest. */
function switchMode(mode) {
  if (!session || session.mode.id === mode.id) return session;
  const carry = {
    score: session.score,
    totalFound: session.totalFound - session.foundIds.size,
    modeId: mode.id,
  };
  startSet(session.runSeed, session.setNumber, carry);
  toast(`${mode.name} mode — ${mode.tagline}. Set re-dealt.`, 3200);
  return session;
}

// ---------- drawing ------------------------------------------------------

function drawHud(now) {
  const s = session;
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#0a1e38'); g.addColorStop(1, '#061426');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 29px system-ui, sans-serif';
  ctx.fillText('TIDEGLASS OBSERVATORY', 24, 24);
  ctx.fillStyle = '#9fd8f2';
  ctx.font = '800 16px system-ui, sans-serif';
  const setLabel = s.setNumber <= TOTAL_SETS ? `SET ${s.setNumber} / ${TOTAL_SETS}` : `ENDLESS SET ${s.setNumber}`;
  ctx.fillText(`${setLabel}  •  ${s.set.mood.name}  •  ${s.set.diffs.length} DIFFS  •  ${TOTAL_DIFFS} TOTAL`, 24, 50);
  drawModeChips(ctx, 24, 64, s.mode);

  // LEFT counter: the biggest number on screen.
  const left = leftCount();
  ctx.fillStyle = left === 0 ? '#1e7a46' : '#ffd60a';
  ctx.beginPath(); ctx.roundRect(520, 10, 240, 66, 14); ctx.fill();
  ctx.strokeStyle = '#10233b'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#10233b';
  ctx.font = '900 40px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`LEFT: ${left}`, 640, 44);

  // Timer bar + seconds.
  const urgent = s.timer.urgent && s.phase === 'playing';
  ctx.textAlign = 'right';
  ctx.fillStyle = urgent && Math.floor(now / 300) % 2 === 0 ? '#ff5d47' : '#ffffff';
  ctx.font = '900 34px system-ui, sans-serif';
  const secs = Math.ceil(s.timer.remaining);
  ctx.fillText(s.mode.endlessClock ? '∞ ZEN' : `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, 1256, 30);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath(); ctx.roundRect(996, 54, 260, 14, 7); ctx.fill();
  ctx.fillStyle = urgent ? '#ff5d47' : '#2ec4b6';
  ctx.beginPath(); ctx.roundRect(996, 54, Math.max(0, 260 * s.timer.fraction), 14, 7); ctx.fill();
  ctx.fillStyle = '#9fd8f2';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText(`SCORE ${s.score}   STREAK x${s.timer.streak}   HINTS ${s.hintsLeft}   SEED ${s.runSeed}`, 1256, 84);
  ctx.textAlign = 'left';
}

function drawPanels(now) {
  const s = session;
  PANEL_ORIGINS.forEach((origin, i) => {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
    ctx.drawImage(s.panels[i], origin.x, origin.y);
    ctx.restore();
    ctx.strokeStyle = '#eaf6ff'; ctx.lineWidth = 3;
    ctx.strokeRect(origin.x, origin.y, SCENE_W, SCENE_H);
  });

  drawZoneHint(ctx, PANEL_ORIGINS, s.hint, now);

  // Found markers: twin numbered rings on both panels.
  s.foundOrder.forEach((id, idx) => {
    const diff = s.set.diffs[id];
    for (const origin of PANEL_ORIGINS) {
      const cx = origin.x + diff.center.x, cy = origin.y + diff.center.y;
      ctx.beginPath(); ctx.arc(cx, cy, diff.hitRadius * 0.82, 0, Math.PI * 2);
      ctx.lineWidth = 5; ctx.strokeStyle = '#ffd60a'; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, diff.hitRadius * 0.82 + 5, 0, Math.PI * 2);
      ctx.lineWidth = 2.4; ctx.strokeStyle = '#10233b'; ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + diff.hitRadius * 0.62, cy - diff.hitRadius * 0.62, 13, 0, Math.PI * 2);
      ctx.fillStyle = '#ffd60a'; ctx.fill();
      ctx.lineWidth = 2.2; ctx.strokeStyle = '#10233b'; ctx.stroke();
      ctx.fillStyle = '#10233b';
      ctx.font = '900 14px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(idx + 1), cx + diff.hitRadius * 0.62, cy - diff.hitRadius * 0.62 + 1);
    }
  });

  // Misclick X marks, fading.
  s.misclicks = s.misclicks.filter((m) => now - m.at < 900);
  for (const m of s.misclicks) {
    const alpha = 1 - (now - m.at) / 900;
    for (const origin of PANEL_ORIGINS) {
      ctx.strokeStyle = `rgba(255,61,61,${alpha})`;
      ctx.lineWidth = 5; ctx.lineCap = 'round';
      const cx = origin.x + m.x, cy = origin.y + m.y;
      ctx.beginPath();
      ctx.moveTo(cx - 13, cy - 13); ctx.lineTo(cx + 13, cy + 13);
      ctx.moveTo(cx + 13, cy - 13); ctx.lineTo(cx - 13, cy + 13);
      ctx.stroke();
    }
  }

  // Panel labels last among the markers, pill sized to the text, so a
  // found ring near the corner can never swallow the SPOT count.
  PANEL_ORIGINS.forEach((origin, i) => {
    const label = i === 0 ? 'ORIGINAL' : `ALTERED — SPOT ${s.set.diffs.length}`;
    ctx.font = '900 15px system-ui, sans-serif';
    const pillW = Math.ceil(ctx.measureText(label).width) + 20;
    ctx.fillStyle = 'rgba(8,24,43,0.92)';
    ctx.beginPath(); ctx.roundRect(origin.x + 8, origin.y + 6, pillW, 25, 8); ctx.fill();
    ctx.fillStyle = i === 0 ? '#9fd8f2' : '#ffd60a';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(label, origin.x + 18, origin.y + 19);
  });

  if (s.loupe && s.phase === 'playing') {
    drawTwinLoupe(ctx, s.panels, PANEL_ORIGINS, s.pointer);
  }

  // Ghost mirror crosshair: solid where you point, dashed twin opposite.
  if (s.phase === 'playing') {
    PANEL_ORIGINS.forEach((origin, i) => {
      const cx = origin.x + s.pointer.x, cy = origin.y + s.pointer.y;
      ctx.save();
      ctx.strokeStyle = i === s.pointerPanel ? 'rgba(255,255,255,0.95)' : 'rgba(255,214,10,0.75)';
      ctx.lineWidth = 2.2;
      if (i !== s.pointerPanel) ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 22, cy); ctx.lineTo(cx - 8, cy);
      ctx.moveTo(cx + 8, cy); ctx.lineTo(cx + 22, cy);
      ctx.moveTo(cx, cy - 22); ctx.lineTo(cx, cy - 8);
      ctx.moveTo(cx, cy + 8); ctx.lineTo(cx, cy + 22);
      ctx.stroke();
      ctx.restore();
    });
  }
}

function drawOverlay() {
  const s = session;
  if (s.phase === 'playing' && !s.paused) return;
  ctx.fillStyle = 'rgba(6,20,38,0.55)';
  ctx.fillRect(0, 96, VIEW_W, SCENE_H);
  ctx.fillStyle = 'rgba(8,24,43,0.96)';
  ctx.beginPath(); ctx.roundRect(280, 268, 720, 196, 18); ctx.fill();
  ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let title; let line1; let line2;
  if (s.paused) {
    title = 'PAUSED'; line1 = 'The tide waits for no one — except now.'; line2 = 'Press P to resume';
  } else if (s.phase === 'clear') {
    title = `SET ${s.setNumber} CLEAR!`;
    const spare = s.mode.endlessClock ? 'ZEN, untimed' : `${Math.ceil(s.timer.remaining)}s to spare`;
    line1 = `${s.set.diffs.length}/${s.set.diffs.length} found in ${s.mode.name}  •  ${spare}  •  best streak x${s.timer.bestStreak}`;
    line2 = s.setNumber < TOTAL_SETS ? `Press N for set ${s.setNumber + 1} (${diffCountForSet(s.setNumber + 1)} differences)` : 'Press N to continue';
  } else if (s.phase === 'victory') {
    title = 'OBSERVATORY MASTERED!';
    line1 = `All ${TOTAL_DIFFS} differences across ${TOTAL_SETS} sets in ${s.mode.name}  •  score ${s.score}`;
    line2 = 'Press N for endless sets  •  1/2/3 switch mode  •  R replays this seed';
  } else {
    title = 'TIME UP';
    line1 = `${leftCount()} of ${s.set.diffs.length} differences stayed hidden`;
    line2 = 'Press Enter to retry this set';
  }
  ctx.fillStyle = '#ffd60a';
  ctx.font = `900 ${title.length > 18 ? 36 : 42}px system-ui, sans-serif`;
  ctx.fillText(title, 640, 322);
  // Shrink either line until it fits inside the overlay box.
  const fitFont = (weight, text) => {
    let size = 19;
    ctx.font = `${weight} ${size}px system-ui, sans-serif`;
    while (size > 13 && ctx.measureText(text).width > 672) {
      size -= 1;
      ctx.font = `${weight} ${size}px system-ui, sans-serif`;
    }
  };
  ctx.fillStyle = '#eaf6ff';
  fitFont(700, line1);
  ctx.fillText(line1, 640, 376);
  ctx.fillStyle = '#9fd8f2';
  fitFont(800, line2);
  ctx.fillText(line2, 640, 416);
}

function drawFooter(now) {
  const s = session;
  drawCategoryLedger(ctx, 24, 628, 1232, s.set, s.foundIds);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  if (s.toast && now < s.toastUntil) {
    ctx.fillStyle = '#ffd60a';
    ctx.font = '900 20px system-ui, sans-serif';
    ctx.fillText(s.toast, 24, 706);
  } else {
    ctx.fillStyle = '#cfe9f7';
    ctx.font = '700 17px system-ui, sans-serif';
    ctx.fillText('Click either panel  •  1 SURVEY  2 BLITZ  3 ZEN  •  L twin 2x loupe  •  H zone hint  •  Arrows + Enter  •  P pause', 24, 706);
  }
  ctx.fillStyle = '#7fb6d4';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText(`${modeRuleText(s.mode)}  •  every hitbox >=30px radius, pixel-verified before the set is dealt`, 24, 736);
  ctx.textAlign = 'right';
  ctx.fillText(`TOTAL FOUND ${s.totalFound} / ${TOTAL_DIFFS}`, 1256, 736);
  ctx.textAlign = 'left';
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (session && session.phase === 'playing' && !session.paused && !session.frozen) {
    session.timer.tick(dt);
    if (session.timer.expired) loseSet();
  }
  if (session) {
    drawHud(now);
    drawPanels(now);
    drawOverlay();
    drawFooter(now);
  }
  requestAnimationFrame(frame);
}

// ---------- input --------------------------------------------------------

function toScenePoint(event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * VIEW_W;
  const y = ((event.clientY - rect.top) / rect.height) * VIEW_H;
  for (let i = 0; i < PANEL_ORIGINS.length; i++) {
    const o = PANEL_ORIGINS[i];
    if (x >= o.x && x <= o.x + SCENE_W && y >= o.y && y <= o.y + SCENE_H) {
      return { point: { x: x - o.x, y: y - o.y }, panel: i };
    }
  }
  return null;
}

canvas.addEventListener('pointermove', (event) => {
  const hit = toScenePoint(event);
  if (hit && session) { session.pointer = hit.point; session.pointerPanel = hit.panel; }
});
canvas.addEventListener('pointerdown', (event) => {
  const hit = toScenePoint(event);
  if (!hit || !session) return;
  session.pointer = hit.point; session.pointerPanel = hit.panel;
  markAt(hit.point);
});

window.addEventListener('keydown', (event) => {
  if (!session) return;
  const key = event.key.toLowerCase();
  const step = event.shiftKey ? 4 : 14;
  const move = (dx, dy) => {
    session.pointer.x = Math.max(0, Math.min(SCENE_W, session.pointer.x + dx));
    session.pointer.y = Math.max(0, Math.min(SCENE_H, session.pointer.y + dy));
  };
  if (key === 'arrowleft' || key === 'a') { move(-step, 0); event.preventDefault(); }
  else if (key === 'arrowright' || key === 'd') { move(step, 0); event.preventDefault(); }
  else if (key === 'arrowup' || key === 'w') { move(0, -step); event.preventDefault(); }
  else if (key === 'arrowdown' || key === 's') { move(0, step); event.preventDefault(); }
  else if (key === 'enter' || key === ' ') {
    event.preventDefault();
    if (session.phase === 'clear' || session.phase === 'victory') nextSet();
    else if (session.phase === 'lose') retrySet();
    else markAt(session.pointer);
  } else if (modeByKey(key)) { switchMode(modeByKey(key)); }
  else if (key === 'l') { session.loupe = !session.loupe; toast(session.loupe ? 'Twin 2x loupe on' : 'Loupe off', 1400); }
  else if (key === 'h') useHint();
  else if (key === 'n') { if (session.phase === 'clear' || session.phase === 'victory') nextSet(); }
  else if (key === 'p') { if (session.phase === 'playing') session.paused = !session.paused; }
  else if (key === 'm') { audio.muted = !audio.muted; toast(audio.muted ? 'Sound off' : 'Sound on', 1400); }
  else if (key === 'r') startSet(session.runSeed, 1, { modeId: session.mode.id });
});

// ---------- staged screenshots (real game state, frozen clock) -----------

function stageShot(name, runSeed) {
  const pickSpread = (diffs, n) => {
    const sorted = [...diffs].sort((a, b) => a.center.x - b.center.x);
    return Array.from({ length: n }, (_, i) => sorted[Math.floor((i * sorted.length) / n)]);
  };
  // Loupe target: an unfound diff mid-panel (lens fully inside the panel,
  // never the huge telescope tube filling the whole lens).
  const pickLoupeTarget = () => session.set.diffs.find((d) => !session.foundIds.has(d.id)
    && d.kind !== 'bigTelescope'
    && d.center.x > 170 && d.center.x < 460 && d.center.y > 170 && d.center.y < 380)
    || session.set.diffs.find((d) => !session.foundIds.has(d.id) && d.center.y < 380)
    || session.set.diffs.find((d) => !session.foundIds.has(d.id));
  if (name === 'cover') {
    // BLITZ cover: set 24 of 30, 24 diffs, 6 ringed, LEFT 18, loupe up.
    startSet(runSeed, 24, { score: 8940, totalFound: 402, modeId: 'blitz' });
    pickSpread(session.set.diffs, 6).forEach((d) => applyFind(d, { silent: true }));
    session.timer.remaining = session.timer.budget * 0.58;
    session.timer.streak = 4;
    session.pointer = { ...pickLoupeTarget().center };
    session.pointerPanel = 1;
    session.loupe = true;
    toast('BLITZ: half clock, double score — twin 2x loupe up', 60000);
  } else if (name === 'peak') {
    // ZEN peak: final set 30, 24 diffs, no clock, 7 ringed, LEFT 17.
    startSet(runSeed, 30, { score: 11760, totalFound: 546, modeId: 'zen' });
    pickSpread(session.set.diffs, 7).forEach((d) => applyFind(d, { silent: true }));
    session.timer.streak = 6;
    session.pointer = { ...pickLoupeTarget().center };
    session.pointerPanel = 0;
    session.loupe = true;
    toast('Set 30 in ZEN: 24 differences, no clock, no penalty', 60000);
  } else if (name === 'hint') {
    // SURVEY under pressure: set 27, clock nearly out, stage-2 hint ring.
    startSet(runSeed, 27, { score: 10380, totalFound: 474, modeId: 'survey' });
    pickSpread(session.set.diffs, 5).forEach((d) => applyFind(d, { silent: true }));
    session.timer.remaining = 14;
    session.timer.streak = 0;
    session.hintsLeft = 1;
    const target = session.set.diffs.find((d) => !session.foundIds.has(d.id));
    session.hint = { diff: target, stage: 2 };
    session.pointer = { x: 300, y: 300 };
    toast(hintText(session.hint), 60000);
  } else if (name === 'clear') {
    // Victory: all 570 found, LEFT 0, final set fully ringed.
    startSet(runSeed, 30, { score: 13240, totalFound: 546, modeId: 'survey' });
    session.set.diffs.forEach((d) => applyFind(d, { silent: true }));
    session.timer.remaining = 63;
    session.timer.bestStreak = 11;
    session.score = 16890;
  } else {
    startSet(runSeed, 1);
  }
  session.frozen = true;
}

// ---------- boot ----------------------------------------------------------

const runSeed = Number(params.get('seed')) || Math.floor(Math.random() * 900000) + 1000;
const shot = params.get('shot');
if (shot) stageShot(shot, runSeed);
else startSet(runSeed, Math.max(1, Number(params.get('set')) || 1));
requestAnimationFrame(frame);

// Test / verification handle (also handy for seed replay debugging).
window.__tideglass = {
  get session() { return session; },
  newSession: (seed, setNumber, modeId) => startSet(seed, setNumber, { modeId }),
  switchMode: (modeId) => switchMode(modeById(modeId)),
  MODES,
  stageShot,
  generateSet,
  buildVerifiedSet,
  verifySetPixels,
  PANEL_ORIGINS,
};
