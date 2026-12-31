/** Aunt Wakeful (`level.aunt`), who lies awake over the ridge, upside down, and throws a pillow at every noise. Landing on stone is a noise; pillows and dashes are silent. docs/world3/plan.md 6.5.
 * A pillow hangs over the spot, falls, and then lies there: a floor from above that he can walk through, and a stone that he can push with a dash. It never lies inside a wall, and one that comes down where another lies goes beside it. Whoever it falls on goes to sleep; it bruises only him, and the very first one, by which she asks who is there, nobody.
 * She throws nothing while he is in the sea, nor near a post. Who has stood at a wall for long gets one beside it without asking.
 * Pillows are no platforms: this rule catches whoever comes down on one, so a landing on it says `puff` and never `land`.
 * Pincushions (`level.pillows.pins`): between two pillows she lets go of what else is in her bed. It falls ahead of him, slowly enough to be seen, comes down on its feet and walks towards him, a step down if there is one, and turns at walls and pillows. Its needles point up: nobody lands on it. A dash puts it out, and so does a pillow, falling or pushed. There are never more than `PIN.most`.
 * Events: `pin-drop` (`x`, `y` where it will land), `pin-out`; `who` (she has heard something, or asks), `aim` (`x`, `y` the spot), `pillow` (`n` 0: she lets go; 1: it lies), `push`, `puff`, `aunt-sleeps`. */
import { level } from './level';
import { HERO, clamp, type Emit, type Rule } from './sim-base';
import type { State } from './sim';

export interface Pillow { x: number; /** the floor it lies on, or will */ y: number; vx: number; /** seconds since it was aimed */ t: number; /** it was here before him, and is there again whenever he comes back */ kept: boolean }
/** A pincushion. `vx` 0 while it falls; `t` since she let it go; `out`: seconds since it was put out, 0 before. */
export interface Pin { x: number; y: number; vx: number; vy: number; t: number; out: number }
declare module './sim-base' { interface NoonState { aunt?: {
  /** pincushions, and seconds since the last one */ pins: Pin[]; pt: number;
  /** where her bed is, seconds since her last throw, how many throws */ x: number; y: number; t: number; n: number; p: Pillow[];
  /** where she last heard something, and how long ago */ ear: number; heard: number; /** she has asked who is there */ asked: boolean; /** seconds he has spent at a wall */ near: number; /** seconds she has been coming down, 0 before */ done: number; /** his height one step ago */ fy: number } } }
declare module './level' { interface LevelData { /** For the Aunt. `lie`: pillows that are there from the beginning. When he passes `asks` she asks who is there, and one lands at `at`. `bed`: the heap she comes down on, when flower `flower` wakes. */ pillows?: { lie: Pt[]; asks?: number; at?: Pt; bed?: Pt & { flower: number }; /** between these two she drops pincushions, one in so many seconds */ pins?: [x0: number, x1: number, every: number] } } }
export const PIN = { most: 2, ahead: 5.5, fall: 5.2, g: 26, speed: 1.75, lives: 11, wide: 0.66, tall: 0.75, r: 0.36 };

