/** What is hidden in a level besides its own things (`Trove`, levels/troves.ts), and only where he has his kit with him (`State.kit`): in a recorded run nothing of it is there.
 *   tinderbox   hangs in the air, solid. Bumped from below it strikes a light and gives what it holds; then it is burnt out. `dim`: nobody sees it until his head has found it.
 *   matchbox    the same, of paper: bumped, it bursts. Some hold a mote.
 *   turnkey     wound up by standing on it. While it ticks, every mote is a matchbox and every matchbox is a mote.
 *   cord        comes down where a tinderbox was. He climbs it with the jump, into a loft over the clouds.
 *   hatch       a round lid in the floor. Small on it, he drops into a cellar.
 *   tuck        a walker in a paper shell, in the place of one of the level's creatures. Landed on it rolls up and is a tumblelamp (sim-roll.ts) until it wakes; with wings, it loses those first.
 * Whatever lies asleep can be carried: he runs into it with the dash held, and lets go to throw it.
 * It takes values from sim-base.ts, level.ts, sim-kit.ts and levels/troves.ts only: sim.ts imports it. */
import { level, type LevelData, type Pt, type Trove } from './level';
import { TROVES } from './levels/troves';
import { DT, HERO, clamp, type Emit } from './sim-base';
import { KIT, SHADES, bowlOver, findsOf, moreWicks, wear } from './sim-kit';
import type { Input, State } from './sim';
import type { Tumble } from './sim-roll';

export const TROVE = {
  /** a box is this wide and high; a full one gives so many motes, one a bump */ size: 1, ten: 10,
  /** seconds a turnkey ticks, and warns; how near it has an effect */ ticks: 8, warns: 2.5, gentle: 11, reach: 44,
  /** climbing: how fast, how near he has to be, how long he has to pull aside, and how high it goes before he is through */ climb: 5.6, grip: 0.42, pull: 0.1, tall: 9,
  /** how long he makes himself small on a hatch */ dip: 0.28,
  /** a prize pops up at this speed and sinks no faster than this; a bright wick hops */ up: 8, sink: 2.6, g: 24, hop: 9, runs: 3.4,
  /** a tuck sleeps this long, warns this long before it wakes, and hops this high */ naps: 7, stirs: 1.6, wing: 1.5,
};
/** How a run builds up while the dash is held: so much faster, so much more of a jump, and seconds until it is at its best and until it is gone. */
export const RUN = { more: 0.42, jump: 2.3, gather: 1, spill: 0.4, from: 6.8, /** turning round faster than this he skids, with so much of his grip */ skid: 8.6, grip: 0.4 };
export type Holds = 'mote' | 'ten' | 'wick' | 'bright' | 'cord' | 'shade0' | 'shade1' | '';
export interface Box { x: number; y: number; /** t: tinder, m: matches */ kind: 't' | 'm'; holds: Holds; dim: boolean; /** the room it is in, or -1 */ room: number }
export interface Room { kind: 'loft' | 'cellar'; /** its lower left corner, and its size */ x: number; y: number; w: number; h: number; /** where he is set down in it, and where he comes out again */ at: Pt; out: Pt }
/** Everything of one level in its place. */
export interface Plan { boxes: Box[]; keys: Pt[]; hatches: (Pt & { room: number })[]; cords: { x: number; y: number; box: number; room: number }[]; rooms: Room[]; walls: [x: number, y: number, w: number, h: number, room: number][]; motes: (Pt & { room: number })[]; lamps: Pt[]; tucks: [spawn: number, wings: number][]; boxed: boolean[] }
export interface Prize { what: Holds; x: number; y: number; vx: number; vy: number; t: number }
export interface TroveState {
  /** per box: how often it gives yet */ left: number[]; /** motes of the rooms that are his */ got: boolean[]; prizes: Prize[]; /** seconds a turnkey ticks yet, which one */ key: number; keyAt: number;
  /** per cord: seconds since it came down, 0 before */ cords: number[]; /** he hangs on this one, or -1; seconds he pulls aside; until he may take hold again */ climb: number; pull: number; off: number;
  /** the room he is in, or -1; seconds he is small on a hatch */ room: number; dip: number; /** the tumblelamp he carries, or -1 */ held: number; /** per tuck */ wings: boolean[]; asleep: number[]; /** he skids */ skid: boolean; /** the picture (`PICTURES`) he touched at the last lamp, or -1 */ pic: number;
}
export const troveOf = (l: LevelData): Trove | undefined => l.trove ?? TROVES[l.id];

