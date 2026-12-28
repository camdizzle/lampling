import { arc, kit, line } from './kit';
import type { LevelData, Pt, Spawn } from '../level';

const { solids, ground, leaf, crumble, ferry, bramble } = kit();

// 1. Orchard
ground(-14, 14, 0, 5); ground(14, 22, 1.5, 6.5); ground(22, 30, 0, 5);
ground(33, 46, 0, 4); leaf(37, 41, 2.6); leaf(42, 45, 5); leaf(47.5, 50, 7.5);
ground(49.5, 64, 1, 5);
// 2. Ferries
ground(67.5, 71, 2.5, 3); ferry(72.5, 2.5, 3, 8, 0, 6);
ground(86, 91, 3.5, 3); leaf(93, 95.5, 1); ground(93, 100, 8.5, 3);
ground(103, 124, 5, 5); bramble(119, 5, 5);
// 3. Brambles
ground(131, 136, 5, 3); crumble(138, 140.2, 5.5); crumble(142.5, 144.7, 6.5); crumble(147, 149.2, 7.2);
ground(151, 163, 6, 4); ground(155, 162, 11, 1.2); bramble(158, 11, 5);
ground(169.5, 176, 4, 3);
// 4. The beacon tree
ground(179, 203, 2, 6); leaf(186, 189, 4.8); leaf(191, 194, 7.4); ferry(196, 8, 2.8, 0, 6.5, 5.5);
ground(189, 194, 15, 1); crumble(185.5, 187.7, 17.6); leaf(182, 185, 20.2);
ground(187, 193, 25.2, 1); leaf(194.5, 197.3, 28); ground(187, 193, 30.8, 1);

export const orchard: LevelData = {
  id: 'orchard', name: 'The Dusk Orchard', line: 'The orchard went dark. Wake it, one lamp-flower at a time.', dashFromStart: false,
  start: { x: 0, y: 0 },
  floor: -7,
  solids,
  blooms: [
    [7, 0], [18, 1.5], [27, 0], [35, 0], [52, 1], [61, 1], [69.2, 2.5], [88, 3.5], [96, 8.5], [109, 5], [122, 5],
    [133.5, 5], [157.5, 6], [172, 4], [183, 2], [192.5, 15], [191, 25.2],
  ].map(([x, y]) => ({ x, y })) as Pt[],
  posts: [[50.6, 1], [87, 3.5], [105, 5], [132, 5], [152, 6], [171, 4], [181, 2], [189.6, 15], [188, 25.2]].map(([x, y]) => ({ x, y })) as Pt[],
  motes: [
    ...line(10, 13, 0.8, 4), ...arc(29.4, 33.6, 1.2, 2, 5), ...line(38, 40, 3.4, 3), ...line(42.8, 44.2, 5.8, 3), ...arc(45.6, 50, 1.4, 1.8, 4),
    ...line(56, 59, 1.8, 4), ...arc(64, 67.5, 2.5, 1.6, 4), ...line(75, 84, 4.2, 6), ...line(89.7, 89.7, 7, 1), ...line(90.5, 92, 9, 2), ...line(94, 99, 9.3, 4),
    ...line(107, 112, 5.8, 5), ...arc(124.5, 130.5, 6.4, 2, 6), ...line(139, 148, 8, 4), ...arc(153.4, 157, 7.4, 2, 4), ...arc(163.5, 169, 7, 1.6, 5),
    ...line(186.8, 188.2, 5.6, 3), ...line(191.8, 193.2, 8.2, 3), ...line(197.4, 197.4, 11, 1), ...line(197.4, 197.4, 13, 1),
    ...line(183.5, 184.5, 23, 2), ...line(195, 196.8, 28.8, 3),
  ] as Pt[],
  relics: [{ x: 48.8, y: 8.4 }, { x: 94.4, y: 1.9 }, { x: 160.7, y: 11.9 }] as Pt[],
  drums: [{ x: 89.8, y: 3.5 }, { x: 153.2, y: 6 }, { x: 183.4, y: 20.2 }] as Pt[],
  thorns: [{ x: 154.7, y: 6, w: 2, h: 0.55 }, { x: 173.6, y: 4, w: 1.2, h: 0.55 }],
  dash: { x: 114.5, y: 5 }, waters: [], bubbles: [], winds: [],
  goal: { x: 190, y: 30.8 },
  spawns: [
    { kind: 'snuffer', x: 41, y: 0, range: 3 }, { kind: 'snuffer', x: 55, y: 1, range: 2 }, { kind: 'snuffer', x: 59.5, y: 1, range: 2.5 },
    { kind: 'moth', x: 79, y: 6.4, range: 2.5 }, { kind: 'snuffer', x: 98.3, y: 8.5, range: 1.1 }, { kind: 'snuffer', x: 111, y: 5, range: 2 },
    { kind: 'moth', x: 128, y: 9, range: 1.5 }, { kind: 'moth', x: 145.5, y: 10, range: 2 }, { kind: 'snuffer', x: 160, y: 6, range: 2 },
    { kind: 'moth', x: 166, y: 8.6, range: 1.5 }, { kind: 'snuffer', x: 191, y: 15, range: 1.5 }, { kind: 'moth', x: 195.5, y: 26, range: 1.2 },
  ] as Spawn[],
  /** Short lines shown when the hero reaches x (and y). */
  signs: [
    { x: 2, y: 0, text: 'Run with ← →. Jump with Space. Hold for a higher jump.' },
    { x: 7, y: 0, text: 'Touch the sleeping lamp-flowers to wake them.' },
    { x: 34, y: 0, text: 'Snuffers put lights out. Land on their heads.' },
    { x: 87, y: 3.5, text: 'Drum-blossoms throw you high.' },
    { x: 114.5, y: 5, needsDash: true, text: 'Ember Dash! Press Shift or X, even in mid-air. It burns through brambles.' },
    { x: 123, y: 5, text: 'Too far to jump? Jump, then dash.' },
    { x: 181, y: 2, text: 'The Great Lamp is at the top of the beacon tree.' },
  ],
};
