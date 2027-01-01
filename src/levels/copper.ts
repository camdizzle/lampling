import type { LevelData } from '../level';
import { airyKit, none5, pts } from './airy-kit';
import { arc, line } from './kit';

// World 5, K2. The boiling copper, the only house up here with a fire in it. Scalds leap out of the wash and drip from the pipes; at the end Old Starch has found the wind.
const { solids, leaf, block, ferry } = airyKit();
const plate = (x0: number, x1: number, top: number, h: number) => block(x0, x1, top, h, 'copper'), leap = (x: number, y: number, over: number, every: number, phase = 0) => ({ kind: 'steam' as const, x, y, range: 0, over, every, phase }), drip = (x: number, y: number, over: number, every: number, phase = 0) => ({ ...leap(x, y, over, every, phase), down: true as const });
plate(-14, 14, 0, 9);
// 1. Lids on the wash.
plate(17.5, 21, 0, 9); plate(24.5, 28, 0.8, 10); plate(31.5, 35, 0, 9); plate(38.5, 60, 0, 9);
// 2. The corridor under the pipes.
plate(60, 92, 0, 9); plate(58, 92, 9, 2);
// 3. A raft goes to and fro over the wash. It keeps his feet dry: what leaps below it does not come through.
ferry(94, 0, 5.4, 9, 0, 8); plate(111, 116, 1.4, 10); leaf(119, 122.5, 3.4); leaf(125.5, 129, 5.2); plate(132, 152, 6, 15); leaf(121, 124, 7.8);
// 4. Lids again, this time from both sides.
plate(155.5, 159, 6, 15); plate(162.5, 166, 7, 16); plate(169.5, 173, 8, 17); plate(176.5, 228, 8, 17); plate(153, 176, 17, 2);
export const copper: LevelData = {
  ...none5(), id: 'copper', name: 'The Boiling Copper', line: 'The only cloud with a fire under it.', start: { x: 0, y: 0 }, solids, floor: -6,
  blooms: pts([[5, 0], [26.2, 0.8], [43, 0], [57, 0], [89.5, 0], [113.5, 1.4], [135, 6], [149.5, 6], [180, 8], [214, 8]]), posts: pts([[41, 0], [59, 0], [91, 0], [137.4, 6], [150.8, 6], [183, 8]]),
  motes: [...arc(15, 37, 2.4, 1, 8), ...line(64, 87, 1.2, 7), ...arc(95, 109, 2.4, 1, 5), ...arc(118, 130, 6.6, 1.2, 5), ...line(139, 147, 7.2, 4), ...arc(154, 175, 9.4, 1.4, 7)],
  relics: pts([[33.2, 3.6], [122.5, 9.4], [171.2, 12]]), goal: { x: 221, y: 8 },
  spawns: [
    leap(15.8, -6, 9.6, 3), leap(22.8, -6, 9.6, 3, 0.33), leap(29.8, -6, 9.6, 3, 0.66), leap(36.8, -6, 9.6, 3), { kind: 'snuffer', x: 50, y: 0, range: 3.4 },
    drip(65.5, 6.8, 9, 3), drip(71, 6.8, 9, 3, 0.4), drip(76.5, 6.8, 9, 3, 0.8), drip(82, 6.8, 9, 3, 0.2), { kind: 'skater', x: 74, y: 0, range: 3 },
    leap(99.5, -6, 5.2, 3.5, 0.1), leap(109.8, -6, 10, 3.5, 0.6), leap(117.5, -6, 10.6, 3), leap(130.4, -6, 13, 3.2, 0.5), { kind: 'moth', x: 127, y: 9, range: 1.6 }, { kind: 'snuffer', x: 143, y: 6, range: 3 },
    leap(153.8, -4, 14, 3), drip(160.8, 14.8, 14, 3, 0.4), leap(167.8, -3, 15, 3, 0.8), drip(174.8, 14.8, 14, 3, 0.2),
    { kind: 'roly', x: 86.4, y: 0, range: 1.8 }, { kind: 'roly', x: 146, y: 6, range: 1.6 }, { kind: 'shy', x: 76, y: 4.4, range: 9 },
  ],
  signs: [{ x: 2, y: 0, text: 'It boils over. Watch the bubbles, they tell you when.' }, { x: 185, y: 8, text: 'He has hung himself out in the wind. Now he flies.' }],
  boss: { who: 'starch', x0: 188, x1: 208, y: 8, lamps: [], lift: 1 }, starch: 'flies',
};
