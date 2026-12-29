/** What goes on in the bonus houses, stepped with the rest of the game. The hero moves by the same rules as everywhere; nothing here can hurt him, run out or be lost for good. Pure rules, nothing drawn. */
import { HOUSE_TUNE } from './audio-map';
import { CREATURES, type Creature } from './house-creatures';
import { level, type HouseKind } from './level';
import { BEDS, COLD, DRUM_AT, DRUM_WIDE } from './levels/houses';
import { DREAMS, type DreamsState } from './sim-dreams';
import { LOST_RULE, ODD_RULE, type LostState, type OddState } from './sim-lost';
import { GLOBES_RULE, STOVE_RULE, type GlobesState, type StoveState } from './sim-warm';
import { PRACTICE_RULE, TANGLE_RULE, type PracticeState, type TangleState } from './sim-music';
import { DROWSY, type DrowsyState } from './sim-drowsy';
import { DOOR, give, type HouseRule } from './sim-house-kit';
import { STORE, type ChestState } from './sim-chest';
import { LINE, type RowState } from './sim-row';
import { SPARE, type SpareState } from './sim-spare';
import { CUP, type CupState } from './sim-cup';
import { DRAWERS, POST, type DrawersState, type PostState } from './sim-marks';
import { SAIL, type SailState } from './sim-sail';
import type { Emit } from './sim-base';
import type { Input, State } from './sim';
export { DOOR };

export type HouseEvent =
  /** the way out: he has gone through the door */ | 'leave'
  /** the house has given its gift; from now on it counts as visited */ | 'gift'
  /** shadow: closer, `n` of 3; creature found for the `i`th time and awake */ | 'warmer' | 'alive'
  /** moths: child `i` follows, has lost him, is in bed */ | 'join' | 'lost' | 'tucked'
  /** drums: drum `i` hums, the `n`th note of the phrase; he lands on drum `i`: `n` 1 the right one, 2 the same again, 0 a funny one; phrase `i` is done */ | 'hum' | 'note' | 'phrase'
  /** drowsy: thing `n` nods off, the last one wakes again */ | 'nod-off' | 'stir-up'
  /** dreams: he rings the bell, dream `i` gets up, he is on its back */ | 'ring' | 'dream' | 'aboard'
  /** spare: star `n` stays where he was highest, the drawing is whole */ | 'star-left' | 'drawn'
  /** sail: his feet are in colour `n`, mark `n` is on the sheet, the sheet goes up */ | 'dip' | 'print' | 'hoisted'
  /** cup: landing `n` rings the china, the second cup is in sight */ | 'china' | 'view'
  /** post: line `n` lights up, his own is drawn; drawers: drawer `i` comes up, the `n`th */ | 'mark' | 'measured' | 'drawer'
  /** lost: basket `i` is opened; odd: drum `i` stops at picture `n`, all three agree, or they do not */ | 'open' | 'reel' | 'match' | 'again'
  /** stove: a landing on the bellows, the `n`th; the soup is ready; globes: the snow settles in globe `i`, two are alike (the `n`th pair), two are not */ | 'puff' | 'soup' | 'globe' | 'pair' | 'cloud'
  /** tangle: the light sets off, comes out over stand `i`, `n` 1 where he waits for it; practice: key `i` sounds, `n` 1 under his feet, 0 played back */ | 'tangle-go' | 'tangle-out' | 'practice-note'
  /** the hidden room: the lantern of world `n` takes him in, and has him */ | 'lantern' | 'warp'
  /** the lamplighter's store: a guard jumps, throws a wick, is beaten; the lid goes up; the hook is his */ | 'guard-hop' | 'wick' | 'guard-out' | 'lid' | 'hook';

export interface ShadowState { /** how often the creature was found, 0 to `findsOf` */ found: number; /** seconds since it last woke, or -1 while it is in pieces */ awake: number; /** how far apart the shadows lie, in units on the screen */ misfit: number;
  /** 0 far, 1 it fits: the hint */ warm: number; step: number; /** seconds he has stood still where it fits */ still: number; /** seconds of searching */ search: number }
