import type { LevelData } from '../level';
import { arc, line } from './kit';
import { none4, pts, tallKit } from './tall-kit';

// World 4, 6. In the light of a flower things remember how big they ought to be. The light does not last, and then they shoot up again.
const { solids, ground, leaf, block, grow, slope } = tallKit();
ground(-14, 18, 0, 9);
// 1. A thistle in the way. The flower beside it makes it small.
grow(18, 21, 6, 6, 0); ground(18, 40, 0, 9);
// 2. The other way round: small, so that he can get on it, and up it goes with him.
grow(40, 44, 6, 6, 2); ground(40, 44, 0, 9); block(44, 62, 5.6, 14, 'stone'); leaf(33.5, 37.5, 9);
// 3. A row of stems over the gap: they are only a road while they are tall, and the flower stands right before them. Leap over it, or wake it and wait. Whoever is on one when it sinks stays above the dark and is lifted up again.
grow(64.5, 67.5, 5.8, 7, 3, false, 16); grow(70.5, 73.5, 6.2, 7, 3, false, 16); grow(76.5, 79.5, 5.8, 7, 3, false, 16); block(82, 98, 5.6, 14, 'stone');
// 4. Buds that stand up in the light instead, for as long as it lasts.
grow(100.5, 103.5, 6, 9, 6, true, 16); grow(106.5, 109.5, 6.6, 9, 6, true, 16); grow(112.5, 115.5, 6, 9, 6, true, 16); ground(118.5, 134, 4, 13);
// 5. Up again, twice: the second lift is on top of the first.
grow(134, 138, 10, 6, 8); ground(134, 138, 4, 13); block(138, 150, 9.6, 18, 'stone'); grow(150, 154, 15.6, 6, 9); block(150, 154, 9.6, 18, 'stone'); block(154, 172, 15.2, 24, 'stone'); leaf(143, 147, 16.6);
// 6. Both kinds at once, and down to the lamp.
grow(174.5, 177.5, 15.4, 9, 10, true, 16); leaf(180, 183, 14.6); grow(185.5, 188.5, 14, 9, 11, true, 16); ground(191, 226, 10, 19); ground(191, 193.6, 12, 3); slope(193.6, 198, 12, 10); grow(203, 206, 16, 6, 12);
export const sizes: LevelData = {
  ...none4(), id: 'sizes', name: 'The Right Size', line: 'A thing can forget how big it is.', start: { x: 0, y: 0 }, solids, fade: 4.5, floors: [{ x0: 62.5, x1: 117, y: -3 }, { x0: 173, x1: 191, y: 5 }],
  blooms: pts([[14.5, 0], [27, 0], [37, 0], [56, 5.6], [86, 5.6], [92, 5.6], [96.5, 5.6], [122, 4], [131, 4], [147.5, 9.6], [170, 15.2], [181.5, 14.6], [199, 10], [211, 10]]), posts: pts([[52, 5.6], [89, 5.6], [126, 4], [160, 15.2]]),
  motes: [...line(19, 25, 1.2, 3), ...line(41, 43, 7.6, 2), ...arc(65, 79, 8.2, 1, 6), ...arc(101, 115, 8.6, 1, 6), ...pts([[136, 11.4], [136, 13]]), ...pts([[152, 17], [152, 18.6]]), ...arc(175, 188, 17.4, 1, 6), ...line(208, 214, 11.2, 4)],
  relics: pts([[35.4, 10.4], [145, 18], [108, 11.4]]), goal: { x: 219, y: 10 },
  tumbles: pts([[192.6, 12]]),
  spawns: [
    { kind: 'snuffer', x: 32, y: 0, range: 2.2, big: 2.4, shrinks: 1 }, { kind: 'snuffer', x: 48, y: 5.6, range: 1.4 }, { kind: 'moth', x: 81, y: 9.8, range: 1, big: 1.7 }, { kind: 'snuffer', x: 141.5, y: 9.6, range: 1.6, big: 2, wake: 8 }, { kind: 'skater', x: 165, y: 15.2, range: 1.8, big: 2.2 }, { kind: 'moth', x: 190, y: 17.6, range: 1.4 }, { kind: 'snuffer', x: 195.6, y: 11.09, range: 0.8 },
    { kind: 'snuffer', x: 94.2, y: 5.6, range: 0.7, big: 2, shrinks: 5 }, { kind: 'ticker', x: 208.6, y: 10, range: 1.2, big: 2, shrinks: 13 }, { kind: 'snuffer', x: 214.6, y: 10, range: 1.4, big: 2.4, shrinks: 13 },
  ],
  signs: [{ x: 28.6, y: 0, text: 'It works on him too, as long as the light lasts.' }, { x: 10, y: 0, text: 'It has forgotten its size. Remind it.' }, { x: 36, y: 0, text: 'Small now. Big again soon. Stand on it.' }, { x: 60, y: 5.6, text: 'These are a road only while they are tall. Leave the flower be, or wait.' }, { x: 94, y: 5.6, text: 'These stand up in the light. Be quick.' }],
};
