import type { LevelData } from '../level';
import { airyKit, none5, pts } from './airy-kit';
import { arc, line } from './kit';

// World 5, 9. The long line goes up and to the right, over pulleys, and does not wait. A burning kite wants to come along.
const { solids, cloud, leaf, ferry } = airyKit(), up: [number, number][] = [[10, 0], [36, 0], [96, 12], [118, 12], [176, 24], [190, 24]];
const h = (x: number) => { let i = 1; while (i < up.length - 1 && up[i][0] < x) i++; const [a, b] = [up[i - 1], up[i]]; return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); };
cloud(-14, 24, 0, 4);
// 1. Baskets that go up and down.
ferry(26, 0.8, 5.2, 0, 1.6, 5); ferry(33, 2, 5, 0, 1.6, 5, 0.5); leaf(39.4, 46, 4); ferry(47.6, 4.4, 5, 0, 1.7, 5); ferry(54.2, 6.2, 5, 0, 1.7, 5, 0.5); cloud(60.5, 70, 8.4, 2.4);
ferry(71.6, 9, 5, 0, 1.7, 5); ferry(78.2, 10.8, 5, 0, 1.7, 5, 0.5); ferry(84.8, 12.4, 5, 0, 1.6, 5); leaf(91, 97, 14.4); ferry(98.6, 14.4, 5, 0, 1.6, 5, 0.4); cloud(105, 116.5, 15.4, 2.4);
// 2. Baskets that go to and fro.
ferry(118, 15.8, 5.4, 2.4, 0, 5); leaf(127.4, 133.6, 17.4); ferry(135, 18.4, 5.4, 2.4, 0.4, 5, 0.3); ferry(144.8, 20.6, 5.2, 0, 1.6, 5); cloud(151.5, 161, 23, 2.4); ferry(162.6, 23.8, 5.4, 2.4, 0, 5); leaf(172, 178.4, 25.6); ferry(180, 26, 5.4, 2.4, 0, 5, 0.4);
cloud(189.5, 232, 26, 4);
export const skyline: LevelData = {
  ...none5(), id: 'skyline', name: 'The Long Line', line: 'Up is the only way it goes.', start: { x: 0, y: 0 }, solids, floor: -6, sweep: { x0: 10, x1: 212, speed: 2.35, up }, floors: Array.from({ length: 34 }, (_, i) => ({ x0: 24 + i * 5, x1: 29 + i * 5, y: h(24 + i * 5 - 18) - 4 })),
  blooms: pts([[5, 0], [42.2, 4], [64, 8.4], [93.7, 14.4], [110, 15.4], [131, 17.4], [155, 23], [175, 25.6], [195.6, 26], [212, 26]]), posts: pts([[14, 0], [66.6, 8.4], [112.6, 15.4], [129, 17.4], [158, 23], [193, 26]]),
  motes: [...arc(26, 37, 6, 0.4, 4), ...arc(48, 58, 9.4, 1, 4), ...arc(73, 88, 14.4, 2, 6), ...line(100.6, 100.6, 19, 1), ...arc(119, 127, 17.8, 1, 4), ...arc(136, 148, 22, 1, 5), ...arc(163, 171, 26, 1, 4), ...arc(180, 188, 28.6, 1, 4), ...line(198, 208, 27, 5)],
  relics: pts([[55.8, 13], [87, 19], [147.4, 26.2]]), goal: { x: 222, y: 26 },
  spawns: [{ kind: 'kitefish', x: 43, y: 8.8, range: 1 }, { kind: 'cinder', x: 128, y: 22.5, range: 22 }, { kind: 'moth', x: 175, y: 29.6, range: 1.6 }, { kind: 'darner', x: 208, y: 32.4, range: 8 }],
  signs: [{ x: 8, y: 0, text: 'The end of the line is up there. It leaves now.' }, { x: 107, y: 15.4, text: 'If you put the kite out, there will be another. There are many kites.' }],
};
