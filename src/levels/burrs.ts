import type { LevelData } from '../level';
import { airyKit, none5, pts } from './airy-kit';
import { arc, line } from './kit';

// World 5, 8. Over the open clouds, straight on, and she sits above him all the way, darning, and dropping burrs.
const { solids, leaf, cloud } = airyKit();
cloud(-14, 24, 0, 4);
cloud(28, 46, 0, 3); cloud(50, 60, 1.6, 3); leaf(54, 58, 4.8); cloud(64, 84, 0.6, 3);
// 2. Where she cannot come: a quiet place under a roof.
cloud(88, 104, 0, 3); leaf(84.8, 87.4, 3.6); cloud(90, 102, 6.6, 2);
// 3. Smaller clouds, and birds between them.
cloud(108, 113, 1.2, 3); cloud(117, 122, 2.6, 3); cloud(126, 131, 4, 3); cloud(135, 152, 4, 3); leaf(139, 143, 7.2); leaf(145.5, 149.5, 9.6);
// 4. Two of them, the second quicker.
cloud(156.5, 161, 3, 3); cloud(165.5, 178, 2, 3); cloud(182.5, 187, 3, 3); cloud(191.5, 234, 2, 4);
export const burrs: LevelData = {
  ...none5(), id: 'burrs', name: 'The Darning Cloud', line: 'She has one more sock to do. She always has.', start: { x: 0, y: 0 }, solids,
  blooms: pts([[6, 0], [35, 0], [56, 4.8], [70, 0.6], [95, 0], [119.5, 2.6], [141, 4], [159, 3], [172, 2], [196, 2], [210, 2]]), posts: pts([[43, 0], [81, 0.6], [101, 0], [137, 4], [175.6, 2]]),
  motes: [...line(12, 20, 1, 4), ...arc(24.6, 27.4, 2.4, 0.8, 3), ...line(37, 43, 1, 3), ...line(66, 80, 1.8, 5), ...line(91, 100, 7.8, 4), ...arc(105, 134, 4.6, 2, 10), ...arc(153, 191, 5, 1.4, 10), ...line(199, 207, 3, 4)],
  relics: pts([[96, 8.2], [147.5, 11.2], [57, 7]]), goal: { x: 224, y: 2 },
  spawns: [
    { kind: 'darner', x: 36, y: 6.6, range: 14 }, { kind: 'snuffer', x: 76, y: 0.6, range: 3 }, { kind: 'darner', x: 74, y: 8, range: 8, every: 3.2 }, { kind: 'skater', x: 98, y: 0, range: 1.6 }, { kind: 'kitefish', x: 115, y: 6, range: 1.4 }, { kind: 'kitefish', x: 124.2, y: 7.6, range: 1.4 },
    { kind: 'burr', x: 147, y: 4, range: 2.6 }, { kind: 'moth', x: 163.4, y: 6.6, range: 1.4 }, { kind: 'darner', x: 180, y: 8.4, range: 16, every: 2.5 }, { kind: 'snuffer', x: 204, y: 2, range: 3 },
  ],
  signs: [{ x: 9, y: 0, text: 'What she drops, sticks. A dash sweeps it away.' }, { x: 40, y: 0, text: 'She sits low sometimes. Low enough to land on.' }],
};