export const AUNT = { /** seconds between two throws at a noise, and in silence */ soon: 1.2, idle: 6, /** it hangs, in gentle mode longer, and falls from so high */ aim: 0.45, slow: 0.8, fall: 0.8, from: 10, /** a pillow that lies */ wide: 2.4, high: 1.6, slide: 14, brake: 26, most: 4, /** it bruises within so much of its middle */ hits: 0.75, /** nothing is thrown so near to a post */ post: 6, /** so long at a wall, no further from it than this, and the next one falls beside it */ wait: 20, reach: 6.4, /** seconds from the last flower until she lies on her heap, and until she sleeps */ down: 3.2, sleeps: 2.2 };
const HALF = AUNT.wide / 2, LIES = 99;
/** A wall is what nobody jumps up to. */
const WALL = [3.45, 5.4];
export const hangs = (s: State) => (s.gentle ? AUNT.slow : AUNT.aim);
/** How far through its fall a pillow is: below 0 it still hangs, from 1 on it lies. */
export const falls = (s: State, p: Pillow) => (p.t - hangs(s)) / AUNT.fall;
/** Where its underside is now. */
export const pillowY = (s: State, p: Pillow) => { const k = clamp(falls(s, p), 0, 1); return p.y + AUNT.from * (1 - k * k); };
export const lies = (s: State, p: Pillow) => falls(s, p) >= 1;
const firm = (o: { kind: string }) => o.kind === 'ground' || o.kind === 'leaf';
/** The highest floor under a pillow at `x`, no higher than `y`; `me` is left out. */
function floorAt(s: State, x: number, y: number, me?: Pillow) {
  let top = -99; for (const o of level.solids) if (firm(o) && x > o.x - 0.6 && x < o.x + o.w + 0.6 && o.y + o.h <= y + 0.1) top = Math.max(top, o.y + o.h);
  if (me) for (const q of s.noon!.aunt!.p) if (q !== me && lies(s, q) && Math.abs(q.x - x) < 1.5 && q.y + AUNT.high <= y + 0.1) top = Math.max(top, q.y + AUNT.high); return top;
}
/** Whether stone stands in the way of a pillow that lies at (`x`, `y`). */
const stone = (x: number, y: number) => level.solids.find(o => o.kind === 'ground' && o.y < y + 1.4 && o.y + o.h > y + 0.1 && x + HALF > o.x && x - HALF < o.x + o.w);
/** From where to where the middle of a pillow may lie on the floor at (`x`, `y`). At an edge behind him there is room left to push it from. */
function room(x: number, y: number): [number, number] {
  let a = x - 0.3, b = x + 0.3; const flat = level.solids.filter(o => firm(o) && Math.abs(o.y + o.h - y) < 0.1);
  for (let more = true; more;) { more = false; for (const o of flat) if (o.x < b + 0.1 && o.x + o.w > a - 0.1 && (o.x < a || o.x + o.w > b)) { a = Math.min(a, o.x); b = Math.max(b, o.x + o.w); more = true; } }
  a += b - a > 7 ? 3.2 : 0.7; b -= 0.7; for (const o of level.solids) if (o.kind === 'ground' && o.y < y + 1.4 && o.y + o.h > y + 0.1) { if (o.x + o.w <= x + 0.4) a = Math.max(a, o.x + o.w + HALF); else if (o.x >= x - 0.4) b = Math.min(b, o.x - HALF); }
  return a < b ? [a, b] : [(a + b) / 2, (a + b) / 2];
}
/** The wall in front of him, if there is one near: its face. */
export function wallBy(s: State): number | null {
  let at: number | null = null; for (const o of level.solids) { if (o.kind !== 'ground' || o.x < s.x || o.x > s.x + AUNT.reach) continue; const top = o.y + o.h, f = floorAt(s, o.x - 1, s.y + 0.1); if (top - f > WALL[0] && top - f < WALL[1] && s.y < top - 0.1 && (at === null || o.x < at)) at = o.x; } return at;
}
/** Near a post, and out of her row, it stays quiet. */
const quiet = (x: number, y: number) => { const w = level.aunt!; return x < w.x0 || x > w.x1 || level.posts.some(p => Math.abs(p.x - x) < AUNT.post && Math.abs(p.y - y) < 5); };
/** She aims at `x`, on the floor at height `y` that he stands on. `by`: at a wall, exactly there. */
function aims(s: State, x: number, y: number, emit: Emit, by = false, kept = false) {
  const a = s.noon!.aunt!; if (!by) {
    const [l, r] = room(s.x, y); x = clamp(x, l, r);
    // Beside another one rather than on it, if there is room.
    const clear = (at: number) => at >= l - 0.01 && at <= r + 0.01 && a.p.every(q => Math.abs(q.y - y) > 1 || Math.abs(q.x - at) > AUNT.wide - 0.15); if (!clear(x)) { const to = a.p.filter(q => Math.abs(q.y - y) < 1).flatMap(q => [q.x - AUNT.wide, q.x + AUNT.wide]).filter(clear).sort((p, q) => Math.abs(p - x) - Math.abs(q - x))[0]; if (to !== undefined && Math.abs(to - x) < 5) x = to; }
  }
  const p: Pillow = { x, y, vx: 0, t: 0, kept }; p.y = floorAt(s, x, y + 7, p); if (p.y < y - 6) return;
  // Four at most. The first to go is one that he has left far behind, then the oldest; never the one he stands on, and one that leans on a wall in front of him only if there is no other.
  const mine = a.p.filter(q => !q.kept); if (mine.length >= AUNT.most) { const wall = wallBy(s), worth = (q: Pillow) => (Math.abs(q.x - s.x) > 14 ? 0 : Math.abs(q.x - s.x) < 1.5 && Math.abs(s.y - q.y - AUNT.high) < 0.2 ? 3 : wall !== null && wall - q.x < HALF + 0.6 && q.x < wall ? 2 : 1); let out = mine[0]; for (const q of mine) if (worth(q) < worth(out)) out = q; a.p.splice(a.p.indexOf(out), 1); }
  a.p.push(p); a.t = 0; a.n++; a.ear = x; a.heard = 0; emit('aim', x, p.y);
}
/** Something made a noise. */
function hears(s: State, x: number, y: number, emit: Emit) {
  const a = s.noon!.aunt!; if (quiet(x, y) || s.wet || a.done) return; if (a.t > AUNT.soon) { const w = a.near > AUNT.wait ? wallBy(s) : null; if (w !== null) { a.near = 0; aims(s, w - HALF, y, emit, true); } else aims(s, x, y, emit); } else { a.ear = x; a.heard = 0; }
}
const lying = (s: { asked: boolean }) => { const o = level.pillows; return [...(o?.lie ?? []), ...(s.asked && o?.at ? [o.at] : [])].map((q): Pillow => ({ x: q.x, y: q.y, vx: 0, t: LIES, kept: true })); };

