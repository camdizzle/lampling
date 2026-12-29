/** What lives in World 6, where the first snow was kept. (x, y) is where a thing stands or hangs, unless told otherwise. World 5's creatures (sim-airy.ts) work here too.
 *   seal     keeps a spiny ball in the air, `over` high, up and down once in `every` seconds, and shuffles `range` to each side. Under the ball there is room when it is high.
 *   mole     walks `range` to each side. Somebody on its level gets a block of snow, thrown flat along the ground.
 *   bowler   stands still and sends spiny balls rolling after him, one in `every` seconds. Nobody lands on those; a dash breaks them.
 *   shy      a ghost of drifted snow. It comes after him while he looks the other way and covers its eyes when he turns round; never further than `range` from its place, and nothing puts it out.
 *   slab     a block of old ice, `range` half its width, with its foot at y. When he is on its level it shoots `over` units to the side it looks to (`way`), rests, and goes back. With `every` it goes by the clock.
 *   jet      an engine's mouth: a flame `over` long, to the side (`way`) or `down`, for a part of every `every` seconds.
 * shy, slab and jet cannot be put out. */
import { level, type Spawn } from './level';
import { HERO, clamp, type Emit } from './sim-base';
import { apart, floorBelow } from './sim-airy';
import type { Enemy, State } from './sim';

export const SEAL = { every: 2.6, over: 3.6, low: 1.45, r: 0.42, walk: 0.8 };
export const MOLE = { speed: 1.9, see: 9.5, rest: 1.7, lift: 0.55, shot: 8.6, life: 1.7, r: 0.4 };
export const BOWL = { every: 2.9, wind: 0.6, speed: 4.4, g: 20, life: 5, r: 0.42, most: 2 };
export const SHY = { speed: 3.5, acc: 5, home: 1.8, r: 0.52, near: 11 };
export const SLAB = { see: 2.3, warn: 0.32, acc: 46, top: 15, lie: 0.55, back: 3.6, tall: 2.1 };
export const JET = { every: 3, on: 0.42, over: 4, warn: 0.5, r: 0.42 };
const KINDS = ['seal', 'mole', 'bowler', 'shy', 'slab', 'jet'];
/** Whether sim.ts hands this creature over to `stepCold`. */
export const isColdKind = (p: Spawn) => KINDS.includes(p.kind);
export const isColdFixture = (p: Spawn) => p.kind === 'shy' || p.kind === 'slab' || p.kind === 'jet';
const turn = (t: number, every: number, phase = 0) => { const q = t / every + phase; return q - Math.floor(q); };

/** Where a seal's ball is above the floor it stands on. */
export const sealBall = (p: Spawn, t: number) => SEAL.low + (p.over ?? SEAL.over) * (0.5 - 0.5 * Math.cos(2 * Math.PI * turn(t, p.every ?? SEAL.every, p.phase)));
/** How long an engine's flame is just now, 0 to 1, and how near the next one is. */
export function jetAt(p: Spawn, t: number): [long: number, warn: number] { const T = p.every ?? JET.every, k = turn(t, T, p.phase) * T, on = JET.on * T; return k < on ? [Math.min(1, k / 0.12, (on - k) / 0.12), 0] : [0, clamp((k - T + JET.warn) / JET.warn, 0, 1)]; }

const bounce = (s: State) => { s.vy = s.prevJump ? 15.5 : 10.5; s.jumping = false; s.grounded = false; s.canDash = true; s.dashCool = 0; };
/** He meets somebody who can be landed on and dashed through. */
function meets(s: State, e: Enemy, emit: Emit, wide = 0.75, tall = 0.95): boolean {
  const dx = Math.abs(s.x - e.x), dy = s.y - e.y; if (dx > wide || dy > tall || dy < -HERO.h) return false; const landed = s.dashT <= 0 && s.vy < 0 && dy > 0.3;
  if (landed || s.dashT > 0) { e.alive = false; e.clock = 0; s.canDash = true; if (landed) bounce(s); emit('stomp', e.x, e.y, undefined, landed ? ++s.chain : undefined); return false; } return !s.chain || s.vy <= 0 || dy < 0.3;
}
/** Whether a thing in flight is in something solid. */
const inWall = (s: State, x: number, y: number) => level.solids.some((o, i) => (o.kind === 'ground' || (o.kind === 'frost' || o.kind === 'bramble') && !s.brambles[i]) && x > o.x && x < o.x + o.w && y > o.y && y < o.y + o.h - 0.02);

