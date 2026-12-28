/** The two houses of World 4, as houses-three.ts has those of World 3. What they give stays on the board: his line on the doorpost, and the flowers over the drawers. */
import type { House } from './houses';
import { visit } from './save';

export const HOUSES_FOUR: Record<'post' | 'drawers', House> = {
  post: { give: (d, stop) => ({ first: visit(d, stop), says: 'You are exactly as tall as yesterday. Well done.' }), note: () => 'Come and be measured whenever you like.' },
  drawers: { give: (d, stop) => ({ first: visit(d, stop), says: 'The last one is a daisy. It is as big as a daisy.' }), note: () => 'They have all gone back to seed. Try again.' },
};
