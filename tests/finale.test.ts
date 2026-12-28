import { expect, it } from 'vitest';
import { DAWN, DAWN_AT, END, FURL, LEAPS, LET, LETS, LIGHT, STAIR, UNFOLD } from '../src/boards/one/times';
import { FOOT, FRONT, X, Z } from '../src/boards/one/kit';
import { COLS, NODES, ROWS } from '../src/boards/one/web';

it('the last scene tells one thing after the other and is over in nine seconds', () => {
  const flat = LEAPS.flat(); expect([...flat].sort((a, b) => a - b)).toEqual(flat); expect(FURL.at(-1)! + 0.4).toBeLessThan(LEAPS[0][0]); expect(LET + 3 * LETS).toBeLessThan(LEAPS[0][1]); // he leaves the ship when her sails are down and the last of up to four ropes has gone
  expect(LIGHT).toBeGreaterThan(LEAPS[2][1]); expect(DAWN_AT).toBeGreaterThan(LIGHT); expect(STAIR).toBeGreaterThan(DAWN_AT); expect(Math.max(STAIR + UNFOLD, DAWN_AT + DAWN)).toBeLessThanOrEqual(END); expect(END).toBeLessThan(9);
});
it('day reaches every corner of the board', () => { for (const [c, r] of [[-1, -1.5], [COLS, -1.5], [-1, ROWS], [COLS, ROWS], ...NODES.map(n => [n.x, n.y])]) expect(Math.hypot(X(c) - X(FOOT.K[0]), Z(r) - Z(FOOT.K[1])) + FRONT.wide, `${c}, ${r}`).toBeLessThanOrEqual(FRONT.far); });
