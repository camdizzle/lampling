/**
 * Every number of its own that World 3's board follows, for the land and for the scenes that play on it, all of them, so that nobody has to add one: whoever builds a scene finds its slots here. docs/world3/plan.md 4.3 to 4.10 and 9.
 * A slot eases to its goal, or runs evenly in `takes` seconds. Read them as `S[SLOT.tide]`, or in a shader as `uS[...]`. What each comes to in the end is said in one place for all of them (`ends`, below); a scene only says when it begins (`n.wait(SLOT.x, seconds)`).
 */
import type { OwnSlot } from '../../board/space';
import type { Progress } from '../../board/web';

export const OWN = {
  // ---- the sea. Its height anywhere: `seaTop(x, z)` in kit.ts
  /** 0 low to 1 high (`Progress.sea`) */ tide: { takes: 2.2 }, /** the very first time it comes from the rim inwards, island by island: 0 nowhere, 1 everywhere. It rests at 0; the scene writes it into `S` itself while `tide` waits, and lets it drop when `tide` is up */ come: { takes: 3 },
  // ---- the bed he sails, after 2
  /** it floats at its mooring */ bed: { takes: 1.8 }, /** the glass floats that mark the lane have their lights on, after D */ floats: { takes: 1.2 },
  // ---- the ferry: in the lagoon behind 3, then off Y, then at Z for good
  /** she has come out, after 3 */ ferry: { takes: 2.0 }, /** she lies in the grass and leans, whenever the sea is low and she has no berth */ aground: { takes: 2.6 }, /** she has moved on to Y, after 6 */ offY: { takes: 2.4 }, /** and for good to Z, after 8 */ berth: { takes: 2.4 }, /** her decks have gone dark, one after another */ decks: { n: 3, takes: 0.4 },
  // ---- Nana Fathom, who has not found it yet: north-west, then east (4 lamps), then in the lagoon inside the spiral (8 lamps)
  /** */ east: { takes: 3.2 }, /** */ lagoon: { takes: 3.2 },
  // ---- the ways that hang on the sea; the land draws them from `tide`, these say how far each is laid for the first time
  /** the string of beds from X to 5, one after another */ strand: { n: 5, takes: 0.4 }, /** the stones from X to 4 */ stones: { n: 2, takes: 0.4 },
  // ---- D and the bell
  /** both of Mr. Wend's doors are open, front and back (0 when the scene is over) */ doors: { takes: 0.6 }, /** the bell is his */ bell: {},
  /** after M: how far the row of coats has come down the west side */ coats: { takes: 5 }, /** the eight sleeves have buttoned them */ buttons: { takes: 1.2 },
  /** the hill has turned out to be a cup: its grass has slid off, once he has been there */ cup: { takes: 1.4 },
  // ---- after 9; going in at 8 and at K
  /** how far she has walked: out of the lagoon and once round the seat */ walk: { takes: 6.0 }, /** the silver road behind her is laid */ silver: { takes: 2.4 }, /** the rock closes round the picture, on his way in at 8 */ dark: { takes: 1.2 }, /** the silver carries him, on his way in at K */ carry: { takes: 2.6 },
  // ---- the finale (plan 9). The day that crosses the board is the machine's own `day`; it starts at the seat
  /** she walks in along the lane of water */ homeward: { takes: 4.6 }, /** she turns round twice and sits down */ sit: { takes: 2.4 }, /** the lamp on her shell is on */ lamp: { takes: 0.8 }, /** how far its beam has gone round */ beam: { takes: 3 }, /** both front doors of every house stand open, house by house */ open: { takes: 3.4 }, /** the cups are on their hooks */ hooks: { takes: 2.6 }, /** a tablecloth between eight sleeves */ cloth: { takes: 1.4 }, /** the buoys of the Old Flames round the shore, one after another */ buoys: { takes: 2.2 },
  /** the one cup that is left over turns over and floats */ upturned: { takes: 1.4 }, /** and drifts to her landing */ drift: { takes: 6.0 }, /** the way on, by that cup */ hollow: { takes: 1 },
  /** every Old Flame of the world is his: the ferry sails by night with every deck lit */ gala: { takes: 1.2 },
  /** the ferry's lit windows, deck by deck: the land writes them itself, the opposite of `decks` */ spare: { n: 3 },
} satisfies Record<string, OwnSlot>;
export type Own = keyof typeof OWN;

/** What every slot of the board's own comes to in the end, from what has been done. `raised`: the world has ended; `flames`: he has every Old Flame. */
export function ends(p: Progress, over: boolean): Partial<Record<Own, number>> {
  const has = (id: string) => (p.done.has(id) ? 1 : 0), high = p.sea ?? 0, lamps = [...p.done].filter(id => !/^(start|[TPXYWZ])$/.test(id)).length, end = over ? 1 : 0, home = has('8') || end;
  return {
    tide: high, come: 0, bed: has('2') && high, floats: has('D'), ferry: has('3'), aground: has('3') && !home && !high ? 1 : 0, offY: has('6') && !home ? 1 : 0, berth: home, decks: home, east: lamps >= 4 ? 1 : 0, lagoon: lamps >= 8 ? 1 : 0,
    strand: high, stones: high ? 0 : 1, doors: 0, bell: has('D'), coats: has('M'), buttons: has('M'), cup: Math.max(has('P'), end), walk: has('9'), silver: has('9'), dark: 0, carry: 0,
    homeward: end, sit: end, lamp: end, beam: end, open: end, hooks: end, cloth: end && has('M'), buoys: end, upturned: end, drift: end, hollow: 0, gala: 0, spare: 0,
  };
}
