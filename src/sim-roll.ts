/** Tumblelamps and slopes.
 * A tumblelamp is a round paper lamp that has fallen asleep. Walk into it and it rolls ahead of him; land on it and it throws him up. Dash (or slide) into it and it takes his light: then it rolls on by itself for as long as the light lasts,
 *   puts out whoever is in its way, burns through brambles, melts ice, wakes every flower it passes, also where he does not fit through, and turns round at walls. If it comes back at him it bowls him over, which costs no flame.
 * A slope (`Solid` 'slope') lies on the ground: its face goes from one lower corner to the opposite upper one. Everything round rolls down it, and so does he when he makes himself small on it.
 * It takes values from sim-base.ts, sim-kit.ts and level.ts only: sim.ts imports it. */
import { level, type Solid } from './level';
import { DT, HERO, clamp, type Emit } from './sim-base';
import { bowlOver } from './sim-kit';
import { boxAt, bump, planOf, troveTumbles, tuckNap } from './sim-trove';
import type { Input, State } from './sim';

export interface Tumble { /** its foot */ x: number; y: number; vx: number; vy: number; on: boolean; /** seconds its light lasts yet */ lit: number; /** seconds in which it does nothing to him */ calm: number; /** how many it has put out on this light */ row: number; /** seconds it has lain still, or been lost */ idle: number; lost: boolean; /** how far it has rolled, in units */ way: number; /** sim-trove.ts: the tuck that lies rolled up in it, whether that is up and about, and whether he carries it */ tuck?: number; hid?: boolean; held?: boolean }
export const ROLL_ON = {
  r: 0.45, /** it is pushed at this speed, sent off at this one, and never goes faster than this */ push: 5, speed: 13.5, most: 19, burn: 3.6,
  /** how hard a slope draws it, what slows it asleep on the flat and on a slope, how its own light keeps it going */ pull: 17, drag: 6, creep: 1.5, urge: 9, g: 34, hop: [11, 17.4] as const, bowl: [7, 8.5] as const, back: 1.2, forget: 8,
};
export const SLIDE = { pull: 27, most: 15.5, /** what slows him on the flat, small and not */ drag: 6, stand: 22, brake: 24, steer: 14, end: 2.5, reach: 0.35, /** walking up, and down, for a slope of 1 */ up: 0.4, down: 0.25, /** what holds him to the face when it falls away under him */ hold: 0.26 };

