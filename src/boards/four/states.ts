/** Every number of its own that World 4's board follows, and what each comes to. */
import type { OwnSlot } from '../../board/space';
import type { Progress } from '../../board/web';
import { FOUR } from './web';

/** When each thing of the last scene happens, in seconds since it began. */
export const HAT = 0.9, LIFT = 2.2, EYES = 2.9, DAWN_AT = 3.3, DAWN = 4.0, CUP = 5.0, FLIES = 1.7, SIP = 6.8, PALM = 7.4, END = 9.4;
export const OWN = {
  /** how overgrown each road is, by its number */ fern: { n: FOUR.roads.length, takes: 0.9, first: 1 }, /** the hat comes off his face */ hat: { takes: LIFT }, /** his eyes are open */ eyes: { takes: 0.45 }, /** the cup has flown to his hand */ cup: { takes: FLIES }, /** and he drinks */ sip: { takes: 1.6 }, /** his other hand lies open: the way on */ palm: { takes: 0.8 },
  /** the rain over the Weather House has stopped */ fair: { takes: 1.6 },
} satisfies Record<string, OwnSlot>;
export type Own = keyof typeof OWN;
export function ends(p: Progress): Record<Exclude<Own, 'fern'>, number> { const all = p.done.has('K') ? 1 : 0; return { hat: all, eyes: all, cup: all, sip: all, palm: all, fair: p.done.has('M') ? 1 : 0 }; }
/** How overgrown each road is, in their order: only the way in never was. */
export const ferns = (p: Progress) => { const seen = FOUR.reached(p); return FOUR.roads.map((r, i) => (i === 0 || r.gate || FOUR.roadOpen(p, r, seen) ? 0 : 1)); };
