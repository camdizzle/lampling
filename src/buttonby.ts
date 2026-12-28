/** Old Buttonby, a coat with very many hands (docs/world3/plan.md 8.2). The rules are in sim-buttonby.ts. main.ts adds this to every level whose `boss.who` is 'buttonby'.
 * Dark at first: two warm eyes, and sleeves. With every hand that is shaken the room grows lighter, and one sees who it is: somebody large, soft and old in four overcoats, buttoned wrong, with a small cap on. His sleeves run along the floor and over the ceiling to where they reach from. With his other two hands he holds his block of tickets, and at the end he tears one off. */
import * as THREE from 'three';
import type { Extras } from './contracts';
import { COATS, createSleeve } from './actors-cupboard-sleeve';
import { level } from './level';
import { BUTTONBY, handHome } from './sim-buttonby';
import { CUFF } from './sim-cuff';
import type { State } from './sim';
import { HIS_LAMP } from './worlds/cloaks';
import { BRASS, Kit, LIT, NAP, PLAIN, many, put, soften, walls } from './worlds/cloaks-kit';

const damp = THREE.MathUtils.damp, smooth = THREE.MathUtils.smoothstep, clamp = THREE.MathUtils.clamp, SKIN = 0xe8788a, DEEP = 0xb04878, GOLD = 0xe8a83c, CLOTHS = [0xb81c40, 0xe09018, 0x0c7a84, 0x5c2ca4], turn = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const tone = (a: number, b: number, t: number) => new THREE.Color(a).lerp(new THREE.Color(b), t).getHex();
/** Four overcoats, one over the other, the longest beneath. The origin is on the floor. */
function coats() {
  const k = new Kit(), skirt = (r: number, y0: number, y1: number, top: number, c: number, folds: number, open: number) => k.skin((u, v) => { const a = open + (1 - u) * (6.2832 - 2 * open), t = v, R = r + (top - r) * Math.pow(t, 0.8) + 0.16 * (1 - t) * Math.sin(a * folds) + (t > 0.9 ? -0.2 : 0); return [Math.sin(-a) * R, y0 + (y1 - y0) * t + 0.08 * (1 - t) * Math.sin(a * folds + 1), Math.cos(a) * R * 0.72]; }, 44, 9, (_u, v) => (v < 0.09 ? GOLD : v < 0.2 ? tone(c, 0x1a0818, 0.25) : c), NAP);
  skirt(3.9, 0.05, 3.2, 2, CLOTHS[3], 11, 0.02); skirt(3.6, 0.75, 3.7, 1.95, CLOTHS[2], 10, 0.2); skirt(3.35, 1.45, 4.3, 1.85, CLOTHS[1], 9, 0.32); skirt(3.1, 2.1, 5.1, 1.5, CLOTHS[0], 8, 0.42);
  // Buttoned wrong, every one of them.
  for (let i = 0; i < 5; i++) { const y = 0.75 + i * 0.82, z = (3.95 - i * 0.36) * 0.72 + 0.1; k.turn([0xffc850, 0xff7a5a, 0x7ad8d0, 0xffc850, 0xd090ff][i], [[0.001, 0.1], [0.16, 0.1], [0.23, 0.05], [0.22, 0]], 0, 0, 0, 14, LIT, 0.35); const n = k.p.length / 3, c = 5 - 1; void c; for (let j = n - 14 * 3 * 6; j < n; j++) { const [X, Y, Z] = [k.p[j * 3], k.p[j * 3 + 1], k.p[j * 3 + 2]]; k.p[j * 3] = X + (i % 2 ? 0.34 : -0.2); k.p[j * 3 + 1] = y + Z; k.p[j * 3 + 2] = z + Y; const [A, B, C] = [k.n[j * 3], k.n[j * 3 + 1], k.n[j * 3 + 2]]; k.n[j * 3] = A; k.n[j * 3 + 1] = C; k.n[j * 3 + 2] = B; } }
  // The collar, turned up against the cold, and a muffler.
  k.skin((u, v) => { const a = 0.55 + u * (6.2832 - 1.1), R = 1.25 + v * 0.65; return [Math.sin(a) * R, 4.75 + v * 1.05, Math.cos(a) * R * 0.8]; }, 26, 3, CLOTHS[0], NAP); k.rope(0xffe0a8, Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 6.2832; return [Math.sin(a) * 1.42, 4.95 + 0.1 * Math.sin(a * 2), Math.cos(a) * 1.12]; }), t => 0.3 + 0.03 * Math.sin(t * 60), 40, 9, NAP); k.skin((u, v) => [0.55 + u * 0.55 + 0.12 * v, 4.8 - v * 1.9, 1.35 + 0.62 * v + 0.08 * Math.sin(u * 3.1)], 3, 10, (_u, v) => (Math.floor(v * 10) % 3 === 2 ? 0x18908a : 0xffe0a8), NAP);
  for (const s of [-1, 1]) { k.skin((u, v) => { const a = u * 6.2832, x = s * (1.55 + 0.75 * v), y = 4.3 - 1 * v; return [x + Math.sin(a) * 0.62 * (1 - 0.2 * v) * 0.8, y + Math.sin(a) * 0.4 * s * -0 + Math.cos(a) * 0.62 * (1 - 0.2 * v), Math.sin(a) * 0.62]; }, 12, 3, CLOTHS[0], NAP); }
  return soften(k.geometry());
}
/** His head; the origin where it sits on the collar. */
function head() {
  const k = new Kit(), dome = (u: number, v: number) => { const a = u * 6.2832, t = v * Math.PI, y = 1.55 - Math.cos(t) * 1.75, R = Math.sin(t) * (1.55 + 0.32 * v) * (1 + 0.03 * Math.sin(a * 5 + v * 4)); return [Math.sin(a) * R + 0.35 * v * v, y + 0.25 * v * v, Math.cos(a) * R * 0.92 - 0.35 * v * v]; };
  k.skin(dome, 30, 18, (_u, v) => tone(SKIN, DEEP, smooth(v, 0.4, 1) * 0.8), NAP, 0, true); for (const [u, v, r] of [[0.1, 0.72, 0.15], [0.03, 0.78, 0.1], [0.93, 0.7, 0.13], [0.86, 0.62, 0.17], [0.16, 0.62, 0.11], [0.98, 0.68, 0.08], [0.2, 0.5, 0.14], [0.8, 0.5, 0.12], [0.89, 0.76, 0.09]]) { const [x, y, z] = dome(u, v); k.ball(0xffb8a0, r, x * 0.98, y, z * 0.98, NAP, 0, 1, 9); }
  // Under the eyes, where others have a nose, two small feelers curl like a moustache.
  for (const s of [-1, 1]) { k.rope(tone(SKIN, 0xffc0a0, 0.35), [[s * 0.08, 0.72, 1.5], [s * 0.42, 0.55, 1.74], [s * 0.86, 0.56, 1.66], [s * 1.12, 0.84, 1.44], [s * 0.98, 1.02, 1.42], [s * 0.86, 0.92, 1.46]], t => 0.17 * (1 - t) + 0.035, 22, 8, NAP); k.ball(tone(SKIN, 0xff8060, 0.6), 0.24, s * 1.02, 1.0, 1.24, NAP, 0, 0.7, 10); }
  // The cap of somebody who looks after other people's coats.
  k.push(0.5, 3.36, -0.2).tilt(-0.12, -0.2); k.turn(0x7a1430, [[0.72, 0], [0.74, 0.3], [0.86, 0.5], [0.8, 0.62], [0, 0.72]], 0, 0, 0, 18, NAP); k.turn(GOLD, [[0.755, 0.04], [0.765, 0.24]], 0, 0, 0, 18, BRASS, 0.2); k.quad([[-0.55, 0.02, 0.5], [0.55, 0.02, 0.5], [0.42, -0.06, 1.05], [-0.42, -0.06, 1.05]].reverse(), 0x1c0c16, PLAIN); k.ball(GOLD, 0.12, 0, 0.36, 0.78, LIT, 0.5, 1, 9); k.pop(); return soften(k.geometry());
}
/** An eye shut with joy. */
const smile = () => { const k = new Kit(); k.rope(0x4a1430, [[-0.34, -0.1, 0.42], [-0.2, 0.1, 0.52], [0, 0.17, 0.55], [0.2, 0.1, 0.52], [0.34, -0.1, 0.42]], t => 0.03 + 0.045 * Math.sin(t * 3.14), 14, 7, PLAIN); return soften(k.geometry()); };
const lidShape = () => { const k = new Kit(); k.turn(tone(SKIN, DEEP, 0.35), [[0.5, 0], [0.47, 0.18], [0.36, 0.35], [0.2, 0.46], [0.001, 0.5]], 0, 0, 0, 16, NAP); return soften(k.geometry()); };
const eyeShape = () => { const k = new Kit(); k.ball(0xffd890, 0.46, 0, 0, 0, LIT, 0.8, 1, 16); return soften(k.geometry()); }, pupilShape = () => { const k = new Kit(); k.ball(0x2a0c1c, 0.17, 0, 0, 0, PLAIN, 0, 0.62, 12); k.ball(0xfff8e0, 0.055, -0.07, 0.05, 0.14, LIT, 1.2, 1, 6); return k.geometry(); };
/** A small hand of his own: the end of an arm, coming out of a cuff. It points along x. */
function hand() { const k = new Kit(); k.rope(CLOTHS[0], [[-1.5, 0.1, -0.5], [-0.8, -0.1, 0], [-0.1, 0, 0]], t => 0.42 - 0.08 * t, 10, 10, NAP); k.beam(GOLD, [-0.26, 0, 0], [-0.02, 0, 0], 0.4, 0.42, 12, BRASS, 0.12); k.rope(SKIN, [[-0.1, 0, 0], [0.4, -0.04, 0.05], [0.8, 0.12, 0.05], [0.94, 0.4, 0], [0.74, 0.5, 0]], t => 0.24 * (1 - t) + 0.06, 16, 9, NAP); for (let i = 0; i < 4; i++) k.ball(0xffd0b8, 0.07 - i * 0.008, 0.18 + i * 0.17, 0.12 + i * i * 0.012, 0.2 - i * 0.01, NAP, 0, 0.6, 7); return soften(k.geometry()); }
function tickets() { const k = new Kit(); for (let i = 0; i < 5; i++) k.box(i % 2 ? 0xffe8b8 : 0xf8d898, 1.1 - i * 0.02, 0.07, 0.62, 0, i * 0.07, 0); k.box(0xd83048, 1.12, 0.38, 0.08, 0, 0, -0.32, NAP); return k.geometry(); }
function ticket() { const k = new Kit(); k.skin((u, v) => [(u - 0.5) * 0.62, 0.05 * Math.sin(u * 5), (v - 0.5) * 0.34], 4, 1, u => (u < 0.25 ? 0xff8a5a : 0xffecc0), PLAIN, 0.35); return k.geometry(); }

