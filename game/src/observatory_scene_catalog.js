// Tideglass Observatory scene catalog: one clean layered composition —
// dawn sky, sea horizon, glass dome, observation deck, tide pool —
// populated by 56 named props that the difference generator may mutate,
// under eight sky moods, each with its own backdrop motif (aurora
// ribbons, storm rain, ember ash, violet rings...), never a mere recolour.
// Every prop declares which mutation classes it can fairly carry.

export const SCENE_W = 600;
export const SCENE_H = 520;

export const ZONES = ['SKY', 'SEA', 'DOME', 'DECK', 'TIDE POOL'];

// High-contrast prop palette; a colour mutation always jumps to a distant
// entry so the change is fair to spot once you look at the right prop.
export const PROP_PALETTE = [
  '#ff5d47', '#ffb703', '#2ec4b6', '#4361ee', '#f72585',
  '#80ed99', '#ffffff', '#ffd60a', '#4cc9f0', '#ff8fab',
];
export const CONTRAST_JUMP = [5, 6, 7, 8, 9, 0, 1, 2, 3, 4];

// kind, x, y, radius, zone, label (optional), satellite count (count class)
const RAW_PROPS = [
  // --- SKY band -------------------------------------------------------
  ['moon',        66,  62, 26, 'SKY', null, 0],
  ['starCluster', 178, 44, 20, 'SKY', null, 5],
  ['comet',       300, 40, 20, 'SKY', null, 0],
  ['starCluster', 418, 66, 20, 'SKY', null, 6],
  ['planet',      528, 52, 24, 'SKY', null, 0],
  ['birdPair',    128, 126, 22, 'SKY', null, 2],
  ['constellation', 262, 112, 24, 'SKY', null, 4],
  ['cloud',       392, 128, 26, 'SKY', null, 0],
  ['kiteStar',    516, 130, 20, 'SKY', null, 0],
  // --- SEA horizon ----------------------------------------------------
  ['sailboat',    84, 196, 26, 'SEA', null, 0],
  ['buoy',        196, 210, 18, 'SEA', '7', 0],
  ['waveCrest',   300, 198, 24, 'SEA', null, 3],
  ['ship',        414, 192, 28, 'SEA', null, 0],
  ['beacon',      530, 190, 24, 'SEA', null, 0],
  ['gull',        150, 164, 16, 'SEA', null, 0],
  ['gull',        470, 156, 16, 'SEA', null, 0],
  // --- DOME interior --------------------------------------------------
  ['flag',        300, 152, 18, 'DOME', null, 0],
  ['orrery',      196, 262, 26, 'DOME', null, 4],
  ['bigTelescope', 308, 276, 34, 'DOME', null, 0],
  ['chartBoard',  428, 262, 28, 'DOME', 'A3', 0],
  ['windowLight', 150, 330, 18, 'DOME', null, 0],
  ['globe',       452, 336, 24, 'DOME', null, 0],
  ['hangingStar', 238, 196, 16, 'DOME', null, 0],
  ['hangingStar', 378, 196, 16, 'DOME', null, 0],
  // --- DECK -----------------------------------------------------------
  ['crate',       70, 404, 26, 'DECK', 'TIDE', 0],
  ['jars',        162, 398, 22, 'DECK', null, 3],
  ['chartTable',  262, 412, 28, 'DECK', 'MAP', 0],
  ['smallScope',  368, 400, 24, 'DECK', null, 0],
  ['plantPot',    462, 406, 22, 'DECK', null, 0],
  ['signPost',    544, 398, 22, 'DECK', 'N', 0],
  ['railOrb',     116, 452, 15, 'DECK', null, 0],
  ['railOrb',     486, 452, 15, 'DECK', null, 0],
  // --- TIDE POOL ------------------------------------------------------
  ['starfish',    64, 488, 22, 'TIDE POOL', null, 0],
  ['shells',      152, 492, 20, 'TIDE POOL', null, 4],
  ['crab',        244, 486, 24, 'TIDE POOL', null, 0],
  ['bottle',      332, 490, 18, 'TIDE POOL', 'SOS', 0],
  ['anemone',     420, 488, 22, 'TIDE POOL', null, 5],
  ['oyster',      508, 490, 22, 'TIDE POOL', null, 0],
  ['bucket',      566, 452, 18, 'TIDE POOL', null, 0],
  ['rockFace',    36, 446, 18, 'TIDE POOL', null, 0],
  // --- ROMBAK depth props: sixteen new silhouettes in the gaps --------
  ['balloon',     48, 158, 20, 'SKY', null, 0],
  ['paperPlane',  238, 84, 17, 'SKY', null, 0],
  ['lanternString', 464, 98, 18, 'SKY', null, 4],
  ['eclipse',     562, 92, 19, 'SKY', null, 0],
  ['turtle',      58, 270, 20, 'SEA', null, 0],
  ['seahorse',    252, 236, 18, 'SEA', null, 0],
  ['jellyfish',   362, 238, 19, 'SEA', null, 3],
  ['compassRose', 124, 268, 20, 'DOME', 'NE', 0],
  ['hourglass',   500, 278, 19, 'DOME', '9', 0],
  ['astrolabe',   404, 340, 18, 'DOME', null, 3],
  ['sundial',     306, 352, 19, 'DOME', null, 0],
  ['windmill',    36, 356, 20, 'DECK', null, 0],
  ['toolbox',     202, 384, 18, 'DECK', 'FIX', 0],
  ['lanternPost', 566, 350, 18, 'DECK', null, 0],
  ['coralFan',    198, 458, 19, 'TIDE POOL', null, 4],
  ['treasureChest', 292, 462, 19, 'TIDE POOL', 'GOLD', 0],
];

