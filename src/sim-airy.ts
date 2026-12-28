/** What lives in World 5, where the sky hangs out to dry. For whoever writes a level, (x, y) is where a thing stands or hangs, unless told otherwise:
 *   snap     a clothes-peg on a cord. It hops about its stake, takes aim and snaps at him, `range` far. Landed on or dashed into it is giddy for a while and lets him alone.
 *   tosser   stands still and throws soap at him, once in `every` seconds.
 *   burr     walks `range` to each side. Nobody lands on it but somebody in a thimble; a dash does not mind it.
 *   hopper   a folded towel. Comes hopping when he is near, never further than `range` from its place.
 *   thimbler hops on the spot in a thimble. Bumped from below, or dashed into, it falls out, and the thimble is his (sim-thimble.ts).
 *   darner   sits on a small cloud, follows him within `range` of x and drops burrs.
 *   cinder   a paper kite with a burning tail: comes after him between x - range and x + range, and spits sparks. A new one comes after a while.
 *   flail    a light on a turning arm: (x, y) is the middle, `range` the arm, `every` seconds for a turn, below 0 clockwise.
 *   press    an iron plate whose underside hangs at y. When he is below it falls by `over`; with `every` it goes by the clock instead. `range` is half its width.
 *   steam    a scald that leaps `over` high out of the copper, once in `every` seconds; `down`: out of a pipe in the ceiling.
 *   gun      a hole that shoots cotton reels: `way` 1 to the right, -1 to the left, `over` how much they climb per unit, `range` how far they go. They can be landed on.
 * flail, press, steam and the gun itself cannot be put out. */
import { level, type Spawn } from './level';
import { HERO, clamp, ease, type Emit } from './sim-base';
import type { Enemy, State } from './sim';

export const SNAP = { sit: 1.3, aim: 0.55, out: 0.22, hold: 0.25, back: 0.7, giddy: 3.2, see: 9 };
export const TOSS = { every: 2.6, wind: 0.5, vx: 7, vy: 6.5, g: 15, life: 2.2, r: 0.32 };
export const BURR = { speed: 1.5, r: 0.5 };
export const HOP = { see: 5.5, rest: 0.45, vy: 9.5, vx: 3, g: 26 };
export const DARN = { every: 2.7, wind: 0.6, speed: 4.6, walk: 2.1, life: 6.5, most: 3, g: 17 };
export const CINDER = { speed: 2.5, every: 3.2, wind: 0.6, shot: 4.8, life: 2.6, back: 7, r: 0.3 };
export const PRESS = { see: 1.9, warn: 0.28, g: 60, lie: 0.7, up: 3.4, tall: 1.5, every: 3.4 };
export const STEAM = { every: 3, over: 5, air: 1.3, r: 0.42, warn: 0.5 };
export const FLAIL = { r: 0.36, every: 3.6 };
export const GUN = { every: 3, speed: 6.5, r: 0.4, warn: 0.45, hear: 22 };
const KINDS = ['snap', 'tosser', 'burr', 'hopper', 'thimbler', 'darner', 'cinder', 'flail', 'press', 'steam', 'gun'];
/** Whether sim.ts hands this creature over to `stepAiry`. */
export const isAiryKind = (p: Spawn) => KINDS.includes(p.kind);
/** The ones that are part of the house: nobody can put them out. */
export const isFixture = (p: Spawn) => p.kind === 'flail' || p.kind === 'press' || p.kind === 'steam' || p.kind === 'gun';
/** How far a point is from the box he fills, a little smaller than he is. */
export const apart = (s: State, x: number, y: number) => Math.hypot(Math.max(0, Math.abs(s.x - x) - HERO.w / 2 + 0.08), Math.max(0, y - s.y - HERO.h + 0.08, s.y + 0.08 - y));
const cycle = (t: number, every: number, phase = 0): [n: number, secs: number] => { const q = t / every + phase, n = Math.floor(q); return [n, (q - n) * every]; };

