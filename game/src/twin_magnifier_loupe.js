// Twin magnifier loupe: one 2x lens on each panel at the same scene
// coordinates, so the eye compares the exact same spot in both pictures
// without travelling. Toggle with L; follows mouse or keyboard crosshair.

export const LOUPE_RADIUS = 76;
export const LOUPE_ZOOM = 2;

export function drawTwinLoupe(ctx, panelCanvases, panelOrigins, scenePoint) {
  panelCanvases.forEach((source, i) => {
    const origin = panelOrigins[i];
    const cx = origin.x + scenePoint.x;
    const cy = origin.y + scenePoint.y;
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, LOUPE_RADIUS, 0, Math.PI * 2); ctx.clip();
    const srcR = LOUPE_RADIUS / LOUPE_ZOOM;
    ctx.drawImage(
      source,
      scenePoint.x - srcR, scenePoint.y - srcR, srcR * 2, srcR * 2,
      cx - LOUPE_RADIUS, cy - LOUPE_RADIUS, LOUPE_RADIUS * 2, LOUPE_RADIUS * 2,
    );
    ctx.restore();
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, LOUPE_RADIUS, 0, Math.PI * 2);
    ctx.lineWidth = 5; ctx.strokeStyle = '#ffd60a'; ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = '#10233b';
    ctx.beginPath(); ctx.arc(cx, cy, LOUPE_RADIUS + 4, 0, Math.PI * 2); ctx.stroke();
    // handle + 2x tag
    ctx.beginPath();
    ctx.moveTo(cx + LOUPE_RADIUS * 0.72, cy + LOUPE_RADIUS * 0.72);
    ctx.lineTo(cx + LOUPE_RADIUS * 1.08, cy + LOUPE_RADIUS * 1.08);
    ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.strokeStyle = '#10233b'; ctx.stroke();
    ctx.fillStyle = '#ffd60a';
    ctx.beginPath(); ctx.roundRect(cx - 24, cy - LOUPE_RADIUS - 15, 48, 24, 8); ctx.fill();
    ctx.strokeStyle = '#10233b'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#10233b';
    ctx.font = '900 15px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('2x', cx, cy - LOUPE_RADIUS - 2);
    ctx.restore();
  });
}
