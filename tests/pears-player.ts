/** Somebody who comes to the Ringing Orchard for the first time: he goes where a pear, a flower or a row of lights draws him, sees everything `late` seconds after it was so, and presses the way people do. */
import { level } from '../src/level';
import { H } from '../src/levels/pears';
import { step, type Input, type State } from '../src/sim';
import { late } from './night-lab';

/** The way he takes. `pear`: he wants to be in this one. `post`, `flower`, `relic`: until he has it. `stand`: on something. `out`: here he leaves the glass, if he is in it. */
export interface Stop { x: number; y: number; near?: number; pear?: number; post?: number; flower?: number; relic?: number; stand?: true; out?: true }
const p = (x: number, y: number, near = 1.1): Stop => ({ x, y, near }), pear = (i: number): Stop => ({ ...level.globes![i], pear: i }), post = (n: number): Stop => ({ ...level.posts[n], post: n }), stand = (x: number, y: number): Stop => ({ x, y, stand: true }), f = (flower: number): Stop => ({ ...level.blooms[flower], flower }), relic = (i: number): Stop => ({ ...level.relics[i], relic: i });
/** `greedy`: he wants every flower and every flame. */
export const way = (greedy = false): Stop[] => { const g = (...s: Stop[]) => (greedy ? s : []); return [
  ...g(f(0)), p(10.6, 10), p(11, 1.8), ...g(f(1)), pear(0), p(24.6, 10.6), p(25.4, 1.2), p(29, 0.6), p(35.2, 0.6), p(35.9, -3), p(37, -3.4), p(40.8, -3.4), p(44.6, -4.2), ...g(f(2)), pear(1), p(49.2, 4, 1.4), p(46.6, 10, 2.4), stand(53.2, H.ledge), post(0),
  p(64.8, 11), p(65.6, 6.6), p(64.2, 1.6), p(65, -2.6), p(69.6, -3.2), ...g(f(3)), pear(2), ...g(relic(0)), p(75, 9.6, 1.6), p(78.6, 10.2), p(81.6, 9), p(81.4, 3), p(82.4, -1.6), p(87, -0.9), ...g(f(4)), pear(3), p(93.2, 9.6, 1.6), p(97.4, 7.6), p(99.9, 4), p(99.9, 0), p(100, -3), p(104, -4.4), pear(4), ...g(relic(1)), p(108, 9.6, 1.4), ...g(f(5)), p(108, 9.6, 1.4), stand(109.2, H.ledge), post(1),
  p(118, 11), p(126.8, 9), p(126.6, -2), ...g(f(6)), p(127, -4), p(131.6, -4.4), ...g(f(7)), pear(11), p(132.2, 2.4, 1.2), p(140.2, 6.4, 1.2), p(135, 10.6, 3), stand(140.8, H.ledge), post(2),
  p(152, 10.6), p(154.4, 6), p(154.6, 1.4), p(155, -3.9, 0.9), p(158, -3.8), p(163.4, -4.4), ...g({ ...p(168, -5), out: true }, p(174, -5.4), p(174, -8.8), p(171.6, -9.8, 0.7), p(168.3, -8.6, 0.6), relic(2), p(168.3, -8.6, 0.7), p(171.6, -9.8, 0.8), p(174, -8.4), p(174, -5)), pear(12), p(164.4, 2.4, 1.2), ...g({ ...f(8), out: true }), { ...p(169.55, 2.4, 0.7), out: true }, p(169.55, 5.8, 0.8), pear(13), p(174.2, 9.4, 1.6), stand(174.8, H.ledge), ...g(f(9)), stand(186, H.crown), { ...level.goal },
]; };
/** A place where he leaves the glass also counts once he is out of it and above it. */
const reached = (s: State, w: Stop) => (w.pear !== undefined ? level.globes![s.noon!.globe!.in]?.tree === level.globes![w.pear].tree : w.post !== undefined ? s.post >= w.post : w.flower !== undefined ? s.blooms[w.flower] : w.relic !== undefined ? s.relics[w.relic] : w.stand ? s.grounded && Math.abs(s.x - w.x) < 1.8 && Math.abs(s.y - w.y) < 0.3 : w.near ? Math.hypot(s.x - w.x, s.y + 0.5 - w.y) < w.near && (!w.out || s.noon!.globe!.in < 0) || !!w.out && s.noon!.globe!.in < 0 && Math.abs(s.x - w.x) < 1.5 && s.y > w.y + 1.6 && s.y < w.y + 5 : s.won);
export interface Who { late: number; dash?: boolean; greedy?: boolean; /** he stops and looks for so many seconds before he goes on */ shy?: number; secs?: number; from?: number; to?: (s: State) => boolean; trace?: [number, number][] }
/** Plays until he has won or `secs` are over. */
export function person(s: State, o: Who) {
  const w = way(o.greedy), see = late<{ x: number; y: number; vx: number; vy: number; in: number; wet: boolean; grounded: boolean; foe: [number, number] | null }>(o.late); let at = o.from ?? 0, /** the furthest he has got: he knows the way up to there */ far = at, since = 0, press = 0, best = 1e9, tries = 0, rest = 0, dash = 0, back = false; const said: string[] = [];
  for (let n = 0; n < (o.secs ?? 240) * 120 && !s.won && !o.to?.(s); n++) {
    const g0 = s.noon!.globe!; o.trace && n % 6 === 0 && o.trace.push([s.x, s.y + 0.5]);
    while (at < w.length && reached(s, w[at])) { at++; since = 0; best = 1e9; rest = (o.shy ?? 0) * 120; } if (at >= w.length) break;
    // Whoever has gone past a place does not go back for it.
    far = Math.max(far, at); const g = w[at], d = Math.hypot(s.x - g.x, s.y + 0.5 - g.y); since++; if (d < best - 0.3) { best = d; since = Math.min(since, 60); }
    // He has lost the thread: he looks for the nearest place he knows on this side of the wood.
    if (back) { back = false; since = 0; best = 1e9; at = w.findIndex(q => q.post === s.post) + 1; continue; }
    if (since > 120 * 6) { tries++; since = 0; best = 1e9; const near = w.map((q, i) => [i, Math.abs(q.x - s.x) + Math.abs(q.y - s.y - 0.5) * 0.7 + (sees(s, q) ? 0 : 40) + (at - i) * 0.02] as const).filter(([i]) => i <= far + 1 && (!w[i].flower || !s.blooms[w[i].flower!])).sort((a, b) => a[1] - b[1]); at = near[Math.min(near.length - 1, tries % 3)][0]; said.push(`lost@${s.x.toFixed(0)},${s.y.toFixed(0)}:${JSON.stringify(g)}->${at}`); continue; }
    const foe = s.enemies.reduce<[number, number] | null>((m, e, i) => (e.alive && level.spawns[i].kind === 'brolly' && Math.abs(e.x - s.x) < 5 && Math.abs(e.y - s.y) < 4 ? [e.x, e.y] : m), null), v = see({ x: s.x, y: s.y, vx: s.vx, vy: s.vy, in: g0.in, wet: s.wet, grounded: s.grounded, foe });
    let gx = g.x, gy = g.y; if (g.pear !== undefined && g0.gone[g.pear]) { gx += gx > s.x ? -2.6 : 2.6; }
    const dx = gx - v.x - v.vx * o.late * 0.7, dir = Math.abs(dx) > 0.35 ? (Math.sign(dx) as 1 | -1) : 0; let x: number = dir, jump = false, go = false;
    if (v.in >= 0) { if (g.out && Math.abs(dx) < 2.2 && s.y > g.y - 2.5) { if (o.dash) go = n % 40 === 0; else jump = true; } }
    else if (v.wet) { const want = gy - (v.y + 0.5) - v.vy * o.late * 0.5, top = g.stand || g.post !== undefined || gy > H.sea; if (want > 0.25 || top && Math.abs(dx) < 4.5) jump = n % (top && s.y > H.sea - 1.6 ? 30 : 32) < (top ? 16 : 9);
      // Something with a shiver in it is in the way: he lets it go by.
      if (v.foe && Math.abs(v.foe[0] - v.x) < 2.6 && Math.abs(v.foe[0] - v.x) > 0.9 && Math.sign(v.foe[0] - v.x) === dir && v.foe[1] + 1.4 > v.y && v.foe[1] - 1.5 < v.y && since < 500) { x = Math.abs(v.foe[0] - v.x) < 1.9 ? -dir : 0; since++; } }
    else if (v.grounded) { if (press <= 0 && (gy > v.y + 0.7 && Math.abs(dx) < 4 || dir && gy > v.y - 0.6 && Math.abs(dx) > 1.2 && edge(v.x + dir * 0.7, v.y) || Math.abs(v.vx) < 0.6 && dir && since > 40)) press = 46; const b = s.enemies.find((e, i) => e.alive && level.spawns[i].kind === 'bolster' && Math.abs(e.x - v.x) < 3.2 && Math.sign(e.x - v.x) === dir); if (b && press <= 0) press = 44; if (o.dash && Math.abs(dx) > 9 && n % 160 === 0) go = true; }
    if (press > 0) { press--; jump ||= press > 12; } if (rest > 0) { rest--; x = 0; if (v.wet && v.vy < -2.4 && n % 30 < 8) jump = true; if (v.in >= 0) jump = false; } dash = go ? 3 : Math.max(0, dash - 1);
    const hp = s.hp; step(s, { x: x as Input['x'], jump, dash: dash > 0 }); if (s.hp < hp) said.push(`hurt@${s.x.toFixed(0)},${s.y.toFixed(0)}`); for (const e of s.events) if (e.type === 'glass-pop' && !e.n) said.push(`open@${s.x.toFixed(0)},${s.y.toFixed(0)}`); else if (e.type === 'respawn') said.push(`back@${s.x.toFixed(0)}`);
  }
  return { at, name: w[Math.min(at, w.length - 1)], said, t: s.t };
}
/** Whether there is nothing to stand on here. */
const edge = (x: number, y: number) => !level.solids.some(o => x > o.x && x < o.x + o.w && Math.abs(o.y + o.h - y) < 0.4);
/** Whether no wood lies between him and a place. */
export const sees = (s: State, q: { x: number; y: number }) => { for (let k = 0; k <= 1; k += 0.05) { const x = s.x + (q.x - s.x) * k, y = s.y + 0.5 + (q.y - s.y - 0.4) * k; if (level.solids.some(o => o.kind === 'ground' && x > o.x && x < o.x + o.w && y > o.y && y < o.y + o.h - 0.1)) return false; } return true; };

