/** The Fleet of Beds, stop 2 of World 3. It goes where the light goes: every bed on the river steers for him, and once he is aboard, for the end where he stands (sim-adrift.ts). docs/world3/plan.md 7.2.
 * Four waters with a shore between each: a pond with one low bridge, a river with three spoons, the grand piano, a child's cot with the whole fleet behind it. Everywhere he may swim instead, and every shore can be climbed out of the sea, so nothing can shut him in. */
import { arc, kit, line } from './kit';
import { none3 } from './night-kit';
import type { LevelData, Pt, Spawn } from '../level';

const { solids, ground, leaf } = kit();
/** The river bed; a shore; how high a bed carries him. */
const DEEP = -6, SHORE = 1.2, DECK = 0.4;
/** Seven tenths of it are over the water, and its four posts stand far above that: a bed, or the piano, with its left end at x. */
const bed = (x: number, x0: number, x1: number, more = {}) => solids.push({ kind: 'adrift', x, y: -1.4, w: 6.5, h: 0.9, draught: 0.5, x0, x1, ...more }) - 1;
/** A bridge so low that nobody passes under it but a bed: he runs over it, and the bed slips through beneath. */
const LOW = 0.9, OVER = 1.5, HIGH = 3, low = (x0: number, x1: number, top = OVER) => ground(x0, x1, top, top - LOW) - 1;

// 1. The landing stage, where everybody left their slippers. The first bed lies out on the water; it comes when it sees him.
ground(-20, -14, 14, 24); ground(-14, 12, SHORE, 8); ground(12, 39, DEEP, 4);
const FIRST = bed(15.8, 12.15, 38.85, { see: 7 }), FOOTBRIDGE = low(23, 26.6);
// 2. Chests of drawers, one higher than the other. Between them a drop of water with an umbrella in it. A drawer is pulled out on each side, so that nobody has to stay in it. The last chest stands on legs: under it is a house for beds.
ground(39, 41.6, SHORE, 8); ground(41.6, 45.4, -2.6, 6); ground(45.4, 48.4, 2.4, 10); solids.push({ kind: 'ground', x: 48.4, y: 2.5, w: 6.6, h: 1.1 }); leaf(44, 45.4, SHORE);
// 3. The river. Two weirs of reeds, three spoons, one at a time.
ground(48.4, 97.4, DEEP, 4); const SECOND = bed(55.2, 48.55, 97.25), REEDS = [low(67, 70.4), low(83, 86.4)];
// 4. A mountain of mattresses. From the top of it one sees the whole fleet, and right below it lies a grand piano.
ground(97.4, 113, SHORE, 8); ground(101.4, 105, 2.6, 1.4); ground(105, 108.8, 3.9, 2.7); ground(108.8, 113, 5.2, 4);
// 5. The piano's water: one bridge, two spoons, an arch so high that only the piano lifts him on to it, two spoons.
ground(113, 161, DEEP, 4); const PIANO = bed(113.4, 113.15, 160.85, { keys: 14 }), ARCHES = [low(126.6, 130), low(145.4, 149, HIGH)];
// 6. A towel, a night light.
ground(161, 181, SHORE, 8); ground(175.6, 181, 2.4, 1.2);
// 7. The last bed is a child's cot, and goes gently. Behind it come all the others.
ground(181, 215, DEEP, 4); const COT = bed(181.4, 181.15, 214.85, { top: 7 }); ground(215, 236, SHORE, 8); ground(236, 242, 14, 24);

