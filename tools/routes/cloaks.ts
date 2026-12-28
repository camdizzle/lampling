import { CALLS } from '../../src/levels/cloaks';
import { his, seated, shake } from './buttonby';
import { at, awake, called, near, post, relic, win, type Way } from './ways';

/** All seven ordinary flowers, all three flames, a hand wherever there is one to shake on the way, and once through the tall hall without the sea. */
export const route = (): Way[] => [
  awake(2), at('down the stair', 21, -7, 1.6), awake(3), shake(0), post(0), shake(1), near('into the second room', 59.4, -8), relic(0), awake(4), at('the high door', 71, -4.6, 1), called(CALLS.low), near('under the coats', 90, -9.5, 1.4), at('the far steps', 93.3, -7.1, 1), at('higher', 96.7, -4.7, 1), at('higher still', 93.3, -2.3, 1), at('nearly', 96.3, 0.1, 1),
  called(CALLS.high), post(1), awake(5), relic(1), near('over the edge', 113, 0), shake(5), awake(6), post(2), relic(2), awake(7), at('the next high door', 171, -5, 1), post(3), awake(8), shake(9), his(1), his(2), his(3), his(4), his(5), his(6), seated(), win(),
].map(w => ({ beam: 120, ...w }));
