/** What is about in World 8, where every lamp is out. (x, y) is where a thing stands, unless told otherwise. World 5's, 6's and 7's creatures work here too.
 *   glare    a stone face; (x, y) is its eye. Once in `every` seconds it draws breath, and then a bolt of dark runs slantwise down to its side (`way`) until it meets ground. The face itself harms nobody, and nothing puts it out, nor the bolt: no dash helps.
 *   hotfoot  a flame on two feet. It walks up to him while he looks the other way and stands as if nothing were the matter when he looks at it; never further than `range` from its place, nor off its floor. Nobody lands on it; a dash puts it out.
 *   rocket   a gun that looks to its side (`way`) and shoots, once in `every` seconds, when he is within `range`. The shot turns after him for a while, then it flies straight on and bursts at whatever is solid. It can be landed on and dashed.
 *   leaper   lives in the dark. Once in `every` seconds it leaps from one side of x to the other, `range` to each side and `over` above y, and the next time back again, through floors and all. It can be landed on and dashed.
 * soot: a bank he may stand on and walk in, but it lets him sink; whoever jumps comes free from any depth, and it fills up behind him. A whole `h` deep he drops through. Banks that lie side by side at one height are one bank.
 * The black sun (`level.scowl`): between x0 and x1 it hangs at height y a little to one side of him and comes along late; now and then it dives through the place where he stood and up again on the other side. Nothing puts it out; a dash gets through it unharmed. At x1 it is left behind.
 *
 * FOR DRAWING:
 *   glareBeam(e, sp)      the bolt as a line, and how warm it is; or the breath before it
 *   rocketAt(e)           the shot: x, y, angle. rocketAim(e, sp): how near the next one is
 *   leaperAt(e, sp)       x, y, angle while it is in the air
 *   hotfootOf(e)          x, y, which way, whether it walks, how still it stands
 *   s.noon.scowl          the black sun: mode, t, x, y (its middle)
 *   sootDepth(s, i)       how deep he is in bank `i`. The bank is drawn at its place in the level data: that `noon.y[i]` goes down is only for his feet. */
import { level, type Solid, type Spawn } from './level';
import { HERO, clamp, every, type Emit, type Rule } from './sim-base';
import { apart, floorBelow } from './sim-airy';
import { inNight } from './sim-glint';
import type { Enemy, State } from './sim';

declare module './sim-base' { interface NoonState {
  /** Per platform: seconds since it let him through, 0 while it bears; and the bank he stood on one step ago, or -1. How deep he is in it stands in `y`. */ soot?: number[]; sooty?: number;
  /** hang: it keeps near him. aim: it trembles, about to dive. gone: it has been left behind and goes up. `side`: on which side of him it hangs; `from`: where a dive began, x, y, and `to`: where it is lowest. */
  scowl?: { mode: ScowlMode; t: number; x: number; y: number; side: number; from: number[]; to: number[] } } }
export type ScowlMode = 'sleep' | 'hang' | 'aim' | 'dive' | 'gone';
export const GLARE = { every: 3.4, aim: 0.7, speed: 12, long: 2.4, far: 14, r: 0.2, hear: 20 };
export const HOTFOOT = { speed: 2.4, see: 11, level: 3, wide: 0.6, tall: 1, step: 0.42 };
export const ROCKET = { every: 3.6, warn: 0.5, speed: 5.6, turn: 1.9, steers: 2.2, life: 5.5, mouth: 0.75, close: 2, r: 0.4 };
export const LEAPER = { every: 2.6, over: 5, g: 26 };
export const SOOT = { sink: 1.1, fill: 5, deep: 0.5, shut: 0.4 };
export const SCOWL = { first: 2.6, hang: 2.2, aim: 0.7, dive: 1.6, off: 5, lag: 2.2, top: 12, r: 0.75, above: 5, leave: 2 };
const KINDS = ['glare', 'hotfoot', 'rocket', 'leaper'], C = Math.SQRT1_2;
/** Whether sim.ts hands this creature over to `stepDusk`. */
export const isDuskKind = (p: Spawn) => KINDS.includes(p.kind);
const usual = (p: Spawn) => p.every ?? (p.kind === 'glare' ? GLARE.every : p.kind === 'rocket' ? ROCKET.every : LEAPER.every);
/** Its clock: it begins at its `phase` and stands still while he is far away. */
export const duskTime = (e: Enemy, p: Spawn) => e.clock ?? (p.phase ?? 0) * usual(p);

