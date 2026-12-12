// Gates are measured on the same square as the 1024px room illustration.
// Each sheet contains a complete loop in row order, with transparent gutters.
const feed = {
  layer: 'feed',
  rect: [648, 492, 244, 328],
  seconds: (Math.PI * 2) / 2.02,
  cols: 10,
  rows: 8,
  scale: 1.5,
};
export const clips = {
  day: { layer: 'room' },
  morning: { layer: 'room', morning: 1 },
  sunset: { layer: 'room', dusk: 1 },
  night: { layer: 'room', night: 1 },
  chair: { layer: 'chair', rect: feed.rect },
  play: { layer: 'play', rect: [444, 638, 124, 140], seconds: 8.6, cols: 15, rows: 14 },
  mobile: {
    layer: 'mobile',
    rect: [416, 174, 136, 156],
    seconds: 9.6,
    cols: 12,
    rows: 12,
    scale: 1.5,
  },
  twirl: {
    layer: 'twirl',
    rect: [416, 174, 136, 156],
    seconds: 4.8,
    cols: 10,
    rows: 10,
    scale: 1.5,
  },
  rings: { layer: 'rings', rect: [326, 644, 88, 128], seconds: 1.08, cols: 6, rows: 5 },
  train: { layer: 'train', rect: [478, 722, 176, 146], seconds: 3.26, cols: 10, rows: 8 },
  sleep: { layer: 'sleep', rect: [464, 374, 168, 144], seconds: 5.4, cols: 8, rows: 8 },
  bottle: feed,
  dad: feed,
  left: feed,
  right: feed,
};
