/** The Cloakroom at the Bottom: what moves in it. The doors and the scarves that hold them shut, mittens that fly in pairs on their string, scarves that swim, and somebody under every third hat. */
import * as THREE from 'three';
import type { Extras } from '../contracts';
import { rng } from '../art';
import { level } from '../level';
import { DOOR1, DOOR2, DOOR3, FLOOR, GREAT, HALL, LOBBY, PAIR, SEADOOR, SMALL } from '../levels/cloaks';
import { hatchOpen } from '../sim-hatch';
import { sillOpen, type State } from '../sim';
import { BRASS, Kit, LIT, NAP, PANEL, PLAIN, PLANK, many, put, walls } from './cloaks-kit';
import { HATS } from './cloaks-rooms';

const damp = THREE.MathUtils.damp, smooth = THREE.MathUtils.smoothstep, TAU = Math.PI * 2, GOLD = 0xe8a83c;
/** A door, seen from its edge: its hinge at the origin, far back; it reaches forward to him. */
function door(h: number, c: number, sea: boolean) {
  const k = new Kit(), D = 3.9; k.box(c, 0.56, h, D, 0, 0, D / 2, PANEL); k.box(0xc07a3a, 0.64, 0.16, D + 0.06, 0, 0, D / 2, PLANK); k.box(0xc07a3a, 0.64, 0.16, D + 0.06, 0, h - 0.16, D / 2, PLANK); k.box(0xc07a3a, 0.64, h, 0.2, 0, 0, D, PLANK); k.box(GOLD, 0.68, 0.06, 0.24, 0, h * 0.5 - 0.5, D, BRASS, 0.25); k.box(GOLD, 0.68, 0.06, 0.24, 0, h * 0.5 + 0.44, D, BRASS, 0.25);
  if (sea) { for (let j = 0; j < 3; j++) k.rope([0x7ad8f0, 0x4ab0e0, 0xa0f0f0][j], Array.from({ length: 7 }, (_, i) => [-0.24 + i * 0.08, h * 0.5 - 0.3 + j * 0.24 + 0.05 * Math.sin(i * 1.9 + j), D + 0.13]), 0.035, 14, 5, LIT, 0.9); }
  else { k.turn(0xffc060, [[0.001, 0.02], [0.13, 0.01], [0.13, 0]], 0, h * 0.5 + 0.06, D + 0.1, 12, LIT, 1.4); k.box(0xffc060, 0.07, 0.3, 0.02, 0, h * 0.5 - 0.26, D + 0.11, LIT, 1.4); }
  for (const s of [-1, 1]) { k.ball(GOLD, 0.13, s * 0.42, h * 0.45, D - 0.5, BRASS, 0.4, 1, 8); k.beam(GOLD, [0, h * 0.45, D - 0.5], [s * 0.4, h * 0.45, D - 0.5], 0.05, 0.05, 5, BRASS); } return k.geometry();
}
/** A knitted scarf from here to there, slack. */
function scarf(a: number[], b: number[], sag: number, c: number, d: number) {
  const k = new Kit(), N = 26, at = (t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; for (const s of [1, -1]) k.skin((u, v) => { const [x, y, z] = at(s > 0 ? u : 1 - u); return [x, y + (v - 0.5) * 0.34, z + 0.03 * Math.sin(u * 40)]; }, N, 1, u => (Math.floor(u * N / 2) % 2 ? c : d), NAP, 0, true);
  const e = at(0.985); k.ball(c, 0.17, e[0], e[1], e[2], NAP, 0, 1, 8); for (const s of [-0.12, 0.12]) k.quad([[e[0] + s - 0.09, e[1] - 0.9, e[2] + 0.12], [e[0] + s + 0.09, e[1] - 0.9, e[2] + 0.12], [e[0] + s + 0.07, e[1], e[2] + 0.1], [e[0] + s - 0.07, e[1], e[2] + 0.1]], s > 0 ? d : c, NAP); return k.geometry();
}
function mitten() { const k = new Kit(); k.ball(0xffffff, 0.15, 0, 0.1, 0, NAP, 0, 1.25, 9); k.ball(0xffffff, 0.07, 0.15, 0.04, 0, NAP, 0, 1.4, 7); k.turn(0xffe8c8, [[0.1, -0.16], [0.12, -0.12], [0.12, -0.03], [0.1, 0]], 0, 0, 0, 9, NAP); return k.geometry(); }
function link() { const k = new Kit(); k.box(0xffffff, 0.34, 0.3, 0.05, 0, -0.15, 0, NAP); return k.geometry(); }
function eyes() { const k = new Kit(); for (const s of [-1, 1]) { k.ball(0xfff0c8, 0.09, s * 0.15, 0, 0, LIT, 1.1, 1.15, 9); k.ball(0x140a14, 0.05, s * 0.15, 0, 0.07, PLAIN, 0, 1.2, 7); } return k.geometry(); }

export function createExtras(): Extras {
  const group = new THREE.Group(), mat = walls(), S = level.solids, r = rng(5), hide = put(0, -90, 0, 0, 0.001); group.name = 'cloaks-extras';
  const doors = S.flatMap((o, i) => { if (o.kind !== 'hatch' && o.kind !== 'sill') return []; const m = new THREE.Mesh(door(o.h, o.kind === 'sill' ? 0x20508a : i === DOOR2 ? 0xa02848 : i === DOOR1 || i === DOOR3 ? 0x1a8a88 : 0xb82040, o.kind === 'sill'), mat); m.position.set(o.x + o.w / 2, o.y, -2); m.castShadow = true; group.add(m); return [{ i, m, sill: o.kind === 'sill', a: 0, v: 0, said: false }]; });
  const ties = [[DOOR1, [39, FLOOR + 1, -0.3], [41.1, FLOOR + 1.35, 1.2], 0.4, 0xe83848, 0xffe0a8], [DOOR2, [51.4, -4.1, -0.7], [57.1, FLOOR + 1.6, 1.2], 0.5, 0xf0a028, 0x8a2060], [DOOR3, [183, SMALL.y + 1, -0.3], [185.1, SMALL.y + 1.25, 1.2], 0.35, 0x20a0a0, 0xffe0a8]].map(([i, a, b, sag, c, d]) => { const m = new THREE.Mesh(scarf(a as number[], b as number[], sag as number, c as number, d as number), mat); group.add(m); return { i: i as number, m, t: 0 }; });
  // Mittens, two and two.
  const pairs = Array.from({ length: 9 }, (_, i) => { const lobby = i < 6, a = lobby ? LOBBY : SMALL; return { x: a.x0 + 2 + r() * (a.x1 - a.x0 - 4), y: lobby ? FLOOR + 2 + r() * 2.6 : SMALL.y + 1.8 + r() * 1.8, z: -1.5 - r() * 1.6, p: r() * TAU, s: 0.8 + r() * 0.5, dx: 0, dy: 0, c: new THREE.Color([0xf04858, 0xffb830, 0x28b0b0, 0x9058d8, 0x50b868, 0xf07838][i % 6]) }; }), mit = many(mitten(), mat, pairs.flatMap(() => [hide, hide])), strings = many((() => { const k = new Kit(); k.beam(0xffe0b0, [-0.5, 0, 0], [0.5, 0, 0], 0.014, 0.014, 3, PLAIN, 0.2); return k.geometry(); })(), mat, pairs.map(() => hide)); pairs.forEach((p, i) => { mit.setColorAt(i * 2, p.c); mit.setColorAt(i * 2 + 1, p.c); }); mit.frustumCulled = strings.frustumCulled = false; group.add(mit, strings);
  // Scarves that swim.
  const N = 15, eels = [[78, HALL.x1 - 4, -1], [GREAT.x0 + 4, GREAT.x1 - 4, -3.4], [GREAT.x0 + 8, GREAT.x1 - 3, -7], [PAIR.x0 + 3, PAIR.x1 - 3, -3], [62, 71, -6.6]].map(([a, b, y], i) => ({ a, b, y, p: r() * 60, z: -2.6 - (i % 3) * 0.5, c: [0xe83848, 0xf0a828, 0x28b0b0, 0x5868e0, 0xf07838, 0x9058d8][i], d: 0xffe4b8 })), eel = many(link(), mat, eels.flatMap(() => Array.from({ length: N }, () => hide))); eels.forEach((e, i) => { for (let j = 0; j < N; j++) eel.setColorAt(i * N + j, new THREE.Color(j % 4 < 2 ? e.c : e.d)); }); eel.frustumCulled = false; group.add(eel);
  const peeps = HATS.filter((_, i) => i % 3 === 0).map(h => ({ ...h, o: 0, b: r() * 5 })), look = many(eyes(), mat, peeps.map(() => hide)); look.frustumCulled = false; group.add(look);
  const M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  const where = (e: (typeof eels)[number], t: number, o: THREE.Vector3) => { const w = e.b - e.a, u = (((t * 1.1 + e.p) / w) % 2 + 2) % 2, k = u < 1 ? u : 2 - u, s = 0.5 - 0.5 * Math.cos(k * Math.PI); return o.set(e.a + w * s, e.y + 0.7 * Math.sin(t * 0.7 + e.p) + 0.22 * Math.sin(t * 2.6), e.z + 0.5 * Math.sin(t * 0.5 + e.p)); }, A = new THREE.Vector3(), B = new THREE.Vector3();
  return {
    group,
    update(s: State, f) {
      const dt = Math.min(f.dt, 1 / 30), t = f.time, h = s.noon!.tide!.h, near = (x: number) => Math.abs(x - f.hx) < 26;
      for (const d of doors) { const want = d.sill ? sillOpen(s, d.i) : hatchOpen(s, d.i); d.v += ((want ? 1 : 0) - d.a) * 40 * dt; d.v *= Math.exp(-6.5 * dt); d.a += d.v * dt; if (d.a < 0) { d.a = 0; d.v = Math.abs(d.v) * 0.2; } d.m.rotation.y = d.a * 1.62 + (want ? 0 : 0.012 * Math.sin(t * 1.7 + d.i)); d.m.visible = near(d.m.position.x); }
      for (const q of ties) { q.t = hatchOpen(s, q.i) ? q.t + dt : 0; q.m.visible = q.t < 1.4 && near(S[q.i].x); q.m.position.y = q.t < 1.4 ? -q.t * q.t * 1.6 + (q.t ? 0 : 0.04 * Math.sin(t * 1.4)) : 0; q.m.position.z = q.t * 0.5; }
      pairs.forEach((p, i) => { const flap = Math.sin(t * 7 + p.p) * 0.5 + 0.35, x0 = p.x + 1.7 * Math.sin(t * 0.31 + p.p) + 0.5 * Math.sin(t * 0.9 + p.p * 2), y0 = p.y + 0.6 * Math.sin(t * 0.53 + p.p * 3) + 0.1 * Math.sin(t * 7 + p.p + 1), d = Math.hypot(x0 - f.hx, y0 - f.hy - 0.6), off = smooth(2.6 - d, 0, 2.6); p.dx = damp(p.dx, off * Math.sign(x0 - f.hx) * 1.6, 3, dt); p.dy = damp(p.dy, off * 1.1, 3, dt); const x = x0 + p.dx, y = y0 + p.dy, on = near(x); for (const e of [-1, 1]) mit.setMatrixAt(i * 2 + (e > 0 ? 1 : 0), on ? put(x + e * 0.26 * p.s, y + flap * 0.14, p.z, e < 0 ? Math.PI : 0, p.s, e * (0.9 - flap) * (e < 0 ? -1 : 1) - 0.4) : hide); strings.setMatrixAt(i, on ? put(x, y - 0.1, p.z, 0, 0.5 * p.s) : hide); }); mit.instanceMatrix.needsUpdate = strings.instanceMatrix.needsUpdate = true;
      eels.forEach((e, i) => { const mid = where(e, t, A).x, wet = h > e.y + 1; for (let j = 0; j < N; j++) { if (!near(mid) || !wet) { eel.setMatrixAt(i * N + j, hide); continue; } where(e, t - j * 0.2, A); where(e, t - j * 0.2 - 0.1, B); const a = Math.atan2(A.y - B.y, Math.abs(A.x - B.x)), way = A.x >= B.x ? 1 : -1; eel.setMatrixAt(i * N + j, M.compose(P.set(A.x, A.y, A.z), Q.setFromEuler(E.set(0, way > 0 ? 0 : Math.PI, a)), one)); } }); eel.instanceMatrix.needsUpdate = true;
      peeps.forEach((p, i) => { const d = Math.abs(f.hx - p.x), on = d < 4.5 ? 1 : 0; p.o = damp(p.o, on, 5, dt); const blink = (t * 0.8 + p.b) % 3.1 < 0.11 ? 0.12 : 1; look.setMatrixAt(i, p.o < 0.03 ? hide : put(p.x + THREE.MathUtils.clamp((f.hx - p.x) * 0.02, -0.08, 0.08), p.y + 0.02, 2.96, 0, 1, 0, 0, Math.max(0.05, p.o * blink))); }); look.instanceMatrix.needsUpdate = true; look.visible = peeps.some(p => p.o > 0.03);
    },
    onEvent() {}, reset() { for (const d of doors) d.a = d.v = 0; for (const q of ties) q.t = 0; },
  };
}
void SEADOOR;
