import { arc, kit, line } from './kit';
import type { BossData, LevelData, Pt, Spawn, Wind } from '../level';

const { solids, ground, leaf, bramble } = kit();
/** A yard on the deck, sent up by ship's lamp `lamp`. */
const hoist = (x0: number, x1: number, top: number, my: number, lamp: number) => solids.push({ kind: 'hoist', x: x0, y: top - 0.3, w: x1 - x0, h: 0.3, my, period: 1.8, lamp });
/** A rung that hangs from the sail once it is rolled up: the way back up for whoever missed the yard or fell. */
const rung = (x0: number, x1: number, top: number, lamp: number) => solids.push({ kind: 'leaf', x: x0, y: top - 0.3, w: x1 - x0, h: 0.3, wake: lamp, after: 1.6 });

// 1. Aboard at Tallow Keep. The first sail, then one long gust over the deck.
ground(-14, 8, 0, 9); leaf(8, 10.5, 0);
ground(10.5, 79, 0, 3.6); hoist(12.5, 18.5, 0, 4.5, 0); leaf(9.8, 11.8, 7.3); rung(18.9, 20.6, 2.2, 0); ground(21, 25.5, 4.1, 4.1);
// A hatch under the gap, high enough to be seen from up there: nothing to fear from this first jump.
ground(27.4, 33.2, 0.9, 0.9); leaf(28.6, 30.8, 2.3); leaf(33.9, 38.4, 4.4);
// 2. The waist: a tangle, two on the march, one that winds itself up. The second sail.
bramble(50, 0, 4.2); hoist(70, 76, 0, 5.6, 1); rung(76.5, 78.3, 2.6, 1); ground(79, 85, 5.2, 8.8);
// 3. Yards over open sky.
leaf(86.5, 88.5, 2.5); leaf(90.4, 94.2, 5.6); leaf(102.6, 106.6, 5);
// 4. The hatches, and the third sail. Its lamp stands before its yard, not on it: the yard sets off without him, so he runs and jumps aboard. The rungs are for whoever comes too late, and a bulwark stops whoever runs on looking up.
ground(104, 152, 0, 3.6); ground(151.4, 152, 2.3, 2.3); hoist(143, 149, 0, 6.4, 2); rung(149.6, 151.4, 2.3, 2); rung(151.9, 153.5, 4.5, 2);
// 5. The longest run along the yards.
leaf(154.6, 158.2, 6.6); leaf(166.6, 170.4, 6.8); leaf(167.6, 169.4, 9.6); leaf(175.8, 179.4, 5.6);
// 6. The foredeck. Nothing moves, until the captain does.
ground(183, 215, 2.5, 6); ground(215, 217, 12, 15.5);

const boss: BossData = { who: 'tallow', x0: 191, x1: 213, y: 2.5, lamps: [], wax: [] };
{ const { x0, x1, y } = boss, step = (a: number, b: number, up: number, round: 0 | 1) => { solids.push({ kind: 'leaf', x: a, y: y + up - 0.3, w: b - a, h: 0.3, wax: boss.wax!.length }); boss.wax!.push({ x0: a, x1: b, top: y + up, round }); };
  // Two stairs of wax that grow towards the middle, where he will stand.
  step(x0 + 3.4, x0 + 5.8, 1.6, 0); step(x1 - 5.8, x1 - 3.4, 1.6, 0); step(x0 + 5.8, x0 + 8.2, 3, 1); step(x1 - 8.2, x1 - 5.8, 3, 1); }

/** One steady beat for the whole ship: every pennant streams for 2.2 s, then hangs for 1.8. It blows above the feet, so nobody who stands is ever moved. */
const gust = (x0: number, x1: number, floor: number, h = 6.5): Wind => ({ x: x0, y: floor + 0.7, w: x1 - x0, h, vx: 6, period: 4, on: 0.55 });
const pts = (a: [number, number][]) => a.map(([x, y]) => ({ x, y })) as Pt[];
const file = (kind: Spawn['kind'], range: number, y: number, ...xs: number[]): Spawn[] => xs.map(x => ({ kind, x, y, range }));

