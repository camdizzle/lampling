import type { LevelData } from '../level';
import { arc, line } from './kit';
import { none4, pts, tallKit } from './tall-kit';

// World 4, 1. He has just come ashore and is as small as an ant. Everything here is slow, wide and enormous.
const { solids, ground, leaf, block, beetle, slope } = tallKit();
// 1. The landing, and the first beetle over a puddle.
ground(-14, 17, 0, 9); beetle(17.5, 0.3, 5.5, 7.5, 7); ground(31, 45, 0, 9);
// 2. Pebbles as big as houses, one step after another, and a way over the top of the grass.
block(45, 51, 2.3, 9, 'stone'); block(51, 58, 4.5, 11, 'stone'); leaf(60, 63.5, 6.6); leaf(65.5, 69, 8.4); leaf(71, 75, 8.4);
ground(58, 80, 0, 9);
// 3. Two beetles that pass each other, with a stone between them.
beetle(80.5, 0.3, 5, 6.5, 6.4); block(93, 97.5, 0.8, 9, 'stone'); beetle(98, 0.3, 5, 7.5, 6.4, 0.5); ground(111.5, 128, 0, 9);
// 4. Up clover steps on to a fallen leaf, and down again; the third flame lies under it.
leaf(118, 121, 2.3); leaf(123, 126.5, 4.4); leaf(128.5, 140, 5.6); ground(133, 146, -2, 7);
ground(146, 160, 0, 9);
// 5. The last puddle: a beetle in a hurry, then the long meadow.
block(164, 167, 0.8, 9, 'stone'); beetle(168, 0.3, 5, 8, 5.4); ground(182, 226, 0, 9);
// 6. The last hill: a lamp sleeps on top, and everybody big is on the way up.
slope(188, 196, 0, 3.2); ground(196, 201, 3.2, 9); slope(201, 213, 3.2, 0);

export const grass: LevelData = {
  ...none4(), id: 'grass', name: 'The Tall Grass', line: 'Nobody told it to stop growing.', start: { x: 0, y: 0 }, solids,
  blooms: pts([[6, 0], [35, 0], [54.5, 4.5], [76, 0], [95.2, 0.8], [115, 0], [139, -2], [152, 0], [185.4, 0], [214.2, 0]]), posts: pts([[62, 0], [125.5, 0], [156, 0]]),
  motes: [...line(20, 28, 1.8, 5), ...arc(46, 50, 3.6, 1.2, 4), ...line(60.5, 74.5, 9.8, 6), ...arc(86, 92, 2.4, 1.4, 4), ...line(100, 109, 1.9, 5), ...line(129.5, 138.5, 6.8, 5), ...arc(160.4, 163.8, 2.2, 1.2, 3), ...line(170, 180, 1.9, 5), ...line(190, 199, 0, 4).map(p => ({ x: p.x, y: Math.min(3.2, (p.x - 188) * 0.4) + 1.1 })), ...line(203, 211, 0, 4).map(p => ({ x: p.x, y: (213 - p.x) * 3.2 / 12 + 1.1 }))],
  relics: pts([[73.2, 10.4], [134.4, -0.9], [103.5, 5.2]]), goal: { x: 217, y: 0 },
  tumbles: pts([[65.2, 0], [199, 3.2]]),
  spawns: [
    { kind: 'snuffer', x: 39.5, y: 0, range: 2.6, big: 2 }, { kind: 'snuffer', x: 70, y: 0, range: 0.9 }, { kind: 'moth', x: 88, y: 4.6, range: 1.6, big: 1.7 },
    { kind: 'snuffer', x: 144, y: -2, range: 0.8 }, { kind: 'snuffer', x: 205.6, y: 1.973, range: 1.2, big: 2 }, { kind: 'snuffer', x: 210, y: 0.8, range: 1.2, big: 2 }, { kind: 'snuffer', x: 73, y: 0, range: 0.9 }, { kind: 'skater', x: 135, y: 5.6, range: 2.6, big: 1.8 },
  ],
  signs: [{ x: 3, y: 0, text: 'It is morning, and somebody has let everything grow.' }, { x: 13, y: 0, text: 'He walks this way every day. He does not mind company.' }, { x: 33, y: 0, text: 'Big ones are easy to land on. They throw you high.' }, { x: 63.4, y: 0, text: 'A tumblelamp, fast asleep. Dash into it with Shift or X, and it takes your light and rolls.' }, { x: 183.4, y: 0, text: 'Hold ↓ on a slope and you slide.' }],
};
