/** The back of Nana Fathom's shell, where the harbour ends: 26 wide, three storeys with a landing and a tide flower each, and beside the second a crow's nest with an Old Flame. levels/fathom.ts puts it at x 140, right behind her foot. docs/world3/plan.md 8.3.
 * Everything from `x - 14` to `x + 36` is drawn by nana.ts and nana-shell.ts, floor and steps too. Nothing of hers is ever hurt or lit by him: he brings the sea, she does the rest. */
import type { BossData, LevelData, Pt, Sign, Solid } from '../level';

const leaf = (x: number, a: number, b: number, top: number): Solid => ({ kind: 'leaf', x: x + a, y: top - 0.3, w: b - a, h: 0.3 });
export interface FathomShell { solids: Solid[]; /** three tide flowers, from below */ blooms: Pt[]; shell: NonNullable<LevelData['shell']>; boss: BossData; /** where he sits between her eyes at the end; no bell is drawn there */ goal: Pt; /** the picture goes up with him */ frame: NonNullable<LevelData['frames']>[number]; /** the Old Flame in the crow's nest */ relic: Pt; signs: Sign[]; /** two over each step, and over the water from each of her first two flowers to where the stair goes on, which a narrow screen does not show */ motes: Pt[] }
/** How high her landings lie, and where he stands on the third while she looks at him. */
export const STOREYS = [4.8, 10.4, 16], SEAT = 22.7;
/** `x`: the left side of her shell. Her foot begins at `x - 10`, where the last quay has to end; it is level, at 0. */
export const fathomShell = (x: number): FathomShell => ({
  solids: [
    { kind: 'ground', x: x - 10, y: -3, w: 38, h: 3 }, /** nobody falls off behind her head */ { kind: 'ground', x: x + 27, y: 0, w: 2, h: 60 },
    leaf(x, 16, 19, 2.4), leaf(x, 20, 26, STOREYS[0]), leaf(x, 0, 6, 5.9), leaf(x, 6.5, 9.5, 8.2), leaf(x, 0, 5.5, STOREYS[1]), leaf(x, -4.3, -1.9, 12.2), leaf(x, 21, 26, 11.5), leaf(x, 17, 20, 13.8), leaf(x, 21, 26, STOREYS[2]),
  ],
  blooms: [{ x: x + 24, y: STOREYS[0], tide: true }, { x: x + 1.6, y: STOREYS[1], tide: true }, { x: x + 25.1, y: STOREYS[2], tide: true }],
  shell: { x0: x - 1, x1: x + 27, ys: STOREYS }, boss: { who: 'fathom', x0: x, x1: x + 26, y: 0, lamps: [] }, goal: { x: x + SEAT, y: STOREYS[2] },
  frame: { x0: x - 5, x1: x + 34, y0: -2.6, y1: 27, high: 12.5 }, relic: { x: x - 3.1, y: 13.5 },
  signs: [{ x: x + 3, y: 0, text: 'Wake her windows, one above the other. The sea will lift you.' }],
  motes: [[17, 3.7], [18, 3.7], [2.4, 7.2], [3.6, 7.2], [7.5, 9.5], [8.5, 9.5], [23, 12.8], [24, 12.8], [18, 15.1], [19, 15.1], [18, 5.4], [14.6, 5.4], [11.2, 5.4], [7.8, 5.4], [10.8, 11.2], [13.2, 11.2], [15.6, 11.2], [18.2, 11.2]].map(([a, y]) => ({ x: x + a, y })),
});
