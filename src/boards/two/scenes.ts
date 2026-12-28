/** All that plays on World 2's board, one after another (docs/world2-board.md 4.6 and 4.9): one puppet of paper for whatever moves, one sheet of night for whatever is night, and Miss Folderol. */
import { gifts } from '../../gifts';
import { buildCarpet } from './carpet';
import { buildCorner } from './corner';
import { buildFinale } from './finale';
import { buildGoing } from './going';
import { buildHer } from './her';
import { SLOT } from './kit';
import { buildNights } from './nights';
import { Rig } from './rig';
import { buildRope } from './rope';
import type { Land, Part } from './scene';
import { buildShadow } from './shadow';

export function buildScenes(l: Land): Part {
  const rig = new Rig(), nights = buildNights(l.group), all = { ...l, rig, nights }, parts: Part[] = [buildCarpet(all), buildRope(all), buildCorner(all), buildFinale(all), buildShadow(all), buildHer(all), buildGoing(all)]; rig.build(l.bench);
  return {
    goals(p, set, onward) { set(SLOT.sky, p.done.has('C') ? 1 : 0); parts.forEach(q => q.goals?.(p, set, onward)); }, rest(p) { parts.forEach(q => q.rest?.(p)); }, finish(n) { parts.forEach(q => q.finish?.(n)); }, update(m) { /* by day they hang in the sky (drawn.ts) */ nights.draw(gifts.sky, m.S[SLOT.sky] * m.S[SLOT.bird]); parts.forEach(q => q.update?.(m)); }, lamps(m, set) { parts.forEach(q => q.lamps?.(m, set)); },
    leave: (stop, first, calm) => Math.max(0, ...parts.map(q => q.leave?.(stop, first, calm) ?? 0)), person(m, who) { parts.forEach(q => q.person?.(m, who)); }, eye(m, e) { parts.forEach(q => q.eye?.(m, e)); }, fine: parts.flatMap(q => q.fine ?? []),
  };
}
