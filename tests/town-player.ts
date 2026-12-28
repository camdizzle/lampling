/** Somebody who walks through The Town That Slept Through for the first time: he goes where a lamp, a flower or the light of a stove draws him, sees everything `late` seconds after it was so, and presses the way people do. And a plan of the town on squared paper (`cells`), to prove what can and cannot be reached. */
import { level } from '../src/level';
import { H } from '../src/levels/town';
import { step, type Input, type State } from '../src/sim';
import { late, sea } from './night-lab';

/** The way he takes, with what tells him that he is there. `up`: he is thrown out here and only has to hold right. */
export interface Stop { x: number; y: number; near?: number; flower?: number; post?: number; roof?: boolean; /** the stove without which it does not go up here: he sees that it is out, and goes to light it */ needs?: number }
const f = (flower: number): Stop => ({ ...level.blooms[flower], flower }), p = (x: number, y: number, near = 0.9): Stop => ({ x, y, near }), roof = (x: number, y = H.roof): Stop => ({ x, y, roof: true }), post = (n: number): Stop => ({ ...level.posts[n], post: n });
export const way = (): Stop[] => [
  f(0), p(17.5, 3.4, 2), f(1), p(27.4, 1.2), f(2), p(36.4, 1.3), { ...p(38.4, 3, 1.6), needs: 2 }, roof(41.5), post(0), f(3), p(54.6, 9.2), p(56.2, 7.4), f(4), p(66.4, 6.4), p(67.4, 4.2), p(63, 4.2), p(57, 3.8), p(57, 1.3), p(62.6, 1.2), p(70.8, 1.2), roof(74.6, H.step), post(1),
  p(84, 6.4), p(86.1, 4.2), f(5), p(95.4, 4.2), { ...p(97.8, 4.8, 1.4), needs: 5 }, roof(100.6), f(6), p(105.6, 6), p(109.8, 1.4), f(7), p(116.6, 1.3), { ...p(118.8, 3, 1.6), needs: 7 }, roof(121), p(123.6, 6.6), post(2), p(131.8, 5.4), p(133.4, 1.2), p(146.6, 1.1), p(150.2, 2.6, 1.6), roof(153.4), p(168.6, 9.2), p(170.8, 7), p(170.8, 1.4), f(8), p(168.4, 1.3), { ...p(170.8, 3, 1.6), needs: 8 }, roof(173.2), post(3), p(181, 8.3), p(183, 7.4), p(192, 6.5, 1.5), { x: 194, y: 6.5, near: -1 },
];
const reached = (s: State, w: Stop) => (w.flower !== undefined ? s.blooms[w.flower] : w.post !== undefined ? s.post >= w.post : w.roof ? s.grounded && Math.abs(s.y - w.y) < 0.3 && s.x > w.x - 1.6 : w.near === -1 ? s.won : Math.abs(s.x - w.x) < (w.near ?? 0.9) && Math.abs(s.y + 0.5 - w.y - (s.wet ? 0 : 0.5)) < 1.5);
/** Plays until he has won or `secs` are over. `from`: which stop he is on his way to. */
export function person(s: State, o: { late: number; secs?: number; from?: number; dash?: boolean; to?: (s: State) => boolean }) {
  const w = way(), see = late<{ x: number; y: number; vx: number; wet: boolean; grounded: boolean; h: number; foe: number }>(o.late); let at = o.from ?? 0, since = 0, tries = 0, press = 0, best = 1e9; const said: string[] = [];
  for (let n = 0; n < (o.secs ?? 240) * 120 && !s.won && !o.to?.(s); n++) {
    // Whoever is thrown past a place and stands at the one after it does not go back for it.
    if (w[at].near !== undefined && w[at + 1]?.near !== undefined && reached(s, w[at + 1])) at++;
    while (at < w.length && reached(s, w[at])) { at++; since = 0; best = 1e9; }
    if (at >= w.length) break; const cold = [at, at - 1].find(i => i >= 0 && w[i].needs !== undefined && !s.blooms[w[i].needs!]); if (cold !== undefined) at = w.findIndex(q => q.flower === w[cold].needs); const g = w[at]; since++; const d = Math.hypot(s.x - g.x, s.y - g.y); if (d < best - 0.3) { best = d; since = Math.min(since, 120); }
    // He has lost the thread (thrown back, or gone past): he looks for the nearest place he knows.
    if (since > 120 * 7) { tries++; since = 0; best = 1e9; const back = w.map((q, i) => [i, Math.hypot(q.x - s.x, (q.y - s.y) * 1.6)] as const).filter(([i]) => i <= at + 1).sort((a, b) => a[1] - b[1]); at = back[Math.min(back.length - 1, tries % 3)][0]; }
    const foe = s.enemies.reduce((m, e, i) => (e.alive && level.spawns[i].kind !== 'spoon' && Math.abs(e.y - s.y) < 1.6 && Math.abs(e.x - s.x) < Math.abs(m) ? e.x - s.x : m), 99), v = see({ x: s.x, y: s.y, vx: s.vx, wet: s.wet, grounded: s.grounded, h: sea(s).h, foe });
    const dx = g.x - v.x, ty = g.flower !== undefined || g.post !== undefined ? g.y + (v.wet ? 0.5 : 0) : g.y, dir = Math.abs(dx) > 0.3 ? (Math.sign(dx) as 1 | -1) : 0; let jump = false, dash = false;
    if (v.wet) { const want = ty - (v.y + 0.4), out = g.y > v.h && !(g.x > 37 && g.roof && s.vy > 10); if (want > 0.3 || out) jump = n % (out ? 22 : 34) < (out ? 14 : 9); }
    else if (v.grounded) { if (press <= 0 && (g.y > v.y + 0.7 && Math.abs(dx) < 4.5 || Math.abs(v.vx) < 0.6 && dir && since > 40 || Math.abs(v.foe) < 3 && Math.sign(v.foe) === dir)) press = 50; }
    if (press > 0) { press--; jump ||= press > 14; } if (o.dash && v.grounded && Math.abs(dx) > 9 && n % 200 === 0) dash = true;
    const inp: Input = { x: g.roof && !s.grounded ? (dx > -0.6 ? 1 : -1) : dir, jump, dash }; const q = s.post, hp = s.hp; step(s, inp); if (s.hp < hp) said.push(`hurt@${s.x.toFixed(0)}`); if (s.post < q || s.events.some(e => e.type === 'respawn')) said.push(`back@${s.x.toFixed(0)}`); for (const e of s.events) if (e.type === 'chimney' || e.type === 'draw') said.push(e.type);
  }
  return { at, name: w[Math.min(at, w.length - 1)], said, t: s.t };
}