/** The orchard on squared paper, half a unit a square. A place is where his feet are. */
export const Q = 0.5; const NX = 450, NY = 80, X0 = -14, Y0 = -13;
export const id = (x: number, y: number) => Math.round((y - Y0) / Q) * NX + Math.round((x - X0) / Q), back = (c: number): [number, number] => [X0 + (c % NX) * Q, Y0 + Math.floor(c / NX) * Q];
const memo = new Map<number, boolean>(), burns = new Map<number, boolean>();
const free = (c: number) => { let v = memo.get(c); if (v === undefined) { const [x, y] = back(c); v = c >= 0 && c < NX * NY && !level.solids.some(o => o.kind === 'ground' && x + 0.3 > o.x && x - 0.3 < o.x + o.w && y + 0.95 > o.y && y + 0.05 < o.y + o.h - 0.25); memo.set(c, v); } return v; };
export const stings = (c: number) => { let v = burns.get(c); if (v === undefined) { const [x, y] = back(c); v = level.thorns.some(h => x + 0.35 > h.x && x - 0.35 < h.x + h.w && y + 1 > h.y && y < h.y + h.h - 0.1); burns.set(c, v); } return v; };
const stands = (c: number) => { const [x, y] = back(c); return level.solids.some(o => (o.kind === 'ground' || o.kind === 'leaf') && x + 0.3 > o.x && x - 0.3 < o.x + o.w && Math.abs(o.y + o.h - y) <= 0.3); };
const wet = (c: number) => back(c)[1] + 0.47 < H.sea;
/** All squares that can be reached from `from`. `jump`, `leap`: how many squares up from a floor, out of the sea. `shut`: under the wood at this place, below this height, there is a door now. `lifts`: where a pear takes him who gets into it.
 * 'bold' can do more than anybody can: 12 to the side in a jump (jump and dash together make 11.4, measured), against every stream, through every nettle. 'shy' less than anybody can: no stream carries him where he does not want, none can be swum against, no nettle may touch him unless he is in one already, and in the air he gets only as far sideways as he falls or rises. */
