/** The three houses of World 2, as houses.ts has those of World 1: what each gives him, and what the board says of it. The gifts themselves are drawn in nightcap.ts, dream.ts and drawing.ts. */
import type { SaveData } from './contracts';
import { DREAMS, follow, gifts, keepSky, skyName, wearCap, type DreamId } from './gifts';
import type { House } from './houses';
import { visit, visited } from './save';
import { nameOf } from './sky-names';

const CALLED: Record<DreamId | '', string> = { bath: 'the bath', house: 'the house', whale: 'the whale', '': 'none' };
export const HOUSES_TWO: Record<'drowsy' | 'dreams' | 'spare', House> = {
  drowsy: {
    give(d, stop) { const first = visit(d, stop); wearCap(d, true); return { first, says: 'Everything in here is asleep. The house wants you to have its nightcap.' }; },
    choice: () => ({ what: 'cap', text: gifts.cap ? 'Nightcap on' : 'Nightcap off' }),
  },
  dreams: {
    turn: (d, stop) => (visited(d, stop) ? 1 + ((DREAMS.indexOf(gifts.dream as DreamId) + 1) % DREAMS.length) : 0),
    give(d, stop, _turn, h) { const first = visit(d, stop); follow(d, DREAMS[h?.dreams?.last ?? 0] ?? DREAMS[0]); return { first, says: `${{ bath: 'The bath', house: 'The house', whale: 'The whale' }[gifts.dream || 'bath']} is yours now. Stand still for a while, and you will dream it.` }; },
    choice: () => ({ what: 'dream', text: `Dream: ${CALLED[gifts.dream]}` }),
  },
  spare: {
    give(d, stop, _turn, h) { const first = visit(d, stop); if (h?.spare) keepSky(d, h.spare.stars); return { first, says: `${nameOf(h?.spare?.stars ?? gifts.sky)}. It is up there now, and you drew it.` }; },
    line: () => (skyName() ? `${skyName()} hangs out there now. You drew it.` : null), note: () => 'Come back and draw another.',
  },
};
/** The nightcap on or off; another dream, or none. */
export function chooseTwo(d: SaveData, what: 'cap' | 'dream') { if (what === 'cap') wearCap(d, !gifts.cap); else { const all: (DreamId | '')[] = ['', ...DREAMS]; follow(d, all[(all.indexOf(gifts.dream) + 1) % all.length]); } }
