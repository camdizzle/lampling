/** Every number of its own that World 5's board follows, and what each comes to. */
import type { OwnSlot } from '../../board/space';
import type { Progress } from '../../board/web';

/** When each thing of the last scene happens, in seconds since it began. */
export const HISS = 0.9, UP = 2.0, DAWN_AT = 2.7, DAWN = 4.2, PUFF = 3.4, BASKET = 6.6, END = 8.8;
export const OWN = {
  /** the ship has let off its steam and sinks into a cloud */ rest: { takes: 1.8 }, /** the sky has been hoisted behind everything */ sky: { takes: 3.6 }, /** the clouds are round again */ puff: { takes: 1.6 }, /** a basket has come for him: the way on */ basket: { takes: 1.4 },
  /** the thread is fast at the top */ thread: { takes: 1.4 }, /** the copper has gone off the boil */ cool: { takes: 1.6 },
} satisfies Record<string, OwnSlot>;
export type Own = keyof typeof OWN;
export function ends(p: Progress): Record<Own, number> { const all = p.done.has('K') ? 1 : 0; return { rest: all, sky: all, puff: all, basket: all, thread: p.done.has('T') ? 1 : 0, cool: p.done.has('C') ? 1 : 0 }; }
