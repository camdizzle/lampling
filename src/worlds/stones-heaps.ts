/** The heaps: the nineteen stones he may stand on, what props them up while they lie there, and the one stone that is only a stone. */
import * as THREE from 'three';
import { noise, rng } from '../art';
import type { Frame } from '../contracts';
import { level, type Solid } from '../level';
import { DT, noonAt, type State } from '../sim';
import { STARS, heapOf, heapSince, letting, starLit } from '../sim-star';
import { C, Card, Cards, HUE, TAU, boulder, clamp, heapDepth, lerp, stoneMat, topOf } from './stones-kit';

/** A worn, flat-topped stone. Its top is level where the feet go, from z = -1 to 0.5. */
export function slab(h: Card, o: Solid, n: number, thick: number) {
  const cx = o.x + o.w / 2, top = topOf(o), rx = o.w / 2 + 0.10, rz = 1.12, cz = -0.32, prof: [number, number][] = [[0, 1], [0.42, 0.985], [0.70, 0.90], [0.88, 0.74], [0.98, 0.54], [1, 0.36], [0.985, 0.20], [0.955, 0.08], [0.90, 0.02], [0.80, 0], [0, 0]], m = prof.length - 1, id = n * 1.7;
  h.sheet(26, m, (u, v, p) => {
    const [r, d] = prof[Math.round(v * m)], a = u * TAU, s = Math.sin(a), c = Math.cos(a), q = Math.pow(Math.pow(Math.abs(s), 2.7) + Math.pow(Math.abs(c), 2.4), -1 / 2.5), low = clamp(d * 1.6, 0, 1), k = 1 + (noise(s * 1.6 + id, d * 2.4 + id, c * 1.6) - 0.5) * 0.17 * low;
    p.set(cx + s * q * rx * r * k, top - d * thick * (0.92 + 0.22 * noise(s * 1.1 + id, c * 1.1, 3) * low), cz + c * q * rz * r * k);
  }, (_u, _v, p, d) => { d.c.set(0xffffff); d.a = n; d.b = p.x - cx; d.d = top - p.y; d.e = 0; });
}
const grey = (r: () => number) => C(0).copy(HUE.dark).lerp(HUE.light, 0.15 + 0.5 * r());
/** What lies under and behind them, and stays when they go. */
function rubble(into: THREE.Object3D, all: Solid[]) {
  const h = new Cards(30), r = rng(19), lay = (x: number, y: number, z: number, rx: number, ry: number, rz: number) => { const c = grey(r), s = r() * 40; boulder(h.at(x), x, y, z, rx, ry, rz, s, (_p, d) => { d.c.copy(c); d.b = r() < 0.01 ? 1 : 0.7; d.d = s; }, 12, 7, r() * 6, (r() - 0.5) * 0.35); };
  const floor = (x: number) => { let y = -99; for (const o of level.solids) if (o.kind === 'ground' && x > o.x && x < o.x + o.w && topOf(o) < 12) y = topOf(o); return y; };
  for (const o of all) {
    const c = o.x + o.w / 2, g = floor(c), top = topOf(o) - 0.62;
    if (g < -50) { let y = top; for (let i = 0; i < 9; i++) { const k = 0.34 + 0.05 * (i % 3); y -= k; lay(c + (r() - 0.5) * 0.25, y, -0.55, 0.62 + 0.16 * r() + i * 0.05, k * 1.12, 0.6 + 0.1 * r() + i * 0.05); y -= k * 0.85; } continue; }
    // Over the dip each lies on a little pillar; on the plain a hill of stones leans behind them.
    if (o.group === 0) { let y = g, i = 0; while (y < top - 0.1) { const k = Math.min(0.42, (top - y) / 2 + 0.05); lay(c + (r() - 0.5) * 0.3, y + k * 0.86, -0.45, 0.78 - i * 0.12, k, 0.72 - i * 0.08); y += k * 1.7; i++; } continue; }
    for (let y = g + 0.3, i = 0; y < top + 0.1; y += 0.62 + 0.12 * r(), i++) for (let k = -1; k <= 1; k++) { const w = 0.66 + 0.4 * r(); lay(c + k * (0.95 + 0.25 * r()) + (r() - 0.5) * 0.4, Math.min(top - 0.12, y + (r() - 0.5) * 0.2), -1.75 - 0.6 * r() - 0.3 * Math.abs(k), w, w * (0.44 + 0.16 * r()), w * 0.8); }
  }
  // Crumbs at their feet.
  for (const o of all) { const c = o.x + o.w / 2, g = floor(c); if (g < -50) continue; for (let i = 0; i < 5; i++) { const w = 0.10 + 0.17 * r(); lay(c + (r() - 0.5) * 3.4, g + w * 0.4, -0.9 - 1.4 * r(), w, w * 0.65, w); } }
  h.build(stoneMat({ cut: 'rock' }), into, true, 2);
}