const pts = (a: [number, number][]) => a.map(([x, y]) => ({ x, y })) as Pt[];
const one = (kind: Spawn['kind'], x: number, y: number, range: number, more: Partial<Spawn> = {}): Spawn => ({ kind, x, y, range, ...more });
/** For whoever draws, sounds or tests it. */
export const BEDS_AT = { WATERS_LAST: 181, beds: [FIRST, SECOND, PIANO, COT], piano: PIANO, cot: COT, low: [FOOTBRIDGE, ...REEDS, ...ARCHES], DEEP, SHORE, DECK };
export const beds: LevelData = {
  ...none3(), id: 'beds', name: 'The Fleet of Beds', line: 'Everybody is asleep, and everybody is under way.',
  start: { x: 1, y: SHORE }, solids, tide: { start: 0 }, goal: { x: 226.6, y: SHORE },
  blooms: pts([[8.8, SHORE], [25.6, OVER], [53.4, 3.6], [68.7, OVER], [84.7, OVER], [99.4, SHORE], [128.3, OVER], [147.2, HIGH], [172, SHORE], [219, SHORE]]),
  posts: pts([[50.2, 3.6], [110.4, 5.2], [164.4, SHORE]]),
  motes: [
    ...line(4, 6.4, 2.8, 3), ...arc(14, 20.4, 2.2, 0.9, 4), ...arc(21.6, 28, 2.6, 1.6, 5), ...line(31, 36.4, 1.9, 4), ...pts([[46.9, 4]]), ...pts([[52.6, 1.4], [50.6, 1.4]]),
    ...line(58.6, 64.6, 1.9, 4), ...arc(65.6, 71.8, 2.7, 1.5, 5), ...line(74.4, 80.4, 1.9, 4), ...arc(81.6, 87.8, 2.7, 1.5, 5), ...line(90, 95.4, 1.9, 3), ...pts([[103.2, 4.1], [106.9, 5.4]]), ...arc(114.4, 116.6, 3.4, 0.9, 3), ...line(118.4, 124, 1.9, 4), ...arc(125.2, 131.4, 2.7, 1.5, 5), ...line(136, 142.4, 1.9, 4), ...arc(143.6, 150.6, 3.8, 1.5, 5), ...line(152.4, 158.6, 1.9, 4),
    ...line(176.8, 179.6, 3.9, 3), ...arc(185, 211, 2, 1.1, 10),
  ],
  // On the lamp post of the footbridge; in the house for beds, for whoever stands at the pillow; high over the arch, for whoever leaps from the piano.
  relics: pts([[24, 5.6], [49.8, 1.7], [147.2, 6.9]]),
  frames: [{ x0: -14, x1: 240, y0: -2.4, y1: 9.6 }],
  // The first umbrella leaves room to swim under it, and the last pillow walks behind the bell: nobody is hit on his last steps.
  spawns: [
    one('brolly', 43.5, 3.6, 1, { phase: 0.3 }), one('spoon', 62.4, 0, 1.8, { phase: 0 }), one('spoon', 77.2, 0, 1.8, { phase: 0.4 }), one('spoon', 91.8, 0, 1.6, { phase: 0.75 }),
    one('spoon', 138.2, 0, 1.6, { phase: 0.1 }), one('spoon', 140.8, 0, 1.6, { phase: 0.1 }), one('spoon', 153.8, 0, 1.5, { phase: 0.55 }), one('spoon', 156.2, 0, 1.5, { phase: 0.55 }),
    
    // Three over the last water, one just behind the other, like a fan being opened: he lets it open and shut, and sails on under it.
    one('spoon', 196, 0, 1.2, { phase: 0.6, over: 4 }), one('spoon', 199, 0, 1.2, { phase: 0.48, over: 4 }), one('spoon', 202, 0, 1.2, { phase: 0.36, over: 4 }),
    one('bolster', 171.4, SHORE, 2.2), one('bolster', 231.4, SHORE, 1.4),
  ],
  signs: [{ x: 7, y: SHORE, text: 'Stand at the foot and it sails.' }, { x: 40.2, y: SHORE, text: 'It will wait for you. Beds do.' }, { x: 111.6, y: 5.2, text: 'Somebody was in the middle of a tune.' }, { x: 178, y: 2.4, text: 'They have been practising. Let them finish.' }],
};
