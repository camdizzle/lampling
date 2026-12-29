import type { LevelData } from '../level';
import { coldKit, frozen, none6, pts } from './cold-kit';
import { arc, line } from './kit';

// World 6, 10. The place where it all stopped, in the middle of whatever it was. Sparks in the ice, and thorns in the ice; whoever looks first knows which is which.
const { solids, ice, sheet, frost, whirl, snow } = coldKit();
ice(-14, 30, 0);
// 1. Three blocks: spark, thorns, spark.
const a = frost(12, 0), b = frost(20, 0), c = frost(22, 0);
// 2. A floor of blocks over a bed of thorns.
ice(30, 56, -2.6, 6); const d = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => frost(33 + i * 2, -2.6, 2, 2.6)); ice(56, 70, 0);
// 3. Shelves, and moles that found their work done.
sheet(73, 78, 1.8); sheet(81, 85, 3.6); ice(87.6, 108, 2.4, 11); frost(92, 2.4); const e = frost(94, 2.4), f = frost(94, 4.4), g = frost(101, 2.4, 2, 2.6);
ice(111, 126, 0.6); const h = frost(116, 0.6), h2 = frost(118, 0.6), h3 = frost(120, 0.6), h4 = frost(118, 2.6);
// 4. Up the wall of blocks.
ice(129, 146, 0.6); const i1 = frost(136, 0.6), i2 = frost(138, 0.6), i3 = frost(138, 2.6), i4 = frost(140, 0.6), i5 = frost(140, 2.6), i6 = frost(140, 4.6); sheet(145.4, 150, 7.4); ice(152.6, 166, 5.4, 13);
// 5. The arm that throws, and what is above it.
whirl(169.6, 5.6, 4.4, 4.2, 0, 22); sheet(172.6, 178.4, 11); ice(180.6, 192, 9.6, 18); snow(192, 234, 9.6, 18);
// Melted ice stays melted: these are the ways up for whoever has melted the steps (relic 2, the wall), and a floor under the arm for whoever misses it.
sheet(97, 99.4, 5.2); sheet(142.4, 145, 3.4); sheet(147, 150, 5.2); sheet(167.4, 176, 2.4);
export const still: LevelData = {
  ...none6(), id: 'still', name: 'Where It All Stopped', line: 'Somebody was about to say something.', start: { x: 0, y: 0 }, solids,
  blooms: pts([[6, 0], [27.4, 0], [60, 0], [75.5, 1.8], [89.4, 2.4], [105.6, 2.4], [113.4, 0.6], [131.4, 0.6], [147.7, 7.4], [162, 5.4], [184, 9.6], [197, 9.6], [211, 9.6]]), posts: pts([[28.8, 0], [58, 0], [107, 2.4], [130, 0.6], [155, 5.4], [194, 9.6]]),
  motes: [...line(8, 11, 1, 2), ...frozen(solids, a, c, d[1], d[3], d[9], e, f, h, h3, h4, i1, i3, i6), ...line(62, 68, 1, 3), ...arc(73, 85, 5, 1, 5), ...line(146.4, 149, 8.6, 3), ...line(157, 160, 6.5, 2), ...line(169.6, 169.6, 10, 1), ...line(174, 177, 12.1, 2), ...line(200, 208, 10.7, 4)],
  relics: pts([[44, -1.7], [95, 8.4], [170.4, 13.4]]), goal: { x: 221, y: 9.6 },
  thorns: [{ x: 20.2, y: 0, w: 1.6, h: 1.2 }, { x: 47.2, y: -2.6, w: 1.6, h: 1.2 }, { x: 101.2, y: 2.4, w: 1.6, h: 1.4 }, { x: 118.2, y: 0.6, w: 1.6, h: 1.2 }, { x: 140.2, y: 0.6, w: 1.6, h: 1.2 }],
  spawns: [{ kind: 'skater', x: 48, y: 0, range: 3 }, { kind: 'mole', x: 66, y: 0, range: 2 }, { kind: 'moth', x: 79.5, y: 5.6, range: 1.8 }, { kind: 'mole', x: 98.4, y: 2.4, range: 1.4 }, { kind: 'snuffer', x: 124, y: 0.6, range: 1 }, { kind: 'kitefish', x: 151, y: 10, range: 1.2 }, { kind: 'mole', x: 160, y: 5.4, range: 3 }, { kind: 'moth', x: 176, y: 15, range: 1.6 }, { kind: 'mole', x: 189, y: 9.6, range: 2 }, { kind: 'skater', x: 205, y: 9.6, range: 3 }],
  signs: [{ x: 17.6, y: 0, text: 'A spark, and beside it thorns. Look, then melt.' }, { x: 167 - 2, y: 5.4, text: 'This arm throws. It has been waiting to throw somebody since Tuesday.' }],
};
void b; void g; void h2; void i2; void i4; void i5;