/** Shoots to the left, `range` far. */
const gun = (x: number, range: number, phase = 0): Spawn => ({ kind: 'gun', x, y: 1.1, range, way: -1, every: 3.4, phase });

export const hauler: LevelData = {
  id: 'hauler', name: 'The Dusk Hauler', line: 'The eighth Great Lamp got up and walked away.', dashFromStart: true, own: true,
  start: { x: 0, y: 0 }, floor: -8, solids, boss,
  // The three ship's lamps first, then the small lamps of the crew.
  blooms: pts([[15.5, 0], [73, 0], [141.4, 0], [3, 0], [23.5, 4.1], [42.4, 0], [83.5, 5.2], [111, 0], [184.8, 2.5]]),
  posts: pts([[81.2, 5.2], [106, 0], [187, 2.5]]),
  motes: [
    ...line(5.5, 9.5, 0.9, 3), ...pts([[14.2, 6.4], [12.6, 7.7]]), ...arc(18.9, 20.8, 5.7, 0.4, 2), ...arc(26.4, 33, 6.1, 1.9, 6), ...line(35, 37.6, 5.3, 3),
    ...line(51.8, 53.6, 1.2, 2), ...arc(56, 61.5, 2, 1.6, 4), ...arc(76.6, 78.6, 6.8, 0.5, 2),
    ...arc(85.6, 90, 6.8, 1.6, 4), ...arc(95, 101.8, 7.6, 1.8, 6), ...line(103.6, 105.6, 5.9, 2), ...line(108, 114, 0.9, 4), ...arc(116.5, 125.5, 2.2, 1.8, 5),
    ...arc(150, 153.8, 7.8, 1.2, 3), ...arc(159, 165.8, 8.6, 1.8, 6), ...pts([[168.5, 11]]), ...arc(170.8, 175.4, 9, 0.8, 3), ...arc(180, 183.6, 6.4, 0.6, 3),
  ],
  relics: pts([[10.4, 8.5], [87.6, 3.5], [173, 12.4]]), drums: [], thorns: [], dash: null, waters: [], bubbles: [],
  winds: [gust(25.2, 34, 4.4), gust(94, 102.8, 5.6), gust(113, 125, 0, 5), gust(158, 166.8, 6.8)],
  goal: { x: 202, y: 2.5 },
  /** She has cast off: from the first cabin on the picture goes with the ship. */ sweep: { x0: 8, x1: 184, speed: 2.4, loose: true, up: [[8, -2], [70, -2], [84, 1], [97, 0.5], [105, -2], [138, -2], [152, 2], [164, 2]] },
  spawns: [
    ...file('snuffer', 2.2, 0, 57), ...file('ticker', 1.2, 0, 63.6, 67), ...file('kitefish', 1.8, 4.6, 98.4),
    ...file('snuffer', 2, 0, 119.4, 121, 122.6), ...file('ticker', 1.2, 0, 131), ...file('snuffer', 1.3, 0, 135.6, 137.2), ...file('kitefish', 1.7, 6.2, 162.6), ...file('kitefish', 1.8, 6.4, 173.1),
    // Bung guns at the rail. What they shoot can be landed on.
    gun(62, 8), gun(78.6, 10, 0.5), gun(128.6, 8),
  ],
  signs: [
    { x: 7, y: 0, text: 'Wake the ship\'s lamp. Its yard will lift you.' },
    { x: 23.4, y: 4.1, text: 'When the pennants stream, jump with the wind.' },
    { x: 46, y: 0, text: 'Dash through the tangle.' },
    { x: 139, y: 0, text: 'This yard will not wait for you. Run!' },
    { x: 187, y: 2.5, text: 'His hat will stick. Climb it, then dash through his wick.' },
  ],
};
