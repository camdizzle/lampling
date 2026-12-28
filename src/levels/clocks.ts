import type { LevelData } from '../level';
import { arc, line } from './kit';
import { none4, pts, tallKit } from './tall-kit';

// World 4, 5. Above the lawn, among dandelion clocks. Long flights, and bumblebees that come in from the side.
const { solids, ground, leaf, block, seed } = tallKit();
ground(-14, 14, 0, 9);
// 1. The first seed goes a short way, over nothing much.
seed(16.5, 1, 12, 0, 3.2); ground(31, 42, 0, 9); leaf(37, 41, 2.2);
// 2. Up: one after the other, to the tops.
seed(44.5, 2.6, 8, 3, 3); leaf(56, 60, 5.8); seed(62.5, 6.2, 9, 2, 3); leaf(75, 88, 8);
// 3. Two seeds over open air: from one on to the next.
seed(91, 8.4, 11, 0, 3.4, 1.5); seed(106.5, 8.4, 11, -1, 3.4, 1.5); leaf(120.5, 134, 7.2);
// 4. The high road is up another stalk; the low one goes over flower heads.
seed(128, 9.6, 13, 4, 4, 1); leaf(144, 158, 13.6); leaf(137.5, 141, 6.4); leaf(144.5, 148, 5.4); leaf(151.5, 155, 6.4); leaf(158.5, 172, 5.4);
// 5. Two in a row with company, a flower head to breathe on, a third, and down on to the lawn.
seed(174.5, 6, 9, 1, 2.8); seed(187.5, 7.2, 9, 0, 2.8); leaf(196.6, 200.4, 5.4); seed(202.5, 7.2, 9, -3, 2.8); block(214, 217, 2.4, 11, 'stone'); ground(217, 242, 0, 9);
export const clocks: LevelData = {
  ...none4(), id: 'clocks', name: 'The Dandelion Clocks', line: 'It is half past fluff, everywhere at once.', start: { x: 0, y: 0 }, solids, floor: -8,
  blooms: pts([[6, 0], [34, 0], [58, 5.8], [79, 8], [123.5, 7.2], [155.5, 13.6], [161.5, 5.4], [169, 5.4], [215.4, 2.4], [226, 0]]), posts: pts([[39, 0], [83.5, 8], [131.2, 7.2], [165, 5.4], [198.2, 5.4]]),
  motes: [...arc(17, 29, 2.6, 1.4, 6), ...arc(45, 53, 4.6, 2, 5), ...arc(63, 72, 8, 2, 5), ...arc(92, 102, 10.2, 1.4, 5), ...arc(108, 118, 10, 1.4, 5), ...line(146, 153, 14.7, 4), ...arc(141.5, 144, 7.8, 0.6, 2), ...arc(175, 210, 9, 1.6, 9)],
  relics: pts([[39, 5.8], [157, 16.4], [104.4, 12.6]]), goal: { x: 233, y: 0 },
  spawns: [
    { kind: 'moth', x: 24, y: 5.4, range: 2 }, { kind: 'kitefish', x: 54.6, y: 10.4, range: 1.4 }, { kind: 'moth', x: 98, y: 13.6, range: 2.4 }, { kind: 'kitefish', x: 118.6, y: 12.4, range: 1.2 }, { kind: 'skater', x: 149, y: 13.6, range: 2.4 }, { kind: 'moth', x: 149.8, y: 8.8, range: 1.6 },
    { kind: 'kitefish', x: 185, y: 11.6, range: 1.4 }, { kind: 'kitefish', x: 198.4, y: 11.8, range: 1.4 }, { kind: 'snuffer', x: 221.6, y: 0, range: 2, big: 2 },
  ],
  signs: [{ x: 11, y: 0, text: 'Stand on a seed and hold tight. It knows where it is going.' }, { x: 86, y: 8, text: 'It waits for a moment at the end. Then it goes on without you.' }, { x: 126.6, y: 7.2, text: 'One road is low. One road is slow, and has a view.' }],
};