// Which mutation classes each kind can carry fairly. Rotate needs an
// asymmetric silhouette; label needs printed text; count needs satellites.
const KIND_CAPS = {
  moon: ['color', 'vanish', 'shift', 'scale'],
  starCluster: ['color', 'vanish', 'shift', 'scale', 'count'],
  comet: ['color', 'vanish', 'shift', 'scale', 'rotate'],
  planet: ['color', 'vanish', 'shift', 'scale', 'rotate'],
  birdPair: ['color', 'vanish', 'shift', 'scale', 'count', 'rotate'],
  constellation: ['color', 'vanish', 'shift', 'scale', 'count'],
  cloud: ['color', 'vanish', 'shift', 'scale'],
  kiteStar: ['color', 'vanish', 'shift', 'scale', 'rotate'],
  sailboat: ['color', 'vanish', 'shift', 'scale', 'rotate'],
  buoy: ['color', 'vanish', 'shift', 'scale', 'label'],
  waveCrest: ['color', 'vanish', 'shift', 'scale', 'count'],
  ship: ['color', 'vanish', 'shift', 'scale'],
  beacon: ['color', 'vanish', 'shift', 'scale', 'rotate'],
  gull: ['color', 'vanish', 'shift', 'scale', 'rotate'],
  flag: ['color', 'vanish', 'shift', 'scale', 'rotate'],
  orrery: ['color', 'vanish', 'shift', 'scale', 'count', 'rotate'],
  bigTelescope: ['color', 'vanish', 'shift', 'scale', 'rotate'],
  chartBoard: ['color', 'vanish', 'shift', 'scale', 'label'],
  windowLight: ['color', 'vanish', 'shift', 'scale'],
  globe: ['color', 'vanish', 'shift', 'scale', 'rotate'],
  hangingStar: ['color', 'vanish', 'shift', 'scale', 'rotate'],
  crate: ['color', 'vanish', 'shift', 'scale', 'label'],
  jars: ['color', 'vanish', 'shift', 'scale', 'count'],
  chartTable: ['color', 'vanish', 'shift', 'scale', 'label'],
  smallScope: ['color', 'vanish', 'shift', 'scale', 'rotate'],
  plantPot: ['color', 'vanish', 'shift', 'scale'],
  signPost: ['color', 'vanish', 'shift', 'scale', 'label', 'rotate'],
  railOrb: ['color', 'vanish', 'shift', 'scale'],
  starfish: ['color', 'vanish', 'shift', 'scale', 'rotate'],
  shells: ['color', 'vanish', 'shift', 'scale', 'count'],
  crab: ['color', 'vanish', 'shift', 'scale', 'rotate'],
  bottle: ['color', 'vanish', 'shift', 'scale', 'label', 'rotate'],
  anemone: ['color', 'vanish', 'shift', 'scale', 'count'],
  oyster: ['color', 'vanish', 'shift', 'scale', 'rotate'],
  bucket: ['color', 'vanish', 'shift', 'scale'],
  rockFace: ['color', 'vanish', 'shift', 'scale'],
  balloon: ['color', 'vanish', 'shift', 'scale', 'rotate'],
  paperPlane: ['color', 'vanish', 'shift', 'scale', 'rotate'],
  lanternString: ['color', 'vanish', 'shift', 'scale', 'count'],
  eclipse: ['color', 'vanish', 'shift', 'scale'],
  turtle: ['color', 'vanish', 'shift', 'scale', 'rotate'],
  seahorse: ['color', 'vanish', 'shift', 'scale', 'rotate'],
  jellyfish: ['color', 'vanish', 'shift', 'scale', 'count'],
  compassRose: ['color', 'vanish', 'shift', 'scale', 'label', 'rotate'],
  hourglass: ['color', 'vanish', 'shift', 'scale', 'label'],
  astrolabe: ['color', 'vanish', 'shift', 'scale', 'count', 'rotate'],
  sundial: ['color', 'vanish', 'shift', 'scale', 'rotate'],
  windmill: ['color', 'vanish', 'shift', 'scale', 'rotate'],
  toolbox: ['color', 'vanish', 'shift', 'scale', 'label'],
  lanternPost: ['color', 'vanish', 'shift', 'scale'],
  coralFan: ['color', 'vanish', 'shift', 'scale', 'count'],
  treasureChest: ['color', 'vanish', 'shift', 'scale', 'label'],
};