const HIGH = 130, plans = new WeakMap<LevelData, Plan>(), NONE: Plan = { boxes: [], keys: [], hatches: [], cords: [], rooms: [], walls: [], motes: [], lamps: [], tucks: [], boxed: [] };
const holds = (c: string): Holds => (({ m: 'mote', x: 'ten', w: 'wick', b: 'bright', c: 'cord', '0': 'shade0', '1': 'shade1' } as Record<string, Holds>)[c] ?? '');
/** The rooms, three of each kind: floors, motes and boxes, from the lower left corner. */
const LOFTS: { walls: number[][]; motes: [number, number][]; boxes: [number, number, string][] }[] = [
  { walls: [[0, 0, 7, 1], [9.5, 1, 5, 1], [17, 2.2, 5, 1], [24, 1, 6, 1]], motes: [...row(2.5, 2, 5), ...arc(8.3, 3.4, 4), ...row(10, 2.9, 5), ...arc(15.8, 4.9, 4), ...row(17.5, 4.1, 5), ...arc(23, 4.4, 4), ...row(25, 2.9, 4)], boxes: [[26, 4.4, 'tw']] },
  { walls: [[0, 0, 6, 1], [8, 2, 3.5, 1], [13.5, 4, 3.5, 1], [19, 2, 3.5, 1], [24.5, 0, 5.5, 1]], motes: [...row(2, 1.9, 4), ...arc(7, 3.6, 3), ...row(8.3, 3.9, 3), ...arc(12.5, 5.6, 3), ...row(13.8, 5.9, 3), ...row(13.8, 6.9, 3), ...arc(18, 5.6, 3), ...row(19.3, 3.9, 3), ...row(25.2, 1.9, 5)], boxes: [[14.75, 7.6, 'tx']] },
  { walls: [[0, 0, 30, 1]], motes: [...row(5, 2, 6), ...row(5, 3, 6), ...arc(14, 3.4, 6), ...row(20, 2, 6), ...row(20, 3, 6)], boxes: [[11, 3.4, 'm'], [12, 3.4, 'mm'], [13, 3.4, 'tb'], [14, 3.4, 'mm'], [15, 3.4, 'm']] },
];
const CELLARS: typeof LOFTS = [
  { walls: [[-1, 0, 20, 1], [-2, 0, 1, 10], [-2, 9, 21, 1], [18, 3.6, 1, 6]], motes: [...row(4, 1.7, 5), ...row(4, 2.7, 5), ...row(4, 5.6, 5), ...row(11, 1.7, 5)], boxes: [[4, 3.9, 'm'], [5, 3.9, 'mm'], [6, 3.9, 'tx'], [7, 3.9, 'mm'], [8, 3.9, 'm']] },
  { walls: [[-1, 0, 20, 1], [-2, 0, 1, 10], [-2, 9, 21, 1], [18, 3.6, 1, 6], [6, 1, 2, 1.6], [8, 1, 2, 2.8], [10, 1, 2, 1.6]], motes: [...row(2.4, 1.7, 3), ...row(6.3, 3.4, 2), ...row(8.3, 4.6, 2), ...row(10.3, 3.4, 2), ...row(13, 1.7, 4), ...row(13, 2.7, 4)], boxes: [[8.5, 6.3, 'tw'], [14, 3.9, 'mm'], [15, 3.9, 'mm']] },
  { walls: [[-1, 0, 20, 1], [-2, 0, 1, 10], [-2, 9, 21, 1], [18, 3.6, 1, 6]], motes: [...row(3, 1.7, 13), ...row(5, 5.7, 9)], boxes: [[5, 3.9, 'mm'], [6, 3.9, 'm'], [7, 3.9, 'mm'], [8, 3.9, 'm'], [9, 3.9, 'tb'], [10, 3.9, 'm'], [11, 3.9, 'mm'], [12, 3.9, 'm'], [13, 3.9, 'mm']] },
];
function row(x: number, y: number, n: number): [number, number][] { return Array.from({ length: n }, (_, i) => [x + i, y]); }
function arc(x: number, y: number, n: number): [number, number][] { return Array.from({ length: n }, (_, i) => { const k = n > 1 ? i / (n - 1) : 0.5; return [x - 1.3 + 2.6 * k, y + 0.9 * Math.sin(Math.PI * k)]; }); }
const box = (x: number, y: number, c: string, room: number): Box => ({ x, y, kind: c[0] === 'm' ? 'm' : 't', holds: holds(c[1] ?? ''), dim: c[2] === '?', room });