export type ChildMode = 'wait' | 'follow' | 'bed' | 'asleep' | /** Crumb, after the gift, or when he has brought her along */ 'yours';
export interface Child { x: number; y: number; vx: number; vy: number; mode: ChildMode; /** seconds in this mode */ t: number; /** 0 cold and waiting, 1 warm enough to fly */ heat: number }
export interface DrumState { /** which phrase, 0 to 2, or 3 when all are done */ phrase: number; /** how many of its notes he has played */ at: number; /** where in the tune the hum is, in seconds, or -1 */ hum: number; /** seconds until the next hum begins */ rest: number; /** notes hummed so far */ sung: number; /** drum last landed on, or -1 */ last: number;
  /** seconds since he last got one right or it was last hummed */ idle: number; /** seconds he has looked for the next drum, hums and all */ long: number; /** per drum: seconds since it last sounded, and what that was: 0 funny, 1 right, 2 the same again, 3 hummed */ rang: number[]; how: number[] }
/** What each house keeps of its own while he is in it. A new house adds its state here and its rules to `RULES` below. */
interface Parts { shadow: ShadowState; moths: Child[]; drums: DrumState; drowsy: DrowsyState; dreams: DreamsState; spare: SpareState; sail: SailState; cup: CupState; post: PostState; drawers: DrawersState; lost: LostState; odd: OddState; stove: StoveState; globes: GlobesState; tangle: TangleState; practice: PracticeState; row: RowState; chest: ChestState }
export type HouseState = { /** seconds in the house */ t: number; /** seconds since the gift, 0 before it */ gift: number; /** seconds he has pushed at the door */ push: number; left: boolean; } & { [K in HouseKind]: Parts[K] | null };

/** For each house: what it starts with, how to copy that, and its step. */
const RULES: { [K in HouseKind]: HouseRule<Parts[K]> } = {
  shadow: { start: () => ({ found: 0, awake: -1, misfit: 9, warm: 0, step: 0, still: 0, search: 0 }), copy: q => ({ ...q }), step: (s, h, q, dt, emit) => stepShadow(s, h, q, dt, emit) },
  moths: { start: () => COLD.map((p, i) => ({ ...p, vx: 0, vy: 0, mode: i === CRUMB && level.turn === 1 ? 'yours' : 'wait', t: 0, heat: 0 })), copy: all => all.map(c => ({ ...c })), step: (s, h, all, dt, emit) => stepMoths(s, h, all, dt, emit) },
  drums: { start: () => ({ phrase: 0, at: 0, hum: -1, rest: 0.7, sung: 0, last: -1, idle: 0, long: 0, rang: DRUM_AT.map(() => 99), how: DRUM_AT.map(() => 3) }), copy: d => ({ ...d, rang: d.rang.slice(), how: d.how.slice() }), step: (s, h, d, dt, emit, inp, fell) => stepDrums(s, h, d, inp, fell, dt, emit) },
  drowsy: DROWSY, dreams: DREAMS, spare: SPARE, sail: SAIL, cup: CUP, post: POST, drawers: DRAWERS, lost: LOST_RULE, odd: ODD_RULE, stove: STOVE_RULE, globes: GLOBES_RULE, tangle: TANGLE_RULE, practice: PRACTICE_RULE, row: LINE, chest: STORE,
};
const KINDS = Object.keys(RULES) as HouseKind[];
export const newHouse = (): HouseState => { const h = { t: 0, gift: 0, push: 0, left: false } as HouseState; for (const k of KINDS) Object.assign(h, { [k]: level.house === k ? RULES[k].start() : null }); return h; };
export const cloneHouse = (h: HouseState): HouseState => { const c = { ...h }, copy = <K extends HouseKind>(k: K) => { const part = h[k] as Parts[K] | null; if (part) Object.assign(c, { [k]: RULES[k].copy(part) }); }; KINDS.forEach(copy); return c; };
const stepPart = <K extends HouseKind>(k: K, s: State, h: HouseState, dt: number, emit: Emit, inp: Input, fell: number) => { const part = h[k] as Parts[K] | null; return part ? RULES[k].step(s, h, part, dt, emit, inp, fell) : undefined; };

