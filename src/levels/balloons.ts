import type { LevelData } from '../level';
import { duskKit, none8, pts, rocket, way } from './dusk-kit';
import { arc, line } from './kit';

// World 8, A. A fleet of small balloons, blown along by the night, and the picture is as fast as they are. Nothing to stand on is large and nothing lies far: hop, hop, hop, and a wider basket to breathe out in.
const { solids, ash, wicker, leaf, plank, ferry, vane, iron, brick, pipe, hang } = duskKit(), basket = (x0: number, x1: number, top: number) => wicker(x0, x1, top, 1.5), jet = (x: number, y: number, over: number, phase = 0) => ({ kind: 'jet' as const, x, y, range: 0, down: true as const, over, every: 2.6, phase });
const up: [number, number][] = [[0, 0], [34, 0], [70, 2.6], [122, 3.4], [160, 0]], h = (x: number) => { let i = 1; while (i < up.length - 1 && up[i][0] < x) i++; const [a, b] = [up[i - 1], up[i]]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); };
ash(-14, 11, 0);
// 1. The beat, with nothing in the way.
basket(13.6, 18.4, 0.6); basket(21, 25.4, 1.4); leaf(28, 32, 2.4); basket(34.8, 43, 1.6);
// 2. One flame, then one gun.
basket(46.4, 51, 2.4); leaf(53.6, 57.6, 3.8); basket(60.2, 68.4, 3); wicker(67.2, 68.4, 4.8, 1.8);
// 3. Four boards that do not hold.
plank(71.6, 3.6, 2.4); plank(75.2, 4.2, 2.4); plank(78.8, 4.8, 2.4); plank(82.4, 5.4, 2.4); basket(85.4, 93.6, 5);
// 4. A lift with two boards under it for whoever misses it, a basket with an upstairs, and two baskets that go up and down.
vane(97.2, 5.2, 'ruru', [0, 9, 0, 2]); leaf(95.8, 99.2, 4.2); leaf(102.6, 106.2, 4.6); basket(109.4, 118, 5.6); leaf(112, 116.4, 8.4); ferry(120.4, 5.4, 4.2, 0, 1.8, 3.6); ferry(127, 5.4, 4.2, 0, 1.8, 3.6, 0.5); basket(133.6, 141.6, 6); wicker(140.4, 141.6, 7.8, 1.8);
// 5. The guard: flame, board, flame, boards.
leaf(144.8, 148.6, 6.4); basket(151.8, 156, 5.4); plank(159, 5, 2.4); plank(162.6, 4.4, 2.4); basket(165.6, 184, 3.4);
// 6. The way down, and the hall under it all.
pipe(180, 3.4, 1.8); iron(184, 188, 14, 20); brick(188, 240, 0, 5); brick(188, 240, 16, 3); hang(192, 9, 4); brick(236, 244, 16, 20);
export const balloons: LevelData = {
  ...none8(), id: 'balloons', name: 'The Night Balloons', line: 'They are filled with dark. That is why they fly so badly and so fast.', start: { x: 0, y: 0 }, solids, floor: -6, sweep: { x0: 4, x1: 184, speed: 4.6, up }, floors: Array.from({ length: 34 }, (_, i) => ({ x0: 11 + i * 5, x1: 16 + i * 5, y: h(11 + i * 5 - 18) - 4 })),
  pipes: [way([180, 5.2, 'u'], [192, 9, 'd'], true)],
  blooms: pts([[5, 0], [23.4, 1.4], [37, 1.6], [48.6, 2.4], [63, 3], [88, 5], [112, 5.6], [136.4, 6], [153.8, 5.4], [169, 3.4], [195.4, 0], [230, 0]]), posts: pts([[8.4, 0], [38.6, 1.6], [64.4, 3], [89.6, 5], [137.8, 6], [171, 3.4], [196.6, 0]]),
  motes: [...arc(11, 14.6, 2.4, 0.5, 2), ...arc(18.6, 21, 3.2, 0.5, 2), ...arc(25.8, 28.4, 4, 0.5, 2), ...arc(32, 35, 4.2, 0.5, 2), ...line(40.6, 41.8, 2.8, 2), ...line(54.6, 56.6, 5, 2), ...line(71.6, 82.4, 6, 4).map((m, i) => ({ x: m.x, y: 5 + i * 0.6 })), ...line(90.8, 92.4, 6.2, 2), ...line(99, 105, 7.6, 3), ...line(122.5, 122.5, 9, 1), ...line(129.1, 129.1, 9, 1), ...line(146, 147.6, 7.6, 2), ...line(159, 162.6, 6.6, 2), ...line(173.4, 175.4, 4.6, 2)],
  relics: pts([[55.6, 6.8], [78.8, 7.9], [114.2, 11.4]]), goal: { x: 234, y: 0 },
  spawns: [
    jet(44.7, 6.8, 5), { kind: 'gun', x: 67, y: 3.9, way: -1, range: 7, every: 3 }, { kind: 'moth', x: 96.6, y: 8.6, range: 1.2 }, { kind: 'snuffer', x: 115.2, y: 5.6, range: 1 }, rocket(140.2, 6.9, -1, 7, 4),
    jet(143.2, 11.4, 5.8, 0.3), jet(150.2, 11, 6, 0.7), { kind: 'tosser', x: 177.6, y: 3.4, range: 0 },
  ],
  signs: [{ x: 7, y: 0, text: 'They will not wait. Jump, breathe, jump.' }, { x: 175, y: 3.4, text: 'Down here. The wind stops at the door.' }, { x: 198.6, y: 0, text: 'Old Starch has got into the balloon room. He flies now. Three landings on his collar.' }],
  boss: { who: 'starch', x0: 203, x1: 223, y: 0, lamps: [] }, starch: 'flies',
};
