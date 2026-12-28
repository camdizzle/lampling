/** The Ringing Orchard. Old trees stand up to their crowns in a wine-dark sea, and pears of glass hang on them, each as tall as he is. Outside the glass be careful, inside be careless. docs/world3/plan.md 7.6, with a layout of its own: heights in `H`. The rule is sim-globe.ts.
 * Every hollow tree is a wall in the sea: one gets in at its foot and out over its crown, and nobody swims past or climbs over. What lies on the way:
 *   a bough over the water, the trunk one dives under, the first pear (nothing there can hurt) · nettles, by hand · the first hollow tree: one curtain · down with the stream, up in the glass, twice · the chute with three curtains, and the round room · the glade with six notes · two hollow trees, and in the second the glass gets no further than half way. */
import { arc, kit, line } from './kit';
import { none3 } from './night-kit';
import type { Box, LevelData, Pt, Spawn } from '../level';
import type {} from '../sim-globe';

/** The bed of the sea, its surface, the crowns (3.0 out of it: nobody gets on to them from the water), the ledge inside a hollow tree from which one does. */
export const H = { bed: -6, sea: 12, crown: 15, ledge: 13.2 };
const { solids, leaf } = kit(), { bed: B, sea: W, crown: D, ledge: L } = H;
/** Wood, from x0 to x1 and y0 to y1. */
const block = (x0: number, x1: number, y0: number, y1: number) => { solids.push({ kind: 'ground', x: x0, y: y0, w: x1 - x0, h: y1 - y0 }); };
const thorns: Box[] = [];
/** Nettles: they sting whoever comes by hand, and throw the glass back. */
const nettle = (x: number, y: number, w: number, h: number) => { thorns.push({ x, y, w, h }); };
/** A curtain of them: glass goes through. */
const curtain = (x: number, y: number, w: number, h: number) => { thorns.push({ x, y, w, h, soft: true }); };

/** The hollow trees, inside: from, to. */
export const HOLLOW = { first: [43.2, 55.2], second: [130.2, 142.2], third: [162.2, 176.2] } as const;
// The bough he starts on, and the old trunk one dives under.
block(-30, -13, -40, 46); block(-13, 9, 13.7, D); leaf(9, 10.6, L); block(13, 16.6, 3, 46);
block(-13, 20, -40, -1.5); block(20, 24, -40, -4); block(24, 164, -40, B);
// Two crowns one swims under. Between them the first pear, then the first nettles.
block(27, 30, 4.4, D); nettle(31, B, 2.6, 4); block(38.4, 42, 2.6, 3.4); nettle(38.7, 3.4, 3.3, 1.2); nettle(39.2, 1.3, 1.7, 1.3);
// 1. The first hollow tree: one curtain, and everything else round it is only wood.
block(42, 43.2, -2.4, D); block(43.2, 47.2, 3.2, 4); block(51.2, 55.2, 3.2, 4); curtain(47.4, 2.7, 3.6, 1.9); block(49.4, 55.2, 8, 8.8); leaf(51.4, 55.2, L); block(55.2, 62, B, D);
// Down with the stream and up in the glass, twice.
block(68, 71, 0, D);
block(77, 79.6, B, 2.4); curtain(76.7, 2.4, 0.8, 3.4); curtain(78.9, 2.4, 0.7, 3.4); curtain(76.7, 5.8, 2.9, 0.6); nettle(83.8, 2.4, 1.2, 2); block(85, 88.2, 0.6, D);
block(96, 98.4, B, 3.4); nettle(96.6, 3.4, 1.2, 0.8);
// 2. The chute with its three curtains, the round room, and the well out of it.
block(101, 103, -1, D); block(103, 106, -1, 4.6); block(110, 115, B, 4.6); block(113, 115, 4.6, D); block(103, 106, 9.8, D); block(110, 113, 9.8, D); leaf(108.6, 110, L); for (const y of [-0.6, 1.2, 3]) curtain(106.1, y, 3.8, 0.9);
// 3. Behind the glade the second hollow tree: three floors, each open on the other side.
block(129, 130.2, -2.6, D); block(134.2, 142.2, 0.2, 1); block(130.2, 138.2, 4.2, 5); block(134.2, 142.2, 8.2, 9); curtain(130.4, 0, 3.6, 1.6); curtain(138.4, 8, 3.6, 1.6); nettle(134.6, 5, 2.2, 0.9); leaf(138.6, 142.2, L); block(142.2, 148, B, D);
// 4. Down once more by hand, and into the last one.
block(148, 152.4, 3.4, 4.2); nettle(148.2, 4.2, 3.8, 1.3); block(157, 161, -1.2, -0.4); nettle(149.6, B, 3, 2.2);
/** Under the last tree, where no glass would ever go. */
export const CELLAR = { x0: 164, x1: 176.2, y0: -11, y1: -7.4 };
block(161, 162.2, -2.6, D); block(CELLAR.x0, 172.6, CELLAR.y1, B); block(175.4, CELLAR.x1, CELLAR.y1, B); block(CELLAR.x0, 204, -40, CELLAR.y0); nettle(169.6, -8.7, 1.4, 1.3); nettle(167, CELLAR.y0, 1.4, 1.3);
block(166.2, 176.2, 0, 0.8); curtain(162.4, -0.2, 3.6, 1.6); block(162.2, 168.8, 4, 5); block(170.3, 176.2, 4, 5); block(162.2, 172.2, 8.6, 9.4); curtain(172.4, 8.4, 3.6, 1.6); leaf(173, 176.2, L); block(176.2, 204, CELLAR.y0, D); block(204, 212, -40, 46);