/** How far each face's bolt runs until ground stops it. The ground never moves, so it is reckoned once. */
const reaches = new WeakMap<Spawn, { solids: Solid[]; far: number }>();
export function glareReach(p: Spawn) {
  const kept = reaches.get(p); if (kept?.solids === level.solids) return kept.far; const w = p.way ?? -1; let far = GLARE.far;
  for (const o of level.solids) {
    // The block it is set into does not count.
    if (o.kind !== 'ground' || o.wake !== undefined || p.x >= o.x && p.x <= o.x + o.w && p.y >= o.y && p.y <= o.y + o.h) continue;
    const a = (w > 0 ? o.x - p.x : p.x - o.x - o.w) / C, b = a + o.w / C, c = (p.y - o.y - o.h) / C, d = c + o.h / C, near = Math.max(a, c); if (near < Math.min(b, d) && near >= 0) far = Math.min(far, near);
  }
  reaches.set(p, { solids: level.solids, far }); return far;
}
/** The bolt of a stone face as a line from its tail to its head, or null while there is none. `warm`, 0 to 1: while it draws breath (`aim`), how full it is, and the line is a point at its eye; in flight 1, less as the end of the bolt goes into the ground. */
export function glareBeam(e: Enemy, sp: Spawn, _s?: State): { x0: number; y0: number; x1: number; y1: number; warm: number; aim: boolean } | null {
  const T = usual(sp), c = duskTime(e, sp), k = c % T, w = sp.way ?? -1, G = GLARE; if (k > T - G.aim) return { x0: sp.x, y0: sp.y, x1: sp.x, y1: sp.y, warm: (k - T + G.aim) / G.aim, aim: true };
  if (c < T) return null; const far = glareReach(sp), head = Math.min(far, k * G.speed), tail = Math.max(0, k * G.speed - G.long); if (tail >= far) return null;
  return { x0: sp.x + w * C * tail, y0: sp.y - C * tail, x1: sp.x + w * C * head, y1: sp.y - C * head, warm: k * G.speed > far ? (far - tail) / Math.min(far, G.long) : 1, aim: false };
}
/** A gun's shot, or null: its middle and which way it flies, in radians. */
export const rocketAt = (e: Enemy): { x: number; y: number; angle: number } | null => (e.shot ? { x: e.shot[0], y: e.shot[1], angle: Math.atan2(e.shot[3], e.shot[2]) } : null);
/** How near a gun's next shot is, 0 to 1. */
export const rocketAim = (e: Enemy, sp: Spawn) => clamp((duskTime(e, sp) - usual(sp) + ROCKET.warn) / ROCKET.warn, 0, 1);
/** Seconds a leap lasts: as long as anything thrown so high takes, but some of its time it is always gone. */
const airOf = (p: Spawn) => Math.min(usual(p) * 0.75, 2 * Math.sqrt(2 * (p.over ?? LEAPER.over) / LEAPER.g));
/** Something that leaps: its middle at its feet and which way it flies, in radians, or null while it is in the dark. */
export function leaperAt(e: Enemy, sp: Spawn): { x: number; y: number; angle: number } | null {
  const T = usual(sp), c = duskTime(e, sp), air = airOf(sp), k = (c % T - T + air) / air, h = sp.over ?? LEAPER.over; if (k <= 0) return null; const dir = Math.floor(c / T) % 2 ? 1 : -1;
  return { x: sp.x + dir * sp.range * (2 * k - 1), y: sp.y + h * 4 * k * (1 - k), angle: Math.atan2(h * 4 * (1 - 2 * k), dir * sp.range * 2) };
}
/** A flame on two feet: `way` it looks, `walks` just now, `still` 0 to 1 how much it pretends to be a candle. */
export const hotfootOf = (e: Enemy) => ({ x: e.x, y: e.y, way: e.vx < 0 ? -1 : 1, walks: e.roam > 0, still: e.held ?? 0 });

const bounce = (s: State) => { s.vy = s.prevJump ? 15.5 : 10.5; s.jumping = false; s.grounded = false; s.canDash = true; s.dashCool = 0; };
/** Whether a thing in flight is in something solid. */
const inWall = (s: State, x: number, y: number) => level.solids.some((o, i) => (o.kind === 'ground' && (o.wake === undefined || s.glow[o.wake] > 0) || o.kind === 'plug' || (o.kind === 'frost' || o.kind === 'bramble') && !s.brambles[i]) && x > o.x && x < o.x + o.w && y > o.y && y < o.y + o.h - 0.02);

