/** What a lantern may put on, and what it has with it: five shades that each do something, wicks to burn down, a purse of motes, and a clock. All of it hangs on `State.kit`; where that is null (recorded runs, the test player) nothing here happens at all.
 * It takes values from sim-base.ts and level.ts only: sim.ts imports it. */
import { level, type LevelData, type Spawn } from './level';
import { DT, HERO, clamp, type Emit } from './sim-base';
import type { Enemy, Input, State } from './sim';
import { RUN, isBoxed, pictureNow, pointsFor } from './sim-trove';

export const SHADES = ['spark', 'moth', 'carp', 'stone', 'tinker'] as const;
export type Shade = (typeof SHADES)[number];
/** What he brings along when a level begins. `bright`: he comes in shining. `wind`: the everwind blows for him until something hits him. */
export interface KitStart { shade: Shade | null; wicks: number; purse: number; bright?: boolean; wind?: boolean; score?: number }
export interface Shot { by: 'spark' | 'hammer'; x: number; y: number; vx: number; vy: number; t: number }
export interface KitState {
  shade: Shade | null; wicks: number; purse: number; /** seconds left; -1: nobody counts */ clock: number; /** which of the level's shades (`findsOf`) are taken */ finds: boolean[];
  shots: Shot[]; /** seconds until he may use it again */ cool: number; /** seconds the turn lasts yet */ spin: number; /** seconds he stays stone */ stone: number; /** seconds nothing can touch him */ bright: number;
  /** 0..1, how far he has run himself up; seconds he may still fly; the everwind; and whether his wings are out: 1 gliding, 2 flying */ meter: number; fly: number; wind: boolean; wings: 0 | 1 | 2;
  /** pressed in this step; held; he stood on something in the step before */ edge: boolean; was: boolean; stood: boolean; /** time is up */ late: boolean; /** the last wick is out: nothing moves any more */ over: boolean; /** 0..1, how far a run with the dash held has built up; points */ pace: number; score: number;
}
export const KIT = {
  /** wicks at the start of the game, and at most */ wicks: 4, most: 99, /** motes for a wick */ motes: 100, /** the how-manieth in a row, without touching ground, gives one too */ row: 9,
  /** seconds for a level; for one with a keeper or a picture that goes on by itself; when it begins to press */ time: 300, long: 400, press: 100,
  bright: 10, stone: 4.2, spin: 0.34, reach: 1.35,
  /** at this speed on the ground he gathers a run, in so many seconds, and flies for so many; how fast he goes up, how far a beat of the wings carries, how fast he glides */ run: 7.2, gather: 1.15, spill: 0.9, air: 4, rise: 6.4, beat: 9, glide: 3.1, /** how high above everything else he may get */ over: 5,
  /** the carp: how much faster it swims, how hard it steers up and down, and how it walks */ swim: 1.55, dive: 6.2, steer: 30, waddle: 0.7,
  spark: { v: 11.5, drop: -3, g: 32, hop: 7.6, r: 0.24, lasts: 2.3, most: 2, cool: 0.17 }, hammer: { v: 6.2, up: 12.2, g: 27, r: 0.36, lasts: 3, most: 2, cool: 0.3 },
};
/** Nothing he throws does anything to these: they are things rather than creatures, or only shadows. */
const FIRM = new Set<Spawn['kind']>(['flail', 'press', 'steam', 'gun', 'slab', 'jet', 'glare', 'rocket', 'shade', 'sleeve', 'shy', 'bag', 'twister']);
/** Made of fire, or in armour: a spark runs off them. */
const PROOF = new Set<Spawn['kind']>(['cinder', 'hotfoot', 'thimbler', 'ray']);

