/** Sleeves (`sleeve`) reach after his light. Stretched out, one stands still and trembles: touch it then, and that is a handshake, and it is warm for good. Touched while it still reaches, it pinches. docs/world3/plan.md 6.5.
 * For whoever writes a level: (`x`, `y`) is where it is sewn on, on the floor or, with `down`, on the ceiling; `range` its reach (4 to 6.5). Out of the sea it is only a coat; near a flower that is awake it is warm.
 * A small one, `range` under 3, is a child's: it does not reach, it holds out its hand and trembles from the first, and never pinches. A door (`hatch`) with `held` set to the number of a sleeve in `spawns` opens once that hand is shaken.
 * In gentle mode, and after three pinches since the last post, a pinch only pushes.
 * The rule sets `e.x`, `e.y` of its creatures to where the cuff is. Old Buttonby's own hands (sim-buttonby.ts) go by the same numbers, and may use `stretch` and `apart`. Events, all with `i` in `spawns`: `sleeve` (it sets off), `tremble-hand` (stretched out), `warm` (a handshake). A pinch is an ordinary `hurt`. */
import { level, type Spawn } from './level';
import { apart } from './sim-cupboard';
import type { Rule } from './sim-base';
import type { State } from './sim';

export interface Cuff { /** which creature */ i: number; x: number; y: number; /** seconds it still trembles, seconds it still sulks */ still: number; rest: number; /** it has shaken hands */ warm: boolean; /** it is after him */ on: boolean }
declare module './sim-base' { interface NoonState { cuff?: Cuff[]; /** pinches since the last post, and which post that was */ pinched?: { n: number; post: number } } }
export const CUFF = { speed: [3, 3.4, 3.8], /** going home */ home: 2.5, /** this share of its reach is stretched out */ stretch: 0.7, /** it sees his light so much further than it reaches */ see: 1.5, /** and once it is after him it does not lose him until he is this much further off still */ keep: 1.5, still: 1.6, /** nobody took it: it rests so long; it has pinched: it sulks so long */ rest: 1, sulk: 1.6, warm: 7,
  /** so near it pinches, and so near a trembling one feels him */ r: 0.45, take: 0.8, /** at home it hangs so far from its root; a reach under `child` is a child's, held out so far */ hang: 0.7, child: 3, out: 0.72 };