/** Her pincushions: one step. */
function pins(s: State, [x0, x1, every]: [number, number, number], dt: number, emit: Emit) {
  const a = s.noon!.aunt!, here = s.x > x0 && s.x < x1 && !s.wet && !a.done && a.asked && s.safe <= 0; if (here) a.pt += dt * (s.gentle ? 0.7 : 1);
  if (here && a.pt > every && s.grounded && a.pins.filter(q => !q.out).length < PIN.most) {
    const x = clamp(s.x + PIN.ahead, x0, x1 + 3), y = floorAt(s, x, s.y + 3); if (y > s.y - 5 && !quiet(x, y) && !stone(x, y)) { a.pt = 0; a.pins.push({ x, y: Math.max(y, s.y) + 8.5, vx: 0, vy: -PIN.fall, t: 0, out: 0 }); emit('pin-drop', x, y); } else a.pt = every - 0.4;
  }
  for (const q of a.pins) {
    q.t += dt; if (q.out) { q.out += dt; continue; } const f = floorAt(s, q.x, q.y + 0.3), under = a.p.some(p => (lies(s, p) ? !!p.vx : falls(s, p) > 0.75) && Math.abs(p.x - q.x) < HALF + 0.2 && q.y > pillowY(s, p) - 1 && q.y < pillowY(s, p) + AUNT.high); if (under) { q.out = dt; emit('pin-out', q.x, q.y + 0.35); continue; }
    if (q.y > f + 0.01) { if (q.vx) q.vy -= PIN.g * dt; q.y = Math.max(f, q.y + q.vy * dt); if (q.y <= f) { q.vy = 0; q.vx ||= s.x < q.x ? -1 : 1; } else if (!q.vx) continue; }
    const v = Math.sign(q.vx), nx = q.x + v * PIN.speed * (s.gentle ? 0.75 : 1) * dt, bump = level.solids.some(o => o.kind === 'ground' && o.y < q.y + 0.6 && o.y + o.h > q.y + 0.1 && nx + v * PIN.r > o.x && nx + v * PIN.r < o.x + o.w) || a.p.some(p => lies(s, p) && Math.abs(p.y - q.y) < 1.2 && Math.abs(p.x - nx) < HALF + PIN.r && (p.x - nx) * v > 0); if (bump) q.vx = -v; else q.x = nx; if (f < -50 || q.t > PIN.lives) q.out = 9;
  }
  a.pins = a.pins.filter(q => q.out < 0.8 && Math.abs(q.x - s.x) < 22);
}

