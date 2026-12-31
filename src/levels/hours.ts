import { arc, kit, line } from './kit';
import type { LevelData, Pt, Spawn } from '../level';
const { solids, ground, leaf } = kit();
/** A trestle: its back at `top` while it kneels. */
const back = (x0: number, x1: number, top: number) => solids.push({ kind: 'trestle', x: x0, y: top - 0.3, w: x1 - x0, h: 0.3 });
/** `n` of them side by side across a cut, `air` apart. */
const herd = (x0: number, x1: number, n: number, top = 0, air = 0.4) => { const w = (x1 - x0 - air * (n + 1)) / n; for (let i = 0; i < n; i++) { const a = x0 + air + i * (w + air); back(a, a + w, top); } };
/** A soft slope in steps of 0.15, which the feet run over. */
const slope = (x0: number, x1: number, y0: number, y1: number) => { const n = Math.round(Math.abs(y1 - y0) / 0.15), w = (x1 - x0) / n; for (let i = 0; i < n; i++) ground(x0 + i * w, x0 + (i + 1) * w, y0 + ((y1 - y0) * (i + 1)) / n, 9); };
const D = 2.6;
ground(-14, -12, 9, 18);
// 1. One o'clock: the first pair kneel; then two gaps with an islet between them.
ground(-12, 27, 0, 9); ground(27, 36.4, -D, 6.4); herd(27, 36.4, 2); ground(36.4, 50, 0, 9); ground(53.7, 60, 0, 9); ground(60, 64.6, -D, 6.4);
// 2. Two o'clock: three to bounce along, on a slab with a hollow under it; then three trestles.
ground(64.6, 86, 0, 9); ground(86, 94, 0, 1); ground(86, 106, -D, 6.4); herd(94, 106, 3); ground(106, 108.4, 0, 9); solids.push({ kind: 'soot', x: 108.4, y: -1.8, w: 5.4, h: 1.8 }); ground(113.8, 128, 0, 9);
// 3. Three o'clock: the swell, and the leap with one trestle in the middle of it, and a step at its foot to climb back by.
slope(128, 140, 0, 3); ground(140, 145, 3, 12); ground(145, 146.5, 0.2, 9.2); ground(146.5, 154.4, -D, 6.4); back(148.2, 152, 1.2); ground(154.4, 174, 0, 9);
// 4. Four o'clock: six in a wave, the run-up, the last leap.
ground(174, 198, -D, 6.4); herd(174, 198, 6); ground(198, 221, 0, 9); leaf(207.5, 210.5, 3.8); ground(225.4, 252, -0.9, 9); ground(252, 254, 14, 24);
const r = (kind: Spawn['kind'], x: number, y = 0): Spawn => ({ kind, x, y, range: 0, roams: true });
const pts = (a: [number, number][]) => a.map(([x, y]) => ({ x, y })) as Pt[];
export const hours: LevelData = {
  id: 'hours', name: 'The Rolling Hours', line: 'Night is round. This land is flat.', world: 2, dashFromStart: true, pool: 3,
  start: { x: 0, y: 0 }, floor: -8, solids, roll: { stops: [7, 70, 119, 164.5, 239], speed: [7, 7.4, 7.7, 8], r: 7, y: 3.2 },
  blooms: pts([[7, 0], [70, 0], [119, 0], [164.5, 0], [91.6, -D]]), posts: pts([[67, 0], [116, 0], [161.5, 0]]),
  motes: [
    ...line(11, 20, 0.9, 4), ...line(28.4, 35.2, 0.9, 4), ...arc(49.4, 55.2, 1.4, 2, 4), ...arc(59, 65.6, 1.2, 1.9, 3), ...arc(75, 80, 1.6, 2, 3), ...arc(86, 91.5, 1.6, 2, 3), ...line(95.5, 104.5, 0.9, 4), ...line(98, 89.6, -1.7, 3), ...arc(109, 113.2, 0.8, 0.8, 3),
    ...line(122, 126, 0.9, 2), ...pts([[130, 1.5], [133, 2.2], [136, 2.9], [139, 3.7]]), ...arc(145.6, 157, 4.2, 1.4, 6), ...pts([[150.1, 7.2], [150.1, 8.4]]), ...line(176, 196, 0.9, 6), ...pts([[209, 4.6]]), ...arc(220.6, 227, 1.6, 2, 5), ...line(231, 238, 0, 3),
  ], relics: pts([[87.6, -1.6], [150.1, 9.7], [209, 6]]), drums: [], thorns: [], dash: null, waters: [], bubbles: [], winds: [],
  goal: { x: 241, y: -0.9 }, /** the sun has seen that somebody is taking a night along. It cannot see in there. */ scowl: { x0: 122, x1: 222, y: 8, hides: true },
  spawns: [r('squint', 23), r('peep', 41), r('peep', 43.4), r('squint', 80.5), r('squint', 90), r('squint', 93.5), r('squint', 102, -D),
    r('peep', 142, 3), r('squint', 181, -D), r('squint', 191, -D), r('peep', 203.6), r('peep', 206), r('peep', 208.4), r('squint', 211.4), { kind: 'twister', x: 47, y: 0, range: 3 }, { kind: 'twister', x: 157.2, y: 0, range: 1.9 }],
  signs: [
    { x: 3, y: 0, text: 'Night is round, and this land is flat. Touch the flower.' },
    { x: 67, y: 0, text: 'Run with the night. Under it, the trestles kneel.' },
    { x: 101, y: -D - 0.6, text: 'Someone left a flower back there, under the road.' },
    { x: 116, y: 0, text: 'The night waits for you. Touch an old flower to call it back.' },
    { x: 121.5, y: 0, text: 'The sun has noticed. Stay in the night, it cannot see you there.' },
    { x: 161.5, y: 0, text: 'Six of them, asleep on their feet. Bring them their night.' },
    { x: 211, y: 0, text: 'White all the way down. Jump.' },
  ],
};
