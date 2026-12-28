import { arc, kit, line } from './kit';
import type { LevelData, Pt, Spawn } from '../level';

const { solids, ground, leaf, crumble, ferry } = kit();
/** A chalk sea-stack: solid all the way down into the clouds. */
const stack = (x0: number, x1: number, top: number) => ground(x0, x1, top, top + 9);
/** Timber deck on stilts or brackets: thin, with air underneath. */
const deck = (x0: number, x1: number, top: number) => ground(x0, x1, top, 0.8);

// 1. The Low Quay: a wind that lifts, a wind at your back
stack(-14, 16, 0); stack(16, 28, 6);
stack(28, 43, -0.5); deck(36.5, 50, 6);
// 2. Rope Row: a wind in your face, and the first kitefish
leaf(52.2, 55, 6.8); crumble(57.6, 60, 8.2); leaf(49.4, 52, 10.9);
stack(63.5, 75, 9); stack(81, 94, 9);
// 3. The Cranes: gusts
stack(94, 102, 15.5); stack(112, 118, 14.5); ferry(119.4, 14.5, 3, 9, 3, 6.5);
stack(133.6, 141, 17.5);
// 4. Kite Lines: from wind to wind
leaf(146.4, 149, 25.4); stack(158.4, 160.8, 23);
// 5. The Weathervane
stack(173, 183, 26); leaf(188.2, 190.2, 30.4);
deck(196, 203, 33.5); deck(179, 187, 35.5);
// Closes the pit under the first deck, so its only way out is the wind. Last, so the other stacks keep their looks.
stack(43, 44, 5.2);

export const harbor: LevelData = {
  id: 'harbor', name: 'Kite Harbor', line: 'Let the wind do the climbing.', dashFromStart: true,
  start: { x: 0, y: 0 }, floor: -7, solids,
  blooms: [
    [7, 0], [20, 6], [32.6, -0.5], [41, 6], [66.5, 9], [73, 9], [86, 9], [99, 15.5], [115, 14.5],
    [137.6, 17.5], [160.3, 23], [178, 26], [200, 33.5], [185.6, 35.5],
  ].map(([x, y]) => ({ x, y })) as Pt[],
  posts: [[38, 6], [64.6, 9], [83, 9], [96, 15.5], [113.2, 14.5], [135, 17.5], [158.9, 23], [174.6, 26], [197.4, 33.5]].map(([x, y]) => ({ x, y })) as Pt[],
  motes: [
    ...line(9.4, 11.4, 0.8, 2), ...line(13.7, 13.7, 2.4, 1), ...line(13.7, 13.7, 4.4, 1), ...line(14.4, 14.4, 6.6, 1), ...line(23, 26, 6.8, 3), ...arc(28.6, 36, 7.6, 1.9, 5),
    ...line(35.4, 38.4, 0.4, 2), ...line(29.6, 29.6, 3.4, 1),
    ...line(43, 48, 6.8, 4), ...line(53, 54.2, 7.7, 2), ...line(58.3, 59.3, 9.1, 2), ...arc(60.6, 63.4, 10, 0.7, 2), ...line(68.6, 71, 9.8, 3), ...arc(75.6, 80.4, 10.4, 1.9, 4),
    ...line(92, 92, 11.4, 1), ...line(92, 92, 13.4, 1), ...line(92.4, 92.4, 15.4, 1), ...arc(102.6, 111.4, 16.8, 1.7, 6), ...line(122.4, 130.6, 17, 4),
    ...line(144, 144, 17.4, 1), ...line(144, 144, 19.6, 1), ...line(146.6, 151.4, 20.6, 3), ...line(154, 154, 20, 1), ...line(154, 154, 22.4, 1), ...line(154, 154, 24.8, 1),
    ...line(165.5, 165.5, 23.6, 1), ...line(165.5, 165.5, 25.8, 1), ...line(165.5, 165.5, 28, 1), ...line(168.6, 171.6, 28, 2), ...line(180, 182, 26.8, 2),
    ...line(185.9, 185.9, 28, 1), ...line(185.9, 185.9, 30.4, 1), ...line(193, 193, 30.6, 1), ...line(193, 193, 33, 1), ...arc(195, 188, 35.6, 1.5, 4),
  ] as Pt[],
  relics: [{ x: 41.8, y: 0.2 }, { x: 50.4, y: 11.6 }, { x: 147.6, y: 26.1 }], drums: [], thorns: [], dash: null,
  goal: { x: 182, y: 35.5 },
  spawns: [
    { kind: 'snuffer', x: 24, y: 6, range: 2 }, { kind: 'snuffer', x: 45, y: 6, range: 2.4 }, { kind: 'kitefish', x: 78, y: 10, range: 2.4 }, { kind: 'snuffer', x: 88.2, y: 9, range: 1.6 },
    { kind: 'moth', x: 126, y: 19.9, range: 1.8 }, { kind: 'snuffer', x: 139, y: 17.5, range: 1.4 }, { kind: 'kitefish', x: 149, y: 19.6, range: 2 }, { kind: 'kitefish', x: 169.6, y: 27, range: 2.2 },
    { kind: 'snuffer', x: 180.6, y: 26, range: 1.8 }, { kind: 'moth', x: 192, y: 37.6, range: 1.6 },
  ] as Spawn[],
  signs: [
    { x: 9, y: 0, text: 'Leaves going up? Step in. The wind will lift you.' },
    { x: 26, y: 6, text: 'With the wind at your back, a jump goes further.' },
    { x: 48.4, y: 6, text: 'A headwind cuts a jump short. Dash through it.' },
    { x: 88, y: 9, text: 'This wind comes and goes. When the lamp blinks, get ready.' },
    { x: 139.4, y: 17.5, text: 'Ride up, then dash to the next wind.' },
    { x: 178, y: 26, text: 'The Great Lamp is at the top of the weathervane.' },
  ],
  waters: [], bubbles: [],
  winds: [
    { x: 12, y: 0, w: 3.4, h: 6.8, vy: 9 }, { x: 28, y: 5.6, w: 8.5, h: 6, vx: 5 }, { x: 28.3, y: -0.5, w: 2.6, h: 6.4, vy: 9 },
    { x: 50.4, y: 5.4, w: 13, h: 8, vx: -4 },
    { x: 90.4, y: 9, w: 3.2, h: 7.3, vy: 10.5, period: 3.6, on: 0.5 }, { x: 102, y: 13, w: 10, h: 7.5, vx: 6, period: 3.6, on: 0.55, phase: 0.3 }, { x: 122.4, y: 18.2, w: 8, h: 2.9, vx: -4 },
    { x: 142.5, y: 14.2, w: 3, h: 6.8, vy: 9 }, { x: 152.5, y: 9, w: 3, h: 17, vy: 9.5 }, { x: 164, y: 19.8, w: 3, h: 9.7, vy: 10.5, period: 4, on: 0.6 },
    { x: 184.4, y: 22.8, w: 3, h: 9, vy: 10, period: 4, on: 0.55 }, { x: 191.5, y: 27, w: 3, h: 7.6, vy: 10, period: 4, on: 0.55, phase: 0.6 }, { x: 187, y: 34.8, w: 4.4, h: 7, vx: -5 },
  ],
};
