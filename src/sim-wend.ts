/**
 * Mr. Wend (`level.wend`), doormaker and night porter, a newt so long that he has never seen the end of himself. He is helped, not beaten. docs/world3/plan.md 8.1.
 * He hears feet behind him: his own hind ones. So he hurries, in at one door and out at another, and his back goes on and on. But he is a porter: where somebody rings, he opens. Each of the four doors has a mat, and whoever steps on it rings its bell.
 * WHERE HE COMES OUT. While he is under way, the mat that was rung last decides; one second before he comes the light goes on under that door, and then nothing changes it any more. The door his own back is still going in at is full, and its bell does not count. If nobody rings he takes the stairs and comes back on the other floor.
 * THE MEETING. Ring at the door he came out of last, where his back is still coming out. It ends just before he is there, so he comes out right behind his own end. He sees it, stops, and bows. Three such meetings; the third time he looks along himself, all the way, and goes and lies down round the bell.
 * Only his head knocks, keys first, and only while he hurries through the room without a meeting. A dash slips through under his chin; whoever comes down on his nightcap is tossed up. After some knocks he only pushes, and goes more slowly.
 * `x0`, `x1`: where he appears and disappears; `ys`: his two floors. The room is in levels/doors-arena.ts, he is drawn by wend.ts and heard by audio-wend.ts.
 * Events, `i` always the door (0 left and 1 right below, 2 left and 3 right above): `wend-light`, `wend-pass` (his head comes out), `wend-meets` (`n`, 1 to 3), `wend-looks` (he looks along himself), `wend-done` (he lies, the bell is free).
 */
import { level } from './level';
import { HERO, type Emit, type Rule } from './sim-base';
import type { State } from './sim';

/** sleep: he has not come yet. go: he hurries. meet: he has come out behind his own end and slows down. see: he looks, and bows. part: off they go, both ends of him. home: he pulls all of himself into the room and lies down. calm: it is over. */
export type WendMode = 'sleep' | 'go' | 'meet' | 'see' | 'part' | 'home' | 'calm';
/** Once through the room: on which floor, which way, and how much of him fits behind the walls afterwards, up to the next door. */
export interface Leg { y: number; dir: number; gap: number }
export interface WendState {
  mode: WendMode; /** seconds in this mode */ t: number; /** meetings so far */ got: number;
  /** the ways he has taken in this round, the last is the one his head is on, and how far along that his head is: below 0 he has not come out yet, beyond the room he is behind the walls */ legs: Leg[]; d: number; /** how fast, how long he is */ v: number; long: number;
  /** the door that was rung last since he came out, -1 none; the door with the light under it; the mat he stands on just now */ next: number; lit: number; on: number;
  /** passes without a meeting in this round, and how often he has knocked against somebody */ miss: number; hurt: number;
}
declare module './sim-base' { interface NoonState { wend?: WendState } }

