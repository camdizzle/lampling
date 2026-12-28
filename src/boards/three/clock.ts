/** The seconds of one scene, counted from the moment it is called for; -1 while it does not play. Whoever draws by it has to end where `ends` (states.ts) says that things come to, for a key may end it at any second. */
import { FOOT, V, X, Z, base, clamp, land, lerp, smoothstep } from './kit';
import type { Eye, Moment } from '../../board/def';

export class Clock {
  t = -1; private till = 0;
  start(till: number) { this.t = 0; this.till = till; } stop() { this.t = -1; }
  tick(dt: number) { if (this.t >= 0 && (this.t += dt) >= this.till) this.t = -1; return this.t; }
  /** 0 before `a`, 1 after `b`, softly; 0 while it does not play. */
  up(a: number, b: number) { return this.t < 0 ? 0 : smoothstep(this.t, a, b); }
  /** Up from `a` to `b`, down again from `c` to `d`. */
  bow(a: number, b: number, c: number, d: number) { return this.up(a, b) * (1 - this.up(c, d)); }
}
/** A point of the model of a place, on the board. */
export const spotOf = (id: string, x: number, y: number, z: number) => { const [c, r] = FOOT[id]; return V(X(c) + x, Math.max(land(c, r), base(r) - 0.02) + y, Z(r) + z); };
/** The picture goes a part `k` of the way towards a point, and comes nearer: `far` 1 as it was, smaller is nearer; `tip`: how steep it looks then. */
export function nearer(e: Eye, k: number, to: { x: number; y: number; z: number }, far: number, tip = e.tip) { if (k <= 0) return; e.x = lerp(e.x, to.x, k); e.y = lerp(e.y, to.y, k); e.z = lerp(e.z, to.z, k); e.far *= lerp(1, far, k); e.tip = lerp(e.tip, tip, k); }
/** How tall the window is, for scenes that go near: 0 a wide one, 1 an upright phone. */
export const tall = () => clamp((innerHeight / innerWidth - 0.75) / 0.8, 0, 1);
export type { Moment };
