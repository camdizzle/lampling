/** What happens on World 2's board by itself when he stops somewhere: the stone on the corner is met, Number One follows him, and at the first place she lies down. Rules only; what is seen of it is drawn elsewhere (docs/world2-board.md 4.6). `BoardScene.arrive` hands on to `arrive`. */
import type { Progress } from '../../board/web';

const has = (p: Progress, mark: string) => !!p.marks?.has(mark);
/** Number One stands beside H, waiting: from the moment the star stones are lit until she follows. */
export const waiting = (p: Progress) => p.done.has('3') && !has(p, 'sheep');
/** She walks one step behind him. */
export const following = (p: Progress) => has(p, 'sheep') && !has(p, 'asleep');
/** What happens at this stop now, once each. */
export function arrive(stop: string, p: Progress): { marks: string[]; gates?: string[] } | null {
  // She needs the night he has made there to lie down in.
  if (stop === '1' && following(p) && p.done.has('1')) return { marks: ['asleep'], gates: ['corner'] };
  if (stop === '1' && !has(p, 'stone')) return { marks: ['stone'] };
  if (stop === 'H' && waiting(p)) return { marks: ['sheep'] };
  return null;
}
