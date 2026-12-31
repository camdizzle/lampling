/** The Rattling Market, stop 7 of World 3. A street of boards over a still sea, and all the china has climbed down from its hooks. They jump when he lands (sim-rattle.ts): run on under them, or land on one that is in the air and be thrown on to an awning no jump reaches.
 * Three roads, none of them locked: the street, full of cups; the umbrellas over it, quiet and full of motes; the water under it, slower. docs/world3/plan.md 7.8. */
import { arc, kit, line } from './kit';
import { none3 } from './night-kit';
import type { LevelData, Pt, Spawn } from '../level';

/** The street, the landing stage he comes from, the sea and its bed, how thick the boards are, and the heights off the street: awnings a leap off a cup reaches, the shop front, the cellar under it. */
export const M = { street: 0, stage: -1.4, sea: -2, bed: -6.6, thick: 0.5, low: 4.2, high: 5.2, front: 4.8, cellar: -1.85, terrace: 7 };
const { solids, ground, leaf } = kit(), at = (x: number, y = M.street): Pt => ({ x, y });
/** The steps out of the water: the upper one, and one just under the surface. */
export const STAIRS = [-1.2, -2.35];
/** Stone that stands on the bed of the sea and shuts the water off; boards, with water under them; two steps out of the water beside an opening (`x` is the wall they lean on, `way` where they go down to), so low that the shortest hop is enough; the lower one goes on under the upper one, right to the wall. */
const pier = (x0: number, x1: number, top = M.street) => ground(x0, x1, top, top + 12), boards = (x0: number, x1: number) => ground(x0, x1, M.street, M.thick), stairs = (x: number, way: 1 | -1 = -1, w = 1) => { for (const [k, y] of STAIRS.entries()) { const b = x + way * w * (k + 1); leaf(Math.min(x, b), Math.max(x, b), y); } };
/** For whoever draws it: where the water is open to the sky, the awnings one can stand on, the crates, the umbrellas (`UMBRELLAS`: the middle of each, 3 wide), the terrace, the shop front. */
export const OPEN: [x0: number, x1: number][] = [[26, 29.4], [50, 54], [79.4, 82.8], [134, 137.4], [183, 186.4]];
export const AWNINGS: [x0: number, x1: number, y: number][] = [[6.8, 11.2, 5], [18.4, 23, M.low], [36.4, 41.4, M.high], [43.8, 48.8, M.high], [70.6, 75.2, M.high], [119.6, 123, M.low], [124.4, 128.8, M.high], [174.4, 178.4, M.low]];
export const CRATES: [x0: number, x1: number, y: number][] = [[58.2, 60, 2.1], [59.9, 61.7, 4.1], [61.6, 64.2, 6]];
/** From the crates to the right, on towards the hill; and from the crates to the left, against the way. */
export const UMBRELLAS: [x: number, y: number][] = [[69.2, 6.6], [76.2, 7.3], [90.4, 7.9], [98, 8.5], [55.6, 6.8], [48.4, 7.5], [41.2, 8.2], [34, 8.8]];
export const TERRACE = [80.8, 86, M.terrace] as const, FRONT = [163, 168.4, M.front] as const, CELLAR = { x0: 158, x1: 172.6, in: 160.4, out: 170.2 };

// 1. Up out of a boat, by two steps. On the awning over them sits the first cup, out of everybody's reach.
ground(-20, -14, 22, 40); pier(-14, 4.2, M.stage); pier(4.2, 6.7, -0.2); pier(6.7, 11.2, 1); boards(11.2, 23.4); pier(23.4, 26);
// 2. Three of them, and under the boards a way through the water.
stairs(26, 1, 0.9); boards(29.4, 50); stairs(54);
// 3. A quay with crates. Then the crowd, and the round white hill.
pier(54, 64.4); boards(64.4, 79.4); stairs(82.8, -1, 0.9); pier(82.8, 86); boards(86, 94);
/** The white hill: a cup as big as a house, upside down. Its middle, how high it stands over the street, and how far out its side is at each height: the drawing goes by the same numbers. */
export const HILL = { x: 101, y: 3.1, see: 40, side: [[7, 0], [6.55, 0.9], [6.1, 1.5], [5.3, 2.1], [4.3, 2.6], [3.4, 2.9], [2.9, 3.1]] as [r: number, y: number][] };
export const hillR = (y: number) => { const s = HILL.side; for (let i = 1; i < s.length; i++) if (y <= s[i][1]) { const [a, p] = s[i - 1], [b, q] = s[i]; return a + ((b - a) * (y - p)) / (q - p); } return s[s.length - 1][0]; };
/** Steps so low that he walks up them. The first is one he has to jump on. */
const RISE = [0.9]; for (let y = 1.04; y < HILL.y - 0.05; y += 0.14) RISE.push(+y.toFixed(2)); RISE.push(HILL.y);
RISE.forEach((y, i) => solids.push({ kind: 'ground', x: HILL.x - hillR(y), y: i ? RISE[i - 1] : -12, w: 2 * hillR(y), h: i ? y - RISE[i - 1] : 12.9, see: HILL.see }));
/** Its handle, which stands out of the boards like a gate. */
export const HANDLE = [109, 112, 3] as const; leaf(...HANDLE);
// 4. Boards again, more of them, one asleep.
boards(108, 113); pier(113, 118); boards(118, 134); stairs(137.4, -1, 0.9); pier(137.4, 152);
// 5. A shop front across the way. Over it off a cup, or through its cellar on foot.
boards(152, CELLAR.x0); pier(CELLAR.x0, CELLAR.x1, M.cellar); leaf(158, 159.2, -0.95); boards(CELLAR.in, FRONT[0]); solids.push({ kind: 'ground', x: FRONT[0], y: -M.thick, w: FRONT[1] - FRONT[0], h: M.front + M.thick }); boards(FRONT[1], CELLAR.out); leaf(171.4, CELLAR.x1, -0.95);
// 6. Water with a spoon in it, and the china shop.
boards(CELLAR.x1, 183); stairs(186.4, -1, 0.7); pier(186.4, 202); ground(202, 208, 24, 40);
for (const [x0, x1, y] of [...AWNINGS, ...CRATES]) leaf(x0, x1, y); for (const [x, y] of UMBRELLAS) leaf(x - 1.5, x + 1.5, y); ground(TERRACE[0], TERRACE[1], TERRACE[2], 0.7);
// The bed of the sea, from wall to wall.
ground(-14, 208, M.bed, 8);