export function createButtonby(): Extras {
  const group = new THREE.Group(), mat = walls(), him = new THREE.Group(), A = level.hands!, mid = A.x + 12, z = -6.2, top = level.solids.filter(o => o.kind === 'ground' && o.y > A.y + 6 && o.x < mid && o.x + o.w > mid).reduce((y, o) => Math.min(y, o.y), A.y + 11); group.name = 'buttonby'; group.add(him); him.position.set(mid, A.y, z);
  const mesh = (g: THREE.BufferGeometry, to: THREE.Object3D) => { const m = new THREE.Mesh(g, mat); to.add(m); return m; };
  const body = mesh(coats(), him), face = new THREE.Group(); face.position.set(0, 5.05, 0.15); him.add(face); mesh(head(), face); const E = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 0.68, 1.52, 1.28); face.add(g); mesh(eyeShape(), g); const p = mesh(pupilShape(), g), l = mesh(lidShape(), g), u = mesh(l.geometry, g); u.rotation.x = Math.PI; const j = mesh(smile(), g); return { p, l, u, j }; });
  const hands = [-1, 1].map(s => { const m = mesh(hand(), him); m.scale.set(s, 1, 1); return m; }), block = mesh(tickets(), him); block.position.set(0, 2.72, 3.1); block.rotation.x = 0.5;
  // The long arms, from his shoulders to where each hand is sewn on.
  const arms = new Kit(), roots = BUTTONBY.roots.map(([x, y]) => [A.x + x, A.y + y]); roots.forEach(([x, y], i) => { const low = i < 3, s = Math.sign(x - mid) || (low ? 1 : -1), dx = x - mid, c = tone(COATS[i][0], 0x1a0818, 0.3); const pts = low ? [[mid + s * 2.4, A.y + 3.4, z], [mid + s * 3.6 + dx * 0.1, A.y + 1.5, z + 0.6], [mid + dx * 0.6 + s * 0.8, A.y + 0.42, z + 2.4], [x + s * 0.3, A.y + 0.34, -2.6], [x, A.y + 0.3, -0.25]] : [[mid + s * 1.6, A.y + 4.9, z - 0.4], [mid + s * 2.8, A.y + 7.6, z - 0.6], [mid + dx * 0.6, top - 0.7, z + 1.4], [x, top - 0.45, -2.6], [x, y + 0.02, -0.25]]; arms.rope(c, pts, t => 0.5 - 0.24 * t + 0.03 * Math.sin(t * 70), 46, 10, NAP); arms.ball(c, 0.34, x, y + (low ? -0.12 : 0.12), -0.12, NAP, 0, 0.9, 12); arms.turn(GOLD, [[0.3, -0.05], [0.33, 0], [0.3, 0.05]], x, y + (low ? 0.16 : -0.16), 0, 14, BRASS, 0.15); }); mesh(soften(arms.geometry()), group);
  const sleeves = roots.map((_, i) => { const o = createSleeve({ look: i, coat: null }); group.add(o.mesh); return { o, x: 0, y: 0, aim: 0, tremble: 0, lit: 0.5, holds: 0, first: true }; });
  const TN = 9, paper = many(ticket(), mat, Array.from({ length: TN }, () => put(0, -90, 0))); paper.frustumCulled = false; group.add(paper); let warm = 0, awake = 0, sits = 0, look = 0, glad = 0, torn = -1, nod = 0;
  return {
    group,
    update(s: State, f) {
      group.visible = Math.abs(s.x - mid) < 42; if (!group.visible) { HIS_LAMP.r = 0; return; } const m = s.noon!.hands!, dt = Math.min(f.dt, 0.04), t = f.time;
      warm = damp(warm, m.got, 1.6, dt); awake = damp(awake, m.seen || m.got ? 1 : 0.12, 2.2, dt); sits = damp(sits, m.done > BUTTONBY.sits ? 1 : 0, 3, dt); glad = damp(glad, m.done > 0.4 ? 1 : 0, 3, dt); nod = damp(nod, 0, 2.4, dt);
      HIS_LAMP.x = mid; HIS_LAMP.y = A.y + 6.4; HIS_LAMP.z = z + 5.6; HIS_LAMP.r = 5 + awake * 2.5 + warm * 2.2 + glad * 4 + 0.12 * Math.sin(t * 5);
      const breath = Math.sin(t * 0.9); body.scale.set(1 + breath * 0.012 + sits * 0.05, 1 + breath * 0.014 - sits * 0.1, 1 + breath * 0.02); look = damp(look, clamp((f.hx - mid) / 9, -1, 1), 2.6, dt); const up = clamp((f.hy - A.y - 5) / 9, -0.5, 0.5);
      face.position.y = 5.05 + breath * 0.06 - sits * 0.5 - 0.35 * (1 - awake); face.rotation.set(0.16 * (1 - awake) - up * 0.25 + nod * 0.2 * Math.sin(t * 9), look * 0.42, -look * 0.06 + 0.03 * Math.sin(t * 0.6));
      // His lids are heavy. They lift with every hand; when he is glad they meet from below.
      const blink = (t * 0.55) % 2.6 < 0.09 ? 1 : 0, open = clamp(0.1 + awake * 0.42 + warm * 0.05, 0, 0.85) * (1 - blink) * (1 - glad); for (const e of E) { e.p.position.set(look * 0.15, up * 0.2 - 0.03, 0.37); e.l.rotation.x = 0.95 - open * 1.5; e.p.visible = glad < 0.7; e.j.visible = glad >= 0.7; e.u.rotation.x = Math.PI + 0.6 - 0.62 * glad - 0.5 * (1 - awake); }
      hands.forEach((h, i) => { const e = i ? 1 : -1; h.position.set(e * 1.5, 2.95 + 0.05 * Math.sin(t * 1.1 + i), 2.9); h.rotation.set(0.1, e * (0.35 + 0.0), Math.PI * 0 + e * (-0.12 + 0.05 * Math.sin(t * 1.7 + i) + (torn >= 0 && torn < 1 && i ? -0.5 * Math.sin(torn * 3.1) : 0))); h.scale.set(-e, 1, 1); });
      m.h.forEach((h, i) => {
        const q = sleeves[i], [bx, by] = roots[i], low = i < 3, [hx, hy] = handHome(h), home = Math.hypot(h.x - hx, h.y - hy) < 0.4 && !h.awake, reach = Math.atan2(h.y - by, h.x - bx), to = Math.atan2(f.hy + 0.6 - h.y, f.hx - h.x), idle = low ? 0.5 * Math.sign(mid - bx) + Math.PI / 2 : -Math.PI / 2 + 0.2 * Math.sin(t * 0.8 + i);
        let cx = h.x, cy = h.y; if (h.shaken) { cx = bx + 0.55 * Math.sin(t * 1.5 + i * 2); cy = by + (low ? 1.9 : -1.9) + 0.2 * Math.sin(t * 2.3 + i); } else if (home) { cx += 0.12 * Math.sin(t * 0.9 + i); cy += low ? 0.35 : -0.9; }
        const want = h.shaken ? (low ? Math.PI / 2 : -Math.PI / 2) + 0.4 * Math.sin(t * 3 + i) : h.still > 0 ? reach + clamp(turn(Math.PI / 2, reach), -0.55, 0.55) : h.rest > 0.1 && !home ? idle - 0.6 : home ? idle : reach + clamp(turn(to, reach), -1, 1) * 0.7;
        if (q.first) { q.first = false; q.x = cx; q.y = cy; q.aim = want; } q.x = damp(q.x, cx, h.shaken ? 4 : 22, dt); q.y = damp(q.y, cy, h.shaken ? 4 : 22, dt); q.aim += turn(want, q.aim) * (1 - Math.exp(-6 * dt)); q.tremble = damp(q.tremble, h.still > 0 ? 0.35 + 0.65 * smooth(CUFF.still - h.still, 0, CUFF.still) : 0, 9, dt); q.holds = damp(q.holds, h.shaken ? 1 : 0, 4, dt); q.o.mat.color.setScalar(1 + 0.3 * warm); q.lit = damp(q.lit, h.shaken ? 1.25 : h.still > 0 ? 1.4 : h.awake ? 1.1 : 0.7, 5, dt);
        q.o.pose({ x: bx, y: by, cx: q.x, cy: q.y, aim: q.aim, tremble: q.tremble, lit: q.lit * (1 + (h.still > 0 ? 0.06 * Math.sin(t * 7) : 0)), holds: q.holds, time: t + i });
      });
      // Tickets: one is torn off, and then all of them fly.
      if (torn >= 0) torn += dt; paper.visible = torn >= 0 && torn < 9; if (paper.visible) { for (let i = 0; i < TN; i++) { const k = torn - 0.4 - i * 0.16; if (k < 0) { paper.setMatrixAt(i, put(0, -90, 0)); continue; } const a = i * 2.1, u = Math.min(1, k / 1.6); paper.setMatrixAt(i, put(mid + Math.sin(a) * 6 * u * (0.4 + (i % 3) * 0.4) + 0.5 * Math.sin(k * 2 + a), Math.max(A.y + 0.05, A.y + 3 + 4.6 * u * (1 - 0.3 * (i % 2)) - Math.max(0, k - 1) * 0.85), z + 3.2 + 3.4 * u, k * 1.2 + a, 1.15, 0.7 * Math.sin(k * 2.6 + a), 0.5 * Math.sin(k * 1.9))); } paper.instanceMatrix.needsUpdate = true; }
    },
    onEvent(e) { if (e.type === 'hand-shaken') nod = 1; if (e.type === 'buttonby-done') torn = 0; if (e.type === 'respawn') torn = -1; },
    reset() { torn = -1; warm = awake = sits = glad = nod = 0; for (const q of sleeves) { q.first = true; q.holds = 0; } },
  };
}