export const AUNTS: Rule = {
  start(n) { n.aunt = { x: level.aunt!.x0, y: level.start.y + AUNT.from, t: 0, n: 0, p: lying({ asked: false }), pins: [], pt: 0, ear: level.aunt!.x0, heard: 9, asked: false, near: 0, done: 0, fy: level.start.y }; },
  step(s, _i, dt, emit) {
    const a = s.noon!.aunt!, w = level.aunt!, own = level.pillows, feet = s.noon!.feet; a.fy = s.y; a.t += dt; a.heard += dt;
    if (own?.asks !== undefined && !a.asked && s.x > own.asks) { a.asked = true; emit('who', a.x, a.y); if (own.at) { aims(s, own.at.x, own.at.y, emit, true, true); } }
    // The last flower: nobody gets past it, and she comes down.
    const bed = own?.bed; if (bed) {
      const f = level.blooms[bed.flower], i = bed.flower; if (!a.done && s.glow[i] <= 0 && Math.abs(s.x - f.x) < 0.9 && s.y > f.y + 2 && s.y < f.y + 9) { emit(s.blooms[i] ? 'wake' : 'bloom', f.x, f.y, i); s.blooms[i] = true; s.glow[i] = level.fade ?? 1; }
      if (a.done || s.glow[i] > 0) { const was = a.done; a.done += dt; if (was < AUNT.sleeps && a.done >= AUNT.sleeps) emit('aunt-sleeps', bed.x, bed.y); }
    }
    // Her bed drifts along over him, and hurries to where she wants to throw.
    const late = a.p.find(q => !q.kept && falls(s, q) < 0.4), to = clamp(late ? late.x : s.x + 2.5, w.x0, w.x1 + 8), up = Math.max(level.start.y + AUNT.from + 1.2, feet + AUNT.from); if (Math.abs(to - a.x) > 34) a.x = to; a.x += clamp((to - a.x) * 4, -15, 15) * dt; a.y += clamp((up - a.y) * 1.8, -9, 9) * dt;
    if (!a.done && !s.wet) {
      const wall = wallBy(s); a.near = wall !== null ? a.near + dt : Math.max(0, a.near - dt * 3); if (wall !== null && a.p.some(q => q.y > s.y - 3 && Math.abs(q.x - (wall - HALF)) < 0.5)) a.near = Math.min(a.near, 12);
      if (!quiet(s.x, feet) && a.asked) { if (a.near > AUNT.wait && a.t > AUNT.soon && wall !== null) { a.near = 0; aims(s, wall - HALF, floorAt(s, s.x, feet + 0.1), emit, true); } else if (a.t > AUNT.idle) { if (s.grounded) aims(s, s.x + 3, floorAt(s, s.x, feet + 0.1), emit); } }
    }
    for (const q of [...a.p]) {
      const k = falls(s, q); q.t = Math.min(LIES, q.t + dt); const now = falls(s, q); if (k < 0 && now >= 0) emit('pillow', q.x, q.y, undefined, 0); if (now < 1) continue;
      if (k < 1) { emit('pillow', q.x, q.y, undefined, 1); s.enemies.forEach((e, i) => { if (e.alive && Math.abs(e.x - q.x) < HALF && e.y > q.y - 0.5 && e.y < q.y + AUNT.high) { e.alive = false; emit('stomp', e.x, e.y, i); } }); }
      if (q.vx) {
        const d = Math.sign(q.vx), nx = q.x + q.vx * dt, o = stone(nx, q.y), other = a.p.find(p => p !== q && lies(s, p) && Math.abs(p.y - q.y) < 1 && (p.x - q.x) * d > 0 && (p.x - nx) * d < AUNT.wide - 0.2);
        if (o) { q.x = d > 0 ? o.x - HALF : o.x + o.w + HALF; q.vx = 0; } else if (other) { if (!other.vx) other.vx = q.vx * 0.8; q.vx = 0; } else { q.x = nx; q.vx -= d * AUNT.brake * dt; if (Math.sign(q.vx) !== d) q.vx = 0; }
      }
      const f = floorAt(s, q.x, q.y + 0.2, q); if (f < q.y) { q.y = Math.max(f, q.y - 12 * dt); if (f < -50) a.p.splice(a.p.indexOf(q), 1); }
    }
    if (own?.pins) pins(s, own.pins, dt, emit);
  },
  touch(s, _i, emit) {
    const a = s.noon!.aunt!;
    for (const q of a.pins) { if (q.out || s.won) continue; const dx = Math.abs(s.x - q.x), dy = s.y - q.y; if (dx > PIN.wide || dy > PIN.tall || dy < -HERO.h) continue; if (s.dashT > 0) { q.out = 0.001; s.canDash = true; emit('pin-out', q.x, q.y + 0.35); } else return q.x; }
    for (const e of s.events) if (e.type === 'land') { hears(s, s.x, s.y, emit); break; }
    for (const q of a.p) {
      if (!lies(s, q)) { const k = falls(s, q); if (!q.kept && k > 0.55 && Math.abs(s.x - q.x) < AUNT.hits + HERO.w / 2) { const y = pillowY(s, q); if (s.y < y + AUNT.high && s.y + 1 > y) return q.x; } continue; }
      const top = q.y + AUNT.high;
      if (s.vy <= 0 && !s.wet && Math.abs(s.x - q.x) < HALF + HERO.w / 2 - 0.1 && a.fy >= top - 0.12 && s.y <= top + 0.02) {
        if (s.vy < -4) emit('puff', s.x, top); Object.assign(s, { y: top, vy: 0, grounded: true, canDash: true, jumping: false, coyote: 0.1, chain: 0, hill: -1 }); if (s.noon!.rattle) s.noon!.rattle.stood = true;
      } else if (s.dashT > 0 && !q.vx && Math.abs(s.x - q.x) < 1.6 && s.y < q.y + 1.5 && s.y > q.y - 0.6 && !stone(q.x + s.dashDir * 0.1, q.y)) { q.vx = s.dashDir * AUNT.slide; emit('push', q.x, q.y); }
    }
    return null;
  },
  back(s) { const a = s.noon!.aunt!; a.p = lying(a); a.pins = []; a.pt = 0; a.t = 0; a.near = 0; a.heard = 9; a.fy = s.y; a.x = clamp(s.x + 2.5, level.aunt!.x0, level.aunt!.x1 + 8); a.y = Math.max(level.start.y + AUNT.from + 1.2, s.y + AUNT.from); },
  key: s => { const a = s.noon!.aunt!; return Math.round(Math.min(a.t, 7) * 4) + a.p.filter(p => Math.abs(p.x - s.x) < 16).map(p => `${Math.round(p.x * 1.5)}:${lies(s, p) ? (p.vx ? '>' : '') : Math.round(p.t * 5)}`).join() + (level.pillows?.pins ? `/${Math.round(a.pt * 3)}` + a.pins.map(q => `${Math.round(q.x * 2)},${Math.round(q.y * 2)}${q.out ? 'x' : ''}`).join() : ''); },
};
