// Level definitions: palette, difference count and the mutation keys the
// scene painter applies to the right-hand picture. Each difference carries
// its click target in panel coordinates (612 x 612) and a label shown in
// the win summary.

export const PANEL_W = 612;
export const PANEL_H = 612;

const DIFFS = {
  flag:       { x: 336, y: 348, r: 34, label: 'the sailboat flag changed colour' },
  cat:        { x: 98,  y: 540, r: 38, label: 'the harbour cat wandered off' },
  clock:      { x: 524, y: 212, r: 34, label: 'the church clock tells another time' },
  window:     { x: 214, y: 320, r: 32, label: 'one window went dark' },
  gull:       { x: 562, y: 474, r: 34, label: 'the seagull flew away' },
  awning:     { x: 152, y: 370, r: 40, label: 'the market awning swapped its stripes' },
  stripes:    { x: 60,  y: 258, r: 40, label: 'the lighthouse repainted a stripe' },
  smoke:      { x: 302, y: 226, r: 36, label: 'the chimney stopped smoking' },
  barrel:     { x: 474, y: 556, r: 38, label: 'an extra barrel appeared on the dock' },
  cloud:      { x: 462, y: 104, r: 46, label: 'a cloud drifted over the sun' },
  bunting:    { x: 306, y: 296, r: 36, label: 'one bunting flag changed colour' },
  oar:        { x: 156, y: 502, r: 38, label: 'the rowboat lost an oar' },
  lamp:       { x: 580, y: 416, r: 36, label: 'the far lamp went out' },
  flowers:    { x: 402, y: 390, r: 34, label: 'the flower pot bloomed a new colour' },
  beam:       { x: 205, y: 148, r: 48, label: 'the lighthouse beam went dark' },
  bird:       { x: 388, y: 88,  r: 36, label: 'one bird left the flock' },
  sail:       { x: 306, y: 402, r: 44, label: 'a patch appeared on the sail' },
  crates:     { x: 238, y: 552, r: 40, label: 'the crate stack grew taller' },
};

export const LEVELS = [
  {
    name: 'Level 1 · Dusk Harbor',
    seed: 1401,
    diffs: ['flag', 'cat', 'clock', 'window', 'gull'],
    palette: {
      skyTop: '#3a4a8f', skyMid: '#c96f4a', skyBot: '#f2b879',
      sun: '#ffd98a', hill: '#4a4a7d', water: '#2e5f7a', waterHi: '#7fb2c9',
      dock: '#6e4a2f', night: 0,
    },
  },
  {
    name: 'Level 2 · Market Morning',
    seed: 2702,
    diffs: ['awning', 'stripes', 'smoke', 'barrel', 'cloud', 'bunting', 'oar'],
    palette: {
      skyTop: '#5fa8d3', skyMid: '#a8d8ea', skyBot: '#fdf0d5',
      sun: '#fff3b0', hill: '#6a9a7d', water: '#3a86a8', waterHi: '#a8d8ea',
      dock: '#8a6238', night: 0,
    },
  },
  {
    name: 'Level 3 · Lantern Night',
    seed: 3903,
    diffs: ['lamp', 'flowers', 'beam', 'bird', 'sail', 'crates', 'cat', 'clock', 'flag'],
    palette: {
      skyTop: '#101736', skyMid: '#24305e', skyBot: '#4a4470',
      sun: '#f4ecd8', hill: '#232a4d', water: '#1d3550', waterHi: '#5f83a8',
      dock: '#4a3421', night: 1,
    },
  },
];

export function diffTarget(key) {
  return DIFFS[key];
}
