import type { LevelData } from '../level';
import { airyKit, none5, pts } from './airy-kit';
import { arc, line } from './kit';

// World 5, 9. The long line goes up and to the right, over pulleys, and does not wait. A burning kite wants to come along.
const { solids, cloud, leaf, ferry } = airyKit(), up: [number, number][] = [[10, 0], [36, 0], [96, 12], [118, 12], [176, 24], [190, 24]];
const h = (x: number) => { let i = 1; while (i < up.length - 1 && up[i][0] < x) i++; const [a, b] = [up[i - 1], up[i]]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); };
cloud(-14, 24, 0, 4);
// 1. Baskets that go up and down.
ferry(26.6, 0.6, 4.4, 0, 2.1, 4.4); ferry(33.1, 1.6, 4.4, 0, 2.4, 4.8, 0.5); leaf(39, 45, 4); ferry(47.1, 4, 4.4, 0, 2.4, 4.6); ferry(53.6, 6, 4.4, 0, 2.4, 4.6, 0.5); cloud(60.5, 69, 8.4, 2.4);
ferry(71.6, 8.6, 4.4, 0, 2.5, 4.6); ferry(78.1, 10.4, 4.4, 0, 2.4, 4.8, 0.5); ferry(84.6, 12, 4.4, 0, 2.2, 4.6); leaf(91.5, 96, 14.4); ferry(98.6, 14, 4.4, 0, 2.1, 4.6, 0.4); cloud(105.5, 116, 15.4, 2.4);
// 2. Baskets that go to and fro.
ferry(118.3, 15.6, 4.8, 3.2, 0, 4.8); leaf(128, 133, 17.4); ferry(134.8, 18.4, 4.8, 3.2, 0.6, 4.8, 0.3); ferry(145.1, 20.4, 4.4, 0, 2.2, 4.6); cloud(152, 160, 23, 2.4); ferry(162.3, 23.6, 4.8, 3.2, 0, 4.8); leaf(172.4, 177.4, 25.6); ferry(179.6, 26, 4.8, 3.2, 0, 4.6, 0.4);
cloud(190.5, 232, 26, 4);
export const skyline: LevelData = {
  ...none5(), id: 'skyline', name: 'The Long Line', line: 'Up is the only way it goes.', start: { x: 0, y: 0 }, solids, floor: -6, sweep: { x0: 10, x1: 212, speed: 2.35, up }, floors: Array.from({ length: 34 }, (_, i) => ({ x0: 24 + i * 5, x1: 29 + i * 5, y: h(24 + i * 5 - 18) - 4 })),
  blooms: pts([[5, 0], [42.2, 4], [64, 8.4], [93.7, 14.4], [110, 15.4], [131, 17.4], [155, 23], [175, 25.6], [195.6, 26], [212, 26]]), posts: pts([[14, 0], [66.6, 8.4], [112.6, 15.4], [158, 23], [193, 26]]),
  motes: [...arc(26, 37, 6, 0.4, 4), ...arc(48, 58, 9.4, 1, 4), ...arc(73, 88, 14.4, 2, 6), ...line(100.6, 100.6, 19, 1), ...arc(119, 127, 17.8, 1, 4), ...arc(136, 148, 22, 1, 5), ...arc(163, 171, 26, 1, 4), ...arc(180, 188, 28.6, 1, 4), ...line(198, 208, 27, 5)],
  relics: pts([[55.8, 13], [87, 19], [147.3, 27]]), goal: { x: 222, y: 26 },
  spawns: [{ kind: 'kitefish', x: 46, y: 8.6, range: 1 }, { kind: 'cinder', x: 118, y: 18, range: 42 }, { kind: 'moth', x: 168, y: 28.4, range: 1.6 }, { kind: 'darner', x: 208, y: 32.4, range: 8 }],
  signs: [{ x: 8, y: 0, text: 'The end of the line is up there. It leaves now.' }, { x: 107, y: 15.4, text: 'If you put the kite out, there will be another. There are many kites.' }],
};
