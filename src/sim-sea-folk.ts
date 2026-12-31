/** Three more that have got into World 3's sea and its cupboards. (x, y) is where a thing stands or hangs, unless told otherwise.
 *   gamp    an old black umbrella that has gone under. It comes after him, but only in water, and only in lunges: it opens to steer, shuts, shoots off slantwise towards him, and sinks until it has got its breath back. Never further than `range` to the side of its place, nor than `over` (3) up and down. Under water nobody can land on it; a dash puts it out, and so does whoever comes down on it out of the air.
 *   bag     a carpet bag that has never been full. y is the height of its water: it is there while the sea stands so high. It follows him under the surface, `range` to each side of x. When he is over it, it swells, waits a moment, and leaps up to `over` (2.4) above the water with its mouth open. Whoever is in its mouth is carried back to the last post, as by the long row, and so is whoever swims into it. Nothing puts it out.
 *   alarm   an alarm clock on two feet. It walks `range` to each side. Landed on, it stands still, rings for `ALARM.fuse` seconds and goes off: that hurts him, puts out everybody near and tears brambles. While it rings he can push it along by walking into it, and a dash knocks it far away. A dash sets a quiet one ringing too.
 *           With `every` it lives in a cuckoo clock whose door is at (x, y): so often one is thrown out to the side `way`, falls to the floor, walks on that way, no further than `range`, and rings by itself after `ALARM.tired`. There is never more than one of it at a time.
 *
 * FOR DRAWING: gampOf(e) (how far shut, which way), bagOf(e, sp) (mouth, swelling), ringing(e), blast(e), indoors(e). */
import { level, type Spawn } from './level';
import { HERO, clamp, type Emit } from './sim-base';
import { bowlOver } from './sim-kit';
import type { Enemy, State } from './sim';

export const GAMP = { see: 9.5, sink: 1.15, rest: 1.15, aim: 0.34, lunge: 0.62, speed: 6.2, wide: 0.52, over: 3, under: 0.75 };
export const BAG = { speed: 4.3, acc: 9, deep: 1.25, over: 2.4, aim: 0.62, air: 1.25, rest: 1.9, r: 0.72, swim: 2.7, reach: 6 };
export const ALARM = { speed: 1.6, wide: 0.7, tall: 0.95, fuse: 2.3, blast: 2.1, bang: 0.32, push: 5.5, knock: 13, brake: 11, tired: 6.5, out: [3, 5.2], g: 24, every: 6, hear: 15 };
const KINDS = ['gamp', 'bag', 'alarm'];
/** Whether sim.ts hands this creature over to `stepSeaFolk`. */
export const isSeaFolk = (p: Spawn) => KINDS.includes(p.kind);
/** How far a point is from the box he fills, which is a little smaller than he is. */
const apart = (s: State, x: number, y: number) => Math.hypot(Math.max(0, Math.abs(s.x - x) - HERO.w / 2 + 0.08), Math.max(0, y - s.y - HERO.h + 0.08, s.y + 0.08 - y));

/** The top of the water a point lies in, or null. */
export function waterOver(s: State, x: number, y: number): number | null {
  let top: number | null = null; const h = s.noon?.tide?.h; if (h !== undefined && y < h) top = h;
  for (const w of level.waters) if (x > w.x && x < w.x + w.w && y > w.y - 0.5 && y < w.y + w.h && (w.wake === undefined || s.glow[w.wake] > 0)) top = Math.max(top ?? -99, w.y + w.h); return top;
}
const firm = (o: { kind: string; wake?: number }) => (o.kind === 'ground' || o.kind === 'leaf') && o.wake === undefined;
/** The floor under a point, or -99. */
const floorAt = (x: number, y: number) => { let top = -99; for (const o of level.solids) if (firm(o) && x > o.x - 0.1 && x < o.x + o.w + 0.1 && o.y + o.h <= y + 0.35) top = Math.max(top, o.y + o.h); return top; };
const wall = (s: State, x: number, y: number) => level.solids.some((o, i) => (o.kind === 'ground' && o.wake === undefined || o.kind === 'bramble' && !s.brambles[i]) && x > o.x && x < o.x + o.w && y + 0.45 > o.y && y + 0.4 < o.y + o.h);