/** Where a flail's light is. */
export const flailAt = (p: Spawn, t: number): [x: number, y: number] => { const a = 2 * Math.PI * (t / (p.every ?? FLAIL.every) + (p.phase ?? 0)); return [p.x + Math.cos(a) * p.range, p.y + Math.sin(a) * p.range]; };
/** How far out of its hole a scald is, and whether it is there at all. Below 0 seconds left: `warn` tells that it is coming. */
export function steamAt(p: Spawn, t: number): [y: number, out: boolean, warn: number] {
  const T = p.every ?? STEAM.every, [, k] = cycle(t, T, p.phase), u = k / STEAM.air, up = p.over ?? STEAM.over; if (u < 1) return [p.y + (p.down ? -1 : 1) * up * (p.down ? u * u * (1.35 - 0.35 * u) : 4 * u * (1 - u)), true, 0]; return [p.y, false, clamp((k - T + STEAM.warn) / STEAM.warn, 0, 1)];
}
/** A cotton reel: which shot it is, where it is, and whether it is on its way. */
export function reelAt(p: Spawn, t: number): [n: number, x: number, y: number, out: boolean, warn: number] {
  const T = p.every ?? GUN.every, [n, k] = cycle(t, T, p.phase), w = p.way ?? -1, d = k * GUN.speed; return [n, p.x + w * d, p.y + (p.over ?? 0) * d, d < p.range, clamp((k - T + GUN.warn) / GUN.warn, 0, 1)];
}
/** Seconds between two reels must be enough for one to go all its way, or it vanishes on it: levels keep `range` below `every` * GUN.speed. */
export const floorBelow = (x: number, y: number) => { let top = -99; for (const o of level.solids) if ((o.kind === 'ground' || o.kind === 'leaf') && x > o.x - 0.1 && x < o.x + o.w + 0.1 && o.y + o.h <= y + 0.35) top = Math.max(top, o.y + o.h); return top; };

const bounce = (s: State) => { s.vy = s.prevJump ? 15.5 : 10.5; s.jumping = false; s.grounded = false; s.canDash = true; s.dashCool = 0; };
function out(s: State, e: Enemy, emit: Emit, landed: boolean) { e.alive = false; e.clock = 0; s.canDash = true; if (landed) bounce(s); emit('stomp', e.x, e.y, undefined, landed ? ++s.chain : undefined); return false; }
/** He meets somebody. `sharp`: only a thimble may land on it. */
function meets(s: State, e: Enemy, emit: Emit, sharp = false, wide = 0.75, tall = 0.95): boolean | 'landed' | 'dashed' {
  const dx = Math.abs(s.x - e.x), dy = s.y - e.y; if (dx > wide || dy > tall || dy < -HERO.h) return false;
  if (s.dashT > 0) return 'dashed'; if (s.vy < 0 && dy > 0.3 && (!sharp || s.noon?.thimble?.on)) return 'landed';
  return !s.chain || s.vy <= 0 || dy < 0.3;
}
const plain = (s: State, e: Enemy, emit: Emit, sharp = false, wide?: number, tall?: number) => { const m = meets(s, e, emit, sharp, wide, tall); return m === 'landed' || m === 'dashed' ? out(s, e, emit, m === 'landed') : m; };
/** Whether something small that flies through the air hits him; a dash or a landing breaks it (`false` for `alive`). */
function strikes(s: State, x: number, y: number, r: number): 'hit' | 'broken' | null {
  if (apart(s, x, y) >= r) return null; if (s.dashT > 0) return 'broken'; return 'hit';
}

