/** The ways to the lamplighter's three chests: each lies behind something in a level or a house that says so itself (`LevelData.secret`). Pure rules, nothing drawn. What is behind the door is in levels/house-chest.ts. */
import { level, type SecretData } from './level';
import { DT, type Emit } from './sim-base';
import type { State } from './sim';

/** `still`: how long he has been ducking on the white parcel, in seconds. `back`: seconds he still walks behind the scenery; there neither the lamp nor anybody else notices him. `gone`: he is through the door. */
export interface SecretState { still: number; back: number; gone: boolean }
export const newSecret = (): SecretState | null => (level.secret ? { still: 0, back: 0, gone: false } : null);
/** How near he has to come to the door. */
export const NEAR = { x: 0.5, y: 0.5 };
/** Whether the door would let him in at this moment, if he stood before it. */
export const ajar = (s: State, d: SecretData, q: SecretState) => (!d.duck || q.back > 0) && (!d.gift || (s.house?.gift ?? 0) > d.gift);

/** One step, after he has moved. */
export function stepSecret(s: State, q: SecretState, emit: Emit) {
  const d = level.secret!, p = d.duck; if (q.gone || s.won) return;
  if (p) {
    if (q.back > 0 && (q.back = Math.max(0, q.back - DT)) === 0) emit('front', s.x, s.y);
    q.still = s.duck && !q.back && Math.abs(s.y - p.y) < 0.02 && s.x > p.x0 && s.x < p.x1 ? q.still + DT : 0;
    // The parcel holds nobody who waits long enough: down he goes, and comes out on the far side of everything.
    if (q.still >= p.secs) { q.still = 0; q.back = p.back; Object.assign(s, { y: s.y - 0.1, vy: 0, grounded: false, ride: -1, coyote: 0, duck: false }); emit('behind', s.x, s.y); }
  }
  if (s.grounded && Math.abs(s.x - d.x) < NEAR.x && Math.abs(s.y - d.y) < NEAR.y && ajar(s, d, q)) { q.gone = true; emit('secret', d.x, d.y); }
}
