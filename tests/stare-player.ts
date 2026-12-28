/** Somebody who plays The Staring Field for the first time: sees everything `late` seconds late, waits `pace` seconds on each face before going on, never dashes, and only ever goes for what is in front. */
import { level, type Solid } from '../src/level';
import { DT, HERO, noonAt, step, type Input, type State } from '../src/sim';

const top = (o: Solid) => o.y + o.h;
export interface Outcome { won: boolean; time: number; hurts: number; falls: number; x: number; faces: number[]; where: number[] }
/** Plays on from `s`, for at most `most` seconds or until past `to`. `still`: how long to stand after each flower. */
export function person(s: State, late: number, pace: number, o: { most?: number; to?: number; still?: number; seed?: number } = {}): Outcome {
  const { most = 240, to = Infinity, still = 0, seed = 1 } = o, lag = Math.round(late / DT); let r = seed * 7919 + 1; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const faces = level.solids.flatMap((q, i) => (q.kind === 'gazer' ? [i] : [])), seen: { f: [number, number][]; e: [number, number, boolean][] }[] = [];
  let hold = 0, hurts = 0, falls = 0, stood = 0, last = -1, rest = 0, aim = 0, wait = 0; const met: number[] = [], where: number[] = []; const from = s.t;
  const under = (x: number, y: number) => level.solids.reduce((a, q, i) => (q.kind === 'ground' && !(q.wake !== undefined && !(s.glow[q.wake] > 0 && s.woke[q.wake] > (q.after ?? 0) + late)) && x > q.x && x < q.x + q.w && top(q) < y + 0.3 && i >= 0 ? Math.max(a, top(q)) : a), -99);
  while (s.t - from < most && !s.won && s.x < to) {
    seen.push({ f: faces.map(i => { const [x, y] = noonAt(s, i); return [level.solids[i].x + level.solids[i].w / 2 + x, top(level.solids[i]) + y]; }), e: s.enemies.map(e => [e.x, e.y, e.alive]) }); if (seen.length > lag + 1) seen.shift(); const v = seen[0];
    const inp: Input = { x: 1, jump: false, dash: false }; if (hold > 0) { hold -= DT; inp.jump = true; }
    if (s.ride !== last) { stood = 0; last = s.ride; if (s.ride >= 0 && !met.includes(s.ride)) met.push(s.ride); } stood += DT; if (rest > 0) rest -= DT;
    // The face to go for next: the first one ahead whose middle he can see.
    const next = v.f.findIndex(([x], k) => x > s.x + (s.ride === faces[k] ? 99 : 0.2) && s.ride !== faces[k] && x - s.x < 12.5 && s.noon!.gazer!.awake[faces[k]]), n = next < 0 ? null : v.f[next];
    const foe = v.e.map((e, i) => ({ x: e[0], y: e[1], on: e[2], i })).filter(e => e.on && e.x > s.x - 0.4 && e.x < s.x + 5 && Math.abs(e.y - s.y) < 2.4).sort((a, b) => a.x - b.x)[0];
    if (s.grounded) {
      if (s.ride >= 0) { const o = level.solids[s.ride], c = o.x + o.w / 2 + noonAt(s, s.ride)[0], want = stood < late ? 0 : 1.25; inp.x = Math.abs(c + want - s.x) > 0.1 ? Math.sign(c + want - s.x) : 0;
        const edge = c + 1.7, land = under(s.x + 7, s.y) > -50, gap = n ? n[0] - 1.7 - edge : land ? 0 : 99, lands = level.solids.find(q => q.kind === 'ground' && q.x > s.x && top(q) < s.y + 1 && top(q) > s.y - 7);
        if (stood > late + pace && s.x > c + 0.9) { if (n ? gap < 5.2 && n[1] < s.y + 2 : lands && lands.x - edge < 5.2 && s.y > top(o) - 0.4) { hold = 0.45; aim = n ? n[0] : lands!.x + 1.2; inp.x = 1; } } }
      else {
        const wall = level.solids.find(q => q.kind === 'ground' && q.wake === undefined && q.x > s.x && q.x < s.x + 1.1 + s.vx * late * 0.5 && top(q) > s.y + 0.3 && top(q) < s.y + 2.5), high = level.solids.find(q => q.kind === 'ground' && q.wake === undefined && q.x > s.x && q.x < s.x + 0.6 && top(q) > s.y + 2.5);
        const drop = under(s.x + 0.6, s.y) < s.y - 1.2, near = n && n[0] - 1.7 - s.x < 5.3 && n[1] < s.y + 2.1 && n[1] > s.y + 0.5;
        // He stops at an edge with something to look at, and beneath a face that is on its way down.
        if (n && near && (drop || Math.abs(n[0] - s.x) < 3.6)) { hold = 0.45; aim = n[0]; }
        // Run past it, up against a wall: he turns round and hops on to the one that has come after him.
        else if (high && !n && v.f.some(([x, y], k) => s.noon!.gazer!.awake[faces[k]] && x < s.x && s.x - x < 5 && y < s.y + 2.1)) { aim = v.f.filter(([x], k) => s.noon!.gazer!.awake[faces[k]] && x < s.x).pop()![0]; hold = 0.45; inp.x = -1; }
        else if (wall && !drop) hold = 0.4;
        else if (drop) { inp.x = 0; if (s.noon!.gazer!.awake.some(Boolean) && !n && (wait += DT) > 2) { inp.x = 1; } }
        else if (high && n) inp.x = Math.abs(n[0] - s.x) > 0.5 ? Math.sign(n[0] - s.x) : 0;
        if (foe && foe.x - s.x < 2.6 + rnd() * 0.8 && hold <= 0) { hold = 0.32; aim = 0; }
        const b = level.blooms.findIndex((b, i) => !s.blooms[i] && Math.abs(b.x - s.x) < 1.4); if (b >= 0 && foe === undefined) hold = 0; if (still && s.events.some(e => e.type === 'bloom')) rest = still; if (rest > 0 && !foe) { inp.x = 0; inp.jump = false; hold = 0; }
      }
    } else if (aim) { const at = n && Math.abs(n[0] - aim) < 4 ? n[0] : aim, t = Math.max(0.05, (s.vy + 14) / 50); inp.x = Math.abs(at - s.x - s.vx * t * 0.3) < 0.35 ? 0 : Math.sign(at - s.x - s.vx * t * 0.3); }
    if (s.x > level.goal.x + 0.5) inp.x = -1; if (s.grounded && Math.abs(s.x - level.goal.x) < 3) inp.jump = false;
    if (s.grounded && hold <= 0) aim = 0;
    step(s, inp); for (const e of s.events) { if (e.type === 'hurt') { hurts++; where.push(Math.round(s.x)); } if (e.type === 'fall') { falls++; hold = 0; aim = 0; } }
  }
  return { won: s.won, time: s.t - from, hurts, falls, x: s.x, faces: met, where };
}
export { HERO };