export function stepCold(s: State, e: Enemy, sp: Spawn, _i: number, dt: number, emit: Emit): boolean {
  if (Math.abs(sp.x - s.x) > 30 + (sp.kind === 'shy' || sp.kind === 'slab' ? sp.range : 0) || s.won) return false;
  if (sp.kind === 'jet') {
    const [k, soon] = jetAt(sp, s.t), [was, before] = jetAt(sp, s.t - dt); if (k > 0 && was <= 0 && Math.abs(sp.x - s.x) < 20) emit('jet', sp.x, sp.y); if (soon > 0 && before <= 0 && Math.abs(sp.x - s.x) < 14) emit('jet-soon', sp.x, sp.y); if (k < 0.6) return false; const l = (sp.over ?? JET.over) * k, r = JET.r, hw = HERO.w / 2 - 0.08;
    return sp.down ? Math.abs(s.x - sp.x) < r + hw && s.y < sp.y && s.y + HERO.h > sp.y - l : (s.x - sp.x) * (sp.way ?? -1) > -hw && (s.x - sp.x) * (sp.way ?? -1) < l + hw && s.y < sp.y + r - 0.08 && s.y + HERO.h > sp.y - r + 0.08;
  }
  if (sp.kind === 'slab') return slab(s, e, sp, dt, emit);
  if (sp.kind === 'shy') return shy(s, e, sp, dt, emit);
  const near = Math.abs(s.x - e.x); e.clock = (e.clock ?? 0) + dt;
  if (sp.kind === 'seal') {
    if (!e.alive) return false; if (sp.range) { const px = e.x; e.x = sp.x + Math.sin(s.t * SEAL.walk) * sp.range; e.vx = e.x > px ? 1 : -1; } else e.vx = s.x < e.x ? -1 : 1;
    const y = sp.y + sealBall(sp, s.t); if (apart(s, e.x, y) < SEAL.r - 0.05) { if (s.dashT <= 0) return true; } return meets(s, e, emit, 0.7, 0.95);
  }
  if (sp.kind === 'mole') {
    // `roam`: seconds since it lifted the block, 0 while it has none.
    if (e.shot) { const [x, y, v, , q] = e.shot, n = [x + v * dt, y, v, 0, q + dt]; e.shot = q > MOLE.life || inWall(s, n[0] + Math.sign(v) * 0.3, y) ? undefined : n; if (!e.shot) emit('snow-pop', x, y); else if (apart(s, n[0], y) < MOLE.r) { e.shot = undefined; emit('snow-pop', x, y); if (s.dashT <= 0) return true; } }
    if (!e.alive) return false;
    if (e.roam) { e.roam += dt; e.vx = s.x < e.x ? -1 : 1; if (e.roam > MOLE.lift) { e.roam = 0; e.clock = 0; e.shot = [e.x + e.vx * 0.5, e.y + 0.5, e.vx * MOLE.shot, 0, 0]; emit('heave', e.x, e.y); } }
    else { e.x += e.vx * MOLE.speed * dt; if (e.x < sp.x - sp.range) e.vx = 1; else if (e.x > sp.x + sp.range) e.vx = -1; if (e.clock > MOLE.rest && !e.shot && near < MOLE.see && near > 2 && Math.abs(s.y - e.y) < 2.4 && s.safe <= 0) { e.roam = dt; emit('lift', e.x, e.y); } }
    return meets(s, e, emit);
  }
  if (sp.kind === 'bowler') {
    if (e.shots?.length) { const keep: number[][] = []; let hit = false; for (const [x, y, vx, vy, q] of e.shots) {
      const n = [x + vx * dt, y + vy * dt, vx, vy - BOWL.g * dt, q + dt], top = floorBelow(n[0], y) + BOWL.r; if (n[1] <= top && y >= top - 0.4) { n[1] = top; n[3] = 0; } if (q > BOWL.life || n[1] < -30 || inWall(s, n[0] + Math.sign(vx) * BOWL.r, n[1] + 0.05)) { emit('snow-pop', x, y); continue; }
      if (apart(s, n[0], n[1]) < BOWL.r - 0.05) { if (s.dashT > 0) { s.canDash = true; emit('snow-pop', x, y); continue; } hit = true; } keep.push(n); } e.shots = keep; if (hit) return true; }
    if (!e.alive) return false; const T = sp.every ?? BOWL.every; e.vx = s.x < e.x ? -1 : 1; if (near > 14 || Math.abs(s.y - e.y) > 7 || (e.shots?.length ?? 0) >= BOWL.most) e.clock = Math.min(e.clock, T - BOWL.wind - 0.2); else if (e.clock >= T) { e.clock = 0; e.shots = [...(e.shots ?? []), [e.x + e.vx * 0.5, e.y + 1.1, e.vx * BOWL.speed, 2.5, 0]]; emit('bowl', e.x, e.y); } else if (e.clock >= T - BOWL.wind && e.clock - dt < T - BOWL.wind) emit('bowl-soon', e.x, e.y); return meets(s, e, emit);
  }
  return false;
}
/** `roam`: 1 while it is on its way, `held`: how far its hands are over its eyes. `vx`, `vy`: how fast it drifts. */
function shy(s: State, e: Enemy, sp: Spawn, dt: number, emit: Emit) {
  const dx = s.x - e.x, dy = s.y + 0.35 - e.y, l = Math.hypot(dx, dy) || 1, his = Math.abs(s.x - sp.x) < sp.range + 1 && l < SHY.near, seen = his && s.face === (dx < 0 ? 1 : -1); let gx = 0, gy = 0;
  if (his && !seen && s.safe <= 0) { if (!e.roam) emit('shy-off', e.x, e.y); e.roam = 1; const v = SHY.speed * (s.gentle ? 0.75 : 1); gx = (dx / l) * v; gy = (dy / l) * v; } else { if (e.roam && seen) emit('shy-stop', e.x, e.y); e.roam = 0; if (!his || s.safe > 0) { const a = sp.x - e.x, b = sp.y + 0.3 * Math.sin(s.t + sp.x) - e.y, d = Math.hypot(a, b); if (d > 0.05) { const v = Math.min(SHY.home, d * 2); gx = (a / d) * v; gy = (b / d) * v; } } }
  const k = (seen ? 14 : SHY.acc) * dt; e.vx += clamp(gx - e.vx, -k, k); e.vy += clamp(gy - e.vy, -k, k); e.x = clamp(e.x + e.vx * dt, sp.x - sp.range, sp.x + sp.range); e.y += e.vy * dt; e.held = clamp((e.held ?? 0) + (seen ? 6 : -4) * dt, 0, 1); return apart(s, e.x, e.y) < SHY.r - 0.08;
}
/** `e.clock` counts from when it sets off, below 0 while it shakes; `e.roam` 1 on its way, 2 at rest at the far end, 3 going back. */
function slab(s: State, e: Enemy, sp: Spawn, dt: number, emit: Emit) {
  const w = sp.way ?? -1, far = sp.over ?? 6, end = sp.x + w * far, K = SLAB;
  if (!e.roam) { e.x = sp.x; const d = (s.x - sp.x) * w, by = sp.every ? turn(s.t, sp.every, sp.phase) * sp.every < dt : d > 0 && d < far + sp.range + 1 && s.y > sp.y - 0.6 && s.y < sp.y + K.see; if (by) { e.roam = 1; e.clock = -K.warn; e.vy = 0; emit('slab-shake', sp.x, sp.y); } }
  else if (e.roam === 1) { e.clock = (e.clock ?? 0) + dt; if (e.clock > 0) { if (e.clock <= dt) emit('slab-off', sp.x, sp.y); e.vy = Math.min(K.top, e.vy + K.acc * dt) * 1; e.x += w * e.vy * dt; if ((end - e.x) * w <= 0) { e.x = end; e.roam = 2; e.clock = 0; emit('slab-hit', end, sp.y); } } }
  else if (e.roam === 2) { if ((e.clock = (e.clock ?? 0) + dt) > K.lie) e.roam = 3; } else { e.x -= w * K.back * dt; if ((e.x - sp.x) * w <= 0) { e.x = sp.x; e.roam = 0; } }
  return Math.abs(s.x - e.x) < sp.range + HERO.w / 2 - 0.1 && s.y + HERO.h > sp.y + 0.08 && s.y < sp.y + K.tall - 0.12;
}
/** He has been set down at a post: everybody is back in his place. */
export function calmCold(e: Enemy, sp: Spawn) { if (!isColdKind(sp)) return; e.shot = e.shots = undefined; e.clock = e.roam = e.vy = e.held = 0; if (e.alive) { e.x = sp.x; e.y = sp.y; e.vx = -1; } }
/** For the test player: what those near him are about. */
export const coldKey = (s: State) => level.spawns.map((sp, i) => { const e = s.enemies[i]; if (!isColdKind(sp) || sp.kind === 'jet' || Math.abs(e.x - s.x) > 14 && Math.abs(sp.x - s.x) > 14) return ''; return `${Math.round(e.x * 2)},${Math.round(e.y * 2)},${sp.kind === 'seal' ? '' : Math.round((e.clock ?? 0) * 5)}${e.alive ? '' : 'x'}${e.roam ? 'r' : ''}${e.shot ? Math.round(e.shot[0]) : ''}${e.shots?.map(q => Math.round(q[0])).join('.') ?? ''}`; }).join('|');
/** Whether something goes by the clock near him. */
export const coldClock = (s: State) => level.spawns.some(sp => (sp.kind === 'jet' || sp.kind === 'seal' || sp.kind === 'slab' && sp.every) && Math.abs(sp.x - s.x) < 14);