export function cells(from: number[], o: { jump: number; leap: number; kind: 'bold' | 'shy'; shut?: readonly [number, number]; lifts?: { from: number[]; to: number[] }[]; /** goes no further once it has come to one of these */ until?: Set<number> }) {
  const seen = new Set<number>(), M = 32, todo: number[] = [], bold = o.kind === 'bold', out = new Set<number>(), add = (c: number, up: number, side: number, was = false) => { if (!free(c) || !bold && !was && stings(c)) return; if (o.shut) { const [x, y] = back(c); if (Math.abs(x - o.shut[0] - 0.5) < 0.6 && y < o.shut[1]) return; } const k = (c * M + up) * 32 + side; if (!seen.has(k)) { seen.add(k); todo.push(k); } }; for (const c of from) { add(c, 0, 0, true); out.add(c); }
  while (todo.length) { const k = todo.pop()!, side = k % 32, u = Math.floor(k / 32), up = u % M, c = Math.floor(u / M), [x, y] = back(c), was = stings(c); out.add(c); if (o.until?.has(c)) return out;
    const vy = level.winds.reduce((s, q) => s + (x > q.x && x < q.x + q.w && y > q.y - 0.6 && y < q.y + q.h ? q.vy ?? 0 : 0), 0);
    if (wet(c)) { add(c + 1, 0, 0, was); add(c - 1, 0, 0, was); if (bold || vy >= 0) add(c + NX, 0, 0, was); add(c - NX, 0, 0, was); if (!wet(c + NX)) add(c + NX, o.leap - 1, bold ? 17 : 5, was); for (const l of o.lifts ?? []) if (Math.hypot(x - l.from[0], y - l.from[1]) < 0.8) add(id(l.to[0], l.to[1]), 0, 0); continue; }
    if (stands(c)) { add(c + 1, 0, bold ? 17 : 0, was); add(c - 1, 0, bold ? 17 : 0, was); if (o.jump) add(c + NX, o.jump - 1, bold ? 17 : 7, was); if (!level.solids.some(q => q.kind === 'leaf' && x > q.x && x < q.x + q.w && Math.abs(q.y + q.h - y) < 0.3)) add(c - NX, 0, 7, was); continue; }
    if (up > 0) add(c + NX, up - 1, side, was); if (side > 0) { add(c + 1, up, side - 1, was); add(c - 1, up, side - 1, was); } add(c - NX, 0, Math.min(bold ? 17 : 7, side + 1), was); }
  return out;
}