/** An umbrella: how far it is shut, 0 to 1, and the way it points, in radians from straight up. `roam`: seconds of its lunge; `clock`: seconds since the last one. */
export function gampOf(e: Enemy): [shut: number, lean: number] { const c = e.clock ?? 0, r = e.roam; if (r > 0) return [clamp(1 - (r - GAMP.lunge * 0.7) / 0.18, 0, 1), Math.atan2(e.aim?.[0] ?? 0, e.aim?.[1] ?? 1)]; const k = clamp((c - GAMP.rest) / GAMP.aim, 0, 1); return [k * 0.55, k * Math.atan2(e.aim?.[0] ?? 0, e.aim?.[1] ?? 1)]; }
function gamp(s: State, e: Enemy, sp: Spawn, dt: number, emit: Emit): boolean {
  const G = GAMP, over = sp.over ?? G.over; if (!e.alive) return false; e.clock ??= 0;
  const top = waterOver(s, e.x, e.y + 0.4) ?? -99, dx = s.x - e.x, dy = s.y - e.y, sees = s.wet && Math.hypot(dx, dy) < G.see && Math.abs(s.x - sp.x) < sp.range + 2.5 && s.safe <= 0;
  // Left on dry ground it lies there and does nothing.
  if (top < -90) { e.roam = 0; e.clock = 0; e.vx = 0; const f = floorAt(e.x, e.y); e.y = Math.max(f, e.y - 3 * dt); return false; }
  let x = e.x, y = e.y;
  if (e.roam > 0) { e.roam += dt; const v = G.speed * (s.gentle ? 0.75 : 1) * Math.pow(1 - Math.min(1, e.roam / G.lunge), 0.6), [ax, ay] = e.aim!; x += ax * v * dt; y += ay * v * dt; if (e.roam > G.lunge) { e.roam = 0; e.clock = 0; } }
  else {
    const was = e.clock; e.clock += dt; const lying = y <= sp.y - over + 0.02; if (!lying && (sees || y > sp.y)) y -= G.sink * dt * (e.clock > G.rest ? 0.3 : 1); if (e.clock < G.rest) e.vx = 0;
    if (e.clock >= G.rest) {
      // It makes up its mind a moment before it goes, and keeps to it. Whoever is below it is left to its sinking.
      if (was < G.rest || !e.aim) { if (!sees) { e.clock = G.rest - 0.01; const home = sp.x - x; if (Math.abs(home) > 0.3) x += Math.sign(home) * 0.9 * dt; if (y < sp.y - 0.1) y += 0.8 * dt; } else { const up = dy > -0.6; e.aim = up ? [Math.sign(dx || 1) * 0.72, 0.7] : [Math.sign(dx || 1) * 0.98, -0.2]; e.vx = Math.sign(dx || 1); } }
      else if (e.clock > G.rest + G.aim) { e.roam = dt; emit('gamp-lunge', e.x, e.y); }
    }
  }
  x = clamp(x, sp.x - sp.range, sp.x + sp.range); y = clamp(y, sp.y - over, Math.min(sp.y + over, top - G.under)); if (!wall(s, x, y)) { e.x = x; e.y = Math.max(y, floorAt(x, y + 0.2)); } else if (!wall(s, e.x, y)) e.y = Math.max(y, floorAt(e.x, y + 0.2));
  const hx = Math.abs(s.x - e.x), hy = s.y - e.y; if (s.won || hx > G.wide || hy > 0.85 || hy < -HERO.h + 0.12) return false;
  if (s.dashT > 0) { e.alive = false; s.canDash = true; emit('stomp', e.x, e.y); return false; }
  if (s.vy < 0 && hy > 0.3 && !s.wet) { e.alive = false; s.canDash = true; s.vy = s.prevJump ? 15.5 : 10.5; s.jumping = s.grounded = false; s.dashCool = 0; emit('stomp', e.x, e.y, undefined, ++s.chain); return false; }
  return true;
}

