import { arc, kit, line } from './kit';
import type { LevelData, Pt, Spawn } from '../level';

const { solids, ground, leaf, hill } = kit();
/** One breath, in seconds, and how far a hill rises in it. */
const T = 4, UP = 2;

// 1. The first breath, over firm ground. One Snuffer on the flat, one riding a hill, two on a knoll. The first washing line.
ground(-14, 10, 0, 9); hill(10, 17, 0, UP, T, 0.75); ground(17, 32, 0, 9);
ground(32, 38, 1.5, 9); hill(38, 50, 0.5, UP, T, 0.25); leaf(40.5, 46, 6.2); ground(50, 65.5, 1.5, 9);
// 2. Three hills out of step, in a dell one step deep; washing lines over them.
ground(65.5, 72, 0, 9); ground(72, 109.5, -1, 8);
hill(73.5, 80.5, 0, UP, T, 0); hill(83.5, 91.5, 0, UP, T, 0.75); hill(102.5, 109.5, 0, UP, T, 0.5);
leaf(86, 90, 5.7); leaf(93, 97, 7.2); leaf(100, 104, 8.7);
// 3. The still valley, then the same hills over mist, and a low ledge between two of them.
ground(109.5, 120, 0, 9);
hill(124, 132, 0, UP, T, 0); hill(137, 146, 0, UP, T, 0.75); hill(151.5, 159, 0, UP, T, 0.5); leaf(133.2, 135.8, -2.4);
// 4. The deep breath, then three in a row on a still meadow.
ground(163.5, 167.5, 0, 9); ground(167.5, 172.5, 1.2, 9);
const DEEP = solids.length; hill(172.5, 188.5, 0, 3.5, 6, 0, 11); leaf(178.5, 184.5, 7.3);
ground(188.5, 235, 1.5, 9);
// What the sleeper dreams, far over the deep breath and out of every picture. Only his own snore gets anybody up there.
solids.push({ kind: 'leaf', x: 175.6, y: 19.5, w: 9.8, h: 0.3, skin: 'dream' });

const pts = (a: [number, number][]) => a.map(([x, y]) => ({ x, y })) as Pt[];
/** Dozes until the hero is near, then sets off towards him. */
const walks = (x: number, y = 0): Spawn => ({ kind: 'snuffer', x, y, range: 0, roams: true });
export const downs: LevelData = {
  id: 'downs', name: 'The Snoring Downs', line: 'Something under the hills is fast asleep. Tread softly, jump loudly.', dashFromStart: true, own: true,
  start: { x: 0, y: 0 }, floor: -7, solids,
  blooms: pts([[5, 0], [13.5, 0], [24, 0], [35, 1.5], [54, 1.5], [70, 0], [77, 0], [95, -1], [106, 0], [116.5, 0], [128, 0], [141.25, 0], [155, 0], [170, 1.2], [180.5, 0], [193.5, 1.5], [217, 1.5]]),
  posts: pts([[67.5, 0], [112, 0], [165.6, 0]]),
  motes: [
    ...line(7, 9, 0.8, 2), ...arc(10.5, 16.5, 4.6, 2, 5), ...arc(28, 32, 2, 1.6, 3), ...line(41.5, 45, 7, 4), ...line(57, 60, 2.3, 3), ...line(75, 79, 4.8, 3), ...line(87, 89, 6.5, 2), ...line(94, 96, 8, 2),
    ...arc(120.2, 123.8, 2.3, 1, 4), ...arc(132.3, 136.7, 2.4, 1.1, 4), ...arc(146.3, 151.2, 2.4, 1.2, 4), ...arc(159.3, 163.2, 2.4, 1, 4), ...arc(174, 179.5, 5.2, 1.6, 4),
    ...arc(199, 204.5, 3.4, 1.4, 3), ...arc(205.5, 211, 3.4, 1.4, 3), ...line(219, 222.5, 2.3, 4),
  ],
  relics: pts([[102.6, 9.5], [134.5, -1.6], [183.3, 8.1]]), drums: [], thorns: [], dash: null, waters: [], bubbles: [], winds: [],
  hook: { x: 180.5, y: 21.6, hush: { hill: DEEP, near: 4.8, shows: 3, secs: 8, up: 38 } },
  goal: { x: 225.5, y: 1.5 },
  spawns: [
    walks(29.5), { kind: 'snuffer', x: 48, y: 0.5, range: 0.6 }, walks(62.2, 1.5), walks(64, 1.5), walks(99, -1), walks(100.8, -1), { kind: 'moth', x: 98.5, y: 12, range: 1.2 }, { kind: 'moth', x: 148.75, y: -0.4, range: 1.2 },
    walks(202, 1.5), walks(208.5, 1.5), walks(215, 1.5),
  ],
  signs: [
    { x: 6.5, y: 0, text: 'Wait for the hill to breathe in. Then jump.' },
    { x: 167.8, y: 1.2, text: 'This one breathes deep. Take your time.' },
  ],
};