export function planOf(l: LevelData): Plan {
  let p = plans.get(l); if (p) return p; const t = troveOf(l); if (!t) return NONE;
  p = { boxes: (t.boxes ?? []).map(([x, y, c]) => box(x, y, c, -1)), keys: t.keys ?? [], hatches: [], cords: [], rooms: [], walls: [], motes: (t.motes ?? []).map(([x, y]) => ({ x, y, room: -1 })), lamps: t.lamps ?? [], tucks: t.tucks ?? [], boxed: [] };
  const add = (kind: Room['kind'], n: number, out: Pt) => {
    const room = p!.rooms.length, d = (kind === 'loft' ? LOFTS : CELLARS)[n % 3], x = Math.round(out.x) - 4, y = HIGH + room * 40; p!.rooms.push({ kind, x, y, w: kind === 'loft' ? 30 : 18, h: 10, at: kind === 'loft' ? { x: x + 1.5, y: y + 1 } : { x: x + 0.8, y: y + 6 }, out });
    for (const [a, b, w, h] of d.walls) p!.walls.push([x + a, y + b, w, h, room]); for (const [a, b] of d.motes) p!.motes.push({ x: x + a, y: y + b, room }); for (const [a, b, c] of d.boxes) p!.boxes.push(box(x + a, y + b, c, room)); return room;
  };
  let lofts = 0, cellars = 0; p.boxes.slice().forEach((b, i) => { if (b.holds === 'cord') p!.cords.push({ x: b.x + 0.5, y: t.boxes![i][3] ?? b.y - 2.4, box: i, room: add('loft', (t.rooms ?? 0) + lofts++, { x: b.x + 0.5, y: t.boxes![i][3] ?? b.y - 2.4 }) }); });
  for (const h of t.hatches ?? []) p.hatches.push({ ...h, room: add('cellar', (t.rooms ?? 0) + cellars++, h) });
  p.boxed = [0, 1].map(n => p!.boxes.some(b => b.holds === `shade${n}`)); plans.set(l, p); return p;
}
/** Whether shade `i` of this level lies in a box and does not hang in the open. */
export const isBoxed = (l: LevelData, i: number) => !!planOf(l).boxed[i];
const gives = (b: Box) => (b.holds === 'ten' ? TROVE.ten : 1);
export function newTrove(): TroveState | null {
  const p = planOf(level); return { left: p.boxes.map(gives), got: p.motes.map(() => false), prizes: [], key: 0, keyAt: -1, cords: p.cords.map(() => 0), climb: -1, pull: 0, off: 0, room: -1, dip: 0, held: -1, wings: p.tucks.map(t => !!t[1]), asleep: p.tucks.map(() => 0), skid: false, pic: -1 };
}
export const cloneTrove = (t: TroveState): TroveState => ({ ...t, left: t.left.slice(), got: t.got.slice(), prizes: t.prizes.map(q => ({ ...q })), cords: t.cords.slice(), wings: t.wings.slice(), asleep: t.asleep.slice() });
/** The lamps and the rolled-up tucks that roll about with the level's own. */
export const troveTumbles = (make: (p: Pt) => Tumble): Tumble[] => { const p = planOf(level); return [...p.lamps.map(make), ...p.tucks.map((t, i) => ({ ...make(level.spawns[t[0]]), tuck: i, hid: true }))]; };