/** A shade that hangs in a level, on its thread. */
export interface Find { x: number; y: number; shade: Shade }
/** The two shades of a world's levels, and of those that ask for something else. */
const USUAL: [Shade, Shade][] = [['spark', 'moth'], ['moth', 'spark'], ['carp', 'spark'], ['spark', 'stone'], ['moth', 'spark'], ['spark', 'tinker'], ['moth', 'spark'], ['spark', 'tinker']];
const OWN: Record<string, [Shade, Shade]> = {
  orchard: ['spark', 'moth'], downs: ['moth', 'moth'], nest: ['spark', 'spark'], glasshouse: ['carp', 'carp'], harbor: ['moth', 'moth'], folds: ['spark', 'moth'], legs: ['spark', 'stone'], doors: ['spark', 'stone'], gorge: ['carp', 'carp'], cloaks: ['spark', 'stone'],
  dew: ['carp', 'spark'], roots: ['carp', 'spark'], comb: ['spark', 'spark'], grass: ['spark', 'moth'], pins: ['moth', 'tinker'], linen: ['stone', 'spark'], mangle: ['spark', 'stone'], airers: ['moth', 'moth'],
  under: ['carp', 'spark'], blue: ['carp', 'carp'], rink: ['spark', 'spark'], panes: ['spark', 'spark'], knolls: ['moth', 'tinker'], cellar: ['spark', 'stone'],
  twice: ['spark', 'carp'], deep: ['carp', 'carp'], reeds: ['spark', 'spark'], last: ['spark', 'spark'], cracks: ['moth', 'tinker'], windchest: ['stone', 'spark'], lowrank: ['tinker', 'stone'],
  barges: ['carp', 'tinker'], ashes: ['tinker', 'moth'], quicksoot: ['moth', 'tinker'], darkhouse: ['tinker', 'spark'],
};
const known = new WeakMap<LevelData, Find[]>();
/** Where they hang: between two motes that lie close together, a third and two thirds along the way, so that whoever takes the motes gets them as well. A short level has one. */
export function findsOf(l: LevelData): Find[] {
  let out = known.get(l); if (out) return out; out = []; known.set(l, out); if (l.house || !l.motes.length) return out;
  const m = l.motes, two = OWN[l.id] ?? USUAL[(l.world ?? 1) - 1] ?? USUAL[0], free = (x: number, y: number) => !l.solids.some(o => o.kind !== 'leaf' && x > o.x - 0.3 && x < o.x + o.w + 0.3 && y > o.y - 0.4 && y < o.y + o.h + 0.3) && !l.thorns.some(h => x > h.x - 1 && x < h.x + h.w + 1 && y > h.y - 1 && y < h.y + h.h + 1);
  const spots = m.slice(1).flatMap((b, i) => { const a = m[i], d = Math.hypot(a.x - b.x, a.y - b.y), x = (a.x + b.x) / 2, y = (a.y + b.y) / 2; return d > 0.7 && d < 3.2 && !a.side && !b.side && a.ice === undefined && b.ice === undefined && !(l.boss && x > l.boss.x0 - 4 && x < l.boss.x1 + 1) && Math.abs(x - l.start.x) > 9 && free(x, y) ? [{ i, x, y }] : []; });
  (m.length < 20 ? [0.45] : [0.28, 0.66]).forEach((k, n) => { const want = k * m.length, s = spots.filter(p => !out!.some(o => Math.hypot(o.x - p.x, o.y - p.y) < 20)).sort((a, b) => Math.abs(a.i - want) - Math.abs(b.i - want))[0]; if (s) out!.push({ x: s.x, y: s.y, shade: two[n] }); });
  return out;
}
export const timeOf = (l: LevelData) => (l.boss || l.sweep ? KIT.long : KIT.time);

export function newKit(k: KitStart, gentle: boolean): KitState {
  const wind = !!k.wind && !level.house; return { shade: wind && k.shade !== 'stone' ? 'moth' : k.shade, wicks: k.wicks, purse: k.purse, clock: level.house || gentle ? -1 : timeOf(level), finds: findsOf(level).map(() => false), shots: [], cool: 0, spin: 0, stone: 0, bright: k.bright && !level.house ? KIT.bright : 0, meter: 0, fly: 0, wind, wings: 0, edge: false, was: false, stood: true, late: false, over: false, pace: 0, score: k.score ?? 0 };
}
export const cloneKit = (k: KitState): KitState => ({ ...k, finds: k.finds.slice(), shots: k.shots.map(q => ({ ...q })) });