export function stepDusk(s: State, e: Enemy, sp: Spawn, _i: number, dt: number, emit: Emit): boolean {
  const far = Math.abs(sp.x - s.x); if (far > 30 + (sp.kind === 'glare' ? 0 : sp.range)) { e.shot = undefined; return false; } if (s.won) return false;
  if (sp.kind === 'hotfoot') return e.alive && hotfoot(s, e, sp, dt, emit);
  const T = usual(sp);
  if (sp.kind === 'glare') {
    const was = duskTime(e, sp), now = e.clock = was + dt, a = T - GLARE.aim; if (far < GLARE.hear) { if (was % T <= a && now % T > a) emit('glare-aim', sp.x, sp.y); if (now % T < was % T) emit('glare', sp.x, sp.y); }
    const b = glareBeam(e, sp); if (!b || b.aim) return false; for (let k = 0; k <= 10; k++) if (apart(s, b.x0 + (b.x1 - b.x0) * k / 10, b.y0 + (b.y1 - b.y0) * k / 10) < GLARE.r) return true; return false;
  }
  if (sp.kind === 'leaper') {
    if (!e.alive) return false; const before = leaperAt(e, sp); e.clock = sp.beat ? s.t + (sp.phase ?? 0) * usual(sp) : duskTime(e, sp) + dt; const a = leaperAt(e, sp); if (far < 18) { if (a && !before) emit('leap', a.x, a.y); if (before && !a) emit('leap-back', before.x, before.y); } if (!a) { e.y = sp.y; return false; }
    e.vx = Math.abs(a.angle) > Math.PI / 2 ? -1 : 1; e.x = a.x; e.y = a.y; const dy = s.y - e.y; if (Math.abs(s.x - e.x) > 0.7 || dy > 0.9 || dy < -HERO.h) return false; const landed = s.dashT <= 0 && s.vy < 0 && dy > 0.3;
    if (landed || s.dashT > 0) { e.alive = false; e.clock = 0; s.canDash = true; if (landed) bounce(s); emit('stomp', e.x, e.y, undefined, landed ? ++s.chain : undefined); return false; } return !s.chain || s.vy <= 0 || dy < 0.3;
  }
  // The gun.
  const w = sp.way ?? -1, K = ROCKET; e.vx = w; let c = duskTime(e, sp) + dt; if (c >= T - K.warn && (far > sp.range || far < K.close || Math.abs(s.y - sp.y) > 11 || e.shot || !e.alive)) c = T - K.warn;
  if (c >= T) { c = 0; e.shot = [sp.x + w * K.mouth, sp.y, w * K.speed * (s.gentle ? 0.8 : 1), 0, 0]; emit('rocket-off', sp.x + w * K.mouth, sp.y); } e.clock = c; if (!e.shot) return false;
  let [x, y, vx, vy, q] = e.shot; const v = Math.hypot(vx, vy); q += dt;
  if (q < K.steers && s.safe <= 0) { let d = Math.atan2(s.y + 0.5 - y, s.x - x) - Math.atan2(vy, vx); d -= 2 * Math.PI * Math.round(d / (2 * Math.PI)); const a = Math.atan2(vy, vx) + clamp(d, -K.turn * dt, K.turn * dt); vx = v * Math.cos(a); vy = v * Math.sin(a); }
  x += vx * dt; y += vy * dt; if (q > K.life || inWall(s, x + vx / v * 0.3, y + vy / v * 0.3)) { e.shot = undefined; emit('rocket-pop', x, y); return false; } e.shot = [x, y, vx, vy, q];
  const dy = s.y - y; if (apart(s, x, y) >= K.r) return false;
  if (s.dashT > 0 || s.vy < 0 && dy > 0) { const landed = s.dashT <= 0; e.shot = undefined; s.canDash = true; if (landed) bounce(s); emit('rocket-pop', x, y, undefined, landed ? ++s.chain : undefined); return false; }
  if (s.chain && s.vy > 0 && dy > 0) return false; e.shot = undefined; emit('rocket-pop', x, y); return true;
}
/** `roam`: seconds it has walked since it last stood, `held`: how still it stands. */
function hotfoot(s: State, e: Enemy, sp: Spawn, dt: number, emit: Emit) {
  const K = HOTFOOT, dx = s.x - e.x, dy = s.y - e.y, dir = dx < 0 ? -1 : 1, seen = s.face === -dir, his = Math.abs(dx) < K.see && Math.abs(dy) < K.level && s.safe <= 0; let go = 0;
  if (his && !seen) { if (Math.abs(dx) > 0.1) go = dir; } else if (!his && Math.abs(sp.x - e.x) > 0.1) go = sp.x < e.x ? -1 : 1;
  if (go) { e.vx = go; const x = e.x + go * K.speed * (s.gentle ? 0.8 : 1) * dt, foot = x + go * 0.3; if (Math.abs(x - sp.x) > sp.range && Math.abs(x - sp.x) > Math.abs(e.x - sp.x) || Math.abs(floorBelow(foot + go * 0.1, sp.y) - floorBelow(sp.x, sp.y)) > 0.05 || inWall(s, foot, sp.y + 0.5)) go = 0; else e.x = x; } else if (his) e.vx = dir;
  if (go) { const was = Math.floor(e.roam / K.step); e.roam += dt; if (his && Math.floor(e.roam / K.step) !== was) emit('hotfoot-step', e.x, e.y); } else e.roam = 0;
  e.held = clamp((e.held ?? 0) + (go ? -5 : 5) * dt, 0, 1); if (Math.abs(s.x - e.x) > K.wide || dy > K.tall || dy < -HERO.h + 0.05) return false;
  if (s.dashT > 0) { e.alive = false; e.clock = 0; s.canDash = true; emit('stomp', e.x, e.y); return false; } return true;
}
/** He has been set down at a post: everybody is back in his place and nothing is in the air. */
export function calmDusk(e: Enemy, p: Spawn) { if (!isDuskKind(p)) return; e.shot = undefined; e.roam = e.held = 0; if (e.alive) { e.clock = undefined; e.x = p.x; e.y = p.y; e.vx = p.way ?? -1; } }
/** For the test player: what those near him are about. */
export const duskKey = (s: State) => level.spawns.map((sp, i) => { const e = s.enemies[i]; if (!isDuskKind(sp) || Math.abs(sp.x - s.x) > 14 + sp.range && !e.shot) return ''; if (sp.kind === 'hotfoot') return e.alive ? `${Math.round(e.x * 3)}` : 'x'; if (!e.alive) return 'x'; const T = usual(sp); return `${Math.round(duskTime(e, sp) % (sp.kind === 'leaper' ? 2 * T : T) * 5)}${e.shot ? `:${Math.round(e.shot[0] * 2)}.${Math.round(e.shot[1] * 2)}` : ''}`; }).join('|');

