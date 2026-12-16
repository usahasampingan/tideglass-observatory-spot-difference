// Seeded difference generator: 30 named sets carrying 570 differences in
// total (8, 10, 11, 12, 13, 14, 14, 15, 15, 16, 16, 17, 18, 20, 21, 21,
// 22, 22, 23, 23, 23, then nine sets of 24), then endless sets past
// set 30. Pure and deterministic — no DOM — so Node can sweep 100+
// seeds across every set.

import { buildSceneProps, MOODS, MUTATION_CLASSES, PROP_PALETTE, CONTRAST_JUMP } from './observatory_scene_catalog.js';

export const SET_DIFF_COUNTS = [
  8, 10, 11, 12, 13, 14, 14, 15, 15, 16,
  16, 17, 18, 20, 21, 21, 22, 22, 23, 23,
  23, 24, 24, 24, 24, 24, 24, 24, 24, 24,
];
export const TOTAL_SETS = SET_DIFF_COUNTS.length; // 30
export const TOTAL_DIFFS = SET_DIFF_COUNTS.reduce((a, b) => a + b, 0); // 570
export const MIN_HIT_RADIUS = 30;      // every hitbox is at least 30px radius
export const MIN_CENTER_SPACING = 66;  // spacing gate between differences

export function diffCountForSet(setNumber) {
  if (setNumber <= SET_DIFF_COUNTS.length) return SET_DIFF_COUNTS[setNumber - 1];
  return 24; // endless holds the 24-difference peak past set 30
}

/** mulberry32: tiny deterministic PRNG, identical in Node and Chrome. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seedForSet(runSeed, setNumber, attempt = 0) {
  return (Math.imul(runSeed ^ 0x9e3779b9, 2654435761) + setNumber * 40503 + attempt * 7919) >>> 0;
}

const LABEL_SWAPS = {
  '7': '3', A3: 'B9', TIDE: 'MOON', MAP: 'SKY', N: 'S', SOS: 'WOW',
  NE: 'SW', '9': '6', FIX: 'FOX', GOLD: 'SAND',
};

function mutationParams(rng, prop, cls) {
  switch (cls) {
    case 'color':
      return { colorIndex: CONTRAST_JUMP[prop.colorIndex] };
    case 'vanish':
      return { visible: false };
    case 'shift': {
      const ang = rng() * Math.PI * 2;
      const dist = 24 + rng() * 12; // 24–36px: fair, not a nudge
      return { dx: Math.round(Math.cos(ang) * dist), dy: Math.round(Math.sin(ang) * dist * 0.7) };
    }
    case 'scale':
      return { scale: rng() < 0.5 ? 1.5 : 0.6 };
    case 'rotate':
      return { rot: (rng() < 0.5 ? -1 : 1) * (0.65 + rng() * 0.45) }; // 37–63 degrees
    case 'count':
      return { satellites: Math.max(1, prop.satellites + (rng() < 0.5 ? -2 : 2)) };
    case 'label':
      return { label: LABEL_SWAPS[prop.label] ?? 'X' };
    default:
      return {};
  }
}

/**
 * Generate one set. Differences are picked greedily from a seeded shuffle
 * under the spacing gate, with mutation classes dealt round-robin from a
 * seeded deck so every set of 7+ shows all seven classes.
 */
export function generateSet(runSeed, setNumber, attempt = 0) {
  const rng = mulberry32(seedForSet(runSeed, setNumber, attempt));
  const props = buildSceneProps(rng);
  const mood = MOODS[(setNumber - 1) % MOODS.length];
  const wanted = diffCountForSet(setNumber);

  // Class quotas: shuffled cycles of all seven classes, first `wanted`
  // cards — so every set of 7+ carries all seven classes, balanced.
  const deck = [];
  while (deck.length < wanted) {
    const cycle = [...MUTATION_CLASSES];
    for (let i = cycle.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [cycle[i], cycle[j]] = [cycle[j], cycle[i]];
    }
    deck.push(...cycle);
  }
  // Assign rarest classes first (label/count props are scarce), so the
  // spacing gate cannot starve them; retry shuffles deterministically.
  const rarity = { label: 0, count: 1, rotate: 2, color: 3, vanish: 3, shift: 3, scale: 3 };
  const slots = deck.slice(0, wanted).sort((a, b) => rarity[a] - rarity[b]);

  for (let retry = 0; retry < 80; retry++) {
    const order = props.map((p) => p.id);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const diffs = [];
    const used = new Set();
    let complete = true;
    for (const cls of slots) {
      const prop = order.map((id) => props[id]).find((p) =>
        !used.has(p.id) && p.caps.includes(cls) &&
        diffs.every((d) => {
          const dx = d.center.x - p.x, dy = d.center.y - p.y;
          return dx * dx + dy * dy >= MIN_CENTER_SPACING * MIN_CENTER_SPACING;
        }));
      if (!prop) { complete = false; break; }
      used.add(prop.id);
      diffs.push({
        id: diffs.length,
        propId: prop.id,
        kind: prop.kind,
        zone: prop.zone,
        cls,
        center: { x: prop.x, y: prop.y },
        hitRadius: Math.max(MIN_HIT_RADIUS, prop.r + 12),
        params: mutationParams(rng, prop, cls),
      });
    }
    if (complete) return { runSeed, setNumber, attempt, mood, props, diffs };
  }
  throw new Error(`generator starved: set ${setNumber} wanted ${wanted}`);
}

/** Mutated view of a prop: original fields overlaid with diff params. */
export function mutatedProp(prop, diff) {
  if (!diff) return prop;
  return { ...prop, ...diff.params };
}

export function propColor(prop) {
  return PROP_PALETTE[prop.colorIndex % PROP_PALETTE.length];
}
