/** Mr. Wend's room at the end of The House with Too Many Front Doors: two floors at 0 and 5, a door in each of its four corners, and in the middle the bell of the house, which he has put to bed. levels/doors.ts puts it behind its last door. docs/world3/plan.md 8.1.
 * The room is 21 wide, from `x - 1` to `x + 20`. He himself runs from `x` to `x + 19`. One comes in on the left, under the wall, at floor 0. */
import type { BossData, LevelData, Pt, Sign, Solid } from '../level';

const leaf = (x: number, a: number, b: number, top: number): Solid => ({ kind: 'leaf', x: x + a, y: top - 0.3, w: b - a, h: 0.3 });
export interface DoorsArena { solids: Solid[]; wend: NonNullable<LevelData['wend']>; boss: BossData; /** the bell, in the middle of the room */ goal: Pt; frame: NonNullable<LevelData['frames']>[number]; signs: Sign[]; /** a mote over each step */ motes: Pt[] }
/** What is said at two moments, by main.ts: when he looks along himself (`wend-looks`), and as his head goes by for the third time in a round without a meeting (`wend-pass`, `miss` 2). */
export const WEND_SAYS = { looks: 'Nobody was behind him. It was the end of him.', lost: 'Ring at the door his back is still coming out of.' };
/** `x`: the line of his doors on the left. Everything from `x - 2` to `x + 22` is drawn by wend-room.ts, ground and walls too. */
export const doorsArena = (x: number): DoorsArena => ({
  solids: [
    { kind: 'ground', x: x - 2, y: -14, w: 24, h: 14 }, /** over the way in */ { kind: 'ground', x: x - 2, y: 3.4, w: 1, h: 14 }, { kind: 'ground', x: x + 20, y: 0, w: 2, h: 17.4 },
    leaf(x, -1, 7, 5), leaf(x, 12, 20, 5), leaf(x, 3, 5.5, 2.5), leaf(x, 13.5, 16, 2.5),
  ],
  wend: { x0: x, x1: x + 19, ys: [0, 5] }, boss: { who: 'wend', x0: x, x1: x + 19, y: 0, lamps: [] }, goal: { x: x + 9.5, y: 0 },
  frame: { x0: x - 3, x1: x + 22, y0: -1.4, y1: 10.8 },
  signs: [
    { x: x + 3, y: 0, text: 'Step on a mat and its bell rings. He opens where somebody rings.' }, { x: x + 15, y: 0, text: 'He says somebody is following him. Show him who.' },
  ],
  motes: [[4.25, 3.7], [14.75, 3.7], [2, 6.4], [17, 6.4]].map(([a, y]) => ({ x: x + a, y })),
});
