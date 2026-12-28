import { meetWend } from './wend';
import { CALLS, HALL2, RAFT } from '../../src/levels/doors';
import { aboard, at, awake, called, post, relic, win, type Way } from './ways';

/** All eight ordinary flowers, all three flames: out by the wrong door once, for what lies outside; down to the cupboard; and from there every door is the right one. */
export const route = (): Way[] => [
  awake(6), at('in at the small door', 17, 0), at('the wrong door', 37.6, 0, 0.8), relic(0), awake(7), at('up through the floor', 22.4, 0, 1.4), called(CALLS.hall1), at('over the carpet', 40, 5, 1), awake(8), post(0), awake(9),
  at('second hall', 74, 5, 1.2), called(CALLS.low2), relic(1), at('out of the cupboard', 94.6, 0, 1), at('up again', HALL2.x0 + 12, 5, 2.4), called(CALLS.high2), at('upstairs', 98.4, 10, 1), awake(10), post(1), awake(11),
  aboard(RAFT, 'on the raft'), relic(2), called(CALLS.step3), at('in upstairs', 153.4, 5, 1), called(CALLS.floor3), post(2), awake(12), awake(13), post(3), meetWend(1), meetWend(2), meetWend(3), win(),
].map(w => ({ beam: 120, ...w }));
/** The straight way: honey only. */
export const straight = (): Way[] => [
  at('in at the small door', 17, 0), called(CALLS.hall1, false), at('over the carpet', 40, 5, 1), post(0), at('second hall', 74, 5, 1.2), called(CALLS.high2, false), at('upstairs', 98.4, 10, 1), post(1), called(CALLS.step3, false), at('in upstairs', 153.4, 5, 1), called(CALLS.floor3, false), post(2), post(3), meetWend(1), meetWend(2), meetWend(3), win(),
].map(w => ({ beam: 120, ...w }));

