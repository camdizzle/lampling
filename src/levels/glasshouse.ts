import { arc, kit, line } from './kit';
import type { LevelData, Pt, Spawn } from '../level';

const { solids, ground, leaf, crumble, bramble } = kit();

// Pools are basins of solid ground with a water box inside. A submerged step just below the surface is a place to stand and always leap from.
// 1. The porch: a shallow pool, and a bank that needs a leap.
ground(-14, 9, 0, 7); ground(9, 19, -2.6, 4.4); ground(17.2, 19, -0.6, 2); ground(19, 25, 1.2, 9.7); ground(25, 29, 1.2, 3.7);
// 2. The lily court: skaters above, then a dive under the weir past the first bubbles.
ground(25, 56, -5.5, 3); leaf(32, 35, 1.7); leaf(38.6, 41.4, 2.7); ground(44, 50, 7.2, 10.2); ground(54.2, 56, -0.1, 5.4);
ground(56, 66, 1.8, 10.3); crumble(68, 70.2, 2.7); ground(72, 78, 3.2, 12.2);
// 3. The boiler: down, through brambles, and up the far side.
ground(78, 106, -6, 3); ground(78, 89.5, -0.4, 1.4); ground(94, 98, 11, 14.2); bramble(95.5, -6, 2.8); leaf(98, 101, 1.5); leaf(103, 106, 4.2); leaf(104.4, 106, 6.8);
// 4. The flooded maze: high and short, or deep with air.
ground(106, 114, 8.7, 17.7); ground(114, 149, -5, 3); ground(121, 145, 13.6, 8.1);
ground(120, 132.5, 2.4, 1.2); ground(136, 145, 2.4, 1.2); ground(118, 141, -1.4, 1); ground(128.4, 129.8, 1.2, 2.6); bramble(126, 2.4, 3.1); bramble(139.5, 2.4, 3.1);
leaf(147.4, 149, 7.9); leaf(145.4, 148.2, 11.7);
// 5. The rain tower: water that stands on end.
ground(149, 180, 9.6, 17.6); bramble(160, 9.6, 3); ground(160, 161, 29.4, 16.8);
ground(161, 166.6, 14.2, 0.9); ground(165.2, 171, 18.6, 0.9); bramble(168, 18.6, 3.6); ground(161, 166.8, 23.1, 0.9); ground(169.3, 171, 27, 0.9);
ground(169.6, 171, 13.5, 0.9); ground(171, 180, 13.5, 3.9); bramble(171, 13.5, 3.5); ground(176, 180, 17, 3.5); ground(171, 180, 28.8, 11.8);
// 6. Hanging basins over the open sky.
ground(183.5, 184.1, 29.2, 3.6); ground(184.1, 190.4, 26.2, 0.6); ground(190.4, 191, 29.2, 3.6); crumble(193.2, 195.4, 30.7);
ground(197.4, 198, 32.7, 3.6); ground(198, 202, 29.7, 0.6); ground(202, 202.6, 32.7, 3.6); ground(204.6, 210, 34.1, 1.8);

