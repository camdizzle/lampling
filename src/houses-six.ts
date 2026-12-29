/** The two houses of World 6. */
import type { House } from './houses';
import { visit, visited } from './save';

export const HOUSES_SIX: Record<'stove' | 'globes', House> = {
  stove: { give: (d, stop) => ({ first: visit(d, stop), says: 'Soup! He is warm right down to the wick.' }), note: () => 'The pot is still on. There is always some left.' },
  globes: { turn: (d, stop) => (visited(d, stop) ? 1 + (new Date().getMinutes() % 2) : 0), give: (d, stop) => ({ first: visit(d, stop), says: 'All three pairs. The Globe Maker gives him a very small spring, in glass.' }), note: () => 'He has put them all back, and not where they were.' },
};
