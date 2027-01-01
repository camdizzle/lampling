import { arc, kit, line } from './kit';
import type { LevelData, Pt, Spawn } from '../level';

const { solids, ground, leaf, bramble: bale } = kit();
/** `n` bales side by side, packed between a floor and what is above it: one dash clears three. */
const bales = (x: number, y: number, h: number, n = 1) => { for (let i = 0; i < n; i++) bale(x + i, y, h); };

// Every bale stands on something and fills its way from floor to ceiling, so that none is left hanging when another bursts.
// 1. The front door, stuffed with letters. Then a counter with a Stamper behind it, and a shelf only it can throw you to.
ground(-14, -12, 11, 20); ground(-12, 63.6, 0, 9); ground(11, 12.2, 11, 8); bales(11.1, 0, 3);
bales(21, 0, 1.6); leaf(27.4, 32.6, 4.6); ground(34, 37, 1.2, 1.2);
// 2. The pigeonholes: straight through below, a blind drawer with a gift in the middle, or over the top.
/* the wall before the shelves it stands on, or whoever pushes against it from outside hangs by his toes */ ground(56, 57, 5.8, 3.3); ground(44, 57, 2.9, 0.4); ground(47, 57, 5.8, 0.4);
bales(46, 0, 2.5, 2); bales(54.6, 0, 2.5); bales(48, 2.9, 2.5); bales(50.6, 2.9, 2.5, 2);
// 3. Under the attic: a Stamper below the hatch, and all the birthday parcels nobody got.
ground(63.6, 88, 1.5, 10.5); ground(63.6, 65, 11, 4.7); ground(63.6, 70.4, 6.7, 0.4); leaf(70.4, 75.6, 6.7); ground(75.6, 86, 6.7, 0.4);
// 4. The long counter.
ground(88, 101.6, 3, 12);
// 5. The sorting machine: three ways again, somebody round each corner, and a climb out at the back.
ground(105.2, 130, 3, 12); ground(110, 126.4, 5.9, 0.4); ground(113, 126.4, 8.8, 0.4); leaf(126.4, 130, 8.8); ground(128.2, 130, 5.9, 2.9);
bales(111.6, 3, 2.5, 2); bales(119, 3, 2.5); bales(114, 5.9, 2.5); bales(120, 5.9, 2.5, 3);
// 6. The reading corner, then open floor and nothing to hide behind, with two clerks who throw letters that come back.
// Two parcels high, a window.
ground(130, 171, 10.3, 18); leaf(157, 167, 15.5); ground(171, 174.6, 13.2, 21);
// 7. The chute, dug downwards from side to side: five shelves, a drawer on the wrong side of the last, and the back door.
ground(174.6, 183, 16.1, 12); ground(174.6, 179.4, 4.1, 12); ground(183, 186, 16.1, 0.4); ground(188.4, 195, 16.1, 0.4); ground(195, 197.2, 26, 24.7);
ground(183, 192, 13.2, 0.4); bales(189, 13.2, 2.5, 2);
ground(186, 195, 10.3, 0.4); bales(189, 10.3, 2.5, 3);
ground(183, 192, 7.4, 0.4); bales(190.4, 7.4, 2.5);
ground(186, 195, 4.5, 0.4); bales(188, 4.5, 2.5, 3);
ground(179.4, 192, 1.6, 10); bales(182, 1.6, 2.5); bales(188, 1.6, 2.5, 3);
ground(192, 224, -1.3, 7); bales(195.1, -1.3, 2.6, 2); ground(222, 224, 11, 12.3);
// Out in the yard a white parcel hangs on its two cords, addressed to nobody. Last, so that everything else keeps its number.
const WHITE = { x0: 203.4, x1: 206.4, y: 1.4 }; solids.push({ kind: 'leaf', x: WHITE.x0, y: 0.2, w: WHITE.x1 - WHITE.x0, h: WHITE.y - 0.2, skin: 'white' });

