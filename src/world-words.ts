/** What the game says about how far it has come: on the title, and on the card after a level. Pure, so that every stage can be checked for a line that is not true. What each world says of itself stands with its board, in boards/<world>/words.ts. */
import type { EndInfo, SaveData } from './contracts';
import { LANDS } from './boards';
import { unlit } from './board/tell';
export { stillDark, unlit } from './board/tell';
export { ended } from './save';

const list = (names: string[]) => names.join(', ').replace(/, ([^,]*)$/, ' and $1');
const news = (d: SaveData) => { for (const { tale } of LANDS) { const n = tale.news, line = n && !d.open?.includes(n.mark) ? n.line(d) : null; if (line) return { line, mark: n!.mark }; } return null; };
/** Said once, on the title, before anything else. */
export const duskNews = (d: SaveData): string | null => news(d)?.line ?? null;
/** He has read it and gone on. True if there was anything to tell. */
export function heardNews(d: SaveData) { const n = news(d); if (!n) return false; d.open = [...(d.open ?? []), n.mark]; return true; }

/** The title's line for somebody who has lit a lamp before. */
export function greeting(d: SaveData): string {
  const first = duskNews(d); if (first) return first;
  for (let w = LANDS.length - 1; w >= 0; w--) { const line = LANDS[w].tale.greeting(d); if (line) return line; }
  return 'Welcome back. The lamps you lit are still burning.';
}
/** Heading and line of the card after a level. `d` already holds what was just done. */
export function endWords(d: SaveData, i: EndInfo): { head: string; line: string } {
  return LANDS[i.world].tale.card(d, i, unlit(d, i.world).length, i.opened.length ? `${i.opened.length > 1 ? 'New ways are open' : 'A new path is open'}: ${list(i.opened)}.` : '');
}
