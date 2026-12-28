/** Leaves as big as rafts that never stop falling. `leaf` platforms you can jump up through, sinking all the time, carrying whoever stands on them. */
import type { Solid } from './level';

/** fade: over how many units a leaf comes in at the top of its column and goes out at the bottom. firm: how much of it must be there to stand on.
 * A leaf that waits: ramp, seconds in which it gathers speed and later slows down; lie, how long it rests at the bottom; back, how long it then takes to go, and to come again at the top. */
export const DRIFT = { fade: 1.4, firm: 0.35, ramp: 1.2, lie: 2.5, back: 0.8 };
const smooth = (k: number) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
/** How far through its column a leaf is at time `t`, 0 at the top to 1 at the bottom. */
export const driftPhase = (o: Solid, t: number) => { const k = t / o.period! + (o.phase ?? 0); return k - Math.floor(k); };
/** How far along its ride a waiting leaf is, `since` seconds after it was stepped on: it sets off softly and lands softly. */
function along(o: Solid, since: number) {
  const T = o.period!, r = DRIFT.ramp, v = 1 / (T - r); if (since <= 0) return 0; if (since >= T) return since < T + DRIFT.lie + DRIFT.back ? 1 : 0;
  return since < r ? (v * since * since) / (2 * r) : since > T - r ? 1 - (v * (T - since) ** 2) / (2 * r) : v * (since - r / 2);
}
/** Where a leaf is, measured from its highest place (x, y). `since` is `State.sunk` of a leaf that waits. The one thing both the rules and the drawing go by. */
export function driftAt(o: Solid, t: number, since = 0): [number, number] {
  if (o.sways === undefined) return [0, -o.my! * driftPhase(o, t)];
  const k = along(o, since); return [o.mx! * (0.5 - 0.5 * Math.cos(2 * Math.PI * o.sways * k)), -o.my! * k];
}
/** How much of a leaf is there, 0 to 1, so that nothing comes or goes at once. */
export function driftSeen(o: Solid, t: number, since = 0) {
  if (o.sways === undefined) { const d = driftPhase(o, t) * o.my!; return smooth(d / DRIFT.fade) * smooth((o.my! - d) / DRIFT.fade); }
  const past = since - o.period! - DRIFT.lie; return past <= 0 ? 1 : past < DRIFT.back ? 1 - smooth(past / DRIFT.back) : smooth(past / DRIFT.back - 1);
}
/** Whether it bears the hero. */
export const driftFirm = (o: Solid, t: number, since = 0) => driftSeen(o, t, since) >= DRIFT.firm;
/** The clock of a waiting leaf, one step on: it starts when he stands on it, and starts over once it is back at the top. */
export const driftClock = (o: Solid, since: number, ridden: boolean, dt: number) => o.sways === undefined || (!since && !ridden) || since + dt >= o.period! + DRIFT.lie + 2 * DRIFT.back ? 0 : since + dt;