/** One step, after he has moved. `fell`: how fast he was falling if he has landed in this step, else 0. Gives back where he was hurt from, if he was. */
export function stepHouse(s: State, h: HouseState, inp: Input, fell: number, dt: number, emit: Emit): number | undefined {
  h.t += dt; if (h.gift) h.gift += dt;
  const from = level.house ? stepPart(level.house, s, h, dt, emit, inp, fell) : undefined;
  // Up on the lamplighter's line there is no door: the way out is on.
  if (level.house === 'row') return;
  h.push = s.x < DOOR.x && s.grounded && inp.x < 0 ? h.push + dt : 0;
  if (!h.left && h.push > (h.gift ? DOOR.done : DOOR.shy)) { h.left = true; emit('leave'); }
  return typeof from === 'number' ? from : undefined;
}

// ------------------------------------------------------------------ A: the Shadow House
/** `z`: the screen, behind him. `flame`: how high above his feet his light is. `fits`: how far apart the shadows may lie when he stands still; they slide together then. `eased`: how much further when he has searched for `patience` seconds and a while longer; `climb`: the same where he has to climb, which nobody thinks of at once. `pacing`: from then on he need not even stand still for it, and a little later he may hop about.
 * `still`: how long and how still he stands. `awake`: how long the creature plays before its scraps hang elsewhere; `hang`: how long that takes. */
export const SCREEN = { z: -7, x0: 0.7, x1: 13.3, y0: 0.9, y1: 9, flame: 0.55, fits: 0.5, eased: 0.5, patience: 4, climb: 2.5, pacing: 12, still: 0.4, slow: 0.7, awake: 2.3, hang: 1, far: 2.2 };
export interface Point { x: number; y: number }
export interface Hung extends Point { z: number; m: number }
/** For each creature the places where it can be found, one after the other, floor or shelf, and where on the screen its middle then is. */
export const SPOTS: { x: number; y: number; to: Point }[][] = [
  [{ x: 6.4, y: 0, to: { x: 9.7, y: 4.4 } }, { x: 9.6, y: 1.7, to: { x: 4.6, y: 5 } }, { x: 3.2, y: 0, to: { x: 8.6, y: 4.5 } }],
  [{ x: 9.9, y: 1.7, to: { x: 4.8, y: 4.9 } }, { x: 5.4, y: 3.4, to: { x: 9.9, y: 5.9 } }],
  [{ x: 6.2, y: 3.4, to: { x: 9.9, y: 5.8 } }, { x: 11.9, y: 0, to: { x: 6.4, y: 4.4 } }],
];
/** How often the creature has to be found. */
export const findsOf = (turn: number) => SPOTS[turn].length;
export const flameOf = (s: Point): Point => ({ x: s.x, y: s.y + SCREEN.flame });
/** The one rule of the house: where the light of a flame at `f`, in the plane he walks in, throws the shadow of a point onto the screen. */
export const cast = (f: Point, p: Point & { z: number }): Point => { const k = SCREEN.z / p.z; return { x: f.x + (p.x - f.x) * k, y: f.y + (p.y - f.y) * k }; };
/** Where the scraps hang so that their shadows make the creature for somebody at spot `n`. A scrap at depth z throws a shadow SCREEN.z / z times its size. */
export function hang(turn: number, n: number): Hung[] {
  const spot = SPOTS[turn][n], f = flameOf(spot); return CREATURES[turn].parts.map(({ at, m }) => ({ z: SCREEN.z / m, m, x: f.x + (spot.to.x + at[0] - f.x) / m, y: f.y + (spot.to.y + at[1] - f.y) / m }));
}
/** How far the worst shadow lies from its place in the creature, wherever on the screen the creature as a whole is. 0 is a perfect fit. */
export function misfit(f: Point, hung: Hung[], c: Creature) {
  const off = hung.map((h, i) => { const p = cast(f, h); return { x: p.x - c.parts[i].at[0], y: p.y - c.parts[i].at[1] }; }), mx = off.reduce((a, o) => a + o.x, 0) / off.length, my = off.reduce((a, o) => a + o.y, 0) / off.length;
  return Math.max(...off.map(o => Math.hypot(o.x - mx, o.y - my)));
}
const ease = (k: number) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
/** Where the scraps are at this moment: they glide to their next places while the creature plays. */
export function hungNow(h: ShadowState, turn = level.turn ?? 0): Hung[] {
  const n = Math.min(h.found, findsOf(turn) - 1), to = hang(turn, n); if (h.awake < 0 || !h.found || h.found >= findsOf(turn)) return to;
  const from = hang(turn, n - 1), k = ease((h.awake - (SCREEN.awake - SCREEN.hang)) / SCREEN.hang); return to.map((p, i) => ({ ...p, x: from[i].x + (p.x - from[i].x) * k, y: from[i].y + (p.y - from[i].y) * k }));
}
/** Where the middle of each shadow is on the screen at this moment, with his flame at `f`. While he stands still where it fits, and for as long as the creature is awake, they are drawn together into it. `whole`: how far, 0 to 1; `mid`: the middle of the creature. */
export function shadowsNow(h: ShadowState, f: Point, turn = level.turn ?? 0): { at: Point[]; whole: number; mid: Point } {
  const { parts } = CREATURES[turn], raw = hungNow(h, turn).map(p => cast(f, p)), n = parts.length, mid = { x: raw.reduce((a, p, i) => a + p.x - parts[i].at[0], 0) / n, y: raw.reduce((a, p, i) => a + p.y - parts[i].at[1], 0) / n };
  const whole = h.awake < 0 ? ease(h.still / SCREEN.still) : h.found >= findsOf(turn) ? 1 : 1 - ease((h.awake - (SCREEN.awake - SCREEN.hang)) / SCREEN.hang);
  // All of it stays on the screen.
  mid.x += (Math.max(SCREEN.x0 + 3.3, Math.min(SCREEN.x1 - 3.3, mid.x)) - mid.x) * whole; mid.y += (Math.max(SCREEN.y0 + 2.1, Math.min(SCREEN.y1 - 3, mid.y)) - mid.y) * whole;
  return { at: raw.map((p, i) => ({ x: p.x + (mid.x + parts[i].at[0] - p.x) * whole, y: p.y + (mid.y + parts[i].at[1] - p.y) * whole })), whole, mid };
}
/** From 0 to 1 once he has looked for long: the place to stand begins to show, and the fit is taken less strictly. */
export const mercy = (h: ShadowState) => (h.awake >= 0 ? 0 : ease((h.search - (SPOTS[level.turn ?? 0][h.found]?.y ? SCREEN.climb : SCREEN.patience)) / 4.5));
/** How far apart the shadows may lie at this moment. Whoever has looked for very long is met half way, wherever he stands. */
export const reach = (h: ShadowState) => SCREEN.fits + SCREEN.eased * mercy(h) + Math.max(0, h.search - 14) * 0.08;
/** Where he has to stand now, or null when nothing is in pieces. */
export const spotNow = (h: ShadowState, turn = level.turn ?? 0) => (h.awake >= 0 || h.found >= findsOf(turn) ? null : SPOTS[turn][h.found]);
/** What the creature is, for the scarf. */
export const shadowName = (turn: number) => CREATURES[turn % CREATURES.length].id;