/** A turnkey ticks: motes are matchboxes now, near enough to him. */
export const turned = (s: State) => !!s.trove && s.trove.key > 0;
/** Whether box `i` stands in the way just now. */
export const firm = (s: State, i: number) => { const t = s.trove!, b = planOf(level).boxes[i]; return b.room === t.room && !(b.dim && t.left[i] === gives(b)) && !(b.kind === 'm' && (t.left[i] <= 0 || turned(s))) && !(b.holds === 'cord' && t.left[i] <= 0); };
/** Everything of it that is solid near him: f(x, y, w, h, the box or -1). `dim` ones are told as well, with `unseen`. */
export function eachBlock(s: State, x: number, r: number, f: (x: number, y: number, w: number, h: number, i: number, unseen: boolean) => void) {
  const t = s.trove!, p = planOf(level); if (p === NONE) return;
  for (const [a, b, w, h, room] of p.walls) if (room === t.room && a < x + r && a + w > x - r) f(a, b, w, h, -1, false);
  p.boxes.forEach((b, i) => { if (Math.abs(b.x + 0.5 - x) > r + 0.5) return; if (firm(s, i)) f(b.x, b.y, 1, 1, i, false); else if (b.dim && b.room === t.room && t.left[i] === gives(b)) f(b.x, b.y, 1, 1, i, true); });
  if (turned(s)) { const reach = Math.min(r, TROVE.reach); if (t.room < 0) level.motes.forEach((m, i) => { if (!s.motes[i] && m.ice === undefined && Math.abs(m.x - x) < reach) f(m.x - 0.5, m.y - 0.5, 1, 1, -1, false); }); p.motes.forEach((m, i) => { if (!t.got[i] && m.room === t.room && Math.abs(m.x - x) < reach) f(m.x - 0.5, m.y - 0.5, 1, 1, -1, false); }); }
}
/** The top of whatever is solid at a point, or null: for what he throws and what rolls. */
export function blockAt(s: State, x: number, y: number): number | null { let top: number | null = null; eachBlock(s, x, 1, (bx, by, w, h, _i, unseen) => { if (!unseen && x > bx && x < bx + w && y > by && y < by + h) top = Math.max(top ?? -Infinity, by + h); }); return top; }
/** The box at a point; -1 for anything else of it that is solid, -2 for nothing. */
export function boxAt(s: State, x: number, y: number): number { let hit = -2; eachBlock(s, x, 1, (bx, by, w, h, i, unseen) => { if (!unseen && x > bx && x < bx + w && y > by && y < by + h) hit = i; }); return hit; }
export function blockFloor(s: State, x: number, y0: number, y1: number): number | null { let top: number | null = null; eachBlock(s, x, 1, (bx, by, w, h, _i, unseen) => { if (!unseen && x >= bx && x <= bx + w && by + h >= y0 && by + h <= y1) top = Math.max(top ?? -Infinity, by + h); }); return top; }

/** Sideways. `x0`: where he was. */
export function blockX(s: State, x0: number, tall: number) {
  const hw = HERO.w / 2; eachBlock(s, s.x, 3, (x, y, w, h, _i, unseen) => {
    if (unseen || s.x + hw <= x || s.x - hw >= x + w || s.y >= y + h - 0.001 || s.y + tall <= y + 0.001 || x0 + hw > x + 0.02 && x0 - hw < x + w - 0.02) return;
    if (y + h - s.y < 0.22 && s.vy <= 2) { s.y = y + h; return; } s.x = x0 < x + w / 2 ? x - hw : x + w + hw; s.vx = 0; s.dashT = 0;
  });
}
/** Up and down. Whichever box his head is under the most is the one he bumps. */
export function blockY(s: State, y0: number, tall: number, emit: Emit) {
  const hw = HERO.w / 2; let hit = -2, near = 9, under = 0;
  eachBlock(s, s.x, 3, (x, y, w, h, i, unseen) => {
    if (s.x + hw - 0.04 <= x || s.x - hw + 0.04 >= x + w) return;
    if (!unseen && s.vy <= 0 && y0 >= y + h - 0.06 && s.y <= y + h) { s.y = y + h; s.vy = 0; s.grounded = true; s.foot = -1; s.ride = -1; }
    else if (s.vy > 0 && y0 + tall <= y + 0.05 && s.y + tall > y) { const d = Math.abs(x + w / 2 - s.x); if (d < near) { near = d; hit = i; under = y; } }
  });
  if (hit === -2) return; s.y = under - tall; s.vy = 0; if (hit >= 0) bump(s, hit, emit);
}
export function bump(s: State, i: number, emit: Emit, from = s.x) {
  const t = s.trove!, b = planOf(level).boxes[i], x = b.x + 0.5, top = b.y + 1;
  // Whoever stands on it is thrown off.
  s.chain = bowlOver(s, x, top + 0.4, 0.45, 0.35, Math.sign(x - from) || 1, emit, s.chain);
  if (t.left[i] <= 0) { emit('box-dull', x, b.y, i); return; }
  t.left[i]--; emit(b.kind === 'm' ? 'box-burst' : b.dim && t.left[i] === gives(b) - 1 ? 'box-found' : 'box', x, b.y + 0.5, i);
  if (b.holds === 'mote' || b.holds === 'ten' || b.kind === 't' && !b.holds) emit('glint', x, top + 0.6, i, 1);
  else if (b.holds === 'cord') { const n = planOf(level).cords.findIndex(c => c.box === i); t.cords[n] = DT; emit('cord', x, top, n); }
  else if (b.holds) { t.prizes.push({ what: b.holds, x, y: top + 0.1, vx: 0, vy: TROVE.up, t: 0 }); emit('prize-out', x, top, i); }
}