/** Whether the sea stands where the bag hunts. */
export const bagLive = (s: State, sp: Spawn) => { const h = s.noon?.tide?.h; return h === undefined || Math.abs(h - sp.y) < 0.7; };
/** `held` 0: it follows him; 1: it swells; 2: it leaps; 3: it has had enough for a moment. `clock`: seconds of that. Returns how wide its mouth is, 0 to 1, how much it swells, and how far it is through its leap. */
export function bagOf(e: Enemy): { mouth: number; swell: number; leap: number } { const c = e.clock ?? 0, m = e.held ?? 0; return { mouth: m === 2 ? clamp(c / 0.16, 0, 1) * clamp((BAG.air * 0.72 - c) / 0.14, 0, 1) : m === 1 ? 0.12 * c / BAG.aim : 0, swell: m === 1 ? clamp(c / BAG.aim, 0, 1) : 0, leap: m === 2 ? clamp(c / BAG.air, 0, 1) : 0 }; }
function bag(s: State, e: Enemy, sp: Spawn, dt: number, emit: Emit): boolean {
  const B = BAG, over = sp.over ?? B.over, live = bagLive(s, sp), slow = s.gentle ? 0.75 : 1; e.clock = (e.clock ?? 0) + dt; e.held ??= 0;
  if (!live) { e.held = 0; e.clock = 0; e.vx = 0; e.y += (sp.y - 5 - e.y) * Math.min(1, 1.5 * dt); return false; }
  const near = Math.abs(s.x - sp.x) < sp.range + 1.5 && s.y < sp.y + B.reach && s.y > sp.y - 9 && s.safe <= 0 && s.stun <= 0, dx = s.x - e.x, want = near && s.wet ? clamp(s.y + 0.2, sp.y - 7, sp.y - 0.8) : sp.y - B.deep;
  if (e.held === 0 || e.held === 3) {
    const to = near ? s.x : sp.x + Math.sin(s.t * 0.4 + sp.x) * sp.range * 0.6, v = clamp((to - e.x) * 2.4, -1, 1) * (s.wet ? B.swim : B.speed) * slow; e.vx += clamp(v - e.vx, -B.acc * dt, B.acc * dt); e.y += clamp(want - e.y, -2.6 * dt, 2.6 * dt);
    if (e.held === 3 && e.clock > B.rest) { e.held = 0; e.clock = 0; }
    if (e.held === 0 && near && !s.wet && Math.abs(dx) < 1.25 && e.clock > 0.4) { e.held = 1; e.clock = 0; emit('bag-swell', e.x, sp.y); }
  } else if (e.held === 1) { e.vx *= Math.exp(-7 * dt); if (e.clock > B.aim * (s.gentle ? 1.3 : 1)) { e.held = 2; e.clock = 0; e.vx = clamp(dx * 0.8, -1.6, 1.6); emit('bag-leap', e.x, sp.y); } }
  else { const u = e.clock / B.air; e.y = sp.y - B.deep + (over + B.deep) * 4 * u * (1 - u); if (u >= 1) { e.held = 3; e.clock = 0; emit('bag-back', e.x, sp.y); } }
  e.x = clamp(e.x + e.vx * dt, sp.x - sp.range, sp.x + sp.range);
  // In its leap only the open mouth takes him: what comes down again is a bag that is shut.
  const bites = e.held === 2 ? bagOf(e).mouth > 0.5 : s.wet; if (s.won || !bites || s.safe > 0 || apart(s, e.x, e.y + 0.35) > B.r) return false; e.held = 3; e.clock = -1.2; emit('bag-gulp', e.x, e.y); return true;
}