const at = (x: number, y: number): Pt => ({ x, y }), hang = (x: number, y: number, tree: number): Pt => ({ x, y, tree }), brolly = (x: number, y: number, range: number, phase?: number): Spawn => ({ kind: 'brolly', x, y, range, ...(phase === undefined ? {} : { phase }) });
/** The six of the glade, from the lowest note up. */
export const SIX: [number, number][] = [[118.6, -3], [122.6, -0.6], [118.8, 2.2], [122.8, 5], [118.8, 7.4], [123.2, 9.2]];
export const pears: LevelData = {
  ...none3(), id: 'pears', name: 'The Ringing Orchard', line: 'Outside the glass, be careful. Inside, do as you like.',
  start: at(0, D), solids, thorns, tide: { start: W }, goal: at(196, D),
  frames: [{ x0: -30, x1: 210, y0: -12.4, y1: 19.4, high: 13.4 }],
  winds: [{ x: 62, y: -3.4, w: 6, h: 15, vy: -5, sea: true }, { x: 79.6, y: -3.4, w: 5.4, h: 14, vy: -5, sea: true }],
  globes: [hang(20.6, 0.9, 0), hang(48.4, -2.8, 1), hang(74, -2.8, 2), hang(91.6, -2.8, 2), hang(108, -3.4, 3), ...SIX.map(([x, y]) => hang(x, y, 4)), hang(139, -3, 5), hang(170.8, -3, 6), hang(165.6, 6.4, 6)],
  blooms: [at(4, D), at(18, -1.5), at(45.4, B), at(69.5, B), at(90, B), at(112, 4.6), at(125.4, B), at(134, B), at(174.6, 0.8), at(183, D)],
  posts: [at(58.6, D), at(113.4, D), at(145.4, D), at(155.6, B)],
  relics: [at(78.3, 3.9), at(104.4, 6.2), at(165.4, -9.4)],
  motes: [
    at(11, 10.4), at(11, 7.6), at(11, 4.8), at(12.6, 1.8), at(15, 0.6), ...[4.4, 6.8, 9.2].map(y => at(20.6, y)), ...arc(19.4, 22.4, 14, 0.6, 3), at(-10.4, 5), at(-8, 5), at(-5.6, 5),
    at(28.6, 0.6), at(32.4, 0.4), at(35.6, -1.6), at(36.4, -4.4), at(40.6, -4.2), at(49.2, 1.2), at(49.2, 3.6), at(47, 6.4), at(46.2, 9), at(53.4, 5.6),
    at(65.6, 8.4), at(64.6, 4.4), at(65, 0.6), at(74, 2.2), at(74.6, 5.4), at(82.2, 8), at(81.6, 4.4), at(82, 0), at(91.6, 2), at(92, 5.6), at(97.2, 7.6),
    at(108, 7), at(110.6, 7), at(108, 10.6), at(103.4, 16.2), at(105, 16.2), ...line(120.6, 124.6, -4.6, 3), at(120.8, 9.8), at(124.8, 9.8),
    at(132.2, 2.6), at(136, 3), at(140.2, 6.6), at(133, 7), at(132.2, 10.4), at(151.6, 9), at(154.6, 5.6), at(154.6, 2), at(154.8, -1.6), at(171, -9.4), at(174, -8.6),
    at(164.2, 2.6), at(169.6, 2.4), at(169.6, 5.8), at(166, 11), at(174.2, 11.2), ...line(180, 186, 16.2, 3), ...line(191, 193.6, 16.2, 2),
  ],
  // In this order the umbrellas get colours that show against the wine of the sea: the first ones blue, yellow and teal.
  spawns: [{ kind: 'bolster', x: 189, y: D, range: 1.8 }, brolly(33.6, 9.6, 0.7, 0), brolly(86.6, -4.2, 0.6, 0.74), brolly(157.8, 5.4, 1, 0.48), brolly(53.2, 5.4, 0.5, 0.37), brolly(92, 4.6, 0.7, 0.11)],
  signs: [
    { x: 16.6, y: -1.5, text: 'They like to be climbed into.' },
    { x: 33.8, y: -1.4, text: 'Green means no.' },
    { x: 46.6, y: B, text: 'In here, bump. A dash lets you out.' },
    { x: 104.6, y: B, text: 'Three deep. Not by hand.' },
    { x: 169.4, y: 1.8, text: 'Too round for this one.' },
    { x: 192.4, y: D, text: 'They are all still ringing.' },
  ],
};