export const MUTATION_CLASSES = ['color', 'vanish', 'shift', 'scale', 'rotate', 'count', 'label'];
export const CLASS_LABELS = {
  color: 'COLOUR', vanish: 'VANISH', shift: 'SHIFT', scale: 'SCALE',
  rotate: 'ROTATE', count: 'COUNT', label: 'LABEL',
};

// Eight sky moods cycle per set; each carries its own backdrop MOTIF
// (painted shapes in the sky, identical in both panels), so consecutive
// sets differ in sky furniture, not only in palette.
export const MOODS = [
  { name: 'FIRST LIGHT', motif: 'dawn-rays', skyTop: '#123a6d', skyMid: '#2a7f9e', skyLow: '#ffb37a', sea: '#16697a', seaDeep: '#0b3c55', deck: '#5b3a29', glass: 'rgba(160,225,255,0.16)' },
  { name: 'GLASS NOON', motif: 'noon-sparkle', skyTop: '#1d6fb8', skyMid: '#57b6d9', skyLow: '#d9f4e3', sea: '#1b8a99', seaDeep: '#0d5a73', deck: '#6e4a2f', glass: 'rgba(200,240,255,0.14)' },
  { name: 'EMBER DUSK', motif: 'ember-ash', skyTop: '#2b2350', skyMid: '#7b3f6d', skyLow: '#ff8c5a', sea: '#274b73', seaDeep: '#16283f', deck: '#4a2e22', glass: 'rgba(255,190,160,0.14)' },
  { name: 'DEEP WATCH', motif: 'deep-stars', skyTop: '#071633', skyMid: '#123a6d', skyLow: '#2a7f9e', sea: '#0b3c55', seaDeep: '#062238', deck: '#3d281c', glass: 'rgba(140,210,255,0.18)' },
  { name: 'AURORA VEIL', motif: 'aurora', skyTop: '#06231f', skyMid: '#0d4d4a', skyLow: '#3fae8a', sea: '#0d4a5a', seaDeep: '#072c3a', deck: '#3a2c20', glass: 'rgba(150,255,210,0.16)' },
  { name: 'CORAL DAWN', motif: 'coral-bloom', skyTop: '#4a2a5e', skyMid: '#b04a6e', skyLow: '#ffb3a0', sea: '#2a5a7a', seaDeep: '#17384f', deck: '#5e3a2a', glass: 'rgba(255,200,190,0.15)' },
  { name: 'STORM GLASS', motif: 'storm-rain', skyTop: '#26303e', skyMid: '#4a5e70', skyLow: '#9ab3bd', sea: '#33566b', seaDeep: '#1c3347', deck: '#453325', glass: 'rgba(200,225,240,0.20)' },
  { name: 'VIOLET TIDE', motif: 'violet-rings', skyTop: '#241447', skyMid: '#4a2a7a', skyLow: '#9a6ee0', sea: '#2a3a73', seaDeep: '#16204a', deck: '#402a33', glass: 'rgba(210,180,255,0.16)' },
];

/** Build the seeded prop list for one set: fixed anchors, small seeded
 *  jitter, seeded colours. Same seed always builds the same scene. */
export function buildSceneProps(rng) {
  return RAW_PROPS.map(([kind, x, y, r, zone, label, satellites], i) => ({
    id: i,
    kind,
    x: x + Math.round((rng() - 0.5) * 10),
    y: y + Math.round((rng() - 0.5) * 8),
    r,
    zone,
    label,
    satellites,
    colorIndex: Math.floor(rng() * PROP_PALETTE.length),
    caps: KIND_CAPS[kind],
  }));
}