function stepShadow(s: State, h: HouseState, q: ShadowState, dt: number, emit: Emit) {
  if (q.awake >= 0) {
    q.awake += dt; if (q.found >= findsOf(level.turn ?? 0)) { if (q.awake > 1.1) give(h, emit); return; }
    if (q.awake < SCREEN.awake) return; q.awake = -1; q.search = q.still = q.step = 0;
  }
  q.search += dt; const turn = level.turn ?? 0; q.misfit = misfit(flameOf(s), hang(turn, q.found), CREATURES[turn]); q.warm = 1 - ease((q.misfit - SCREEN.fits) / (SCREEN.far - SCREEN.fits));
  // Each third of the way is told once, and again only after he has been well away from it.
  const step = Math.min(3, Math.floor(q.warm * 3 + 0.02)); if (q.search < 0.1) q.step = step; else if (step > q.step) { q.step = step; emit('warmer', s.x, s.y + SCREEN.flame, undefined, step); } else if (q.warm * 3 < q.step - 0.6) q.step = step;
  const fits = q.misfit < reach(q); q.still = fits && (s.grounded || q.search > SCREEN.pacing + 6) && Math.abs(s.vx) < SCREEN.slow + Math.max(0, q.search - SCREEN.pacing) ? q.still + dt : Math.max(0, q.still - 3 * dt);
  if (q.still > SCREEN.still) { const at = SPOTS[turn][q.found]; q.found++; q.awake = q.still = 0; q.warm = 1; emit('alive', at.to.x, at.to.y, q.found - 1); }
}