export const WEND = {
  /** he comes once somebody is this far into the room */ wake: 5.5,
  /** by round: how fast, how long */ speed: [5.5, 6, 6.6], long: [25, 27, 28], /** seconds behind the walls */ inside: 1.7,
  /** the slow set: in gentle mode, and for everybody after so many knocks */ slow: [5, 5.4, 5.8], after: 2, longer: 2.2,
  /** the light is on for so long before he comes; at the beginning of a round for longer */ light: 1, first: 1.4,
  /** his head: how far it reaches to each side, how high it is, and how high up one lands on it */ head: 0.7, tall: 1.5, cap: 1.05, throws: 13, /** from the third knock on (the fifth, the seventh in later rounds) he only pushes */ soft: 2,
  /** where a mat lies, from its door, and how far one may stand from its middle */ mat: 1.2, foot: 0.95,
  /** so far he comes out behind his end before he stops; how long he looks, and the third time */ out: 3.2, look: [1.7, 1.7, 3.4], looks: 0.7,
  /** then he runs, and how quickly he gets to it */ run: 15, acc: 22, /** after so many passes in vain he comes out behind himself without being asked */ lost: 4,
  /** the last way of his head, from the door to where it lies, and how fast he goes it */ rug: 41, stroll: 9, /** seconds until the bell is free */ rest: 1,
};
const W = WEND, A = () => level.wend!;
/** The four doors: from the left (`dir` 1) or from the right, on floor 0 or 1. */
export const doorOf = (y: number, dir: number) => y * 2 + (dir > 0 ? 0 : 1);
export const legFrom = (door: number, gap = 0): Leg => ({ y: door >> 1, dir: door & 1 ? -1 : 1, gap });
/** Where the mat of a door lies. */
export const matAt = (door: number) => ({ x: door & 1 ? A().x1 - W.mat : A().x0 + W.mat, y: A().ys[door >> 1] });
export const wide = () => A().x1 - A().x0;
const last = (w: WendState) => w.legs[w.legs.length - 1];
/** The door each round begins at: the near one below, the one over it, and then the far one below. */
export const FIRST = [1, 3, 0];
/** Where a point of him is that lies `b` behind his nose: on which of his ways, and how far along it. `u` below 0: he has not got that far in this round; beyond the room: behind the walls. */
export function along(w: WendState, b: number): { k: number; u: number } { let k = w.legs.length - 1, u = w.d - b; while (u < 0 && k > 0) u += wide() + w.legs[--k].gap; return { k, u }; }
/** The same as a place in the room, or null where nobody sees it. */
export function placeOf(w: WendState, b: number): { x: number; y: number; dir: number; door: number } | null {
  if (!w.legs.length) return null; const { k, u } = along(w, b); if (u < 0 || u > wide()) return null; const l = w.legs[k], a = A(); return { x: l.dir > 0 ? a.x0 + u : a.x1 - u, y: a.ys[l.y], dir: l.dir, door: doorOf(l.y, l.dir) };
}
/** Which doors he fills just now: where a part of him goes in or comes out. */
export function filled(w: WendState) {
  const out = [false, false, false, false]; if (!w.legs.length || w.mode === 'home' || w.mode === 'calm') return out; const L = wide(); let u = w.d;
  for (let k = w.legs.length - 1; k >= 0; k--) { const l = w.legs[k]; if (u > -0.6 && u - w.long < 0.6) out[doorOf(l.y, l.dir)] = true; if (u > L - 0.6 && u - w.long < L + 0.6) out[doorOf(l.y, -l.dir)] = true; if (k > 0) u += L + w.legs[k - 1].gap; } return out;
}
/** What the picture wants to have in its middle while somebody is in his room: rather the room than what lies ahead of Lampling, and when he meets himself, both ends of him. For the camera (stage.ts), which keeps Lampling well inside; null: as everywhere. */
export function wendView(s: State): number | null {
  const w = s.noon?.wend; if (!w || s.x < A().x0 - 3) return null; const h = w.mode === 'meet' || w.mode === 'see' ? placeOf(w, 0) : null; return h ? h.x + h.dir * 1.6 : s.x + ((A().x0 + A().x1) / 2 - s.x) * 0.7;
}
/** He is a nuisance only while he hurries through the room and has nobody to look at. */
export const knocks = (w: WendState) => w.mode === 'go' && w.d >= 0 && w.d <= wide();
const fresh = (got = 0): WendState => ({ mode: 'sleep', t: 0, got, legs: [], d: 0, v: 0, long: W.long[Math.min(2, got)], next: -1, lit: -1, on: -1, miss: 0, hurt: 0 });