/** The height of its face at x, in units of the level. */
export const slopeTop = (o: Solid, x: number) => { const k = clamp((x - o.x) / o.w, 0, 1); return o.y + o.h * (o.up! > 0 ? k : 1 - k); };
let known: Solid[] | null = null, slopes: number[] = [];
/** The numbers of the level's slopes. */
export const slopesOf = () => { if (known !== level.solids) { known = level.solids; slopes = known.flatMap((o, i) => (o.kind === 'slope' ? [i] : [])); } return slopes; };
/** The slope he stands on, if he does. */
const under = (s: State) => { const o = s.grounded && s.foot >= 0 ? level.solids[s.foot] : undefined; return o?.kind === 'slope' && s.x >= o.x && s.x <= o.x + o.w ? o : null; };
export const steepAt = (s: State) => { const o = under(s); return o ? (o.up! * o.h) / o.w : 0; };
/** Whether this ground only goes on where a slope under him ends, so that its edge is no wall and no floor for him yet. */
export const goesOn = (s: State, o: Solid) => o.kind === 'ground' && slopesOf().some(i => { const q = level.solids[i]; if (s.x < q.x || s.x > q.x + q.w || s.y < slopeTop(q, s.x) - 0.3) return false; const end = q.up! > 0 ? q.x + q.w : q.x; return Math.abs((q.up! > 0 ? o.x : o.x + o.w) - end) < 0.01 && Math.abs(o.y + o.h - q.y - q.h) < 0.01; });
/** After he has moved: the faces of the slopes hold him. `was`: he stood on something before. */
export function onSlopes(s: State, was: boolean) {
  for (const i of slopesOf()) {
    const o = level.solids[i]; const low = o.up! > 0 ? o.x : o.x + o.w, past = (low - s.x) * o.up!;
    // Off its lower end, on to the ground it lies on.
    if (was && !s.grounded && s.vy <= 0 && past > 0 && past < 0.3 && s.y > o.y && s.y < o.y + 0.2) { s.y = o.y; s.vy = 0; s.grounded = true; s.foot = i; s.ride = -1; }
    if (s.x < o.x || s.x > o.x + o.w) continue; const top = slopeTop(o, s.x), climb = Math.max(0, (s.vx * o.up! * o.h) / o.w);
    if (s.y < top - 1.3 || s.y > top + (was && s.vy <= 0 ? SLIDE.hold : 0)) continue;
    s.y = top; if (s.vy <= climb + 0.01) { s.vy = 0; s.grounded = true; s.foot = i; s.ride = -1; }
  }
}
/** Walking is slower up a slope and faster down. */
export const paceUp = (s: State, move: number) => { const k = steepAt(s) * Math.sign(move); return k > 0 ? 1 - SLIDE.up * k : 1 - SLIDE.down * k; };
/** Small on a slope, he slides, and goes on sliding until he is slow, or stands up on the flat. True while he does. */
export function slide(s: State, inp: Input, emit: Emit): boolean {
  const o = under(s); if (s.dashT > 0 || s.stun > 0 || s.wet || s.won) return (s.slide = false);
  if (!s.slide) { if (!o || !inp.duck) return false; s.slide = true; emit('slide', s.x, s.y); }
  const x = clamp(inp.x, -1, 1);
  if (!s.grounded) { s.vx = clamp(s.vx + x * SLIDE.steer * DT, -SLIDE.most, SLIDE.most); return true; }
  if (o) s.vx -= steepAt(s) * SLIDE.pull * DT; else s.vx -= Math.sign(s.vx) * Math.min(Math.abs(s.vx), (inp.duck ? SLIDE.drag : SLIDE.stand) * DT);
  if (x * s.vx < 0) s.vx += x * Math.min(Math.abs(s.vx), SLIDE.brake * DT);
  s.vx = clamp(s.vx, -SLIDE.most, SLIDE.most); if (s.vx) s.face = s.vx > 0 ? 1 : -1;
  return (s.slide = !!o && !!inp.duck || Math.abs(s.vx) > (inp.duck ? SLIDE.end : 8.2));
}
/** Whoever is in the way of somebody who slides. */
export const slideInto = (s: State, emit: Emit) => { if (s.slide && Math.abs(s.vx) > 4) s.chain = bowlOver(s, s.x + s.face * 0.2, s.y + 0.4, SLIDE.reach, 0.45, s.face, emit, s.chain); };

