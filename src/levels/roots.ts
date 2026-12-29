import type { LevelData } from '../level';
import { arc, line } from './kit';
import { none4, pts, tallKit } from './tall-kit';

// World 4, 4. Under the lawn. Soft earth gives way to a dash, and every dash through it gives him the next.
const { solids, ground, leaf, block, shutter, bramble, gear } = tallKit();
const waters: LevelData['waters'] = [], pool = (x0: number, x1: number, y0: number, y1: number) => waters.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
/** A wall of soft earth, `n` thick. */
const soft = (x: number, y: number, h: number, n = 1) => { for (let i = 0; i < n; i++) bramble(x + i, y, h); };
// 1. Down the mouse's front steps, and the first walls.
ground(-14, 12, 0, 9); ground(12, 17, -2, 7); ground(17, 44, -4, 6); block(18, 44, 5, 4.4, 'earth'); soft(25, -4, 4.6); soft(34, -4, 4.6, 2);
// 2. A spring under the roots, and a way over it for whoever digs high.
block(44, 66, -8, 3, 'earth'); pool(44, 66, -8, -4.4); leaf(47, 50.5, -2.2); leaf(54, 57, -0.6); leaf(60, 64, -2.2); ground(66, 84, -4, 6); soft(76, -4, 5);  block(74, 84, 5.4, 4.4, 'earth');
// 3. Over the deep: a chain of dashes from clod to clod, and roots that turn.
soft(89, -3.4, 3); leaf(92.5, 97, -3.4); soft(100.5, -3, 3); leaf(104, 107.5, -3); gear(114, -1.5, 3.4, 3, 2.8, 9); ground(121.5, 138, -2, 8);
// 4. The worm's gallery: a floor over a floor.
leaf(122.6, 126, 0.7); block(127, 150, 3.2, 1.4, 'root'); soft(133, -2, 3.8); ground(138, 160, -4, 6); soft(146, -4, 5.8, 2); soft(141, 3.2, 3);
// 5. Drips that come and go, then up to the light.
shutter(162.5, 166, -3, 4, 0.72, 0); shutter(169, 172.5, -2, 4, 0.72, 0.7); soft(176, -2, 3.2); ground(174.4, 188, -2, 8); block(188, 194, 0.4, 9, 'earth'); ground(194, 204, 2.4, 11);
// 6. The last dig: two walls in one leap over the dark, a clod to stand on, and one more, thicker.
soft(208.5, 2.4, 3.4); soft(214, 2.6, 3.4); leaf(217.5, 221.5, 2.4); soft(225.5, 2.4, 3.4, 2); ground(229, 250, 2.4, 11);
export const roots: LevelData = {
  ...none4(), id: 'roots', name: 'Under the Lawn', line: 'It is just as tall on the other side.', start: { x: 0, y: 0 }, solids, waters, floor: -14,
  blooms: pts([[5, 0], [21, -4], [40, -4], [70, -4], [94.5, -3.4], [125, -2], [142, -4], [156, -4], [181, -2], [197.5, 2.4], [219.5, 2.4], [233, 2.4]]), posts: pts([[42.4, -4], [81, -4], [124, -2], [158, -4], [200.5, 2.4]].map(p => p as [number, number])),
  motes: [...line(27.5, 32, -3, 3), ...line(48, 62, -6.4, 6), ...arc(50.8, 53.8, 0, 0.8, 3), ...line(87, 92, -1.8, 3), ...line(98.8, 104, -1.4, 3), ...arc(109, 119, 2.8, 1, 5), ...line(129, 139, 4.2, 4), ...arc(166.2, 169, -0.8, 0.8, 3), ...line(206.6, 216, 4.4, 5), ...line(223.6, 229, 4.2, 3)],
  relics: pts([[55, -7], [146.8, 4.4], [114, 4.6]]), goal: { x: 241, y: 2.4 },
  spawns: [
    { kind: 'snuffer', x: 31, y: -4, range: 1.6 }, { kind: 'snuffer', x: 73, y: -4, range: 1.6 }, { kind: 'moth', x: 105.8, y: 0.8, range: 0.8 }, { kind: 'ticker', x: 130, y: -2, range: 1.8 }, { kind: 'snuffer', x: 151.8, y: -4, range: 2, big: 2 }, { kind: 'snuffer', x: 185.5, y: -2, range: 1.6 }, { kind: 'snuffer', x: 236, y: 2.4, range: 1.6, big: 2 },
  ],
  signs: [{ x: 19.2, y: -4, text: 'Soft earth. Dash right through it.' }, { x: 83, y: -4, text: 'Digging gives you your dash back, also in the air.' }],
};