export const glasshouse: LevelData = {
  id: 'glasshouse', name: 'The Drowned Glasshouse', line: 'The rain came in and never left.', dashFromStart: true,
  start: { x: 0, y: 0 }, floor: -9, solids,
  blooms: [
    [5, 0], [13, -2.6], [22.5, 1.2], [41, -5.5], [59.5, 1.8], [74, 3.2], [100, -6], [110, 8.7], [123.5, -1.4], [138, -1.4],
    [154, 9.6], [166.4, 18.6], [175.5, 28.8], [187.2, 26.2], [200, 29.7], [206, 34.1],
  ].map(([x, y]) => ({ x, y })) as Pt[],
  posts: [[27.2, 1.2], [57.6, 1.8], [76.3, 3.2], [107.6, 8.7], [151, 9.6], [173, 28.8]].map(([x, y]) => ({ x, y })) as Pt[],
  motes: [
    ...line(9.8, 11.4, -1.4, 3), ...line(14.8, 16.6, -1.7, 3), ...arc(17.6, 20.6, 1.9, 0.5, 3),
    ...line(27.6, 27.6, -3.6, 1), ...line(33, 34.4, 2.5, 3), ...arc(35.6, 38.6, 2.8, 1, 3), ...line(42.6, 42.6, 0, 1), ...line(43, 43, -2.2, 1), ...line(45.4, 49, -4.2, 4), ...line(52, 52, -2.6, 1), ...line(52.4, 52.4, -0.6, 1),
    ...arc(65.4, 68.4, 3, 1.5, 3), ...arc(70, 72.8, 3.6, 1.2, 3),
    ...line(80.5, 85, 0.8, 3), ...line(82, 83.4, -4.8, 2), ...line(91.8, 91.8, -0.6, 1), ...line(91.8, 91.8, -3, 1), ...line(97.6, 97.6, -4.6, 1), ...line(102, 102, -1.4, 1), ...line(102, 102, 1.8, 1), ...line(102, 102, 5, 1),
    ...line(123, 124.6, 4, 2), ...line(130.2, 131.6, 4.3, 2), ...line(136.6, 138, 4, 2), ...line(121, 135, -3.6, 5), ...line(143, 143, -2, 1), ...line(146.8, 146.8, 1.6, 1), ...line(146.8, 146.8, 4.8, 1),
    ...line(156.4, 158.4, 10.6, 3), ...line(163, 166, 11.4, 2), ...line(168.2, 168.2, 13.6, 1), ...line(163.2, 163.2, 17.4, 1), ...line(169.6, 169.6, 21, 1), ...line(168, 168, 24.6, 1),
    ...arc(180.4, 183.6, 30, 1.2, 3), ...arc(191.2, 193.8, 31, 1.2, 3), ...arc(195.6, 197.8, 33.3, 0.8, 3),
  ] as Pt[],
  relics: [{ x: 26, y: -4.4 }, { x: 137.5, y: 14.7 }, { x: 174.6, y: 15 }],
  drums: [], thorns: [{ x: 61.6, y: 1.8, w: 1.4, h: 0.55 }, { x: 130.2, y: 2.4, w: 1.4, h: 0.55 }], dash: null,
  goal: { x: 208.2, y: 34.1 },
  spawns: [
    { kind: 'skater', x: 36.6, y: 0.6, range: 3 }, { kind: 'skater', x: 51.4, y: 0.6, range: 0.6 }, { kind: 'snuffer', x: 64, y: 1.8, range: 1.2 },
    { kind: 'moth', x: 84, y: 5, range: 2.4 }, { kind: 'snuffer', x: 86.6, y: -6, range: 1.6 }, { kind: 'skater', x: 101.2, y: 7.5, range: 2.4 },
    { kind: 'snuffer', x: 112, y: 8.7, range: 1.1 }, { kind: 'snuffer', x: 131, y: -5, range: 2.4 }, { kind: 'snuffer', x: 134.6, y: -1.4, range: 1.6 }, { kind: 'snuffer', x: 134, y: 13.6, range: 1.8 },
    { kind: 'skater', x: 163.6, y: 14.2, range: 2 }, { kind: 'skater', x: 164.8, y: 28.2, range: 3 },
    { kind: 'skater', x: 187.2, y: 28.9, range: 2.4 }, { kind: 'moth', x: 194.6, y: 33.6, range: 1.6 },
  ] as Spawn[],
  signs: [
    { x: 8, y: 0, text: 'In water, every press of jump is a stroke. Keep pressing to rise.' },
    { x: 17.4, y: -0.6, text: 'Hold jump at the surface to leap out.' },
    { x: 42, y: -0.6, text: 'Bubbles are air. Swim through them to breathe.' },
    { x: 91.6, y: -4.4, text: 'The Ember Dash works under water too.' },
    { x: 113, y: 8.7, text: 'Two ways through. The high one is short. The deep one has more air.' },
    { x: 158, y: 9.6, text: 'Here the rain stands on end. Swim up.' },
  ],
  waters: [
    { x: 9, y: -2.6, w: 10, h: 2.3 }, { x: 25, y: -5.5, w: 31, h: 6.1 }, { x: 78, y: -6, w: 17.5, h: 8.8 }, { x: 95.5, y: -6, w: 10.5, h: 13.5 },
    { x: 114, y: -5, w: 35, h: 13.2 }, { x: 161, y: 9.6, w: 15, h: 18.6 }, { x: 184.1, y: 26.2, w: 6.3, h: 2.7 }, { x: 198, y: 29.7, w: 4, h: 2.7 },
  ],
  bubbles: [{ x: 47, y: -5.5 }, { x: 91.8, y: -6 }, { x: 102, y: -6 }, { x: 122, y: -5 }, { x: 120.5, y: -1.4 }, { x: 128.8, y: 2.4 }, { x: 134.4, y: -5 }, { x: 147, y: -5 }, { x: 168.2, y: 9.6 }, { x: 163, y: 14.2 }, { x: 169.8, y: 18.6 }], winds: [],
};