export function stepAiry(s: State, e: Enemy, sp: Spawn, i: number, dt: number, emit: Emit): boolean {
  const far = Math.abs(sp.x - s.x) > 30 + (sp.kind === 'darner' || sp.kind === 'cinder' || sp.kind === 'gun' ? sp.range : 0); if (far || s.won) return false; void i;
  if (sp.kind === 'flail') { [e.x, e.y] = flailAt(sp, s.t); return apart(s, e.x, e.y) < FLAIL.r; }
  if (sp.kind === 'steam') { const [y, up] = steamAt(sp, s.t), was = steamAt(sp, s.t - dt); e.y = y; if (up && !was[1]) emit('scald', sp.x, sp.y); return up && apart(s, sp.x, y) < STEAM.r; }
  if (sp.kind === 'press') return press(s, e, sp, dt, emit);
  if (sp.kind === 'gun') {
    const [n, x, y, flies] = reelAt(sp, s.t), was = reelAt(sp, s.t - dt); if (n !== was[0] && Math.abs(sp.x - s.x) < GUN.hear) emit('reel', sp.x, sp.y); e.vx = sp.way ?? -1; e.x = flies ? x : sp.x; e.y = flies ? y : sp.y;
    if (!flies || e.held === n) return false; const dx = Math.abs(s.x - x), dy = s.y - (y - 0.4); if (dx > 0.7 || dy > 0.95 || dy < -HERO.h) return false;
    if (s.dashT > 0 || s.vy < 0 && dy > 0.3) { e.held = n; const landed = s.dashT <= 0; s.canDash = true; if (landed) bounce(s); emit('reel-out', x, y, undefined, landed ? ++s.chain : undefined); return false; } return !s.chain || s.vy <= 0 || dy < 0.3;
  }
  const near = Math.abs(s.x - e.x), t = (e.clock = (e.clock ?? 0) + dt);
  if (sp.kind === 'snap') {
    // `down`: giddy. `aim`: where it snaps to, seen from its stake.
    const S = SNAP; if (e.down) { e.down = Math.max(0, e.down - dt); e.clock = 0; e.x += (sp.x - e.x) * Math.min(1, dt * 3); e.y = Math.max(sp.y, e.y - 9 * dt); return false; }
    const hop = 0.35 * Math.abs(Math.sin(t * 9)); if (t < S.sit) { e.x = sp.x + 0.7 * Math.sin(s.t * 2.2 + sp.x); e.y = sp.y + hop; if (t + dt >= S.sit && (near > S.see || Math.abs(s.y - sp.y) > 6)) e.clock = 0; e.vx = s.x < sp.x ? -1 : 1; }
    else if (t < S.sit + S.aim) { if (!e.aim) { const a = Math.atan2(Math.max(0.2, s.y + 0.4 - sp.y), s.x - sp.x); e.aim = [Math.cos(a) * sp.range, Math.max(0, Math.sin(a) * sp.range)]; emit('snap-aim', sp.x, sp.y); } e.x += (sp.x - Math.sign(e.aim[0]) * 0.5 - e.x) * Math.min(1, dt * 9); e.y = sp.y; e.vx = Math.sign(e.aim[0]) || 1; }
    else { const a = e.aim ?? [0, 0], u = t - S.sit - S.aim, k = u < S.out ? ease(u / S.out) : u < S.out + S.hold ? 1 : 1 - ease((u - S.out - S.hold) / S.back); if (u - dt < 0) emit('snap', sp.x, sp.y); e.x = sp.x + a[0] * k; e.y = sp.y + a[1] * k; if (u >= S.out + S.hold + S.back) { e.clock = 0; e.aim = undefined; } }
    const m = meets(s, e, emit); if (m === 'landed' || m === 'dashed') { e.down = S.giddy; e.aim = undefined; s.canDash = true; if (m === 'landed') bounce(s); emit('giddy', e.x, e.y); return false; } return m;
  }
  if (sp.kind === 'tosser') {
    if (e.shot) { const [x, y, vx, vy, q] = e.shot, n = [x + vx * dt, y + vy * dt, vx, vy - TOSS.g * dt, q + dt]; e.shot = n[4] > TOSS.life || n[1] < floorBelow(n[0], n[1] + 0.5) + 0.1 ? undefined : n; if (!e.shot) emit('soap-pop', x, y); else { const h = strikes(s, n[0], n[1], TOSS.r); if (h) { e.shot = undefined; emit('soap-pop', x, y); if (h === 'hit') return true; } } }
    if (!e.alive) return false; const T = sp.every ?? TOSS.every; e.vx = s.x < e.x ? -1 : 1; if (near > 13 || Math.abs(s.y - e.y) > 6) e.clock = Math.min(t, T - TOSS.wind - 0.2); else if (t >= T) { e.clock = 0; e.shot = [e.x + e.vx * 0.4, e.y + 1, e.vx * clamp(near / 1.05, 3.5, TOSS.vx), TOSS.vy, 0]; emit('toss', e.x, e.y); } return plain(s, e, emit);
  }
  if (sp.kind === 'burr') { if (!e.alive) return false; e.x += e.vx * BURR.speed * dt; if (e.x < sp.x - sp.range) e.vx = 1; else if (e.x > sp.x + sp.range) e.vx = -1; return plain(s, e, emit, true, 0.65, 0.8); }
  if (sp.kind === 'hopper') {
    if (!e.alive) return false; if (e.vy || e.y > sp.y) { e.vy -= HOP.g * dt; e.y += e.vy * dt; e.x = clamp(e.x + e.vx * HOP.vx * dt, sp.x - sp.range, sp.x + sp.range); if (e.y <= sp.y) { e.y = sp.y; e.vy = 0; e.clock = 0; emit('flop', e.x, e.y); } }
    else if (t > HOP.rest) { if (near < HOP.see && Math.abs(s.y - e.y) < 4) { e.vx = s.x < e.x ? -1 : 1; e.vy = HOP.vy; e.roam = 1; } else e.clock = HOP.rest; } return e.roam ? plain(s, e, emit) : plain(s, e, emit, false, 0.75, 1);
  }
  if (sp.kind === 'thimbler') {
    // Out of its thimble it is gone, until nobody wears that thimble any more.
    if (!e.alive) { const th = s.noon?.thimble; if (th && !th.on && th.lies === undefined && t > 2.5) { e.alive = true; e.clock = 0; } else if (th && (th.on || th.lies !== undefined)) e.clock = 0; return false; }
    const u = (s.t * 1.5 + i * 0.4) % 1; e.x = sp.x + Math.sin(s.t * 0.7 + i) * sp.range; e.y = sp.y + 0.55 * 4 * u * (1 - u); e.vx = s.x < e.x ? -1 : 1; const dx = Math.abs(s.x - e.x), dy = s.y - e.y;
    // (From below: his head reaches the leaf it stands on.)
    if (dx < 0.95 && s.vy > 0 && dy < -0.2 && s.y + HERO.h > sp.y - 0.45 && s.y < sp.y - 0.3 || s.dashT > 0 && dx < 0.8 && Math.abs(dy) < 1) { e.alive = false; e.clock = 0; const th = s.noon?.thimble; if (th) th.lies = [e.x, sp.y, 0]; emit('bumped', e.x, e.y); return false; }
    const m = meets(s, e, emit); if (m === 'landed') { bounce(s); emit('spring', e.x, e.y); return false; } return m === true;
  }
  if (sp.kind === 'darner') {
    if (e.shots?.length) { const keep: number[][] = []; let hit = false; for (const [x, y, vx, vy, q] of e.shots) { let n = [x + vx * dt, y + vy * dt, vx, vy, q + dt]; if (vy) { n[3] = vy - DARN.g * dt; const top = floorBelow(x, y); if (n[3] < 0 && n[1] <= top) n = [n[0], top, s.x < x ? -DARN.walk : DARN.walk, 0, q]; } else if (floorBelow(n[0], n[1]) < n[1] - 0.3) n[3] = -0.1; if (n[4] > DARN.life || n[1] < -30) continue;
        const dx = Math.abs(s.x - n[0]), dy = s.y - n[1]; if (dx < 0.62 && dy < 0.75 && dy > -HERO.h) { if (s.dashT > 0 || s.vy < 0 && dy > 0.2 && s.noon?.thimble?.on) { if (s.dashT <= 0) bounce(s); s.canDash = true; emit('burr-out', n[0], n[1]); continue; } hit = true; } keep.push(n); } e.shots = keep; if (hit) return true; }
    if (!e.alive) return false; const on = s.x > sp.x - sp.range - 4 && s.x < sp.x + sp.range + 4, goal = clamp(s.x + s.vx * 0.25 + 2.2 * Math.sin(s.t * 0.9), sp.x - sp.range, sp.x + sp.range); if (on) { const v = clamp(goal - e.x, -1, 1) * DARN.speed; e.x += v * dt; e.vx = s.x < e.x ? -1 : 1; } e.y = sp.y + 0.35 * Math.sin(s.t * 2);
    if (!on || near > 11) e.clock = Math.min(t, 1); else if (t >= (sp.every ?? DARN.every)) { e.clock = 0; if ((e.shots?.length ?? 0) < DARN.most) { e.shots = [...(e.shots ?? []), [e.x, e.y + 0.6, e.vx * 2.4, 6, 0]]; emit('burr-drop', e.x, e.y); } } return plain(s, e, emit, false, 0.95, 1.1);
  }
  if (sp.kind === 'cinder') {
    if (e.shot) { const [x, y, vx, vy, q] = e.shot, n = [x + vx * dt, y + vy * dt, vx, vy, q + dt]; e.shot = q > CINDER.life ? undefined : n; const h = e.shot && strikes(s, n[0], n[1], CINDER.r); if (h) { e.shot = undefined; emit('soap-pop', x, y); if (h === 'hit') return true; } }
    const x0 = sp.x - sp.range, x1 = sp.x + sp.range, on = s.x > x0 && s.x < x1; if (!e.alive) { if (t > CINDER.back && on) { e.alive = true; e.clock = 0; e.x = s.x - 12; e.y = s.y + 5; e.roam = 1; } return false; }
    if (!on) { if (e.roam && near > 16) e.roam = 0; if (!e.roam) return false; } else if (!e.roam) { e.roam = 1; e.clock = 0; e.x = s.x - 11; e.y = s.y + 5; }
    const gx = s.x - (s.x > e.x ? 3.6 : -3.6), gy = s.y + 2.4 + 0.8 * Math.sin(s.t * 1.7), d = Math.hypot(gx - e.x, gy - e.y) || 1, v = Math.min(CINDER.speed * (1 + Math.max(0, d - 6) * 0.35), d * 1.5); e.x += ((gx - e.x) / d) * v * dt; e.y += ((gy - e.y) / d) * v * dt; e.vx = s.x < e.x ? -1 : 1;
    if (t > CINDER.every) { e.clock = 0; const a = s.x - e.x, b = s.y + 0.5 - e.y, l = Math.hypot(a, b) || 1; if (l < 12 && !e.shot) { e.shot = [e.x, e.y + 0.3, (a / l) * CINDER.shot, (b / l) * CINDER.shot, 0]; emit('spit', e.x, e.y); } } return plain(s, e, emit);
  }
  return false;
}
/** `e.clock` counts from when it lets go, below 0 while it shakes; `e.y` is its underside, `e.roam` 1 on its way down, 2 lying, 3 going up. */
function press(s: State, e: Enemy, sp: Spawn, dt: number, emit: Emit) {
  const w = sp.range, low = sp.y - (sp.over ?? 5); if (!e.roam) { e.y = sp.y; const by = sp.every ? cycle(s.t, sp.every, sp.phase)[1] < dt : Math.abs(s.x - sp.x) < w + PRESS.see && s.y < sp.y && s.y > low - 1.5; if (by) { e.roam = 1; e.clock = -PRESS.warn; e.vy = 0; emit('press-shake', sp.x, sp.y); } }
  else if (e.roam === 1) { e.clock = (e.clock ?? 0) + dt; if (e.clock > 0) { e.vy += PRESS.g * dt; e.y -= e.vy * dt; if (e.y <= low) { e.y = low; e.roam = 2; e.clock = 0; emit('press-down', sp.x, low); } } }
  else if (e.roam === 2) { if ((e.clock = (e.clock ?? 0) + dt) > PRESS.lie) e.roam = 3; } else { e.y = Math.min(sp.y, e.y + PRESS.up * dt); if (e.y >= sp.y) e.roam = 0; }
  return Math.abs(s.x - sp.x) < w + HERO.w / 2 - 0.1 && s.y + HERO.h > e.y + 0.08 && s.y < e.y + PRESS.tall - 0.1;
}
/** He has been set down at a post: nothing that flies is left, nobody is halfway through anything. */
export function calmAiry(e: Enemy, sp: Spawn) {
  if (!isAiryKind(sp)) return; e.shot = e.aim = undefined; e.shots = undefined; e.down = 0; e.clock = 0; e.vy = 0; e.roam = 0; if (sp.kind === 'cinder') { e.alive = true; } if (e.alive || sp.kind === 'press') { e.x = sp.x; e.y = sp.y; }
}
/** For the test player: what those near him are about. */
export const airyKey = (s: State) => level.spawns.map((sp, i) => { const e = s.enemies[i]; if (!isAiryKind(sp) || Math.abs(e.x - s.x) > 14 && Math.abs(sp.x - s.x) > 14) return ''; if (sp.kind === 'flail' || sp.kind === 'steam') return ''; return `${Math.round(e.x * 2)},${Math.round(e.y * 2)},${Math.round((e.clock ?? 0) * 5)}${e.alive ? '' : 'x'}${e.shot ? Math.round(e.shot[0]) : ''}${e.shots?.map(q => Math.round(q[0])).join('.') ?? ''}`; }).join('|');
/** Whether something goes by the clock near him. */
export const airyClock = (s: State) => level.spawns.some(sp => (sp.kind === 'flail' || sp.kind === 'steam' || sp.kind === 'gun' || sp.kind === 'press' && sp.every || sp.kind === 'thimbler') && Math.abs(sp.x - s.x) < 12 + (sp.kind === 'gun' ? sp.range : 0));