export const isChild = (p: Spawn) => p.range < CUFF.child;
/** Where a cuff is when nobody is there. */
export const cuffHome = (p: Spawn): [x: number, y: number] => (isChild(p) ? [p.x - p.range * CUFF.out, p.y + (p.down ? -1 : 1) * p.range * 0.45] : [p.x, p.y + (p.down ? -CUFF.hang : CUFF.hang)]);
/** Moves a cuff towards a place, never further from its root than `reach`, and says how far from the root it is then. */
export function stretch(c: { x: number; y: number }, rx: number, ry: number, tx: number, ty: number, reach: number, v: number, dt: number) {
  const d = Math.hypot(tx - rx, ty - ry); if (d > reach) { tx = rx + ((tx - rx) * reach) / d; ty = ry + ((ty - ry) * reach) / d; }
  const q = Math.hypot(tx - c.x, ty - c.y), w = Math.min(q, v * dt); if (q > 1e-6) { c.x += ((tx - c.x) / q) * w; c.y += ((ty - c.y) / q) * w; } return Math.hypot(c.x - rx, c.y - ry);
}
/** Whether its root lies in the sea, or in some other water. */
export function cuffWet(s: State, p: Spawn) { const y = p.y + (p.down ? -1 : 0.5), h = s.noon?.tide?.h; return h !== undefined && h > y || level.waters.some(w => p.x > w.x && p.x < w.x + w.w && y > w.y && y < w.y + w.h && (w.wake === undefined || s.glow[w.wake] > 0)); }
/** Whether a flower keeps it warm: then it hangs there like any coat, in its own colour. */
export const cuffNear = (s: State, p: Spawn) => level.blooms.some((b, k) => !b.tide && s.glow[k] > 0 && Math.hypot(b.x - p.x, b.y - p.y) < CUFF.warm);
const soft = (s: State) => s.gentle || s.noon!.pinched!.n >= 3;
export const CUFFS: Rule = {
  start(n) { n.pinched = { n: 0, post: -1 }; n.cuff = level.spawns.flatMap((p, i) => { if (p.kind !== 'sleeve') return []; const [x, y] = cuffHome(p); return [{ i, x, y, still: 0, rest: 0, warm: false, on: false }]; }); },
  step(s, _i, dt, emit) {
    const all = s.noon!.cuff!, m = s.noon!.pinched!; if (m.post !== s.post) { m.post = s.post; m.n = 0; }
    const v = CUFF.speed[Math.min(2, all.filter(c => c.warm && !isChild(level.spawns[c.i])).length >> 1)] * (s.gentle ? 0.75 : 1), cx = s.x, cy = s.y + 0.5;
    for (const c of all) {
      const p = level.spawns[c.i], e = s.enemies[c.i], home = cuffHome(p); e.x = c.x; e.y = c.y; if (Math.abs(p.x - s.x) > 30) { c.on = false; c.still = 0; continue; }
      c.rest = Math.max(0, c.rest - dt); const d = Math.hypot(cx - p.x, cy - p.y), idle = c.warm || !e.alive || !cuffWet(s, p) || cuffNear(s, p);
      if (isChild(p)) { if (!c.warm) c.still = idle ? 0 : 1; continue; }
      if (c.still > 0 && !idle) { c.still = Math.max(0, c.still - dt); if (!c.still) c.rest = CUFF.rest; continue; } c.still = 0;
      const on = !idle && !c.rest && !s.won && d < p.range + CUFF.see + (c.on ? CUFF.keep : 0); if (on && !c.on && Math.hypot(c.x - home[0], c.y - home[1]) < 0.5) emit('sleeve', c.x, c.y, c.i); c.on = on; if (c.x !== cx) e.vx = cx < c.x ? -1 : 1;
      const far = stretch(c, p.x, p.y, on ? cx : home[0], on ? cy : home[1], p.range, on ? v : CUFF.home, dt);
      // Stretched out: it can do no more, and waits.
      if (on && far > p.range * CUFF.stretch) { c.still = CUFF.still; emit('tremble-hand', c.x, c.y, c.i); }
      e.x = c.x; e.y = c.y;
    }
  },
  touch(s, _i, emit) {
    for (const c of s.noon!.cuff!) {
      const p = level.spawns[c.i]; if (c.warm || !s.enemies[c.i].alive || Math.abs(c.x - s.x) > 3) continue; const d = apart(s, c.x, c.y);
      if (c.still > 0) { if (d < CUFF.take) { Object.assign(c, { warm: true, still: 0, rest: 0, on: false }); s.canDash = true; Object.assign(s.enemies[c.i], { alive: false, held: 1e9 }); emit('warm', c.x, c.y, c.i); } continue; }
      if (!c.on || c.rest || s.dashT > 0 || s.safe > 0 || s.won || d >= CUFF.r || isChild(p)) continue;
      c.rest = CUFF.sulk; c.on = false; if (!soft(s)) { s.noon!.pinched!.n++; return c.x; }
      s.vx = (s.x < c.x ? -1 : 1) * 6; s.vy = 3; s.stun = 0.18; s.safe = 0.6; s.grounded = false; s.ride = -1;
    }
    return null;
  },
  back(s) { for (const c of s.noon!.cuff!) { if (!c.warm) [c.x, c.y] = cuffHome(level.spawns[c.i]); c.still = c.rest = 0; c.on = false; } },
  key: s => s.noon!.cuff!.filter(c => Math.abs(c.x - s.x) < 14).map(c => (c.warm ? 'w' : `${Math.round(c.x * 2)}:${Math.round(c.y * 2)}${c.still > 0 ? Math.ceil(c.still * 3) : ''}${c.rest > 0 ? `r${Math.ceil(c.rest * 3)}` : ''}`)).join(),
};
