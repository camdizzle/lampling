import type { LevelData } from '../level';
import { arc, line } from './kit';
import { none4, pts, tallKit } from './tall-kit';

// World 4, 5. Above the lawn, among dandelion clocks. Long flights, and bumblebees that come in from the side.
const { solids, ground, leaf, block, seed: small } = tallKit();
/** The crowns here are broad: a flight is long enough without missing its beginning. */
const seed = (...a: Parameters<typeof small>) => { const i = small(...a); solids[i].x -= 0.3; solids[i].w += 0.6; return i; };
ground(-14, 14, 0, 9);
// 1. The first seed goes a short way, over nothing much.
seed(16.5, 1, 12, 0, 3.2); leaf(21.4, 24.6, -0.8); ground(30.6, 43.2, 0, 9); leaf(37, 41, 2.2);
// 2. Up: one after the other, to the tops.
seed(44.5, 2.6, 8, 3, 3); leaf(48.4, 51.6, 3.4); leaf(55, 61, 5.8); seed(62.5, 6.2, 9, 2, 3); leaf(74.2, 88.6, 8);
// 3. Two seeds over open air: from one on to the next.
seed(91, 8.4, 11, 0, 3.4, 1.5); seed(106.5, 8.4, 11, -1, 3.4, 1.5); leaf(119.6, 134, 7.2);
// Under the flights, flower heads for whoever steps off too soon or too late: a jump from there is a way back up.
leaf(95, 98.6, 4.6); leaf(102.2, 106.6, 5.6); leaf(111.4, 114.4, 4.8); leaf(87.6, 90.6, 5.4);
// 4. The high road is up another stalk; the low one goes over flower heads.
seed(128, 9.6, 13, 4, 4, 1); leaf(144, 158, 13.6); leaf(137.5, 141, 6.4); leaf(144.5, 148, 5.4); leaf(151.5, 155, 6.4); leaf(158.5, 172.6, 5.4);
// 5. Two in a row with company, a flower head to breathe on, a third, and down on to the lawn.
seed(174.5, 6, 9, 1, 2.8); seed(187.5, 7.2, 9, 0, 2.8); leaf(196, 200.8, 5.4); leaf(183.6, 187.6, 4.6); seed(202.5, 7.2, 9, -3, 2.8); leaf(208, 211.8, 1.6); block(214, 217, 2.4, 11, 'stone'); ground(217, 242, 0, 9);
export const clocks: LevelData = {
  ...none4(), id: 'clocks', name: 'The Dandelion Clocks', line: 'It is half past fluff, everywhere at once.', start: { x: 0, y: 0 }, solids, floor: -8,
  blooms: pts([[6, 0], [34, 0], [58, 5.8], [79, 8], [123.5, 7.2], [155.5, 13.6], [161.5, 5.4], [169, 5.4], [215.4, 2.4], [226, 0]]), posts: pts([[39, 0], [83.5, 8], [131.2, 7.2], [165, 5.4], [198.2, 5.4]]),
  motes: [...arc(17, 29, 2.6, 1.4, 6), ...arc(45, 53, 4.6, 2, 5), ...arc(63, 72, 8, 2, 5), ...arc(92, 102, 10.2, 1.4, 5), ...arc(108, 118, 10, 1.4, 5), ...line(146, 153, 14.7, 4), ...arc(141.5, 144, 7.8, 0.6, 2), ...arc(175, 210, 9, 1.6, 9)],
  relics: pts([[39, 5.8], [157, 16.4], [104.4, 12.6]]), goal: { x: 233, y: 0 },
  spawns: [
    { kind: 'moth', x: 24, y: 5.4, range: 2 }, { kind: 'kitefish', x: 54.6, y: 10.4, range: 1.4 }, { kind: 'moth', x: 98, y: 13.6, range: 2.4 }, { kind: 'kitefish', x: 114.6, y: 13.4, range: 1.2 }, { kind: 'skater', x: 149, y: 13.6, range: 2.4 }, { kind: 'moth', x: 149.8, y: 8.8, range: 1.6 },
    { kind: 'kitefish', x: 181, y: 12, range: 1.2 }, { kind: 'kitefish', x: 194, y: 12.4, range: 1.2 }, { kind: 'snuffer', x: 221.6, y: 0, range: 2, big: 2 },
    { kind: 'gun', x: 129.4, y: 8.1, range: 8, way: -1, every: 3 }, { kind: 'gun', x: 163.6, y: 6.3, range: 4.6, way: -1, every: 3, phase: 0.4 }, { kind: 'gun', x: 74.9, y: 8.9, range: 3, way: -1, every: 3.4, over: 0.9 }, { kind: 'rocket', x: 157, y: 14.7, range: 12, way: -1, every: 4 }, { kind: 'rocket', x: 230.4, y: 1.2, range: 13, way: -1, every: 4 },
  ],
  signs: [{ x: 121, y: 7.2, text: 'Snapdragons spit. What they spit is good to jump from.' }, { x: 11, y: 0, text: 'Stand on a seed and hold tight. It knows where it is going.' }, { x: 86, y: 8, text: 'It waits for a moment at the end. Then it goes on without you.' }, { x: 126.6, y: 7.2, text: 'One road is low. One road is slow, and has a view.' }],
};