export function createHeaps() {
  const group = new THREE.Group(), all = level.solids.flatMap((o, i) => (o.kind === 'star' ? [i] : [])), value = all.map(() => new THREE.Vector4()), stones = { value }, h = new Card(), solids = all.map(i => level.solids[i]); group.name = 'heaps';
  all.forEach((i, n) => slab(h, level.solids[i], n, level.solids[i].group === 0 ? 0.80 : 0.72));
  const mesh = new THREE.Mesh(h.geometry(), stoneMat({ cut: 'heap', stones })); mesh.customDepthMaterial = heapDepth(stones); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; group.add(mesh); rubble(group, solids);
  const lone = new Cards(30); for (const o of level.solids) if (o.kind === 'leaf') { const c = o.x + o.w / 2, g = 3; boulder(lone.at(c), c, g + 0.52, -0.5, 0.95, 0.58, 0.8, 4, (_p, d) => { d.c.copy(HUE.stone); d.d = 4; }, 16, 9, 1); flat(lone.at(c), o); face(lone.at(c), c, g + 0.50); } lone.build(stoneMat({ cut: 'rock' }), group, true, 2);
  const lit = new Float32Array(all.length), fell = level.heaps!.map(() => 9); let share = 1;
  /** Where stone n is in the picture, between two steps of the game. */
  const at = (s: State, n: number): [number, number] => { const i = all[n], a = noonAt(s, i, true), b = noonAt(s, i); return [lerp(a[0], b[0], share), lerp(a[1], b[1], share)]; };
  return {
    group, all, at,
    /** How far between the last step and this one the picture is, from how far he is. */
    update(s: State, f: Frame, dt: number) {
      for (let g = 0; g < fell.length; g++) fell[g] += dt;
      if (s.ride >= 0 && level.solids[s.ride].kind === 'star') { const a = noonAt(s, s.ride, true), b = noonAt(s, s.ride), dx = b[0] - a[0] + s.vx * DT, dy = b[1] - a[1]; if (Math.abs(dy) > 0.002) share = clamp(1 - (s.y - f.hy) / dy, 0, 1); else if (Math.abs(dx) > 0.002) share = clamp(1 - (s.x - f.hx) / dx, 0, 1); }
      all.forEach((i, n) => {
        const g = level.solids[i].group!, on = starLit(s, i), up = heapSince(s, g), go = letting(s, g), want = on ? 1 : 0; lit[n] += (want - lit[n]) * (1 - Math.exp(-(want ? 9 : 3) * dt)); const mine = heapOf(g); const [x, y] = at(s, n); let left = 0; for (const k of mine) if (!starLit(s, k)) left++;
        // The last one of a heap cannot keep still, and all of them dim and swell for a second and a half, then flicker, before they let go.
        let w = 0; if (!on && left === 1) w = 0.34 * Math.pow(0.5 + 0.5 * Math.sin(f.time * 7), 2) + 0.10; else if (go) w = -0.75 * go * (0.5 + 0.5 * Math.sin(f.time * 34 + n * 2.1)); else if (up) { const h = level.heaps![g], soon = h.stay ? clamp((up - h.stay + 1.5) / 1.5, 0, 1) : 0; w = -0.10 + 0.10 * Math.sin(f.time * 1.7 + n) - 0.30 * soon * (0.5 + 0.5 * Math.sin(f.time * 9 + n * 2.1)); }
        const bob = up > STARS.rise && s.ride !== i ? 0.05 * Math.sin(f.time * 1.3 + n * 1.9) : 0, late = clamp(1 - (fell[g] - 0.03 * (n % 5)) / 0.26, 0, 1); value[n].set(x, y + bob + 1.5 * late * late, lit[n], w);
      });
    },
    /** Heap g has let go: its stones drop back into their beds. */
    drop(g: number) { fell[g] = 0; }, reset() { lit.fill(0); fell.fill(9); },
  };
}
/** Only a stone: the same worn top, nothing in it. */
function flat(h: Card, o: Solid) { const c = o.x + o.w / 2, y = topOf(o); h.sheet(20, 7, (u, v, p) => { const a = u * TAU, prof: [number, number][] = [[0, 0.55], [0.6, 0.5], [0.9, 0.34], [1, 0.2], [0.97, 0.08], [0.9, 0.01], [0.8, 0], [0, 0]], [r, d] = prof[Math.round(v * 7)]; p.set(c + Math.sin(a) * r * (o.w / 2 + 0.08) * (1 + 0.05 * Math.sin(a * 3 + 1) * d * 2), y - d, -0.35 + Math.cos(a) * r * 1.05); }, (_u, _v, _p, d) => { d.c.copy(HUE.light); d.d = 9; }); }
/** It is asleep, and content. */
function face(h: Card, x: number, y: number) {
  const on = (u: number, v: number): [number, number, number] => [x + u, y + v, -0.5 + 0.80 * Math.sqrt(Math.max(0, 1 - (u / 0.98) ** 2 - (v / 0.62) ** 2)) * 1.05 + 0.035], line = (p: [number, number][], w: number) => h.sheet(p.length - 1, 1, (u, v, q) => { const i = Math.round(u * (p.length - 1)), t = Math.sin(Math.PI * clamp(u, 0.06, 0.94)) ** 0.5; q.set(...on(p[i][0], p[i][1] + (v - 0.5) * w * t)); }, (_u, _v, _p, d) => { d.c.set(0x232c66); d.d = 3; });
  const bow = (cx: number, cy: number, r: number, deep: number): [number, number][] => Array.from({ length: 9 }, (_, i) => { const t = i / 4 - 1; return [cx + t * r, cy - deep * (1 - t * t)]; }); line(bow(-0.26, 0.05, 0.14, 0.065), 0.062); line(bow(0.30, 0.05, 0.14, 0.065), 0.062); line(bow(0.02, -0.15, 0.18, 0.085), 0.056);
}
