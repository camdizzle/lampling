/** Every number of its own that World 6's board follows, and what each comes to. */
import type { OwnSlot } from '../../board/space';
import type { Progress } from '../../board/web';

/** When each thing of the last scene happens, in seconds since it began. */
export const SUPPER = 0.6, SKID = 1.7, DAWN_AT = 3.0, DAWN = 4.4, CRACK = 4.6, BOAT = 6.8, END = 9.0;
export const OWN = {
  /** the great sledge has come to rest, and every window in it is lit */ rest: { takes: 1.4 }, /** the last flakes come down */ clear: { takes: 3 }, /** the ice on the lake has broken up */ thaw: { takes: 2.6 }, /** a boat has come for him: the way on */ boat: { takes: 1.6 },
  /** the drift before the Green Underneath has slid away */ drift: { takes: 1.3 },
} satisfies Record<string, OwnSlot>;
export type Own = keyof typeof OWN;
export function ends(p: Progress): Record<Own, number> { const all = p.done.has('K') ? 1 : 0; return { rest: all, clear: all, thaw: all, boat: all, drift: p.done.has('C') ? 1 : 0 }; }
