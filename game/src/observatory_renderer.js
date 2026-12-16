// Observatory renderer: paints the layered Tideglass scene (sky, sea,
// glass dome, deck, tide pool) and every prop kind with a clean flat
// silhouette and dark outline, so a mutation reads at thumbnail size.

import { SCENE_W, SCENE_H } from './observatory_scene_catalog.js';
import { mutatedProp, propColor } from './seeded_difference_generator.js';

const INK = '#10233b';

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function outlined(ctx, fill) {
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
}
function star(ctx, x, y, r, fill, points = 5) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); outlined(ctx, fill);
}
function labelText(ctx, text, x, y, size, color = INK) {
  ctx.fillStyle = color;
  ctx.font = `900 ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

/** Satellite orbs: the visible body of the COUNT mutation class. */
function satellites(ctx, prop, color) {
  const n = prop.satellites || 0;
  for (let i = 0; i < n; i++) {
    const a = (i / Math.max(1, n)) * Math.PI * 2 - Math.PI / 2;
    const sx = Math.cos(a) * (prop.r + 9), sy = Math.sin(a) * (prop.r + 9) * 0.82;
    circle(ctx, sx, sy, 7.2, color);
    ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
  }
}

const PROP_PAINTERS = {
  moon(ctx, p, c) {
    circle(ctx, 0, 0, p.r, c); ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
    circle(ctx, -p.r * 0.35, -p.r * 0.2, p.r * 0.2, 'rgba(16,35,59,0.25)');
    circle(ctx, p.r * 0.3, p.r * 0.35, p.r * 0.15, 'rgba(16,35,59,0.25)');
  },
  starCluster(ctx, p, c) { star(ctx, 0, 0, p.r * 0.8, c); satellites(ctx, p, c); },
  comet(ctx, p, c) {
    ctx.beginPath();
    ctx.moveTo(-p.r * 1.7, p.r * 0.9); ctx.lineTo(p.r * 0.2, -p.r * 0.35);
    ctx.lineTo(p.r * 0.55, p.r * 0.25); ctx.closePath(); outlined(ctx, c);
    circle(ctx, p.r * 0.45, -p.r * 0.1, p.r * 0.55, '#ffffff');
    ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
  },
  planet(ctx, p, c) {
    circle(ctx, 0, 0, p.r * 0.72, c); ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, p.r * 0.18, p.r * 1.25, p.r * 0.34, -0.35, 0, Math.PI * 2);
    ctx.lineWidth = 5; ctx.strokeStyle = c; ctx.stroke();
    ctx.lineWidth = 1.6; ctx.strokeStyle = INK;
    ctx.beginPath(); ctx.ellipse(0, p.r * 0.18, p.r * 1.25, p.r * 0.34, -0.35, 0.15, Math.PI - 0.15); ctx.stroke();
  },
  birdPair(ctx, p, c) {
    for (const [ox, oy, s] of [[-p.r * 0.45, 0, 1], [p.r * 0.55, -p.r * 0.4, 0.75]]) {
      ctx.beginPath();
      ctx.moveTo(ox - 14 * s, oy); ctx.quadraticCurveTo(ox - 5 * s, oy - 10 * s, ox, oy);
      ctx.quadraticCurveTo(ox + 6 * s, oy - 11 * s, ox + 15 * s, oy - 2 * s);
      ctx.lineWidth = 4.5 * s; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.stroke();
      ctx.lineWidth = 1.4; ctx.strokeStyle = INK; ctx.stroke();
    }
    satellites(ctx, p, c);
  },
  constellation(ctx, p, c) {
    const pts = [[-18, 10], [-6, -12], [8, -4], [18, -16], [14, 12]];
    ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.stroke();
    for (const [x, y] of pts) star(ctx, x, y, 7, c, 4);
    satellites(ctx, p, c);
  },
  cloud(ctx, p, c) {
    ctx.beginPath();
    ctx.arc(-p.r * 0.5, p.r * 0.15, p.r * 0.55, Math.PI * 0.5, Math.PI * 1.5);
    ctx.arc(-p.r * 0.1, -p.r * 0.25, p.r * 0.62, Math.PI, Math.PI * 1.95);
    ctx.arc(p.r * 0.55, p.r * 0.1, p.r * 0.5, Math.PI * 1.4, Math.PI * 0.5);
    ctx.closePath(); outlined(ctx, c);
  },
  kiteStar(ctx, p, c) { star(ctx, 0, 0, p.r, c, 4); circle(ctx, 0, 0, 5, '#ffffff'); },
  sailboat(ctx, p, c) {
    ctx.beginPath(); ctx.moveTo(0, -p.r); ctx.lineTo(0, p.r * 0.35); ctx.lineTo(p.r * 0.85, p.r * 0.35); ctx.closePath(); outlined(ctx, c);
    ctx.beginPath(); ctx.moveTo(-3, -p.r * 0.7); ctx.lineTo(-3, p.r * 0.35); ctx.lineTo(-p.r * 0.65, p.r * 0.35); ctx.closePath(); outlined(ctx, '#ffffff');
    ctx.beginPath(); ctx.moveTo(-p.r, p.r * 0.5); ctx.lineTo(p.r, p.r * 0.5); ctx.lineTo(p.r * 0.7, p.r * 0.95); ctx.lineTo(-p.r * 0.7, p.r * 0.95); ctx.closePath(); outlined(ctx, INK);
  },
  buoy(ctx, p, c) {
    ctx.beginPath(); ctx.moveTo(-p.r * 0.7, p.r * 0.8); ctx.lineTo(0, -p.r); ctx.lineTo(p.r * 0.7, p.r * 0.8); ctx.closePath(); outlined(ctx, c);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-p.r * 0.42, -p.r * 0.1, p.r * 0.84, p.r * 0.42);
    if (p.label) labelText(ctx, p.label, 0, p.r * 0.12, 18);
  },
  waveCrest(ctx, p, c) {
    ctx.beginPath();
    ctx.moveTo(-p.r, p.r * 0.5);
    ctx.quadraticCurveTo(-p.r * 0.4, -p.r * 0.9, p.r * 0.25, -p.r * 0.35);
    ctx.quadraticCurveTo(p.r * 0.7, 0, p.r, p.r * 0.5);
    ctx.quadraticCurveTo(0, p.r * 0.15, -p.r, p.r * 0.5);
    outlined(ctx, c); satellites(ctx, p, c);
  },
  ship(ctx, p, c) {
    ctx.fillStyle = c; ctx.fillRect(-p.r * 0.55, -p.r * 0.75, p.r * 0.5, p.r * 0.8);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.strokeRect(-p.r * 0.55, -p.r * 0.75, p.r * 0.5, p.r * 0.8);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(p.r * 0.05, -p.r * 0.45, p.r * 0.55, p.r * 0.5);
    ctx.strokeRect(p.r * 0.05, -p.r * 0.45, p.r * 0.55, p.r * 0.5);
    ctx.beginPath(); ctx.moveTo(-p.r, p.r * 0.1); ctx.lineTo(p.r, p.r * 0.1); ctx.lineTo(p.r * 0.75, p.r * 0.8); ctx.lineTo(-p.r * 0.75, p.r * 0.8); ctx.closePath(); outlined(ctx, INK);
    circle(ctx, p.r * 0.32, -p.r * 0.2, 4.5, c);
  },
  beacon(ctx, p, c) {
    ctx.beginPath(); ctx.moveTo(-p.r * 0.45, p.r); ctx.lineTo(-p.r * 0.28, -p.r * 0.4); ctx.lineTo(p.r * 0.28, -p.r * 0.4); ctx.lineTo(p.r * 0.45, p.r); ctx.closePath(); outlined(ctx, '#ffffff');
    ctx.fillStyle = c; ctx.fillRect(-p.r * 0.36, -p.r * 0.05, p.r * 0.72, p.r * 0.4);
    circle(ctx, 0, -p.r * 0.68, p.r * 0.34, c); ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
  },
  gull(ctx, p, c) {
    ctx.beginPath();
    ctx.moveTo(-p.r, 2); ctx.quadraticCurveTo(-p.r * 0.4, -p.r * 0.8, 0, 0);
    ctx.quadraticCurveTo(p.r * 0.5, -p.r * 0.9, p.r, -p.r * 0.25);
    ctx.lineWidth = 7; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.stroke();
    circle(ctx, p.r * 0.55, -p.r * 0.3, 4, INK);
  },
  flag(ctx, p, c) {
    ctx.fillStyle = INK; ctx.fillRect(-2, -p.r, 4, p.r * 2.1);
    ctx.beginPath(); ctx.moveTo(2, -p.r); ctx.lineTo(p.r * 1.5, -p.r * 0.62); ctx.lineTo(2, -p.r * 0.22); ctx.closePath(); outlined(ctx, c);
  },
  orrery(ctx, p, c) {
    circle(ctx, 0, 0, 9, c); ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.42, -0.3, 0, Math.PI * 2);
    ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.stroke();
    satellites(ctx, p, c);
    ctx.fillStyle = INK; ctx.fillRect(-2.5, 8, 5, p.r * 0.8);
  },
  bigTelescope(ctx, p, c) {
    ctx.save(); ctx.rotate(-0.62);
    ctx.fillStyle = c; ctx.fillRect(-p.r * 0.32, -p.r * 1.35, p.r * 0.64, p.r * 1.7);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.strokeRect(-p.r * 0.32, -p.r * 1.35, p.r * 0.64, p.r * 1.7);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-p.r * 0.42, -p.r * 1.5, p.r * 0.84, p.r * 0.3);
    ctx.strokeRect(-p.r * 0.42, -p.r * 1.5, p.r * 0.84, p.r * 0.3);
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(0, p.r * 0.25); ctx.lineTo(-p.r * 0.75, p.r * 1.25);
    ctx.moveTo(0, p.r * 0.25); ctx.lineTo(p.r * 0.75, p.r * 1.25);
    ctx.moveTo(0, p.r * 0.25); ctx.lineTo(0, p.r * 1.25);
    ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
    circle(ctx, 0, p.r * 0.22, 8, c); ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
  },
  chartBoard(ctx, p, c) {
    ctx.fillStyle = '#fdf6e3'; ctx.fillRect(-p.r, -p.r * 0.85, p.r * 2, p.r * 1.7);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.strokeRect(-p.r, -p.r * 0.85, p.r * 2, p.r * 1.7);
    ctx.strokeStyle = c; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(-p.r * 0.35, 0, p.r * 0.42, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.r * 0.15, p.r * 0.45); ctx.lineTo(p.r * 0.45, -p.r * 0.4); ctx.lineTo(p.r * 0.8, p.r * 0.2); ctx.stroke();
    if (p.label) labelText(ctx, p.label, p.r * 0.45, -p.r * 0.58, 19, c === '#ffffff' ? INK : c);
  },
  windowLight(ctx, p, c) {
    ctx.beginPath(); ctx.arc(0, p.r * 0.4, p.r * 0.85, Math.PI, 0); ctx.lineTo(p.r * 0.85, p.r); ctx.lineTo(-p.r * 0.85, p.r); ctx.closePath(); outlined(ctx, c);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, -p.r * 0.45); ctx.lineTo(0, p.r); ctx.moveTo(-p.r * 0.85, p.r * 0.35); ctx.lineTo(p.r * 0.85, p.r * 0.35); ctx.stroke();
  },
  globe(ctx, p, c) {
    circle(ctx, 0, -p.r * 0.15, p.r * 0.8, c); ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -p.r * 0.15, p.r * 0.38, p.r * 0.8, 0, 0, Math.PI * 2);
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-p.r * 0.8, -p.r * 0.15); ctx.lineTo(p.r * 0.8, -p.r * 0.15); ctx.stroke();
    ctx.fillStyle = INK; ctx.fillRect(-p.r * 0.55, p.r * 0.78, p.r * 1.1, 6);
  },
  hangingStar(ctx, p, c) {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -p.r * 1.9); ctx.lineTo(0, -p.r * 0.7); ctx.stroke();
    star(ctx, 0, 0, p.r, c);
  },
  crate(ctx, p, c) {
    ctx.fillStyle = c; ctx.fillRect(-p.r, -p.r * 0.8, p.r * 2, p.r * 1.6);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.strokeRect(-p.r, -p.r * 0.8, p.r * 2, p.r * 1.6);
    ctx.beginPath(); ctx.moveTo(-p.r, -p.r * 0.8); ctx.lineTo(p.r, p.r * 0.8); ctx.moveTo(p.r, -p.r * 0.8); ctx.lineTo(-p.r, p.r * 0.8);
    ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fdf6e3'; ctx.fillRect(-p.r * 0.72, -11, p.r * 1.44, 22);
    ctx.strokeRect(-p.r * 0.72, -11, p.r * 1.44, 22);
    if (p.label) labelText(ctx, p.label, 0, 1, 16);
  },
  jars(ctx, p, c) {
    for (const [ox, s] of [[-p.r * 0.55, 0.85], [0, 1.1], [p.r * 0.55, 0.75]]) {
      ctx.beginPath();
      ctx.roundRect(ox - 9 * s, -p.r * s, 18 * s, p.r * 1.7 * s, 6);
      outlined(ctx, c);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(ox - 9 * s, -p.r * s - 5, 18 * s, 7);
    }
    satellites(ctx, p, c);
  },
  chartTable(ctx, p, c) {
    ctx.fillStyle = '#fdf6e3'; ctx.fillRect(-p.r * 1.15, -p.r * 0.55, p.r * 2.3, p.r * 0.95);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.strokeRect(-p.r * 1.15, -p.r * 0.55, p.r * 2.3, p.r * 0.95);
    ctx.strokeStyle = c; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-p.r, p.r * 0.2); ctx.quadraticCurveTo(-p.r * 0.2, -p.r * 0.45, p.r * 0.5, p.r * 0.1); ctx.stroke();
    if (p.label) labelText(ctx, p.label, p.r * 0.62, -p.r * 0.28, 17, c === '#ffffff' ? INK : c);
    ctx.fillStyle = INK;
    ctx.fillRect(-p.r * 1.05, p.r * 0.4, 6, p.r * 0.75); ctx.fillRect(p.r * 0.95, p.r * 0.4, 6, p.r * 0.75);
  },
  smallScope(ctx, p, c) {
    ctx.save(); ctx.rotate(-0.5);
    ctx.fillStyle = c; ctx.fillRect(-8, -p.r * 1.25, 16, p.r * 1.55);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.strokeRect(-8, -p.r * 1.25, 16, p.r * 1.55);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-11, -p.r * 1.42, 22, 10); ctx.strokeRect(-11, -p.r * 1.42, 22, 10);
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(0, p.r * 0.3); ctx.lineTo(-p.r * 0.65, p.r * 1.2);
    ctx.moveTo(0, p.r * 0.3); ctx.lineTo(p.r * 0.65, p.r * 1.2);
    ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke();
  },
  plantPot(ctx, p, c) {
    ctx.beginPath(); ctx.moveTo(-p.r * 0.7, 0); ctx.lineTo(p.r * 0.7, 0); ctx.lineTo(p.r * 0.5, p.r); ctx.lineTo(-p.r * 0.5, p.r); ctx.closePath(); outlined(ctx, c);
    ctx.strokeStyle = '#1e7a46'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const a of [-0.8, -0.35, 0, 0.4, 0.85]) {
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(Math.sin(a) * p.r * 0.7, -p.r * 0.7, Math.sin(a) * p.r * 1.05, -p.r * 1.15);
      ctx.stroke();
    }
  },
  signPost(ctx, p, c) {
    ctx.fillStyle = INK; ctx.fillRect(-3, -p.r * 0.4, 6, p.r * 1.5);
    ctx.beginPath(); ctx.moveTo(-p.r, -p.r); ctx.lineTo(p.r * 0.75, -p.r); ctx.lineTo(p.r * 1.25, -p.r * 0.55); ctx.lineTo(p.r * 0.75, -p.r * 0.1); ctx.lineTo(-p.r, -p.r * 0.1); ctx.closePath(); outlined(ctx, c);
    if (p.label) labelText(ctx, p.label, -p.r * 0.1, -p.r * 0.55, 20, '#ffffff');
  },
  railOrb(ctx, p, c) {
    ctx.fillStyle = INK; ctx.fillRect(-3, 0, 6, p.r * 1.3);
    circle(ctx, 0, -p.r * 0.35, p.r * 0.8, c); ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
    circle(ctx, -p.r * 0.25, -p.r * 0.6, p.r * 0.22, 'rgba(255,255,255,0.85)');
  },
  starfish(ctx, p, c) {
    star(ctx, 0, 0, p.r, c);
    circle(ctx, 0, 0, 4.5, '#ffffff');
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      circle(ctx, Math.cos(a) * p.r * 0.55, Math.sin(a) * p.r * 0.55, 3, 'rgba(16,35,59,0.45)');
    }
  },
  shells(ctx, p, c) {
    for (const [ox, oy, s] of [[-p.r * 0.5, p.r * 0.25, 0.8], [p.r * 0.1, -p.r * 0.25, 1], [p.r * 0.6, p.r * 0.35, 0.7]]) {
      ctx.beginPath(); ctx.arc(ox, oy, p.r * 0.52 * s, Math.PI, 0); ctx.closePath(); outlined(ctx, c);
      ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
      for (const t of [-0.5, 0, 0.5]) {
        ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + Math.sin(t) * p.r * 0.52 * s, oy - Math.cos(t) * p.r * 0.52 * s); ctx.stroke();
      }
    }
    satellites(ctx, p, c);
  },
  crab(ctx, p, c) {
    ctx.beginPath(); ctx.ellipse(0, p.r * 0.2, p.r * 0.85, p.r * 0.55, 0, 0, Math.PI * 2); outlined(ctx, c);
    for (const s of [-1, 1]) {
      circle(ctx, s * p.r * 1.05, -p.r * 0.45, p.r * 0.42, c);
      ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
      ctx.strokeStyle = c; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(s * p.r * 0.7, p.r * (0.35 + i * 0.18));
        ctx.lineTo(s * p.r * 1.25, p.r * (0.55 + i * 0.22)); ctx.stroke();
      }
      circle(ctx, s * p.r * 0.32, -p.r * 0.42, 5, '#ffffff');
      circle(ctx, s * p.r * 0.32, -p.r * 0.42, 2.4, INK);
    }
  },
  bottle(ctx, p, c) {
    ctx.beginPath();
    ctx.roundRect(-p.r * 0.55, -p.r * 0.25, p.r * 1.1, p.r * 1.35, 7); outlined(ctx, c);
    ctx.fillStyle = c; ctx.fillRect(-p.r * 0.24, -p.r * 1.05, p.r * 0.48, p.r * 0.85);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.strokeRect(-p.r * 0.24, -p.r * 1.05, p.r * 0.48, p.r * 0.85);
    ctx.fillStyle = '#fdf6e3'; ctx.fillRect(-p.r * 0.5, p.r * 0.12, p.r, 19);
    ctx.strokeRect(-p.r * 0.5, p.r * 0.12, p.r, 19);
    if (p.label) labelText(ctx, p.label, 0, p.r * 0.12 + 10, 13);
  },
  anemone(ctx, p, c) {
    ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + (i / 8) * Math.PI;
      ctx.beginPath(); ctx.moveTo(0, p.r * 0.55);
      ctx.quadraticCurveTo(Math.cos(a) * p.r * 0.55, p.r * 0.55 + Math.sin(a) * p.r * 0.75,
        Math.cos(a) * p.r * 0.95, p.r * 0.55 + Math.sin(a) * p.r * 1.15);
      ctx.stroke();
    }
    circle(ctx, 0, p.r * 0.5, p.r * 0.42, c); ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
    satellites(ctx, p, c);
  },
  oyster(ctx, p, c) {
    ctx.beginPath(); ctx.ellipse(0, p.r * 0.35, p.r, p.r * 0.5, 0, 0, Math.PI * 2); outlined(ctx, '#8d99ae');
    ctx.beginPath(); ctx.ellipse(0, -p.r * 0.3, p.r * 0.92, p.r * 0.48, -0.25, Math.PI, Math.PI * 2); outlined(ctx, c);
    circle(ctx, 0, p.r * 0.05, p.r * 0.34, '#ffffff'); ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
    circle(ctx, -p.r * 0.12, -p.r * 0.08, p.r * 0.11, 'rgba(76,201,240,0.8)');
  },
  bucket(ctx, p, c) {
    ctx.beginPath(); ctx.moveTo(-p.r * 0.85, -p.r * 0.5); ctx.lineTo(p.r * 0.85, -p.r * 0.5); ctx.lineTo(p.r * 0.65, p.r * 0.9); ctx.lineTo(-p.r * 0.65, p.r * 0.9); ctx.closePath(); outlined(ctx, c);
    ctx.beginPath(); ctx.arc(0, -p.r * 0.5, p.r * 0.8, Math.PI, 0);
    ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
    star(ctx, 0, p.r * 0.2, p.r * 0.42, '#ffffff', 4);
  },
  rockFace(ctx, p, c) {
    ctx.beginPath();
    ctx.moveTo(-p.r, p.r * 0.8); ctx.lineTo(-p.r * 0.7, -p.r * 0.5); ctx.lineTo(0, -p.r);
    ctx.lineTo(p.r * 0.8, -p.r * 0.35); ctx.lineTo(p.r, p.r * 0.8); ctx.closePath(); outlined(ctx, c);
    circle(ctx, -p.r * 0.3, -p.r * 0.15, 3.4, INK); circle(ctx, p.r * 0.3, -p.r * 0.15, 3.4, INK);
    ctx.beginPath(); ctx.arc(0, p.r * 0.25, p.r * 0.32, 0.15, Math.PI - 0.15);
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  },
};

function paintBackdrop(ctx, mood) {
  const sky = ctx.createLinearGradient(0, 0, 0, 240);
  sky.addColorStop(0, mood.skyTop); sky.addColorStop(0.62, mood.skyMid); sky.addColorStop(1, mood.skyLow);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, SCENE_W, 240);
  // faint fixed stars (identical in both panels)
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 70; i++) {
    const x = ((i * 173) % 590) + 5, y = ((i * 97) % 150) + 6;
    ctx.fillRect(x, y, i % 5 === 0 ? 3 : 2, i % 5 === 0 ? 3 : 2);
  }
  const sea = ctx.createLinearGradient(0, 224, 0, 360);
  sea.addColorStop(0, mood.sea); sea.addColorStop(1, mood.seaDeep);
  ctx.fillStyle = sea; ctx.fillRect(0, 224, SCENE_W, 140);
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const y = 238 + (i % 5) * 24, x = ((i * 211) % 520) + 20;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 22, y - 7, x + 46, y); ctx.stroke();
  }
  // glass dome
  ctx.beginPath(); ctx.arc(300, 368, 196, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = mood.glass; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(230,248,255,0.95)'; ctx.stroke();
  ctx.lineWidth = 2.2; ctx.strokeStyle = 'rgba(230,248,255,0.55)';
  for (const t of [0.22, 0.42, 0.62, 0.82]) {
    ctx.beginPath(); ctx.arc(300, 368, 196 * t + 30, Math.PI, 0); ctx.stroke();
  }
  for (let i = 1; i < 6; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    ctx.beginPath(); ctx.moveTo(300, 368);
    ctx.lineTo(300 + Math.cos(a) * 196, 368 + Math.sin(a) * 196); ctx.stroke();
  }
  // observatory base + deck
  ctx.fillStyle = '#e8eef4'; ctx.fillRect(104, 362, 392, 16);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.strokeRect(104, 362, 392, 16);
  ctx.fillStyle = mood.deck; ctx.fillRect(0, 378, SCENE_W, 66);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let x = 30; x < SCENE_W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 378); ctx.lineTo(x - 14, 444); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(0, 378, SCENE_W, 5);
  // tide pool foreground
  const pool = ctx.createLinearGradient(0, 444, 0, SCENE_H);
  pool.addColorStop(0, '#2a9d8f'); pool.addColorStop(1, '#14586b');
  ctx.fillStyle = pool; ctx.fillRect(0, 444, SCENE_W, SCENE_H - 444);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 9; i++) {
    const x = 24 + i * 68, y = 458 + (i % 3) * 20;
    ctx.beginPath(); ctx.ellipse(x, y, 26, 6, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#6b7a8d';
  for (const [x, w] of [[0, 90], [150, 70], [330, 80], [500, 100]]) {
    ctx.beginPath(); ctx.ellipse(x + w / 2, 448, w / 2, 13, 0, Math.PI, 0); ctx.fill();
  }
}

/** Paint one panel. mutated=true overlays every difference's params. */
export function paintPanel(ctx, set, mutated) {
  paintBackdrop(ctx, set.mood);
  const diffByProp = new Map(set.diffs.map((d) => [d.propId, d]));
  for (const prop of set.props) {
    const view = mutated ? mutatedProp(prop, diffByProp.get(prop.id)) : prop;
    if (view.visible === false) continue;
    ctx.save();
    ctx.translate(prop.x + (view.dx || 0), prop.y + (view.dy || 0));
    if (view.rot) ctx.rotate(view.rot);
    if (view.scale) ctx.scale(view.scale, view.scale);
    PROP_PAINTERS[prop.kind](ctx, view, propColor(view));
    ctx.restore();
  }
}