const winged = (k: KitState) => k.shade === 'moth' || k.shade === 'stone';
/** He sees nothing of being safe: he is stone, or shines. */
export const unmoved = (s: State) => !!s.kit && (s.kit.stone > 0 || s.kit.bright > 0);
/** Before anything else in a step: the clock, and what the pressed keys come to. */
export function kitBefore(s: State, inp: Input, emit: Emit): Input {
  const k = s.kit!, act = !!inp.act && !s.won; k.edge = act && !k.was; k.was = act; if (k.cool > 0) k.cool -= DT; if (k.spin > 0) k.spin -= DT;
  // Gentle mode may be switched on in the middle of a level: then nobody counts any more.
  if (s.gentle) k.clock = -1; else if (k.clock > 0 && !s.won) { const was = k.clock; k.clock = Math.max(0, was - DT); if (was > KIT.press && k.clock <= KIT.press) emit('hurry', s.x, s.y); if (!k.clock) { k.late = true; emit('time-up', s.x, s.y); } }
  if (k.bright > 0) { k.bright = Math.max(0, k.bright - DT); s.safe = Math.max(s.safe, 0.06); if (!k.bright) emit('blaze-off', s.x, s.y); }
  if (k.stone > 0) { k.stone -= DT; s.safe = Math.max(s.safe, 0.06); if (k.stone <= 0 || k.edge) { k.stone = 0; k.edge = false; k.cool = 0.5; emit('stone-off', s.x, s.y); } else return { x: 0, jump: false, dash: false, duck: false }; }
  return inp;
}
/** How fast he goes, as a part of what is usual. */
export const paceOf = (s: State) => (!s.kit ? 1 : s.kit.shade !== 'carp' ? (s.wet ? 1 : 1 + RUN.more * s.kit.pace) : s.wet ? KIT.swim : s.grounded ? KIT.waddle : 1);
/** What a run adds to a jump; and how well he holds the ground when he turns round in one. */
export const leapOf = (s: State) => (s.kit && !s.wet ? RUN.jump * s.kit.pace : 0);
export function gripOf(s: State, move: number, emit: Emit) { if (!s.kit || !s.trove) return 1; const on = s.grounded && move * s.vx < 0 && Math.abs(s.vx) > (s.trove.skid ? 3 : RUN.skid); if (on && !s.trove.skid) emit('skid', s.x, s.y); s.trove.skid = on; return on ? RUN.grip : 1; }
function runUp(s: State, emit: Emit) {
  const k = s.kit!, was = k.pace; if (s.wet || k.shade === 'carp' || s.slide || s.stun > 0) k.pace = 0; else if (s.prevDash && Math.abs(s.vx) > RUN.from) { if (s.grounded && s.dashT <= 0) k.pace = Math.min(1, was + DT / RUN.gather); } else k.pace = Math.max(0, was - DT / (s.grounded ? RUN.spill : 1.2));
  if (k.pace === 1 && was < 1) emit('full-run', s.x, s.y);
}
/** The carp needs no breath. */
export const breathless = (s: State) => s.kit?.shade === 'carp';

/** After the pull downwards and before he moves: wings, and fins. `under`: all of him is in the water. */
export function kitAir(s: State, inp: Input, jumpEdge: boolean, under: boolean, held: boolean, emit: Emit) {
  const k = s.kit!; k.wings = 0; runUp(s, emit);
  if (k.shade === 'carp' && under && !held && s.dashT <= 0 && s.stun <= 0) { const goal = inp.jump ? KIT.dive : inp.duck ? -KIT.dive : 0; if (s.vy < KIT.dive + 0.1) s.vy += clamp(goal - s.vy, -KIT.steer * DT, KIT.steer * DT); }
  if (!winged(k) || s.wet) { k.meter = k.fly = 0; k.stood = s.grounded; return; }
  if (k.stood && !s.grounded && s.vy > 8 && k.meter >= 1) { k.fly = KIT.air; emit('fly', s.x, s.y); }
  if (s.grounded) { k.fly = 0; if (s.dashT <= 0) k.meter = clamp(k.meter + (Math.abs(s.vx) > KIT.run ? DT / KIT.gather : -DT / KIT.spill), 0, 1); }
  else if (k.fly <= 0 && k.meter < 1) k.meter = Math.max(0, k.meter - DT / KIT.spill * 0.5);
  if (!s.grounded && s.dashT <= 0 && k.stone <= 0 && s.stun <= 0) {
    if (k.fly > 0 || k.wind) {
      k.wings = 2; if (jumpEdge && !k.stood) { s.vy = Math.max(s.vy, KIT.beat); s.jumping = false; emit('flap', s.x, s.y); }
      if (inp.jump) s.vy = Math.max(s.vy, Math.min(KIT.rise, s.vy + 78 * DT)); if (!k.wind && (k.fly -= DT) <= 0) { k.fly = 0; k.meter = 0; emit('fly-end', s.x, s.y); }
      if (s.y > ceiling() && !(s.trove && (s.trove.room >= 0 || s.trove.climb >= 0))) s.vy = Math.min(s.vy, 0);
    }
    if (inp.jump && s.vy < -KIT.glide) { s.vy = -KIT.glide; k.wings = k.wings || 1; }
  }
  k.stood = s.grounded;
}
let roofOf: LevelData | null = null, roof = 0;
const ceiling = () => { if (roofOf !== level) { roofOf = level; roof = KIT.over + Math.max(level.goal.y, ...level.solids.map(o => o.y + o.h + Math.max(0, o.my ?? 0)), ...level.motes.map(m => m.y)); } return roof; };

