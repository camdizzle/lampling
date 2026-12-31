/** The Deep End, stop 8 of World 3. Go down with the sea, and take her home. A gorge, and the sea at its rim. Three flowers let it down, each a step deeper: right across on the balconies, left across on the moss that swims, and at the bottom she comes out of her slit, he stands at her bow, and she goes where he looks. The last flower sits in the harbour buoy, and opens only for her. docs/world3/plan.md 7.9 */
import { arc, kit, line } from './kit';
import { none3 } from './night-kit';
import type { LevelData, Pt, Spawn } from '../level';

const { solids, ground, leaf } = kit();
/** Where the sea stands: at the rim, at the balconies, at the moss, in the street; and for the way home. */
const SEA = [23.7, 15.7, 7.7, 3.9, 24.2] as const, RIM = 24;
const float = (x: number, w: number, y = 0, h = 0.5) => solids.push({ kind: 'float', x, y, w, h, my: 99 }) - 1;
/** Moss: a cushion as wide as this. Before the sea is down it swims high above, harmless. */
const moss = (x: number, w: number) => float(x, w, 0, 0.6);

ground(-30, 0, RIM, 40); ground(114, 146, RIM, 40); ground(0, 114, 0, 8); ground(146, 150, 38, 40);
// 24. The rim, a landing stage, and a boat with the first flower. When the sea goes on down it stays behind on a ledge, so that nobody touches it again by chance.
leaf(-0.6, 6.4, 24.6); const BOAT = float(9.2, 4.2, 15.3);
// 16. The nests on the walls: balconies, and a rope bridge past the slit where she lies.
leaf(17.4, 21.6, 17.6); leaf(25.2, 29, 19); leaf(33.4, 37.4, 17.8); leaf(41, 50, 18.4); leaf(53.4, 56.8, 17.6); leaf(57.9, 62.2, 16.7); const HOUSE = float(62.8, 4); ground(61, 69.8, 19.6, 1.1);
// 8. Moss swims over the roofs of the valley, back to a balcony at the left.
const pads = [[54.6, 4], [46, 4.4], [37, 4.4], [28.4, 4], [20, 4.4], [12.4, 3.6]].map(([x, w]) => moss(x, w)); leaf(0, 7, 8.4); leaf(0, 4, 4.4);
// 4. Her way: under the arch, whose gate opens only at the lowest sea, into the harbour.
ground(70, 74, 29.8, 20.3); const GATE = solids.push({ kind: 'sill', x: 71.5, y: 0, w: 1, h: 9.5, mark: 4.4 }) - 1;
const SHIP = solids.push({ kind: 'adrift', x: 8, y: 0.2, w: 22, h: 5, draught: 2, x0: 7.5, x1: 105, pen: 69, see: 95, bow: true, top: 4.4, comes: 2 }) - 1;
// The harbour: a quay, and the buoy.
moss(80, 4); moss(90, 4); leaf(98, 105.4, 5.4); leaf(94.6, 97, 4.8); const BUOY = float(106.6, 4.6, 0, 1);

const pts = (a: [number, number][]) => a.map(([x, y]) => ({ x, y })) as Pt[];
const one = (kind: Spawn['kind'], x: number, y: number, range: number, more: Partial<Spawn> = {}): Spawn => ({ kind, x, y, range, ...more });
export const GORGE_AT = { boat: BOAT, house: HOUSE, buoy: BUOY, gate: GATE, ship: SHIP, moss: pads, SEA, RIM };

export const gorge: LevelData = {
  ...none3(), id: 'gorge', name: 'The Deep End', line: 'Go down with the sea, and take her home.',
  start: { x: -14, y: RIM }, solids, tide: { start: SEA[0] }, goal: { x: 132, y: RIM },
  // Three down, one home; then the mornings.
  blooms: [{ x: 11.3, y: 24.05, tide: true, boat: SEA[1], rides: BOAT }, { x: 64.8, y: 16.05, tide: true, boat: SEA[2], rides: HOUSE }, { x: 3, y: 8.4, tide: true, boat: SEA[3] }, { x: 108.9, y: 4.25, tide: true, boat: SEA[4], needs: SHIP, rides: BUOY }, ...pts([[-9, RIM], [27.2, 19], [48, 18.4], [99.6, 5.4], [121, RIM]])],
  posts: [{ x: 60.6, y: 16.7, keeps: 0 }, { x: 5.4, y: 8.4, keeps: 1 }, { x: 102.4, y: 5.4, keeps: 2 }],
  // Who waits for the last ferry, each on a landing stage that hangs beside her way.
  guests: pts([[41, 7], [57, 7], [79.4, 7]]),
  motes: [
    ...line(-5, -1, 25.4, 3), ...arc(14.4, 16.8, 19.2, 0.8, 2), ...arc(22.4, 24.6, 20.4, 0.8, 2), ...arc(30.2, 32.6, 20.4, 0.7, 2), ...line(42.6, 46.2, 19.8, 3), ...arc(50.8, 52.8, 19.8, 0.6, 2), ...pts([[64.8, 13.6], [64.8, 11.4]]),
    ...arc(51.2, 53.8, 10.4, 0.7, 2), ...arc(42.2, 45, 10.4, 0.7, 2), ...arc(33.2, 36, 10.4, 0.7, 2), ...arc(25, 27.4, 10.4, 0.7, 2), ...line(33, 38, 8.8, 3), ...line(46, 54, 8.8, 4), ...line(77, 83, 8.8, 3), ...pts([[108.9, 9], [108.9, 13], [108.9, 17], [108.9, 21]]), ...line(124.4, 128.4, 25.4, 3),
  ],
  relics: pts([[68.6, 16.9], [32.4, 8.6], [72, 31.4]]),
  frames: [{ x0: -30, x1: 116, y0: 11.4, y1: 23.9, from: 0 }, { x0: -30, x1: 116, y0: 3.6, y1: 16.1, from: 1 }, { x0: -30, x1: 116, y0: 0.6, y1: 13.1, from: 2 }, { x0: 60, x1: 114.5, y0: 1.5, y1: 32, from: 3, high: 13 }, { x0: -30, x1: 114, y0: 17, y1: 29.5 }],
  spawns: [one('brolly', 31.2, 19.6, 1.3), /* under the moss, and only while the sea lies there */ one('bag', 29.6, SEA[2], 19), one('spoon', 63.4, SEA[3], 1.6, { over: 5.6, every: 3.8 }), one('bolster', 126.4, RIM, 1.8)],
  signs: [{ x: -4, y: RIM, text: '24.' }, { x: 19.4, y: 17.6, text: '16.' }, { x: 58.6, y: 16.7, text: 'Something is hungry at 8. Keep moving.' }, { x: 56.6, y: 8.2, text: '8.' }, { x: 9.5, y: 8.4, text: 'Stand where you want her to go.' }],
};
