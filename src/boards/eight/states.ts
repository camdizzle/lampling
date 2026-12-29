/** Every number of its own that World 8's board follows, and what each comes to. */
import type { OwnSlot } from '../../board/space';
import type { Progress } from '../../board/web';

/** When each thing of the last scene happens, in seconds since it began: the window, the streets from the Dark House back to the first one, the far worlds. */
export const WINDOW = 0.7, STREET = 2.4, STEP = 0.42, STREETS = 11, NIGHT_AT = 2.4, NIGHT = 5.2, WORLDS_AT = 7.8, NEXT = 0.42, SEVEN = 7, END = 13.2;
export const OWN = {
  /** somebody has lit the one window of the Dark House from inside */ window: { takes: 1.6 }, /** every lamp along a road and in the lanes beside it, one road after another from the end to the beginning */ street: { n: STREETS, takes: 0.8 }, /** a light on the horizon for each world before this one */ far: { n: SEVEN, takes: 0.9 },
} satisfies Record<string, OwnSlot>;
export type Own = keyof typeof OWN;
export function ends(p: Progress): Record<Own, number> { const all = p.done.has('K') ? 1 : 0; return { window: all, street: all, far: all }; }