/** An alarm clock: `down` seconds it has been ringing, `held` 1 while it is indoors, `stood` seconds since it went off, `roam` seconds it has been out. */
export const ringing = (e: Enemy) => (e.down ? clamp(e.down / ALARM.fuse, 0, 1) : 0);
export const indoors = (e: Enemy, sp: Spawn) => !!sp.every && !!e.held;
/** How far its bang has got, 0 to 1, or -1 where there is none. */
export const blast = (e: Enemy) => (e.stood && e.stood < 0.5 ? e.stood / 0.5 : -1);
function alarm(s: State, e: Enemy, sp: Spawn, dt: number, emit: Emit): boolean {
  const A = ALARM, T = sp.every, w = sp.way ?? -1; if (e.stood) e.stood += dt;
  // Its flower is awake: the cuckoo has gone to bed.
  if (sp.wake !== undefined && s.blooms[sp.wake]) { if (T) { e.held = 1; e.down = 0; } return false; }
  if (T) {
    if (e.clock === undefined) { e.held = 1; e.clock = (sp.phase ?? 0.6) * T; e.alive = true; }
    if (!e.alive && !e.held) { e.held = 1; e.clock = 0; }
    if (e.held) { e.x = sp.x; e.y = sp.y; e.vx = w; e.down = 0; if (e.stood && e.stood < 0.5) return false; if (Math.abs(s.x - sp.x) < A.hear + sp.range) e.clock += dt; if (e.clock > T) { Object.assign(e, { held: 0, clock: 0, alive: true, roam: dt, vx: w * A.out[0], vy: A.out[1], stood: 0 }); emit('alarm-toss', e.x, e.y); } return false; }
  }
  if (!e.alive) return false; const bang = () => {
    const y = e.y + 0.45; e.alive = false; e.down = 0; e.stood = dt; emit('alarm-bang', e.x, y); bowlOver(s, e.x, y, A.blast - 0.35, A.blast - 0.3, Math.sign(e.x - s.x) || 1, emit, 0);
    level.solids.forEach((o, i) => { if (o.kind === 'bramble' && !s.brambles[i] && Math.hypot(Math.max(0, o.x - e.x, e.x - o.x - o.w), Math.max(0, o.y - y, y - o.y - o.h)) < A.blast) { s.brambles[i] = true; emit('burst', o.x + o.w / 2, o.y + o.h / 2, i); } });
    return s.dashT <= 0 && !s.won && apart(s, e.x, y) < A.blast - 0.25;
  };
  const floor = floorAt(e.x, e.y + 0.1), air = e.y > floor + 0.02; if (e.roam) e.roam += dt;
  if (air || e.vy > 0) { e.vy -= A.g * dt; e.y += e.vy * dt; if (e.vy <= 0 && e.y <= floor) { e.y = floor; e.vy = 0; if (T && !e.down) e.vx = w; } if (e.y < level.floor - 1) { e.alive = false; e.stood = 9; return false; } if (T && !e.down) { e.x += e.vx * dt; } }
  if (e.down) {
    e.down += dt; const nx = e.x + e.vx * dt; if (wall(s, nx + Math.sign(e.vx) * 0.3, e.y)) e.vx *= -0.5; else e.x = nx; if (!air) e.vx -= Math.sign(e.vx) * Math.min(Math.abs(e.vx), A.brake * dt); if (e.down > A.fuse * (s.gentle ? 1.25 : 1)) return bang();
  } else if (!air) {
    const v = Math.sign(e.vx || -1); e.vx = v; const nx = e.x + v * A.speed * dt, turn = wall(s, nx + v * 0.35, e.y) || floorAt(nx + v * 0.3, e.y) < e.y - 0.4 || (nx - sp.x) * v > sp.range; if (turn) e.vx = -v; else e.x = nx;
    if (T && e.roam > A.tired) { e.down = dt; e.vx = 0; emit('alarm-ring', e.x, e.y); }
  }
  const dx = Math.abs(s.x - e.x), dy = s.y - e.y; if (s.won || dx > A.wide || dy > A.tall || dy < -HERO.h) return false; const dir = Math.sign(e.x - s.x) || s.face;
  if (s.dashT > 0) { if (!e.down) { e.down = dt; emit('alarm-ring', e.x, e.y); } if (Math.abs(e.vx) < A.knock * 0.8) emit('alarm-knock', e.x, e.y); e.vx = s.dashDir * A.knock; s.canDash = true; return false; }
  if (s.vy < 0 && dy > 0.3) { s.vy = s.prevJump ? 15.5 : 10.5; s.jumping = s.grounded = false; s.canDash = true; s.dashCool = 0; s.chain++; if (!e.down) { e.down = dt; e.vx = 0; emit('alarm-ring', e.x, e.y); } else emit('alarm-knock', e.x, e.y); return false; }
  if (e.down) { if (e.down > 0.25 && Math.abs(s.vx) > 1 && Math.sign(s.vx) === dir) e.vx = dir * Math.max(A.push, Math.abs(s.vx) + 1.5, e.vx * dir); return false; }
  return !s.chain || s.vy <= 0 || dy < 0.3;
}

/** One step of creature `i`, after he has moved. 'hurt': it bruises him; 'gulp': it has him, and he is carried back to his post. */
export function stepSeaFolk(s: State, e: Enemy, sp: Spawn, dt: number, emit: Emit): 'hurt' | 'gulp' | null {
  if (Math.abs(sp.x - s.x) > 30 + (sp.kind === 'gamp' ? 0 : sp.range)) return null; if (sp.kind === 'bag') return bag(s, e, sp, dt, emit) ? 'gulp' : null; return (sp.kind === 'gamp' ? gamp : alarm)(s, e, sp, dt, emit) ? 'hurt' : null;
}
/** He has been set down at a post: everybody goes home. */
export function calmSeaFolk(e: Enemy, sp: Spawn) {
  if (!isSeaFolk(sp)) return; Object.assign(e, { roam: 0, down: 0, held: 0, vy: 0, stood: 0, aim: undefined }); if (sp.kind === 'alarm' && sp.every) { e.clock = undefined; e.alive = true; } else e.clock = 0; if (e.alive) { e.x = sp.x; e.y = sp.kind === 'bag' ? sp.y - BAG.deep : sp.y; e.vx = -1; }
}
/** For the test player. */
export const seaFolkKey = (s: State) => level.spawns.map((sp, i) => { const e = s.enemies[i]; if (!isSeaFolk(sp) || Math.abs(e.x - s.x) > 13 && Math.abs(sp.x - s.x) > 13 || sp.kind === 'bag' && !bagLive(s, sp)) return ''; return `${Math.round(e.x * 2)},${Math.round(e.y * 2)},${Math.round((sp.kind === 'bag' && !e.held ? Math.min(e.clock ?? 0, 0.5) : e.clock ?? 0) * 5)}${e.alive ? '' : 'x'}${e.held ?? ''}${e.roam ? 'r' : ''}${e.down ? 'd' + Math.round(e.down * 4) : ''}`; }).join('|');
