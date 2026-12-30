import type { LevelData } from '../level';
import { arc, line } from './kit';
import { none4, pts, tallKit } from './tall-kit';

// World 4, 4. Under the lawn. Soft earth gives way to a dash, and every dash through it gives him the next.
const { solids, ground, leaf, block, bramble, gear, slope } = tallKit();
const waters: LevelData['waters'] = [], pool = (x0: number, x1: number, y0: number, y1: number) => waters.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
/** A wall of soft earth, `n` thick. */
const soft = (x: number, y: number, h: number, n = 1) => { for (let i = 0; i < n; i++) bramble(x + i, y, h); };
// 1. The lawn, with a lamp asleep on a molehill, and somebody up there who cannot hold on to her burrs. Then down the mouse's front steps, and the first wall.
ground(-14, 28, 0, 9); slope(8, 13, 0, 2); ground(13, 16.5, 2, 4); slope(16.5, 21.5, 2, 0); ground(28, 32.5, -2, 7); ground(32.5, 44, -4, 6); block(34.5, 44, 5, 4.4, 'earth'); soft(37, -4, 4.6);
// 2. A spring under the roots, and a way over it for whoever digs high.
block(44, 66, -8, 3, 'earth'); pool(44, 66, -8, -4.4); leaf(47, 50.5, -2.2); leaf(54, 57, -0.6); leaf(60, 64, -2.2); ground(66, 84, -4, 6); soft(76, -4, 5);  block(74, 84, 5.4, 4.4, 'earth');
// 3. Over the deep: a chain of dashes from clod to clod, and roots that turn.
soft(89, -3.4, 3); leaf(92.5, 97, -3.4); soft(100.5, -3, 3); leaf(104, 107.5, -3); gear(114, -1.5, 3.4, 3, 2.8, 9); ground(121.5, 138, -2, 8);
// 4. The worm's gallery: a floor over a floor.
leaf(122.6, 126, 0.7); block(127, 150, 3.2, 1.4, 'root'); soft(133, -2, 3.8); ground(138, 160, -4, 12); soft(146, -4, 5.8, 2); soft(141, 3.2, 3);
// 5. Where the rain goes: a pool with a roof on it, and the only way on is under it. Then up to the light.
block(160, 188, -12.5, 2.5, 'earth'); pool(160, 188, -12.5, -4.4); block(165, 183, 5, 13, 'earth'); ground(188, 191, -4, 12); block(191, 193.5, -1.6, 14, 'earth'); block(193.5, 196, 0.6, 16, 'earth'); ground(196, 204, 2.4, 11);
// 6. The last dig: two walls in one leap over the dark, a clod to stand on, and one more, thicker.
soft(207.5, 2, 3.8); soft(211.5, 2, 3.8); leaf(214, 219, 2.4); soft(223, 2.4, 3.4, 2); ground(226.5, 250, 2.4, 11);
export const roots: LevelData = {
  ...none4(), id: 'roots', name: 'Under the Lawn', line: 'It is just as tall on the other side.', start: { x: 0, y: 0 }, solids, waters, floor: -14,
  blooms: pts([[5, 0], [24, 0], [41, -4], [70, -4], [94.5, -3.4], [125, -2], [142, -4], [156, -4], [189.3, -4], [197.6, 2.4], [217, 2.4], [233, 2.4]]), posts: pts([[42.4, -4], [81, -4], [124, -2], [158, -4], [200.5, 2.4]].map(p => p as [number, number])),
  motes: [...line(9.5, 20, 0, 4).map(p => ({ x: p.x, y: Math.min(2, Math.max(0, p.x < 14 ? (p.x - 8) * 0.4 : (21.5 - p.x) * 0.4)) + 1.1 })), ...line(48, 62, -6.4, 6), ...arc(50.8, 53.8, 0, 0.8, 3), ...line(87, 92, -1.8, 3), ...line(98.8, 104, -1.4, 3), ...arc(109, 119, 2.8, 1, 5), ...line(129, 139, 4.2, 4), ...line(167, 181, -10.4, 5), ...line(206, 213.4, 4, 4), ...line(221.4, 226, 4, 3)],
  relics: pts([[55, -7], [146.8, 4.4], [114, 4.6]]), goal: { x: 241, y: 2.4 },
  tumbles: pts([[14.6, 2]]),
  spawns: [
    { kind: 'snuffer', x: 30.4, y: -2, range: 1.2 }, { kind: 'snuffer', x: 73, y: -4, range: 1.6 }, { kind: 'moth', x: 105.8, y: 0.8, range: 0.8 }, { kind: 'ticker', x: 130, y: -2, range: 1.8 }, { kind: 'snuffer', x: 151.8, y: -4, range: 2, big: 2 }, { kind: 'moth', x: 173, y: -10.6, range: 2.6 }, { kind: 'snuffer', x: 236, y: 2.4, range: 1.6, big: 2 },
    { kind: 'darner', x: 14, y: 6.6, range: 13, every: 3 }, { kind: 'snuffer', x: 22.6, y: 0, range: 0.8 }, { kind: 'moth', x: 180, y: -9.8, range: 2 },
  ],
  signs: [{ x: 2, y: 0, text: 'She collects burrs, and cannot hold on to one of them. Do not land on those.' }, { x: 35.4, y: -4, text: 'Soft earth. Dash right through it.' }, { x: 83, y: -4, text: 'Digging gives you your dash back, also in the air.' }],
};