// ------------------------------------------------------------------ B: the Moth Nursery
/** `speed`: how fast each child flies; he runs at 8. `lose`: further off than this they cannot see his light. `join`: nearer than this they do, once they have been warmed for `thaw` seconds. `sees`: how near its own bed a child must be to go to it, and `by` how near he must be then. They are tucked in one after the other, `sinks` fast. `shy`: seconds until one that waits comes to him by itself; `late`: seconds until sleepy children begin to find their beds from further off. */
export const MOTHS = { speed: [4.8, 4.6, 4.4, 4.2, 3.7], lose: 6, join: 2.7, thaw: 0.5, sees: 3, by: 5, sinks: 1.4, late: 25, haste: 26, high: 0.95, shy: 4 };
export const CRUMB = 4;
/** Height of the floor under a place. */
const floorAt = (x: number) => level.solids.reduce((a, o) => (x > o.x && x < o.x + o.w && o.y + o.h < 9 ? Math.max(a, o.y + o.h) : a), 0);
function stepMoths(s: State, h: HouseState, all: Child[], dt: number, emit: Emit) {
  const fx = s.x, fy = s.y + 0.8, late = Math.max(0, h.t - MOTHS.late);
  all.forEach((c, i) => {
    c.t += dt; const bed = BEDS[i], d = Math.hypot(c.x - fx, c.y - fy), go = (m: ChildMode, e?: 'join' | 'lost' | 'tucked') => { c.mode = m; c.t = 0; if (e) emit(e, c.x, c.y, i); };
    let tx = c.x, ty = c.y, v = MOTHS.speed[i];
    if (c.mode === 'asleep') return;
    if (c.mode === 'bed') { tx = bed.x; ty = bed.y; v = MOTHS.sinks; if (Math.hypot(c.x - tx, c.y - ty) < 0.12) { c.x = tx; c.y = ty; c.vx = c.vy = 0; go('asleep', 'tucked'); return; } }
    else if (Math.hypot(c.x - bed.x, c.y - bed.y) < MOTHS.sees + late * 0.12 && (c.mode === 'wait' || Math.hypot(fx - bed.x, fy - bed.y) < MOTHS.by + late * 0.2) && c.mode !== 'yours' && !all.some(o => o.mode === 'bed')) go('bed');
    else if (c.mode === 'wait') { c.heat = Math.max(0, Math.min(1, c.heat + (d < MOTHS.join ? dt / MOTHS.thaw : -dt / 3))); if (c.heat >= 1) go('follow', 'join'); /* It sinks to where he can reach it, and shivers there. */ ty = Math.min(c.y, floorAt(c.x) + MOTHS.high); v = 1.6; /* Left alone for long, it plucks up courage. */ if (c.t > MOTHS.shy) { tx = fx; ty = Math.max(floorAt(c.x) + 0.5, fy); v = 2.6; } }
    else {
      if (c.mode === 'follow' && d > MOTHS.lose) { c.heat = 0.4; go('wait', 'lost'); return; }
      // A loose cloud round his light, each with its own place, trailing behind him.
      const a = i * 2.4 + h.t * (0.9 + 0.13 * i), r = c.mode === 'yours' ? 0.7 : 0.55 + 0.1 * i; tx = fx - s.face * (0.75 + 0.16 * i) + Math.cos(a) * r; ty = Math.max(floorAt(c.x) + 0.35, fy + 0.35 + Math.sin(a * 1.3) * r * 0.7); if (c.mode === 'yours') v = 9;
      tx = Math.max(0.6, Math.min(level.view!.x1 - 1, tx));
    }
    // It speeds up, slows down before it arrives, and never flies faster than its wings allow.
    const dx = tx - c.x, dy = ty - c.y, l = Math.hypot(dx, dy) || 1, want = Math.min(v, l * 5), ax = (dx / l) * want - c.vx, ay = (dy / l) * want - c.vy, al = Math.hypot(ax, ay) || 1, k = Math.min(1, (MOTHS.haste * dt) / al);
    c.vx += ax * k; c.vy += ay * k; c.x += c.vx * dt; c.y += c.vy * dt;
  });
  // When all are quiet, one of them is not, unless he has asked her to stay at home.
  const crumb = all[CRUMB]; if (!h.gift && all.every(c => c.mode === 'yours' || (c.mode === 'asleep' && c.t > 1.1))) { if (level.turn !== 2) { crumb.mode = 'yours'; crumb.t = 0; } give(h, emit); }
}

