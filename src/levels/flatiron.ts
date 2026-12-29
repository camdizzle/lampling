import type { LevelData } from '../level';
import { airyKit, none5, pts } from './airy-kit';
import { arc, line } from './kit';

// World 5, S. Mistress Flatly's ship, the Flatiron, comes over the clouds and leaves them smooth. On board everything shoots; the picture goes along with the ship until the last hatch.
const { solids, leaf, block, cloud } = airyKit();
const deck = (x0: number, x1: number, top: number, h: number) => block(x0, x1, top, h, 'iron'), gun = (x: number, y: number, way: 1 | -1, range: number, every = 3.4, phase = 0, over = 0) => ({ kind: 'gun' as const, x, y, way, range, every, phase, over });
cloud(-14, 14, 0, 4);
// 1. The bow.
deck(17.5, 34, 1, 3); deck(34, 38, 3, 5); deck(41.5, 56.8, 1.6, 3.6); leaf(44, 48, 4.8);
// 2. Between the funnels.
deck(59.5, 64, 3, 4); deck(67.5, 72, 4.6, 5); deck(75.5, 90, 3.4, 5); deck(82, 85, 5.6, 2.2); leaf(92.5, 96, 5.4); leaf(98.2, 102.5, 7);
// 3. The long deck, under fire from both ends.
deck(104.5, 128, 5, 6); deck(113, 116, 7.2, 2.2); leaf(118, 122, 8.4); leaf(130.8, 134.9, 6); leaf(137.3, 141.4, 7);
// 4. The stern, and the hatch to her cabin.
deck(143.5, 166, 5.4, 6); deck(156, 159, 7.6, 2.2); deck(166, 216, 5.4, 8);
export const flatiron: LevelData = {
  ...none5(), id: 'flatiron', name: 'The Flatiron', line: 'Nobody took it in. So she has come to press it.', start: { x: 0, y: 0 }, solids, sweep: { x0: 8, x1: 170, speed: 2.7 }, floors: [{ x0: 14.5, x1: 170, y: -6 }],
  blooms: pts([[4, 0], [22, 1], [52, 1.6], [69.7, 4.6], [87.5, 3.4], [107, 5], [125.5, 5], [147, 5.4], [174, 5.4], [204.5, 5.4]]), posts: pts([[11, 0], [54, 1.6], [77.6, 3.4], [109, 5], [149, 5.4], [177, 5.4]]),
  motes: [...line(24, 32, 2.2, 4), ...arc(35, 47, 6, 1, 5), ...arc(58, 73, 7, 0.8, 5), ...line(77, 81, 4.6, 2), ...arc(91, 103, 8.6, 1, 5), ...line(118.6, 121.4, 9.6, 3), ...arc(130, 142, 8.8, 0.8, 4), ...line(150, 164, 6.6, 4).filter(m => m.x < 155 || m.x > 160)],
  relics: pts([[46, 7], [100.2, 10], [120, 11.4]]), goal: { x: 211, y: 5.4 },
  spawns: [
    gun(33.6, 2.1, -1, 15, 3.2), gun(41.3, 2.6, -1, 4, 3.2, 0.5), gun(59.3, 4, -1, 12, 3, 0.3), { kind: 'snuffer', x: 48, y: 1.6, range: 2.4 }, gun(67.2, 3.9, -1, 3, 3, 0.6), gun(81.8, 4.6, -1, 9, 3, 0.1), gun(85.2, 4.6, 1, 16, 3.4, 0.5),
    gun(112.8, 6.2, -1, 5, 3, 0.2), gun(116.2, 6.2, 1, 15, 3.2, 0.6), { kind: 'tosser', x: 123.6, y: 5, range: 0 }, gun(143.3, 6.6, -1, 10, 3, 0.4, 0.12), gun(155.8, 6.5, -1, 9, 3, 0), gun(159.2, 6.5, 1, 9, 3.2, 0.5), { kind: 'moth', x: 136, y: 10, range: 1.8 },
  ],
  signs: [{ x: 7, y: 0, text: 'She is coming this way, and behind her there are no clouds any more.' }, { x: 179, y: 5.4, text: 'When she lands, do not be standing on the floor.' }],
  boss: { who: 'flatly', x0: 182, x1: 201, y: 5.4, lamps: [] }, flatly: true,
};
