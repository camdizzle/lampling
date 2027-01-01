import { arc, kit, line } from './kit';
import type { LevelData, Pt, Spawn } from '../level';

const { solids, ground, leaf, hill, slope } = kit();
/** One breath, in seconds, and how far a hill rises in it. */
const T = 4, UP = 2;

// 1. The first breath, over firm ground. One Snuffer on the flat, one riding a hill, one on the far side of a knoll that he can slide down. The first washing line.
ground(-14, 10, 0, 9); hill(10, 17, 0, UP, T, 0.75); ground(17, 32, 0, 9);
ground(32, 38, 1.5, 9); hill(38, 50, 0.5, UP, T, 0.25); leaf(40.5, 46, 6.2); ground(50, 56.5, 3.1, 10.6); ground(56.5, 65.5, 0, 9); slope(56.5, 65.5, 3.1, 0);
// 2. Three hills out of step, in a dell one step deep; washing lines over them.
ground(65.5, 72, 0, 9); ground(72, 109.5, -1, 8);
hill(73.5, 80.5, 0, UP, T, 0); hill(83.5, 91.5, 0, UP, T, 0.75); hill(102.5, 109.5, 0, UP, T, 0.5);
leaf(86, 90, 5.7); leaf(93, 97, 7.2); leaf(100, 104, 8.7);
// 3. The still valley, then the same hills over mist, and a low ledge between two of them.
ground(109.5, 120, 0, 9);
hill(124, 132, 0, UP, T, 0); hill(137, 146, 0, UP, T, 0.75); hill(151.5, 159, 0, UP, T, 0.5); leaf(133.2, 135.8, -2.4);
// 4. The deep breath.
ground(163.5, 167.5, 0, 9); ground(167.5, 172.5, 1.2, 9);
hill(172.5, 188.5, 0, 3.5, 6, 0, 11); leaf(178.5, 184.5, 7.3);
ground(188.5, 198, 1.5, 9);
// 5. The terraces: too high to jump from a sleeping hill, an easy step from a risen one. Waiting is safe.
hill(198, 205, 0.5, UP, T, 0.5); ground(205, 210, 4.5, 12);
hill(210, 217, 3.5, UP, T, 0.25, 13); ground(217, 224, 7.5, 15);
// 6. The long slide: a tumblelamp asleep at the top, two sleepers on the way down, two more on the still meadow, which is long enough to slide out on. Colour ends at 255.
ground(224, 263, 1.5, 9); slope(224, 242, 7.5, 1.5);

const pts = (a: [number, number][]) => a.map(([x, y]) => ({ x, y })) as Pt[];
/** Puts what lies in a row a little above a slope that ends at (x1, y1). */
const down = (x1: number, steep: number, y1 = 0) => (p: Pt): Pt => ({ x: p.x, y: y1 + (x1 - p.x) * steep + 0.9 });
/** Turns over in its sleep on a slope. */
const rests = (x: number, y: number): Spawn => ({ kind: 'snuffer', x, y, range: 0.3 });
/** Dozes until the hero is near, then sets off towards him. */
const walks = (x: number, y = 0): Spawn => ({ kind: 'snuffer', x, y, range: 0, roams: true });
export const downs: LevelData = {
  id: 'downs', name: 'The Snoring Downs', line: 'Something under the hills is fast asleep. Tread softly, jump loudly.', dashFromStart: true, own: true,
  start: { x: 0, y: 0 }, floor: -7, solids,
  blooms: pts([[5, 0], [13.5, 0], [24, 0], [35, 1.5], [53.5, 3.1], [70, 0], [77, 0], [95, -1], [106, 0], [116.5, 0], [128, 0], [141.25, 0], [155, 0], [170, 1.2], [180.5, 0], [193.5, 1.5], [201.5, 0.5], [207.5, 4.5], [213.5, 3.5], [219.5, 7.5], [243.6, 1.5], [250.4, 1.5]]),
  posts: pts([[67.5, 0], [112, 0], [165.6, 0], [195.2, 1.5]]),
  motes: [
    ...line(7, 9, 0.8, 2), ...arc(10.5, 16.5, 4.6, 2, 5), ...arc(28, 32, 2, 1.6, 3), ...line(41.5, 45, 7, 4), ...line(57.5, 63.5, 0, 3).map(down(65.5, 3.1 / 9)), ...line(75, 79, 4.8, 3), ...line(87, 89, 6.5, 2), ...line(94, 96, 8, 2),
    ...arc(120.2, 123.8, 2.3, 1, 4), ...arc(132.3, 136.7, 2.4, 1.1, 4), ...arc(146.3, 151.2, 2.4, 1.2, 4), ...arc(159.3, 163.2, 2.4, 1, 4), ...arc(174, 179.5, 5.2, 1.6, 4),
    ...arc(203, 206.5, 5.6, 1, 3), ...arc(215, 218.5, 8.6, 1, 3), ...line(226, 240, 0, 8).map(down(242, 1 / 3, 1.5)), ...line(244.5, 252, 2.3, 5),
  ],
  relics: pts([[102.6, 9.5], [134.5, -1.6], [183.3, 8.1]]), drums: [], thorns: [], dash: null, waters: [], bubbles: [], winds: [],
  goal: { x: 254, y: 1.5 },
  spawns: [
    walks(29.5), { kind: 'snuffer', x: 48, y: 0.5, range: 0.6 }, rests(63.4, 0.723), walks(99, -1), walks(100.8, -1), { kind: 'moth', x: 98.5, y: 12, range: 1.2 }, { kind: 'moth', x: 148.75, y: -0.4, range: 1.2 },
    rests(230.4, 5.367), rests(237.2, 3.1), walks(246.4, 1.5), walks(248, 1.5),
  ],
  /** One that sleeps at the top of the long slide. */ tumbles: pts([[221.8, 7.5]]),
  signs: [
    { x: 6.5, y: 0, text: 'Wait for the hill to breathe in. Then jump.' },
    { x: 52.4, y: 3.1, text: 'Hold ↓ on a slope and you slide, and everybody tumbles.' },
    { x: 167.8, y: 1.2, text: 'This one breathes deep. Take your time.' },
    { x: 196.8, y: 1.5, text: 'Too high to jump. Let the hill carry you up.' },
  ],
};
