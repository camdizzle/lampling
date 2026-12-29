/** What each bonus house means outside its own room: how he finds it when he comes back, what it gives him, and what the board says of it. The room itself is in levels/houses.ts, what goes on in it in sim-house.ts, how it looks in worlds/index.ts, how it sounds in audio-house.ts. */
import type { Choice, SaveData } from './contracts';
import { bringCrumb, found, gifts, nextShadow, readGifts, wear } from './gifts';
import { creature } from './house-creatures';
import { HOUSES_FIVE } from './houses-five';
import { HOUSES_FOUR } from './houses-four';
import { HOUSES_SIX } from './houses-six';
import { HOUSES_SEVEN } from './houses-seven';
import { HOUSES_THREE } from './houses-three';
import { HOUSES_TWO, chooseTwo } from './houses-two';
import { worldOf, type HouseKind } from './level';
import { rowFrom } from './levels/house-row';
import { shadowName, type HouseState } from './sim-house';
import { visit, visited } from './save';

/** `stop`: the house's stop as the save calls it (`Web.kept`), for a house of one kind may stand on more than one board. */
export interface House {
  /** Which version of the room he comes into; without it always the first. */ turn?(d: SaveData, stop: string): number;
  /** Takes the gift, and keeps the visit. */ give(d: SaveData, stop: string, turn: number, /** the house as he has left it */ h?: HouseState | null): { first: boolean; /** what is said of it at once */ says: string };
  /** On the board, after a visit: a line in place of the world's own, something to choose, and a word about it. */ line?(): string | null; choice?(d: SaveData): { what: Choice; text: string }; note?(d: SaveData): string;
  /** Crumb does not fly beside him in there: she is one of the household. */ noCrumb?: true;
}
export const HOUSES: Record<HouseKind, House> = {
  shadow: {
    turn: d => nextShadow(d), give(d, stop, turn) { const c = shadowName(turn), first = visit(d, stop, c); wear(d, c); return { first, says: `A ${c}! It likes you. It will ride on your scarf.` }; },
    choice: () => ({ what: 'scarf', text: `Scarf: ${creature(gifts.scarf)?.name ?? 'plain'}` }), note(d) { const n = found(d).length; return n < 3 ? `${n} of 3 shadows found` : 'All 3 shadows found'; },
  },
  moths: {
    noCrumb: true, turn: (d, stop) => (!visited(d, stop) ? 0 : gifts.crumb ? 1 : 2), give(d, stop, turn) { const first = visit(d, stop); if (turn) readGifts(d); else bringCrumb(d, true); return { first, says: ['Crumb cannot sleep. She is coming with you.', 'All four asleep. Crumb is still wide awake.', 'All five asleep. Even Crumb.'][turn] }; },
    line: () => (gifts.crumb ? null : 'All in bed. Even Crumb.'), choice: () => ({ what: 'crumb', text: gifts.crumb ? 'Crumb comes along' : 'Crumb stays home' }),
  },
  drums: { give(d, stop) { const first = visit(d, stop); readGifts(d); return { first, says: 'It is your tune now. The whole map will hum it.' }; }, note: () => 'Play it again whenever you like.' },
  ...HOUSES_TWO,
  ...HOUSES_THREE,
  ...HOUSES_FOUR,
  ...HOUSES_FIVE,
  ...HOUSES_SIX,
  ...HOUSES_SEVEN,
  // The hidden rooms are no bonus houses: they count no visits. What hangs on the line depends on the world he comes from.
  row: { turn: d => rowFrom(worldOf(d.at)), give: () => ({ first: false, says: '' }) }, chest: { give: () => ({ first: false, says: '' }) },
};
/** He has chosen something at a house, on the board. */
export function choose(d: SaveData, what: Choice) { if (what === 'cap' || what === 'dream') chooseTwo(d, what); else if (what === 'crumb') bringCrumb(d, !gifts.crumb); else { const all = ['', ...found(d)]; wear(d, all[(all.indexOf(gifts.scarf) + 1) % all.length]); } }
