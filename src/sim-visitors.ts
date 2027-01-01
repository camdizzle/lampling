/** Three that turn up in several of the later worlds. For whoever writes a level, (x, y) is where a thing is at home.
 *   puffer   a ball of fluff that floats `range` to each side and lets a piece of itself go every `every` seconds. The pieces sway down and harm nobody, but they stick to him: each makes his jumps lower (`CLING`), until they fall off or he dashes. Landed on or dashed it is out.
 *   toot     comes out of a mouth at (x, y), its feet on that height, walks off to the side `way` and is gone after `range`; `every` so often the next one sets out. There is never more than one of it at a time, and nobody comes out while he stands in front.
 *   lotus    stands on the bottom of a water and breathes a fan of slow sparks, once in `every` seconds. `down`: it hangs from the ceiling. Nobody lands on it; a dash puts it out.
 *
 * FOR DRAWING: puffFull(e, sp) how near the next piece is, 0 to 1; inMouth(e) whether a toot is indoors; lotusOpen(e, sp) how far it has opened, 0 to 1; `State.lint` the pieces that hang on him, as seconds they will stay. */
import { level, type Spawn } from './level';
import { HERO, clamp, type Emit } from './sim-base';
import { apart } from './sim-airy';
import type { Enemy, State } from './sim';

export const PUFF = { every: 2.6, swell: 0.5, sink: 1.7, sway: 0.75, life: 5, r: 0.34, pace: 0.7, see: 15 };
/** What sticks to him: how long, how many at most, how much lower each makes his jumps and how much slower his feet. */
export const CLING = { secs: 4, most: 3, jump: 0.12, pace: 0.05 };
export const TOOT = { every: 3.4, speed: 2.3, wide: 0.72, tall: 0.95, near: 2.2 };
export const LOTUS = { every: 3.4, open: 0.7, speed: 2.5, life: 2.8, fan: [-1.05, -0.38, 0.38, 1.05], r: 0.2, wide: 0.55, tall: 0.9 };
const KINDS = ['puffer', 'toot', 'lotus'];
/** Whether sim.ts hands this creature over to `stepVisitor`. */
export const isVisitor = (p: Spawn) => KINDS.includes(p.kind);
export const puffFull = (e: Enemy, sp: Spawn) => clamp(((e.clock ?? 0) - (sp.every ?? PUFF.every) + PUFF.swell) / PUFF.swell, 0, 1);
export const inMouth = (e: Enemy) => !e.roam;
export const lotusOpen = (e: Enemy, sp: Spawn) => { const c = e.clock ?? 0, T = sp.every ?? LOTUS.every; return e.alive ? Math.max(clamp((c - T + LOTUS.open) / LOTUS.open, 0, 1), clamp(1 - c / 0.5, 0, 1)) : 0; };

/** How much of his jump is left to him, and of his pace. */
export const lighter = (s: State) => 1 - CLING.jump * s.lint.length;
export const slower = (s: State) => 1 - CLING.pace * s.lint.length;
/** Once a step: what hangs on him falls off by and by, and all at once in a dash or under water. */
export function stepLint(s: State, dt: number, emit: Emit) { if (!s.lint.length) return; if (s.dashT > 0 || s.wet) { emit('shed', s.x, s.y + 0.5, undefined, s.lint.length); s.lint = []; return; } const n = s.lint.length; s.lint = s.lint.map(t => t - dt).filter(t => t > 0); if (s.lint.length < n) emit('shed', s.x, s.y + 0.5, undefined, 1); }

const bounce = (s: State) => { s.vy = s.prevJump ? 15.5 : 10.5; s.jumping = s.grounded = false; s.canDash = true; s.dashCool = 0; };
/** He is at it: landed on or dashed it is out, otherwise it hurts him. */
function meet(s: State, e: Enemy, wide: number, tall: number, emit: Emit): boolean {
  const dy = s.y - e.y; if (Math.abs(s.x - e.x) > wide || dy > tall || dy < -HERO.h) return false; const landed = s.dashT <= 0 && s.vy < 0 && dy > 0.3;
  if (landed || s.dashT > 0) { e.alive = false; e.clock = 0; s.canDash = true; if (landed) bounce(s); emit('stomp', e.x, e.y, undefined, landed ? ++s.chain : undefined); return false; }
  return !s.chain || s.vy <= 0 || dy < 0.3;
}