// ------------------------------------------------------------------ C: the Drum House
/** `beat`: seconds in one step of the tune. `toss`: how fast a drum sends him up, and with jump held. `late`: a press so long after a landing still makes it a high one. `patience`: after so long the phrase is hummed again; `show`: from then on the next drum begins to glow. `near`: after so long the drum beside it passes his beat on to it, and after `any` every drum does. */
export const DRUMS = { beat: 0.3, near: 4, any: 7, toss: 9, high: 14.8, late: 0.12, patience: 7, show: 0.5, soft: 4, between: 0.9 };
/** Which notes of the tune each phrase has: from, and up to. The last one ends it. */
export const PHRASES = [[0, 2], [0, 4], [4, 8]];
/** The drum he is asked for, or -1 when all is played. */
export const nextDrum = (d: DrumState) => (d.phrase < PHRASES.length ? HOUSE_TUNE[PHRASES[d.phrase][0] + d.at][1] : -1);
/** How strongly that drum shows itself, 0..1. */
export const showNext = (d: DrumState) => (nextDrum(d) < 0 || d.hum >= 0 || d.rest > 0 ? 0 : ease((d.idle - DRUMS.show) / 0.8));
function stepDrums(s: State, h: HouseState, d: DrumState, inp: Input, fell: number, dt: number, emit: Emit) {
  for (let i = 0; i < d.rang.length; i++) d.rang[i] += dt; d.idle += dt; d.long = d.rest > 0 || d.phrase >= PHRASES.length ? 0 : d.long + dt;
  const sound = (i: number, how: number) => { d.rang[i] = 0; d.how[i] = how; };
  // The hum: what is still to play of this phrase, or once he has played it all, the whole tune by itself.
  const hum = () => { d.sung = d.phrase < PHRASES.length ? from + d.at : 0; d.hum = HOUSE_TUNE[d.sung][0] * DRUMS.beat; };
  const [from, ends] = PHRASES[d.phrase] ?? [0, HOUSE_TUNE.length];
  if (d.hum >= 0) { d.hum += dt; while (d.sung < ends && d.hum >= HOUSE_TUNE[d.sung][0] * DRUMS.beat) { const i = HOUSE_TUNE[d.sung][1]; sound(i, 3); emit('hum', DRUM_AT[i].x, DRUM_AT[i].y, i, d.sung); d.sung++; } if (d.sung >= ends && d.hum > HOUSE_TUNE[ends - 1][0] * DRUMS.beat + 0.5) { d.hum = -1; d.idle = 0; } }
  else if (d.rest > 0) { d.rest -= dt; if (d.rest <= 0) hum(); }
  else if (d.phrase < PHRASES.length && d.idle > DRUMS.patience) { hum(); d.idle = 0; }
  if (fell < DRUMS.soft) return;
  const on = DRUM_AT.findIndex(p => Math.abs(s.x - p.x) < DRUM_WIDE / 2 + 0.36 && Math.abs(s.y - p.y) < 0.02); if (on < 0) { d.last = -1; return; }
  const asked = nextDrum(d), right = asked >= 0 && (on === asked || (d.long > DRUMS.near && Math.abs(on - asked) < 2) || d.long > DRUMS.any), i = right ? asked : on, same = on === d.last; d.last = on;
  if (right) {
    if (on !== i) sound(on, 1);
    d.at++; d.idle = d.long = 0; if (d.hum >= 0) d.hum = -1; d.rest = 0; sound(i, 1); emit('note', DRUM_AT[i].x, DRUM_AT[i].y, i, 1);
    if (from + d.at >= ends) { emit('phrase', s.x, s.y, d.phrase); d.phrase++; d.at = 0; d.rest = DRUMS.between; if (d.phrase >= PHRASES.length) give(h, emit); }
  } else { sound(i, same ? 2 : 0); emit('note', DRUM_AT[i].x, DRUM_AT[i].y, i, same ? 2 : 0); }
  // The first landing tosses him on; if he comes down on the same drum again it lets him stand.
  if (!same || right) Object.assign(s, { vy: inp.jump ? DRUMS.high : DRUMS.toss, grounded: false, ride: -1, jumping: false, canDash: true, coyote: DRUMS.late });
}
