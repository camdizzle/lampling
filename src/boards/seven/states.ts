/** Every number of its own that World 7's board follows, and what each comes to. */
import type { OwnSlot } from '../../board/space';
import type { Progress } from '../../board/web';

/** When each thing of the last scene happens, in seconds since it began. */
export const LETGO = 0.6, RANK = 2.6, STEP = 0.42, RANKS = 8, DAWN_AT = 3.4, DAWN = 4.2, LAST = 7.2, BOAT = 8.6, END = 10.8;
export const OWN = {
  /** the ship's bag has gone down, and all its wind is out */ rest: { takes: 2 }, /** the ranks of the great organ, one after another */ rank: { n: RANKS, takes: 0.7 }, /** the last note, and what it does to the water */ last: { takes: 2.4 }, /** a boat has come for him: the way on */ boat: { takes: 1.6 },
  /** the wheel on the long pipe has been turned */ valve: { takes: 1.6 },
} satisfies Record<string, OwnSlot>;
export type Own = keyof typeof OWN;
export function ends(p: Progress): Record<Own, number> { const all = p.done.has('K') ? 1 : 0; return { rest: all, rank: all, last: all, boat: all, valve: p.done.has('W') ? 1 : 0 }; }