export function stepVisitor(s: State, e: Enemy, sp: Spawn, i: number, dt: number, emit: Emit): boolean {
  if (Math.abs(sp.x - s.x) > 28 + sp.range || s.won) return false; const near = Math.abs(s.x - e.x);
  if (sp.kind === 'puffer') {
    const K = PUFF;
    if (e.shots?.length) e.shots = e.shots.flatMap(([x, y, a, , q]) => {
      const t = q + dt, nx = x + Math.cos(t * 2.6 + a) * K.sway * 1.6 * dt, ny = y - K.sink * dt; if (t > K.life) return [];
      if (s.safe <= 0 && s.dashT <= 0 && !s.wet && apart(s, nx, ny) < K.r) { if (s.lint.length < CLING.most) s.lint = [...s.lint, CLING.secs]; else s.lint = [CLING.secs, ...s.lint.slice(1)]; emit('cling', s.x, s.y + 0.6, undefined, s.lint.length); return []; }
      return [[nx, ny, a, 0, t]];
    });
    if (!e.alive) return false; e.cart = (e.cart ?? 0) + dt; const was = e.x; e.x = sp.x + Math.sin(e.cart * K.pace + i) * sp.range; e.y = sp.y + 0.3 * Math.sin(e.cart * 1.9 + i); e.vx = e.x < was ? -1 : 1;
    const T = sp.every ?? K.every, c = (e.clock ?? 0) + (near < K.see ? dt : 0); if (c >= T) { e.clock = 0; if ((e.shots?.length ?? 0) < 3) { e.shots = [...(e.shots ?? []), [e.x, e.y - 0.1, e.cart, 0, 0]]; emit('fluff', e.x, e.y); } } else e.clock = c;
    return meet(s, e, 0.78, 0.95, emit);
  }
  if (sp.kind === 'toot') {
    const K = TOOT, T = sp.every ?? K.every, w = sp.way ?? -1;
    if (e.roam && (!e.alive || (e.x - sp.x) * w >= sp.range)) { if (e.alive && near < 14) emit('toot-gone', e.x, e.y); e.roam = 0; e.clock = 0; e.alive = true; }
    if (!e.roam) { e.x = sp.x; e.y = sp.y; e.vx = w; const c = (e.clock ?? (sp.phase ?? 0.5) * T) + dt, ahead = (s.x - sp.x) * w; if (c < T) { e.clock = c; return false; } if (ahead > -0.8 && ahead < K.near && Math.abs(s.y - sp.y) < 2.5) return false; e.roam = dt; emit('toot', e.x, e.y); return false; }
    e.roam += dt; e.x += w * K.speed * dt; return meet(s, e, K.wide, K.tall, emit);
  }
  const K = LOTUS, T = sp.every ?? K.every, d = sp.down ? -1 : 1;
  if (e.shots?.length) { let hit = false; e.shots = e.shots.flatMap(([x, y, vx, vy, q]) => { const t = q + dt, k = Math.max(0.35, 1 - t / K.life * 0.65), nx = x + vx * k * dt, ny = y + vy * k * dt; if (t > K.life) return []; if (apart(s, nx, ny) < K.r) { if (s.dashT > 0) return []; hit = true; return []; } return [[nx, ny, vx, vy, t]]; }); if (hit) return true; }
  if (!e.alive) return false; const was = e.clock ?? (sp.phase ?? 0) * T; let c = was + (near < 14 ? dt : 0);
  if (was < T - K.open && c >= T - K.open) emit('lotus-open', e.x, e.y); if (c >= T) { c = 0; e.shots = [...(e.shots ?? []), ...K.fan.map(a => [e.x, e.y + d * 0.55, Math.sin(a) * K.speed, d * Math.cos(a) * K.speed, 0])]; emit('lotus', e.x, e.y + d * 0.5); } e.clock = c;
  const y0 = d > 0 ? e.y : e.y - K.tall; if (near > K.wide || s.y > y0 + K.tall || s.y + HERO.h < y0) return false; if (s.dashT > 0) { e.alive = false; e.clock = 0; s.canDash = true; emit('stomp', e.x, e.y); return false; } return true;
}
/** He has been set down at a post: nothing is in the air, and everybody is at home. */
export function calmVisitor(e: Enemy, sp: Spawn) { if (!isVisitor(sp)) return; e.shots = undefined; e.roam = e.cart = 0; e.clock = sp.kind === 'puffer' ? 0 : undefined; if (sp.kind === 'toot') e.alive = true; if (e.alive) { e.x = sp.x; e.y = sp.y; } }
/** For the test player. */
export const visitorKey = (s: State) => s.lint.map(t => Math.ceil(t)).join('') + level.spawns.map((sp, i) => { const e = s.enemies[i]; if (!isVisitor(sp) || Math.abs(e.x - s.x) > 13 && Math.abs(sp.x - s.x) > 13) return ''; return `${Math.round(e.x * 2)}${e.alive ? '' : 'x'}${Math.round((e.clock ?? 0) * 4)}${e.roam ? 'r' : ''}${e.shots?.map(q => Math.round(q[0]) + '.' + Math.round(q[1])).join(',') ?? ''}`; }).join('|');