/** Seconds after the bell at which the `i`th of the `HANG` cups is home on its hook: the drawing and the sounds go by the same numbers. */
export const HANG = 28, HANG_AT = (i: number) => 1.15 + i * 0.125;

const cup = (x: number, range: number, y = M.street): Spawn => ({ kind: 'cup', x, y, range }), /** a teapot that throws tea-eggs along the street */ pot = (x: number, range: number): Spawn => ({ kind: 'mole', x, y: M.street, range });
const over = (i: number, j: number, h = 1.7, n = 5) => { const [a, p] = UMBRELLAS[i], [b, q] = UMBRELLAS[j]; return Array.from({ length: n }, (_, k) => { const t = k / (n - 1); return at(+(a + (b - a) * t).toFixed(2), +(p + (q - p) * t + 1.1 + h * 4 * t * (1 - t)).toFixed(2)); }); };
export const market: LevelData = {
  ...none3(), id: 'market', name: 'The Rattling Market', line: 'Everything is closed. Nothing is quiet.',
  start: at(1, M.stage), solids, tide: { start: M.sea },
  // Once he has come over the roofs, the whole of the white hill is in the picture. Along the street it is too big for that.
  frames: [{ x0: 86, x1: 113, y0: -2.4, y1: 11.9, from: 4 }, { x0: -20, x1: 90, y0: -3.4, y1: 12, high: 13 }, { x0: 113, x1: 210, y0: -3.4, y1: 11, high: 12.6 }],
  blooms: [at(3, M.stage), at(24.7), at(47.6), at(63), at(83.6, M.terrace), at(92.6), at(115.4), at(141.6), at(165.7, M.front), at(188.2)],
  posts: [at(56), at(110.6), at(146.6)],
  relics: [at(110.5, HANDLE[2] + 1.9), at(UMBRELLAS[7][0], UMBRELLAS[7][1] + 1.4), at(39.6, -2.6)],
  motes: [
    at(5.4, 1.5), at(8.9, 2.4), at(12.4, 1.9), ...arc(17.6, 19.6, 1.6, 1.4, 3), ...line(19.4, 22, M.low + 1, 3), ...line(28.4, 30.2, -2.9, 2), ...line(32, 47.4, -3.4, 6),
    ...arc(33.6, 37, 2.8, 3, 4), ...line(37.6, 40.2, M.high + 1, 3), ...line(45, 47.6, M.high + 1, 3), at(59.1, 3.2), at(60.8, 5.2),
    ...arc(64.2, 67.8, 7.1, 1, 3), ...over(0, 1), ...arc(77.8, 81.2, 8.4, 0.9, 3), ...arc(86, 89.2, 8.6, 1, 3), ...over(2, 3), ...line(98.6, 100.6, 8.6, 1), at(100.4, 7.4), at(101, 5.9), at(101, 4.6),
    ...over(4, 5).slice(1), ...over(5, 6).slice(1), ...over(6, 7).slice(1, 4), ...arc(117, 121, 2.4, 2.6, 4), ...line(120.4, 122.4, M.low + 1, 2), ...line(125.4, 127.8, M.high + 1, 3), ...line(154, 156.6, 1.1, 2), ...line(163.2, 168.2, -0.7, 4), ...line(164, 167.4, M.front + 1, 2), at(176.4, M.low + 1), ...arc(183.4, 186, 2.6, 1, 3),
  ],
  goal: at(194), tumbles: [at(116.8)],
  spawns: [
    cup(9, 0.9, 5), cup(20.6, 1.9), cup(34.4, 1.7), cup(40.2, 1.7), cup(45.4, 1.4), cup(67.8, 1.1), cup(72.8, 1.4), cup(77.6, 1), pot(90.4, 1.6), cup(120.6, 1), cup(125.6, 1), cup(130.8, 1),
    cup(156, 1.2), cup(161.7, 0.9), cup(176.6, 1.3), pot(180.4, 1.4), { kind: 'spoon', x: 184.1, y: M.sea, range: 0.7 },
  ],
  signs: [
    { x: 8.4, y: 1, text: 'They jump when you land. It is only nerves.' },
    { x: 57.4, y: 0, text: 'Somebody has stacked these very neatly.' },
    { x: 113.8, y: 0, text: 'Asleep, and round. The street is full. Just saying.' }, { x: 154.6, y: 0, text: 'Closed. The cellar is always open.' },
    { x: 190.4, y: 0, text: 'Somebody will want to hang these up again.' },
  ],
};
