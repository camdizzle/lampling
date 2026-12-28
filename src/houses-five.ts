/** The two houses of World 5. */
import type { House } from './houses';
import { visit } from './save';

const FOUND = ['One red mitten. The other one is out there somewhere, and it is looking for you.', 'A very small bell. It only rings for whoever lost it.', 'An umbrella. It has always been dry in there.'];
export const HOUSES_FIVE: Record<'lost' | 'odd', House> = {
  lost: { give: (d, stop, _turn, h) => ({ first: visit(d, stop), says: FOUND[h?.lost?.pick ?? 0] ?? FOUND[0] }), note: () => 'The other two baskets are shut again. For now.' },
  odd: { give: (d, stop) => ({ first: visit(d, stop), says: 'All three at once! It will talk about that for years.' }), note: () => 'They are turning again. Come and stop them.' },
};
