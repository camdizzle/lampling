import type { LevelData } from '../level';
import { arc, line } from './kit';
import { none4, pts, tallKit } from './tall-kit';

// World 4, 3. The potting shed, from the floor to the skylight. Things hang in pairs here: what goes down sends something up.
const { solids, ground, leaf, block, pans, crumble, slope } = tallKit();
// 1. In under the door. Two pans hang level: stand on the near one, and the far one makes a step.
ground(-14, 18, 0, 9); pans([19, 22.5, 0.6], [27, 30.5, 0.6], 1.5); ground(33.5, 52, 0, 9);
// 2. The first lift: a snail sits on it. Knock it off, stay on the pan, and the pot on the other end takes him up.
const LIFT = pans([54, 58, 2.6], [61.5, 64, 6.4], 2.6, [{ load: 1 }, { weigh: 1.5, skin: 'pot' }]); void LIFT;
block(66.5, 80, 5.2, 14, 'crate'); block(80, 86, 7.4, 16, 'pot');
// 3. The shelf: pots, a broken one, and two pans over the drop.
leaf(88.5, 100, 8.6); crumble(102.5, 105.5, 9.2); leaf(108, 118, 9.2);
pans([121, 124.5, 9.6], [129, 132.5, 9.6], 1.9); leaf(135.5, 150, 9.2);
// 4. The second lift, longer, and up to the window sill.
pans([152.5, 157, 12], [160, 162.5, 17.2], 3.2, [{ load: 6 }, { weigh: 1.5, skin: 'pot' }]); block(165, 184, 15.2, 5, 'crate');
// 5. Along under the skylight.
crumble(186.5, 189.5, 16); leaf(192, 195.5, 17.6); block(198, 226, 17.6, 5, 'crate');
// A heap of soil that somebody tipped out there, and somebody big on top of it.
slope(204.5, 208.5, 17.6, 19.4); ground(208.5, 211.5, 19.4, 3); slope(211.5, 216.5, 19.4, 17.6);
export const pots: LevelData = {
  ...none4(), id: 'pots', name: 'The Potting Shed', line: 'What goes down sends something up.', start: { x: 0, y: 0 }, solids, floors: [{ x0: 87, x1: 151, y: 1.5 }, { x0: 151, x1: 164, y: 3 }, { x0: 185, x1: 230, y: 8 }],
  blooms: pts([[5, 0], [37, 0], [70, 5.2], [93, 8.6], [111, 9.2], [139, 9.2], [170, 15.2], [181, 15.2], [203, 17.6]]), posts: pts([[46, 0], [73.5, 5.2], [114.5, 9.2], [173.5, 15.2]]),
  motes: [...arc(20, 30, 2.8, 1.6, 6), ...line(39.5, 44, 1, 3), ...pts([[56, 5], [56, 7]]), ...arc(100.5, 107.5, 10.4, 1.2, 5), ...arc(122, 132, 12, 1.4, 6), ...pts([[154.8, 16], [154.8, 18.2]]), ...arc(184.6, 191.4, 17.2, 1.4, 5), ...line(206, 214, 0, 4).map(p => ({ x: p.x, y: p.x < 208.5 ? 19.3 : p.x < 211.5 ? 20.5 : 19.7 }))],
  relics: pts([[59.8, 9.7], [104, 13.2], [158.6, 19.5]]), goal: { x: 219, y: 17.6 },
  tumbles: pts([[38.6, 0]]),
  spawns: [
    { kind: 'tosser', x: 43.4, y: 0, range: 0, every: 2.8 }, { kind: 'snuffer', x: 56, y: 0, range: 0.01, big: 2 }, { kind: 'moth', x: 83, y: 10.6, range: 1.4 }, { kind: 'snuffer', x: 97, y: 8.6, range: 1.8 }, { kind: 'moth', x: 126.8, y: 12.6, range: 1.2 },
    { kind: 'snuffer', x: 145, y: 9.2, range: 2.6 }, { kind: 'snuffer', x: 154.8, y: 8, range: 0.01, big: 2 }, { kind: 'ticker', x: 177, y: 15.2, range: 1.6 }, { kind: 'snuffer', x: 210, y: 19.4, range: 1, big: 2 }, { kind: 'snuffer', x: 41, y: 0, range: 0.8 }, { kind: 'tosser', x: 148.8, y: 9.2, range: 0, every: 2.8 }, { kind: 'tosser', x: 179, y: 15.2, range: 0, every: 3 }, { kind: 'tosser', x: 201.4, y: 17.6, range: 0, every: 3.2 },
  ],
  signs: [{ x: 35, y: 0, text: 'He throws whatever he finds. A lamp, once it is lit, does not mind.' }, { x: 14, y: 0, text: 'Two pans on one rope. Your weight counts.' }, { x: 49.5, y: 0, text: 'He is heavier than the pot. Without him it would be the other way round.' }, { x: 117, y: 9.2, text: 'It waits a little before it comes back.' }],
};