/** Whether `by` puts out a creature of this kind. */
export const beats = (kind: Spawn['kind'], by: 'spark' | 'hammer' | 'spin' | 'bright' | 'stone') => !FIRM.has(kind) && !(by === 'spark' && PROOF.has(kind));
/** How many times the usual size somebody is just now. */
export const sizeOf = (s: State, sp: Spawn) => (sp.big && !(sp.shrinks !== undefined && s.glow[sp.shrinks] > 0) ? sp.big : 1);
const live = (s: State, e: Enemy, i: number) => e.alive && (!e.down || level.spawns[i].kind === 'roly') && !(level.gates && e.side !== s.side);
function beat(s: State, e: Enemy, i: number, dir: number, emit: Emit) {
  if (level.spawns[i].kind === 'stamper') { e.down = DT; e.vx = dir; emit('topple', e.x, e.y, i); return; }
  e.alive = false; e.clock = 0; emit('stomp', e.x, e.y, i);
}
/** Everybody within (rx, ry) of a point. */
function around(s: State, x: number, y: number, rx: number, ry: number, by: 'spark' | 'hammer' | 'spin' | 'bright' | 'stone', emit: Emit): number {
  let n = 0; s.enemies.forEach((e, i) => { const sp = level.spawns[i], b = sizeOf(s, sp); if (!live(s, e, i) || Math.abs(e.x - x) > rx + 0.35 * b || Math.abs(e.y + 0.4 * b - y) > ry + 0.4 * b) return; if (!beats(sp.kind, by)) { if (by === 'spark' && PROOF.has(sp.kind)) n++; return; } n++; beat(s, e, i, Math.sign(e.x - s.x) || s.face, emit); }); return n;
}
/** Whoever is in the way of a slide, or of a tumblelamp that is alight (sim-roll.ts). `row`: how many it was before; returns how many it is now. */
export function bowlOver(s: State, x: number, y: number, rx: number, ry: number, dir: number, emit: Emit, row: number): number {
  s.enemies.forEach((e, i) => { const sp = level.spawns[i], b = sizeOf(s, sp); if (!live(s, e, i) || !beats(sp.kind, 'bright') || Math.abs(e.x - x) > rx + 0.35 * b || Math.abs(e.y + 0.4 * b - y) > ry + 0.4 * b) return; row++; beat(s, e, i, dir, (type, ex, ey, k) => emit(type, ex, ey, k, row)); }); return row;
}
/** What sim.ts lends: the top of whatever solid thing is at a point, or null; and the numbers of the brambles and blocks of ice within reach of one. */
export interface Ground { at(x: number, y: number): number | null; soft(x: number, y: number, r: number): number[] }
/** After everybody has moved: what he does with his shade, what he has thrown, and the shades that hang here. */
export function kitAct(s: State, inp: Input, ground: Ground, emit: Emit) {
  const k = s.kit!, clear = (x: number, y: number, r: number) => { const all = ground.soft(x, y, r); for (const i of all) { const o = level.solids[i]; s.brambles[i] = true; emit(o.kind === 'frost' ? 'melt' : 'burst', o.x + o.w / 2, o.y + o.h / 2, i); } return all.length; };
  if (k.bright > 0) around(s, s.x, s.y + 0.5, 0.5, 0.6, 'bright', emit);
  if (k.stone > 0 && !s.grounded && s.vy < 0) around(s, s.x, s.y + 0.3, 0.5, 0.5, 'stone', emit);
  if (k.edge && k.cool <= 0 && s.stun <= 0 && !s.won) {
    const count = (by: Shot['by']) => k.shots.filter(q => q.by === by).length;
    if (k.shade === 'spark' && count('spark') < KIT.spark.most) { const q = KIT.spark; k.cool = q.cool; k.shots.push({ by: 'spark', x: s.x + s.face * 0.4, y: s.y + 0.62, vx: s.face * q.v, vy: q.drop, t: 0 }); emit('spark', s.x + s.face * 0.5, s.y + 0.62); }
    else if (k.shade === 'tinker' && count('hammer') < KIT.hammer.most) { const q = KIT.hammer; k.cool = q.cool; k.shots.push({ by: 'hammer', x: s.x + s.face * 0.2, y: s.y + 1, vx: s.face * q.v + s.vx * 0.5, vy: q.up, t: 0 }); emit('hammer', s.x, s.y + 1); }
    else if (k.shade === 'stone' && inp.duck) { k.stone = KIT.stone; s.vx = 0; s.dashT = 0; s.jumping = false; k.fly = 0; emit('stone-on', s.x, s.y); }
    else if (winged(k)) { k.spin = KIT.spin; k.cool = KIT.spin + 0.08; emit('spin', s.x, s.y); }
  }
  if (k.spin > 0) { around(s, s.x, s.y + 0.5, KIT.reach - 0.35, 0.65, 'spin', emit); clear(s.x, s.y + 0.4, KIT.reach); }
  if (k.shots.length) k.shots = k.shots.filter(q => {
    const c = q.by === 'spark' ? KIT.spark : KIT.hammer; q.t += DT; q.vy -= c.g * DT; q.x += q.vx * DT; q.y += q.vy * DT; const end = () => { emit('spark-pop', q.x, q.y, undefined, q.by === 'spark' ? 0 : 1); return false; };
    if (q.t > c.lasts || Math.abs(q.x - s.x) > 17 || q.y < s.y - 16) return false;
    if (around(s, q.x, q.y, c.r, c.r, q.by, emit)) return end(); if (clear(q.x, q.y, c.r)) return end();
    if (q.by === 'spark') { const top = ground.at(q.x, q.y - c.r); if (top !== null) { if (q.vy < 0 && top - (q.y - c.r) < 0.42) { q.y = top + c.r; q.vy = KIT.spark.hop; } else return end(); } }
    return true;
  });
  findsOf(level).forEach((p, i) => { if (k.finds[i] || isBoxed(level, i) || s.won || Math.abs(s.x - p.x) > 0.95 || Math.abs(s.y + HERO.h / 2 - p.y) > 1.1 || level.gates && s.side) return; k.finds[i] = true; wear(s, p.shade); if (s.hp < 3) s.hp++; emit('shade-on', p.x, p.y, i, SHADES.indexOf(p.shade)); });
}
export function wear(s: State, shade: Shade | null) { const k = s.kit!; Object.assign(k, { shade, meter: 0, fly: 0, stone: 0, spin: 0, wings: 0 }); if (!shade || shade !== 'moth' && shade !== 'stone') k.wind = false; }
/** Something would hurt him: true if the shade has taken it. The tinker, small under his iron hat, minds nothing that is only thrown. */
export function shaded(s: State, emit: Emit): 'took' | 'rang' | null {
  const k = s.kit; if (!k?.shade) return null;
  if (k.shade === 'tinker' && s.duck && !s.enemies.some((e, i) => live(s, e, i) && Math.abs(e.x - s.x) < 1.1 * sizeOf(s, level.spawns[i]) && Math.abs(e.y - s.y) < 1.3)) { s.safe = 0.35; emit('rang', s.x, s.y); return 'rang'; }
  emit('shade-off', s.x, s.y, undefined, SHADES.indexOf(k.shade)); wear(s, null); return 'took';
}
/** He is set down at a post again. `out`: no hearts were left. */
export function kitBack(s: State, out: boolean, emit: Emit) {
  const k = s.kit!; Object.assign(k, { shots: [], cool: 0, spin: 0, stone: 0, bright: 0, meter: 0, fly: 0, wings: 0, stood: true, late: false, pace: 0 }); if (!out || s.gentle) return;
  wear(s, null); k.wind = false; if (k.clock >= 0) k.clock = timeOf(level); if (k.wicks <= 0) { k.over = true; emit('dark', s.x, s.y); return; } k.wicks--; emit('wick-out', s.x, s.y, undefined, k.wicks);
}
export function moreWicks(k: { wicks: number }, n = 1) { k.wicks = Math.min(KIT.most, k.wicks + n); }
/** At the end of a step: what its events are worth. */
export function kitAfter(s: State, emit: Emit) {
  const k = s.kit!; let up = 0; for (const e of s.events) { k.score += pointsFor(e.type, e.n); if (e.type === 'win') pictureNow(s); if (e.type === 'win') k.score += 50 * Math.max(0, Math.ceil(k.clock)); if (e.type === 'mote' || e.type === 'glint') { if (++k.purse >= KIT.motes) { k.purse -= KIT.motes; up++; } } else if ((e.type === 'stomp' || e.type === 'tuck-roll' || e.type === 'tuck-wings' || e.type === 'burr-out' || e.type === 'reel-out' || e.type === 'rocket-pop') && (e.n ?? 0) >= KIT.row) up++; }
  for (; up > 0; up--) { moreWicks(k); emit('wick-up', s.x, s.y + 1.2, undefined, k.wicks); }
}