/** Before he moves, when everything else has pulled at him: a cord holds him. */
export function hang(s: State, inp: Input, emit: Emit) {
  const t = s.trove!; if (t.climb < 0) return; const c = planOf(level).cords[t.climb];
  if (s.stun > 0 || s.dashT > 0 || s.wet) { t.climb = -1; t.off = 0.5; return; }
  t.pull = Math.abs(inp.x) > 0.4 ? t.pull + DT : 0; if (t.pull > TROVE.pull) { t.climb = -1; t.off = 0.45; s.vy = 7.5; s.vx = Math.sign(inp.x) * 5; emit('climb', s.x, s.y); return; }
  s.vx = (c.x - s.x) * 12; s.vy = inp.jump ? TROVE.climb : inp.duck ? -TROVE.climb : 0; s.jumping = false; s.canDash = true; s.chain = 0; s.buffer = 0;
}
/** Out of a room, or up into one. */
function go(s: State, room: number, emit: Emit) {
  const t = s.trove!, p = planOf(level), from = p.rooms[t.room], to = p.rooms[room]; if (t.held >= 0 && s.tumbles) { s.tumbles[t.held].held = false; t.held = -1; } t.climb = -1; t.dip = 0; t.off = 0.6; t.prizes = []; t.key = 0;
  const at = to ? to.at : from.out; Object.assign(s, { x: at.x, y: at.y + (to ? 0 : to === undefined && from.kind === 'loft' ? 5 : 0.05), vx: 0, vy: 0, grounded: false, ride: -1, foot: -1, hill: -1, dashT: 0, jumping: false, coyote: 0, buffer: 0, chain: 0, safe: Math.max(s.safe, 1.2), face: 1 }); if (s.kit) { s.kit.shots = []; s.kit.fly = 0; s.kit.pace = 0; } t.room = room; s.peak = s.y; emit(to ? 'room-in' : 'room-out', s.x, s.y, room);
}
/** Set down at a post again: whatever room he was in, he is out of it. */
export function troveBack(s: State) { const t = s.trove; if (t) Object.assign(t, { room: -1, climb: -1, dip: 0, pull: 0, off: 0, held: -1, key: 0, prizes: [], skid: false }); }