/** The town on squared paper, half a unit a square, with the sea in. A place is where his feet are. */
export const Q = 0.5; const NX = 440, NY = 40, X0 = -14, Y0 = -3;
export const id = (x: number, y: number) => Math.round((y - Y0) / Q) * NX + Math.round((x - X0) / Q), back = (c: number): [number, number] => [X0 + (c % NX) * Q, Y0 + Math.floor(c / NX) * Q];
const free = (() => { const memo = new Map<number, boolean>(); return (c: number) => { let v = memo.get(c); if (v === undefined) { const [x, y] = back(c); v = c >= 0 && c < NX * NY && !level.solids.some(o => o.kind === 'ground' && x + 0.3 > o.x && x - 0.3 < o.x + o.w && y + 0.95 > o.y && y + 0.05 < o.y + o.h - 0.25); memo.set(c, v); } return v; }; })();
const stands = (c: number) => { const [x, y] = back(c); return level.solids.some(o => (o.kind === 'ground' || o.kind === 'leaf') && x + 0.3 > o.x && x - 0.3 < o.x + o.w && Math.abs(o.y + o.h - y) <= 0.3); };
const wet = (c: number) => back(c)[1] + 0.47 < H.sea;
/** All squares that can be reached from `from`. `jump`, `leap`: how many squares up from a floor, out of the sea. `lit`: which stoves burn. `kind`: 'bold', who can do more than anybody can: one leap carries him 14 to the side (jump and dash together make 11.4, measured), and he swims against every draught; 'shy', who does less than anybody can: no draught carries him where he does not want, but none can be swum against either, and in the air he only gets as far sideways as he falls or rises. */
export function cells(from: number[], o: { jump: number; leap: number; lit: number[]; kind: 'bold' | 'shy' }) {
  const seen = new Set<number>(), M = 32, todo: number[] = [], add = (c: number, up: number, side: number) => { if (!free(c)) return; const k = (c * M + up) * 24 + side; if (!seen.has(k)) { seen.add(k); todo.push(k); } }; for (const c of from) add(c, 0, 0); const out = new Set<number>();
  while (todo.length) { const k = todo.pop()!, side = k % 24, u = Math.floor(k / 24), up = u % M, c = Math.floor(u / M), [x, y] = back(c); out.add(c);
    const w = level.winds.filter(q => x > q.x && x < q.x + q.w && y > q.y - 0.6 && y < q.y + q.h && (q.wake === undefined || o.lit.includes(q.wake))), vx = w.reduce((s, q) => s + (q.vx ?? 0), 0), vy = w.reduce((s, q) => s + (q.vy ?? 0), 0), bold = o.kind === 'bold';
    if (wet(c)) { if (bold || vx >= -3) add(c + 1, 0, 0); if (bold || vx <= 3) add(c - 1, 0, 0); if (bold || vy >= 0) add(c + NX, 0, 0); if (bold || vy <= 0) add(c - NX, 0, 0); if (vy > 8) add(c + NX, 5, bold ? 22 : 4); if (!wet(c + NX)) { add(c + NX, o.leap - 1, bold ? 22 : 5); } continue; }
    if (vy > 8 && y < H.roof + 1) { add(c + NX, 5, bold ? 22 : 5); }
    if (stands(c)) { add(c + 1, 0, bold ? 22 : 0); add(c - 1, 0, bold ? 22 : 0); if (o.jump) add(c + NX, o.jump - 1, bold ? 22 : 7); const [, yy] = back(c); if (level.solids.some(q => q.kind === 'leaf' && x > q.x && x < q.x + q.w && Math.abs(q.y + q.h - yy) < 0.3)) { /* no way down through a leaf */ } else add(c - NX, 0, 7); continue; }
    if (up > 0) add(c + NX, up - 1, side); if (side > 0) { add(c + 1, up, side - 1); add(c - 1, up, side - 1); } add(c - NX, 0, Math.min(bold ? 22 : 7, side + 1)); }
  return out;
}