const asleep = (p: { x: number; y: number }): Tumble => ({ x: p.x, y: p.y, vx: 0, vy: 0, on: true, lit: 0, calm: 0, row: 0, idle: 0, lost: false, way: 0 });
export const newTumbles = (kit = false) => { const more = kit ? troveTumbles(asleep) : []; return level.tumbles || more.length ? [...(level.tumbles ?? []).map(asleep), ...more] : null; };
const homeOf = (i: number) => level.tumbles?.[i] ?? planOf(level).lamps[i - (level.tumbles?.length ?? 0)];
/** Whether one that is alight touches the flower at (x, y). */
export const wakes = (s: State, x: number, y: number) => !!s.tumbles?.some(q => q.lit > 0 && !q.lost && Math.abs(q.x - x) < 0.9 && q.y > y - 0.6 && q.y < y + 1.8);
/** What sim.ts lends: the highest floor at x between two heights, or null; and the number of whatever is solid at a point, or -1. */
export interface Lay { floor(x: number, y0: number, y1: number): number | null; wall(x: number, y: number): number }
function light(s: State, q: Tumble, dir: number, speed: number, emit: Emit) { q.lit = ROLL_ON.burn; q.vx = dir * speed; q.calm = 0.35; q.row = 0; q.idle = 0; emit('tumble-lit', q.x, q.y + ROLL_ON.r, s.tumbles!.indexOf(q)); }
/** One step for each, and for him where he meets one. */
export function stepTumbles(s: State, lay: Lay, emit: Emit) {
  const T = ROLL_ON; s.tumbles!.forEach((q, i) => {
    if (q.hid) return; if (q.calm > 0) q.calm -= DT; if (q.tuck !== undefined) { tuckNap(s, q, emit); if (q.hid) return; } if (q.held) { carryOn(s, q, i, lay, emit); return; }
    const home = q.tuck !== undefined ? q : homeOf(i);
    // Lost, or left lying: it is back in its place once nobody stands there.
    const apart = Math.hypot(q.x - home.x, q.y - home.y) > 1, away = Math.hypot(s.x - q.x, s.y - q.y);
    q.idle = q.lost || !q.lit && apart && (Math.abs(q.vx) < 0.1 && away > 5 || away > 24) ? q.idle + DT : 0;
    if (q.idle > (q.lost ? T.back : T.forget) && Math.hypot(s.x - home.x, s.y - home.y) > 1.5) { Object.assign(q, asleep(home)); emit('tumble-back', q.x, q.y + T.r, i); } if (q.lost) return;
    // By itself: the slope draws it, its light keeps it going, and without one it comes to rest.
    const on = q.on ? slopesOf().find(k => { const o = level.solids[k]; return q.x >= o.x && q.x <= o.x + o.w && Math.abs(slopeTop(o, q.x) - q.y) < 0.05; }) : undefined, o = on === undefined ? null : level.solids[on], dir = Math.sign(q.vx);
    if (o) q.vx -= ((o.up! * o.h) / o.w) * T.pull * DT; else if (q.lit && q.on && Math.abs(q.vx) < T.speed) q.vx = dir * Math.min(T.speed, Math.abs(q.vx) + T.urge * DT);
    if (!q.lit && q.on) q.vx -= Math.sign(q.vx) * Math.min(Math.abs(q.vx), (o ? T.creep : T.drag) * DT); q.vx = clamp(q.vx, -T.most, T.most);
    if (q.lit) { q.lit = Math.max(0, q.lit - DT); if (!q.lit) emit('tumble-out', q.x, q.y + T.r, i); }
    const d = Math.sign(q.vx), hit = d ? lay.wall(q.x + q.vx * DT + d * T.r, q.y + T.r) : -1, box = d && s.trove ? boxAt(s, q.x + q.vx * DT + d * T.r, q.y + T.r) : -2;
    // A box opens if it is alight, and turns it round.
    if (box > -2) { if (q.lit && box >= 0) bump(s, box, emit, q.x); else if (Math.abs(q.vx) > 3) emit('tumble-bump', q.x + d * T.r, q.y + T.r, i); q.vx *= q.lit ? -1 : -0.35; }
    else if (hit >= 0) {
      const w = level.solids[hit]; if (q.lit && (w.kind === 'bramble' || w.kind === 'frost')) { s.brambles[hit] = true; emit(w.kind === 'frost' ? 'melt' : 'burst', w.x + w.w / 2, w.y + w.h / 2, hit); }
      else { if (Math.abs(q.vx) > 3) emit('tumble-bump', q.x + d * T.r, q.y + T.r, i); q.vx *= q.lit ? -1 : -0.35; }
    } else { q.x += q.vx * DT; q.way += q.vx * DT; }
    const y = q.y, stick = q.on ? 0.05 + Math.abs(q.vx) * DT : 0; if (!q.on) { q.vy -= T.g * DT; q.y += q.vy * DT; }
    const top = q.vy <= 0 ? lay.floor(q.x, q.y - stick, Math.max(y, q.y) + (q.on ? 0.3 : 0.02)) : null;
    if (top !== null) { q.y = top; if (q.vy < -7) { q.vy *= -0.3; q.on = false; } else { q.vy = 0; q.on = true; } } else if (q.on) { q.on = false; q.vy = 0; }
    if (q.y < Math.max(level.floor, ...(level.floors ?? []).filter(f => q.x > f.x0 && q.x < f.x1).map(f => f.y)) - 1) { q.lost = true; q.lit = 0; return; }
    if (q.lit && Math.abs(q.vx) > 3) q.row = bowlOver(s, q.x, q.y + T.r, T.r, T.r, d, emit, q.row);
    // A spark lights it as well as he does.
    if (!q.lit) for (const p of s.kit?.shots ?? []) if (p.by === 'spark' && Math.hypot(p.x - q.x, p.y - q.y - T.r) < T.r + 0.3) { p.t = 99; emit('spark-pop', p.x, p.y, undefined, 0); light(s, q, Math.sign(p.vx) || 1, T.speed, emit); }
    meet(s, q, i, emit);
  });
}
/** In his arms, until he lets go of the dash: then it flies, or is set down if he makes himself small. Whoever it touches on the way makes him let go as well. */
function carryOn(s: State, q: Tumble, i: number, lay: Lay, emit: Emit) {
  const T = ROLL_ON, x = s.x + s.face * 0.62, blocked = lay.wall(x + s.face * T.r, s.y + 0.5) >= 0; q.x = blocked ? s.x : x; q.y = s.y + 0.16; q.vx = q.vy = 0; q.on = false; q.idle = 0;
  const hit = bowlOver(s, q.x, q.y + T.r, T.r, T.r, s.face, emit, 0), soft = s.duck || s.stun > 0 || s.won; if (s.prevDash && !soft && !hit) return;
  q.held = false; s.trove!.held = -1; q.calm = 0.4; if (soft) { q.y = s.y; return; }
  light(s, q, s.face, T.speed, emit); q.row = hit; q.vx += s.vx * 0.3; q.vy = s.prevJump && !s.grounded ? 10 : 3.5; emit('throw', q.x, q.y, i);
}
function meet(s: State, q: Tumble, i: number, emit: Emit) {
  const T = ROLL_ON, dx = q.x - s.x, reach = HERO.w / 2 + T.r * 0.9; if (s.won || level.gates && s.side || Math.abs(dx) >= reach || s.y >= q.y + 2 * T.r || s.y + HERO.h <= q.y) return;
  const dir = s.dashT > 0 ? s.dashDir : s.vx > 0 ? 1 : -1, to = Math.sign(dx) || s.face;
  if (s.vy < 0 && !s.grounded && s.dashT <= 0 && s.y - q.y > T.r) {
    // Landing on one that is alight brings it to rest.
    s.vy = T.hop[s.prevJump ? 1 : 0]; s.jumping = false; s.canDash = true; s.dashCool = 0; s.slide = false; if (q.lit) { q.lit = 0; q.vx = 0; } emit('tumble-hop', q.x, q.y + 2 * T.r, i); return;
  }
  if ((s.dashT > 0 || s.slide && Math.abs(s.vx) > 5) && (dir === to || Math.abs(dx) < 0.3) && q.calm <= 0) {
    light(s, q, dir, Math.min(T.most, Math.max(T.speed, s.slide ? Math.abs(s.vx) + 3 : 0)), emit); if (s.dashT > 0) { s.dashT = 0; s.vx = dir * 5; s.canDash = true; } else s.vx *= 0.6; return;
  }
  if (q.lit) {
    if (q.calm > 0 || s.safe > 0 || s.gentle || s.stun > 0 || (s.vx - q.vx) * to < 1) return;
    q.calm = 0.6; Object.assign(s, { vx: -to * T.bowl[0], vy: T.bowl[1], stun: 0.3, dashT: 0, chain: 0, grounded: false, ride: -1, jumping: false, slide: false }); emit('tumble-bowl', s.x, s.y, i); return;
  }
  if (s.trove && s.trove.held < 0 && s.prevDash && !s.duck && !s.slide && q.calm <= 0 && s.dashT <= 0 && s.stun <= 0 && s.y < q.y + T.r && s.y > q.y - 0.7) { q.held = true; s.trove.held = i; emit('pick', q.x, q.y, i); return; }
  // Asleep: it goes where he goes, or he stops where it does.
  if (s.vx * to > 0.1 && s.y < q.y + T.r) { s.vx = to * Math.min(Math.abs(s.vx), T.push); q.vx = to * Math.max(q.vx * to, Math.abs(s.vx)); q.idle = 0; }
  if (s.y < q.y + T.r) s.x = q.x - to * reach;
}