/** After everybody has moved. True: he is in a room, and nothing of the level itself can reach him. */
export function stepTrove(s: State, inp: Input, emit: Emit): boolean {
  const t = s.trove!, p = planOf(level), k = s.kit!; if (p === NONE || s.won) return false; if (t.off > 0) t.off -= DT;
  // Turnkeys: time first, so that one that runs out can be wound again.
  if (t.key > 0) { const was = t.key; t.key = Math.max(0, was - DT); if (t.key < TROVE.warns && Math.floor(t.key * 3) !== Math.floor(was * 3)) emit('turnkey-tick', s.x, s.y); if (!t.key) { emit('turnkey-end', s.x, s.y); } }
  // One that has run down is wound again once he has stepped off it.
  if (!t.key && t.keyAt >= 0 && (!p.keys[t.keyAt] || Math.abs(s.x - p.keys[t.keyAt].x) > 1 || Math.abs(s.y - p.keys[t.keyAt].y) > 1)) t.keyAt = -1;
  if (s.grounded && t.room < 0) p.keys.forEach((q, i) => { if (t.keyAt !== i && Math.abs(s.x - q.x) < 0.5 && Math.abs(s.y - q.y) < 0.1) { t.key = s.gentle ? TROVE.gentle : TROVE.ticks; t.keyAt = i; emit('turnkey', q.x, q.y, i); } });
  const over = turned(s), close = (x: number, y: number, rx = 0.75, ry = 0.9) => Math.abs(s.x - x) < rx && Math.abs(s.y + HERO.h / 2 - y) < ry;
  if (over) p.boxes.forEach((b, i) => { if (b.kind === 'm' && !b.dim && b.room === t.room && t.left[i] > 0 && close(b.x + 0.5, b.y + 0.5)) { t.left[i] = 0; emit('glint', b.x + 0.5, b.y + 0.5, i, 1); } });
  else p.motes.forEach((m, i) => { if (!t.got[i] && m.room === t.room && close(m.x, m.y)) { t.got[i] = true; emit('glint', m.x, m.y, undefined, 1); } });
  // Prizes: they pop up, drift to and fro, and lie where they land.
  if (t.prizes.length) t.prizes = t.prizes.filter(q => {
    q.t += DT; q.vy = q.what === 'bright' ? q.vy - TROVE.g * DT : Math.max(-TROVE.sink, q.vy - TROVE.g * DT); const lies = q.vy === 0; if (q.what === 'bright') { if (q.t > 0.5 && !q.vx) q.vx = TROVE.runs * s.face; } else q.vx = lies ? 0 : q.vy < 0 ? 2.2 * Math.cos(q.t * 3.4) : 0.4;
    const y0 = q.y; q.x += q.vx * DT; q.y += q.vy * DT; const top = q.vy < 0 ? floorAt(s, q.x, q.y, y0 + 0.02) : null; if (top !== null) { q.y = top; q.vy = q.what === 'bright' ? TROVE.hop : 0; if (!q.vy) q.vx = 0; }
    if (q.y < s.y - 20 || q.t > 30) return false; if (q.t < 0.35 || !close(q.x, q.y + 0.4, 0.8, 1)) return true;
    if (q.what === 'wick') { moreWicks(k); emit('wick-up', q.x, q.y + 1, undefined, k.wicks); } else if (q.what === 'bright') { k.bright = KIT.bright; emit('blaze-on', q.x, q.y); } else { const i = q.what === 'shade1' ? 1 : 0, f = findsOf(level)[i]; if (!f) return false; k.finds[i] = true; wear(s, f.shade); if (s.hp < 3) s.hp++; emit('shade-on', q.x, q.y + 0.5, i, SHADES.indexOf(f.shade)); } return false;
  });
  // Cords.
  p.cords.forEach((c, i) => {
    if (!t.cords[i] || t.room >= 0) return; t.cords[i] += DT; if (t.cords[i] < 0.45) return; const y = p.boxes[c.box].y;
    if (t.climb === i) { if (s.y > y + TROVE.tall) go(s, c.room, emit); else if (s.grounded) { t.climb = -1; t.off = 0.2; } }
    else if (t.climb < 0 && t.off <= 0 && !s.grounded && s.dashT <= 0 && s.stun <= 0 && Math.abs(s.x - c.x) < TROVE.grip && s.y > c.y + 0.3 && s.y < y + TROVE.tall) { t.climb = i; t.pull = 0; s.vy = 0; if (k.fly) k.fly = 0; emit('climb', s.x, s.y, i); }
  });
  // Hatches, and the ways out.
  if (t.room < 0) { const at = s.grounded && inp.duck && !s.slide ? p.hatches.find(h => Math.abs(s.x - h.x) < 0.55 && Math.abs(s.y - h.y) < 0.1) : undefined; t.dip = at ? t.dip + DT : 0; if (at && t.dip > TROVE.dip) go(s, at.room, emit); }
  else { const r = p.rooms[t.room]; if (r.kind === 'loft' ? s.y < r.y - 4 || s.x > r.x + r.w - 0.9 && s.grounded : s.x > r.x + r.w + 0.3) go(s, -1, emit); else { if (s.x < r.x - 0.6) { s.x = r.x - 0.6; s.vx = 0; } if (s.y > r.y + r.h - 1.2 && r.kind === 'loft') s.vy = Math.min(s.vy, 0); } }
  return t.room >= 0;
}
/** The highest floor at x between two heights, of the level's own fixed ground or of a box. */
function floorAt(s: State, x: number, y0: number, y1: number): number | null { let top = blockFloor(s, x, y0, y1); if (s.trove!.room < 0) level.solids.forEach((o, i) => { if ((o.kind === 'ground' || o.kind === 'leaf' || o.kind === 'crumble') && (o.wake === undefined || s.glow[o.wake] > 0) && !s.brambles[i] && x > o.x && x < o.x + o.w && o.y + o.h >= y0 && o.y + o.h <= y1) top = Math.max(top ?? -Infinity, o.y + o.h); }); return top; }

