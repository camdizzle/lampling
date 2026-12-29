/** The two houses of World 7. */
import type { House } from './houses';
import { visit, visited } from './save';

export const HOUSES_SEVEN: Record<'tangle' | 'practice', House> = {
  tangle: { turn: (d, stop) => (visited(d, stop) ? 1 + (new Date().getMinutes() % 2) : 0), give: (d, stop) => ({ first: visit(d, stop), says: 'Three lights, three right pipes. He is allowed to keep the smallest one.' }), note: () => 'It has tangled itself up again overnight.' },
  practice: { give: (d, stop) => ({ first: visit(d, stop), says: 'That was a tune. Nobody has ever played it before, and nobody minded.' }), note: () => 'The dust has five clean spots now.' },
};
