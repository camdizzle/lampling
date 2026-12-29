import type { LevelData } from '../level';
import { airyKit, none5, pts } from './airy-kit';
import { arc, line } from './kit';

// World 5, 6. The wind takes the line along, and the geese come the other way. They carry him, and climb while they do.
const { solids, cloud, leaf, geese: row } = airyKit();
cloud(-14, 22, 0, 4);
// 1. A first row over a short way.
row(20, 56, 1.4, 6, 15, 6); cloud(44, 54, 1, 3);
// 2. Two rows, one above the other.
row(52, 108, 2, 11, 24, 7); row(60, 100, 6, 5, 18, 5, 0.1); cloud(86, 95, 2.4, 3);
// 3. A long way with small clouds in it.
row(94, 152, 3, 11, 25, 7); leaf(103, 106, 3.4); leaf(112.5, 117, 4); leaf(123, 126, 3.6); cloud(131, 141, 3.4, 3);
// 4. The last flock is thin, with a place to rest halfway.
row(140, 186, 3.6, 9, 20, 7); leaf(148.4, 153.4, 3.8); leaf(157.8, 165, 5); leaf(168, 171.4, 5.4); leaf(174, 178, 4.6); cloud(182.6, 230, 3, 4);
export const geese: LevelData = {
  ...none5(), id: 'geese', name: 'The Goose Road', line: 'They have the right of way.', start: { x: 0, y: 0 }, solids, sweep: { x0: 10, x1: 196, speed: 2.45 }, floors: [{ x0: 22.5, x1: 183.5, y: -5 }],
  blooms: pts([[5, 0], [48, 1], [90, 2.4], [114.7, 4], [135, 3.4], [161.7, 5], [175.5, 4.6], [192, 3], [206, 3]]), posts: pts([[14, 0], [51, 1], [92.6, 2.4], [138, 3.4], [159.4, 5], [187.6, 3]]),
  motes: [...arc(24, 42, 3.8, 1.6, 7), ...arc(57, 84, 4.6, 2, 8), ...line(82, 95, 7.6, 4), ...arc(97, 111, 6, 1.4, 5), ...arc(118, 129, 6, 1.4, 4), ...arc(143, 158, 6.6, 1.4, 5), ...arc(165, 182, 7, 1.2, 5), ...line(196, 203, 4, 4)],
  relics: pts([[34, 5.6], [98, 8.4], [152, 8.6]]), goal: { x: 216, y: 3 },
  spawns: [{ kind: 'moth', x: 76, y: 7.2, range: 1.4 }, { kind: 'kitefish', x: 122, y: 7.6, range: 1.2 }, { kind: 'snuffer', x: 133.4, y: 3.4, range: 1 }, { kind: 'cinder', x: 164, y: 8, range: 10 }, { kind: 'darner', x: 205, y: 9.4, range: 8 }],
  signs: [{ x: 8, y: 0, text: 'The wind is taking the line along. Keep up with it.' }, { x: 17.6, y: 0, text: 'Geese do not mind passengers. They climb while you sit on them.' }],
};