/** The tuck that creature `i` is, or -1. */
export const tuckOf = (s: State, i: number) => (s.trove ? planOf(level).tucks.findIndex(t => t[0] === i) : -1);
/** With wings it hops as it goes. */
export function flutter(s: State, n: number, ground: number): number { return s.trove!.wings[n] ? ground + TROVE.wing * Math.abs(Math.sin(s.t * 2.6 + n * 1.7)) : ground; }
/** He has come down on it, or dashed into it. Its wings go, or it rolls up; returns false if it is an ordinary end for it. */
export function tuckHit(s: State, n: number, i: number, dash: boolean, emit: Emit): boolean {
  const t = s.trove!, e = s.enemies[i], q = s.tumbles?.find(q => q.tuck === n); if (!q) return false;
  if (t.wings[n] && !dash) { t.wings[n] = false; emit('tuck-wings', e.x, e.y, i, ++s.chain); return true; }
  e.alive = false; t.wings[n] = false; t.asleep[n] = TROVE.naps; Object.assign(q, { hid: false, lost: false, held: false, x: e.x, y: e.y, vx: 0, vy: 0, on: false, lit: 0, calm: dash ? 0 : 0.25, row: 0, idle: 0 }); if (!dash) s.chain++; emit('tuck-roll', e.x, e.y, i, s.chain); return true;
}
/** Once a step for each that lies rolled up. */
export function tuckNap(s: State, q: Tumble, emit: Emit) {
  const t = s.trove!, n = q.tuck!, i = planOf(level).tucks[n][0], e = s.enemies[i], sp = level.spawns[i]; if (q.lost) { q.hid = true; return; } if (q.lit || !q.on && !q.held) { t.asleep[n] = Math.max(t.asleep[n], TROVE.stirs); return; }
  const was = t.asleep[n]; t.asleep[n] -= DT; if (was > TROVE.stirs && t.asleep[n] <= TROVE.stirs) emit('tuck-stir', q.x, q.y, i);
  if (t.asleep[n] > 0) return; if (q.held) { q.held = false; t.held = -1; s.safe = Math.max(s.safe, 0.6); }
  q.hid = true; Object.assign(e, { alive: true, x: q.x, y: q.y, vy: 0, vx: s.x < q.x ? 1 : -1, home: q.x }); if (sp.roams) e.roam = DT; emit('tuck-wake', q.x, q.y, i);
}

/** The pictures that turn in the last lamp's light, and what three of them are worth in wicks. */
export const PICTURES = ['mote', 'moth', 'star'] as const;
export type Picture = (typeof PICTURES)[number];
export const TURN = 0.34;
export const pictureAt = (t: number): Picture => PICTURES[Math.floor(t / TURN) % 3];
export const pictureNow = (s: State) => { if (s.trove && hasPicture(level)) s.trove.pic = Math.floor(s.t / TURN) % 3; };
export const hasPicture = (l: LevelData) => !l.boss && !l.house;
export const worth = (a: readonly Picture[]) => (a.every(p => p === a[0]) ? { mote: 2, moth: 3, star: 5 }[a[0]] : 1);
/** What a thing that happens is worth in points. */
export function pointsFor(type: string, n = 0): number { switch (type) { case 'mote': return 50; case 'glint': return 50 * Math.max(1, n); case 'stomp': case 'tuck-roll': case 'tuck-wings': return 100 * 2 ** clamp(n - 1, 0, 6); case 'box': case 'box-burst': return 10; case 'shade-on': case 'blaze-on': case 'relic': return 1000; case 'boss-hit': return 2000; default: return 0; } }