/** How deep he is in bank `i`. */
export const sootDepth = (s: State, i: number) => (s.noon ? 0 - s.noon.y[i] : 0);
/** `y[i]` is how far the bank's top lies under him, so he rides it down. All banks go together in `tick`: what lies side by side sinks as one. */
export const SOOTS: Rule = {
  start(n) { n.soot = n.x.map(() => 0); n.sooty = -1; },
  tick(s, dt, emit) {
    const n = s.noon!, q = n.soot!, all = every('soot'), on = all.includes(s.ride) ? s.ride : -1, L = level.solids, a = L[on], hw = HERO.w / 2 + 0.3;
    if (on >= 0) { const was = -n.y[on]; n.y[on] -= SOOT.sink * dt; if (was < 0.12 && -n.y[on] >= 0.12) emit('soot-in', s.x, s.y, on); if (-n.y[on] >= a.h) { n.y[on] = -a.h; q[on] = dt; } }
    for (const i of all) {
      if (i === on) continue; const o = L[i], over = s.x + hw > o.x && s.x - hw < o.x + o.w;
      if (on >= 0 && over && Math.abs(o.y + o.h - a.y - a.h) < 0.01) { n.y[i] = Math.max(-o.h, n.y[on]); if (q[on]) q[i] = dt; continue; }
      // It closes over him only once he is out of it.
      if (q[i]) { q[i] += dt; if (q[i] < SOOT.shut || over && s.y < o.y + o.h && s.y > o.y - HERO.h - 0.3) continue; q[i] = 0; } n.y[i] = Math.min(0, n.y[i] + SOOT.fill * dt);
    }
    const w = n.sooty!; if (w >= 0 && on < 0 && !q[w] && -n.y[w] > SOOT.deep) emit('soot-out', s.x, L[w].y + L[w].h, w); n.sooty = on >= 0 && !q[on] ? on : -1;
  },
  step() {},
  gone: (s, i) => s.noon!.soot![i] > 0,
  back(s) { const n = s.noon!; n.soot!.fill(0); n.sooty = -1; for (const i of every('soot')) n.y[i] = n.py[i] = 0; },
  key: s => every('soot').map(i => (Math.abs(level.solids[i].x + level.solids[i].w / 2 - s.x) < 10 + level.solids[i].w / 2 && (s.noon!.y[i] || s.noon!.soot![i]) ? Math.round(s.noon!.y[i] * 4) + (s.noon!.soot![i] ? '-' : '') : '')).join('.'),
};
export const SCOWLS: Rule = {
  start(n) { n.scowl = { mode: 'sleep', t: 0, x: level.scowl!.x0, y: level.scowl!.y + 10, side: 1, from: [0, 0], to: [0, 0] }; },
  step(s, _i, dt, emit) {
    const q = s.noon!.scowl!, L = level.scowl!, K = SCOWL, set = (m: ScowlMode) => { q.mode = m; q.t = 0; }; q.t += dt;
    if (q.mode === 'sleep') { if (s.x > L.x0 && s.x < L.x1 && !s.won) { set('hang'); q.t = K.hang - K.first; q.side = 1; q.x = s.x + K.off + 3; q.y = L.y + 7; emit('scowl-wake', q.x, L.y); } return; }
    if (q.mode === 'gone') { if (q.t < K.leave) q.y += 7 * dt; return; }
    if (s.x > L.x1 || s.won) { set('gone'); emit('scowl-end', q.x, q.y); return; } if (s.x < L.x0 - 6) { set('sleep'); return; }
    // World 2: who is in the night cannot be seen from the day. It hangs about and waits.
    const lost = !!L.hides && inNight(s, s.x, s.y + 0.5); if (lost && q.mode === 'aim') { set('hang'); emit('scowl-lost', q.x, q.y); }
    // Over high ground it keeps higher.
    const top = Math.max(L.y, s.noon!.feet + K.above), reach = q.y - s.y;
    if (q.mode === 'dive') {
      const k = Math.min(1, q.t / (K.dive * (s.gentle ? 1.25 : 1))), [x, y] = q.from, [tx, ty] = q.to; q.x = x + 2 * (tx - x) * k; q.y = y - (y - ty) * 4 * k * (1 - k); if (k >= 1) { q.side = q.x < s.x ? -1 : 1; set('hang'); } return;
    }
    q.x += clamp((s.x + q.side * K.off - q.x) * K.lag, -K.top, K.top) * dt; q.y += clamp((top - q.y) * 3, -7, 7) * dt;
    if (q.mode === 'hang') { if (lost) q.t = Math.min(q.t, K.hang * 0.45); else if (q.t > K.hang * (s.gentle ? 1.4 : 1) && s.safe <= 0 && reach < 16 && Math.abs(q.x - s.x) < 14) set('aim'); }
    else if (q.t > K.aim) { const d = s.x - q.x, way = d < 0 ? -1 : 1; q.from = [q.x, q.y]; q.to = [q.x + way * clamp(Math.abs(d), 3, 10), Math.min(q.y - 1, s.y + 0.55)]; set('dive'); emit('scowl-dive', q.x, q.y); }
  },
  touch(s) { const q = s.noon!.scowl!; return q.mode !== 'sleep' && q.mode !== 'gone' && s.dashT <= 0 && apart(s, q.x, q.y) < SCOWL.r - 0.08 && !(level.scowl!.hides && inNight(s, s.x, s.y + 0.5)) ? q.x : null; },
  back(s) { const q = s.noon!.scowl!, L = level.scowl!; q.mode = s.x < L.x1 ? 'sleep' : 'gone'; q.t = s.x < L.x1 ? 0 : SCOWL.leave; q.y = L.y + 10; },
  key: s => { const q = s.noon!.scowl!; return q.mode === 'sleep' || q.mode === 'gone' ? q.mode[0] : `${q.mode[0]}${Math.round(q.t * 5)},${Math.round(q.x)},${q.side}`; },
};
