/** The two houses of World 3, as houses-two.ts has those of World 2: what each gives him, and what the board says of it. The sail is drawn in sail.ts and hangs on his bed on the board; the painted cup stands on the title. */
import type { House } from './houses';
import { keepSail, readGifts } from './gifts';
import { visit } from './save';

export const HOUSES_THREE: Record<'sail' | 'cup', House> = {
  sail: { give(d, stop, _turn, h) { const first = visit(d, stop); if (h?.sail) keepSail(d, h.sail.marks); return { first, says: 'It is up. Everybody can see where you ran. Your bed would like it.' }; }, note: () => 'Come back and paint another.' },
  cup: { give(d, stop) { const first = visit(d, stop); readGifts(d); return { first, says: 'There is another one. And it is the right way up.' }; }, note: () => 'Go up and look again whenever you like.' },
};