export const WENDS: Rule = {
  start(n) { n.wend = fresh(); },
  step(s, _i, dt, emit) {
    const w = s.noon!.wend!, a = A(), L = wide(), go = (m: WendMode) => { w.mode = m; w.t = 0; }; w.t += dt;
    const slow = s.gentle || w.hurt >= W.after, r = Math.min(2, w.got), at = (door: number) => ({ x: door & 1 ? a.x1 : a.x0, y: a.ys[door >> 1] });
    const light = (door: number) => { w.lit = door; const p = at(door); emit('wend-light', p.x, p.y, door); };
    const begin = () => { w.miss = 0; w.next = -1; w.long = W.long[r]; w.v = (slow ? W.slow : W.speed)[r]; w.legs = [legFrom(FIRST[r])]; w.d = -W.first * w.v; go('go'); light(FIRST[r]); };
    // The mat he stands on rings; whether it counts is another matter.
    w.on = [0, 1, 2, 3].find(k => { const m = matAt(k); return s.grounded && Math.abs(s.y - m.y) < 0.2 && Math.abs(s.x - m.x) < W.foot; }) ?? -1;
    if (w.mode === 'sleep') { if (s.x > a.x0 + W.wake && s.x < a.x1 && s.y > a.ys[0] - 1) begin(); return; }
    if (w.mode === 'calm') return;
    if (w.mode === 'home') { w.v = Math.min(W.stroll, w.v + 9 * dt, 1.2 + Math.sqrt(2 * 6 * Math.max(0, W.rug - w.d))); w.d = Math.min(W.rug, w.d + w.v * dt); if (w.d >= W.rug) { w.v = 0; go('calm'); emit('wend-done', (a.x0 + a.x1) / 2, a.ys[0]); } return; }
    if (w.mode === 'see') {
      if (w.got === 3 && w.t >= W.looks && w.t - dt < W.looks) { const p = placeOf(w, 0)!; emit('wend-looks', p.x, p.y, p.door); }
      if (w.t >= W.look[w.got - 1]) go(w.got < 3 ? 'part' : 'home'); return;
    }
    const l = last(w), v0 = w.v;
    if (w.mode === 'meet') { w.v = Math.max(0.6, Math.min(v0, Math.sqrt(2 * 9 * Math.max(0, W.out - w.d)))); w.d += w.v * dt; if (w.d >= W.out) { w.v = 0; w.got++; go('see'); const p = placeOf(w, 0)!; emit('wend-meets', p.x, p.y, p.door, w.got); } return; }
    if (w.mode === 'part') { w.v = Math.min(W.run, w.v + W.acc * dt); w.d += w.v * dt; if (w.d - w.long > L + 0.6) begin(); return; }
    // Under way. Once his head is out, the mats count again.
    const locked = w.lit >= 0; if (!locked && w.on >= 0 && w.on !== doorOf(l.y, -l.dir)) w.next = w.on;
    w.d += w.v * dt;
    if (w.d >= 0 && w.d - w.v * dt < 0) { w.lit = -1; const p = at(doorOf(l.y, l.dir)); emit('wend-pass', p.x, p.y, doorOf(l.y, l.dir)); }
    if (w.d >= L && w.d - w.v * dt < L) { const sp = (slow ? W.slow : W.speed)[r]; w.v = sp; l.gap = sp * (slow ? W.longer : W.inside); }
    if (w.d < L) return;
    const back = doorOf(l.y, l.dir), left = L + l.gap - w.d;
    if (w.lit < 0 && left <= W.light * w.v) light(w.next >= 0 ? w.next : w.miss + 1 >= W.lost ? back : doorOf(1 - l.y, -l.dir));
    if (left <= 0) {
      const door = w.lit, n = legFrom(door), p = at(door); w.legs.push(n); w.d = -left; w.next = w.lit = -1; emit('wend-pass', p.x, p.y, door);
      if (door === back) go('meet'); else w.miss++;
      // What he has left behind long ago is forgotten.
      while (w.legs.length > 3) w.legs.shift();
    }
  },
  touch(s, _i, emit) {
    const w = s.noon!.wend!; if (!knocks(w) || s.won) return null; const h = placeOf(w, 0); if (!h || Math.abs(h.x - s.x) > W.head || s.y > h.y + W.tall || s.y + HERO.h < h.y) return null;
    // Under his chin, or on to his nightcap.
    if (s.dashT > 0) return null;
    if (s.vy < 0 && s.y > h.y + W.cap - 0.35) { toss(s, W.throws, Math.sign(s.x - h.x || -h.dir) * 3, emit, h.x, h.y); return null; }
    if (s.safe > 0) return null;
    if (w.hurt >= W.soft * (1 + w.got)) { toss(s, 8, h.dir * 7, emit, h.x, h.y); s.safe = Math.max(s.safe, 0.8); return null; }
    w.hurt++; return h.x - h.dir * 0.01;
  },
  /** With no heart left the round begins again. The meetings that have been stay, and from now on he goes by the slow set. */
  back(s, out) { const n = s.noon!, w = n.wend!; if (out && w.mode !== 'calm') n.wend = { ...fresh(Math.min(2, w.got)), hurt: Math.max(w.hurt, W.after) }; },
  over: s => { const w = s.noon!.wend!; return w.mode === 'calm' && w.t > W.rest; },
  key: s => { const w = s.noon!.wend!; return w.mode === 'sleep' ? 'w' : `${w.mode}${w.got}${Math.round(w.d)}${last(w).y}${last(w).dir}:${w.next}:${w.lit}`; },
};
const toss = (s: State, up: number, vx: number, emit: Emit, x: number, y: number) => { Object.assign(s, { vy: up, vx, dashT: 0, grounded: false, ride: -1, jumping: false, coyote: 0, canDash: true, dashCool: 0 }); emit('spring', x, y); };