const r = (kind: Spawn['kind'], x: number, y: number): Spawn => ({ kind, x, y, range: 0, roams: true });
/** A clerk of the returns desk: throws a letter folded into a dart, and it comes back to him. */
const clerk = (x: number, y: number, every = 3.4): Spawn => ({ kind: 'curler', x, y, range: 1.1, every });
const pts = (a: [number, number][]) => a.map(([x, y]) => ({ x, y })) as Pt[];
export const sorting: LevelData = {
  id: 'sorting', name: 'The Old Sorting House', line: 'Everything anyone ever wanted to say is still in here.', own: true, dashFromStart: true,
  start: { x: 0, y: 0 }, floor: -8, solids,
  blooms: pts([[4, 0], [16.6, 0], [40, 0], [54.6, 5.8], [67.4, 1.5], [83.6, 6.7], [96, 3], [118, 8.8], [136, 10.3], [169.2, 10.3], [179, 16.1], [185, 1.6], [201, -1.3]]),
  posts: pts([[38.4, 0], [89.6, 3], [132, 10.3]]),
  motes: [
    ...line(13.4, 15.4, 0.9, 3), ...arc(27.4, 32.6, 5.6, 0.8, 4), ...line(48.8, 53.6, 0.9, 4), ...line(49.2, 49.2, 3.8, 1), ...line(47, 52.6, 6.7, 4), ...arc(58, 62.4, 1.2, 2, 4),
    ...line(73, 73, 4.2, 1), ...line(73, 73, 5.6, 1), ...line(73, 73, 7.7, 1), ...line(77, 83, 7.6, 7), ...line(77.5, 82.5, 8.7, 6), ...line(78, 82, 9.8, 5), ...arc(101, 105.8, 4.4, 1.4, 4),
    ...line(114.6, 118.6, 3.9, 3), ...line(124, 124, 6.8, 1), ...line(112.6, 124.6, 9.7, 5), ...line(127.3, 127.3, 9.7, 1), ...line(159, 165, 16.4, 5), ...line(172.8, 172.8, 14.2, 1), ...line(187.2, 187.2, 14.8, 1), ...line(193.6, 193.6, 11.9, 1), ...line(184.4, 184.4, 9, 1), ...line(193.6, 193.6, 6.1, 1), ...line(184.4, 184.4, 4.4, 1), ...line(193.6, 193.6, 0.4, 1), ...line(198.6, 204, -0.4, 4), ...arc(143.4, 149.6, 11.3, 1.2, 4),
  ],
  relics: pts([[54.4, 3.8], [85, 7.7], [180.6, 2.5]]), drums: [], thorns: [], dash: null, waters: [], bubbles: [], winds: [],
  goal: { x: 211, y: -1.3 }, secret: { x: 221.5, y: -1.3, turn: 0, clears: true, duck: { ...WHITE, secs: 5, back: 8 } },
  spawns: [
    { kind: 'stamper', x: 30, y: 0, range: 1.6 }, { kind: 'snuffer', x: 53.2, y: 0, range: 0.6 }, { kind: 'moth', x: 51.6, y: 8.2, range: 2 },
    { kind: 'stamper', x: 73, y: 1.5, range: 1.4 }, r('snuffer', 81.4, 1.5), r('snuffer', 84.4, 1.5),
    r('snuffer', 117, 3), { kind: 'snuffer', x: 125.8, y: 3, range: 1.2 }, r('stamper', 117.4, 5.9), { kind: 'moth', x: 121, y: 11, range: 2 },
    clerk(158.8, 10.3), r('snuffer', 162.6, 10.3), clerk(166.2, 10.3, 3.8),
  ],
  /** Before the straight way through the pigeonholes, which is full of bales. */ tumbles: pts([[42.6, 0]]),
  signs: [{ x: 6, y: 0, text: 'Dash into the bales with Shift or X.' }, { x: 18.6, y: 0, text: 'Too springy to squash. Dash it, or use it.' }, { x: 144, y: 10.3, text: 'RETURN TO SENDER. High on its way out, low on its way home.' }, { x: 204.9, y: 1.4, text: 'A white parcel, and no address. On the lid it says: THIS SIDE DOWN.' }],
};
