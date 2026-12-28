/** The conservatory itself: colonnade, vault, far glass, the palm dome, the hanging gantry and distant glasshouses. */
import * as THREE from 'three';
import { noise, rng } from '../art';
import { C, V, clamp, h1, lerp, type Chunks, type Glows, type Mesher } from '../scenery-kit';
import { BACK, BRASS, DEEP, IRON, IRON_D, MOSS, at, bar, brassCol, brick, fern, frond, ironCol, pipe, quad, ring, type Bags } from './glasshouse-kit';

/** The nave stands in standing water. Each stretch has its own level. */
export const NAVE = [{ x0: -26, x1: 66.2, y: -0.75, low: -8.6 }, { x0: 72, x1: 107, y: 2.1, low: -9 }, { x0: 107, x1: 181, y: 7.5, low: -8 }];
export const NEAR = -5.7, FAR = -17.5, BAY = 7.1;
const SPRING = 5.1, T1 = 9.3, T2 = 14.6;

const chain = (m: Mesher, x: number, y0: number, y1: number, z: number, r = 0.02) => { bar(m, V(x, y0, z), V(x, y1, z), r, IRON_D); for (let y = y0 + 0.2; y < y1; y += 0.42) m.add(new THREE.TorusGeometry(0.065, 0.02, 3, 5), BRASS, at(x, y, z, 0.8, 1.35, 1, 0, y * 5)); };
function column(m: Mesher, x: number, y0: number, y1: number, z: number, r: number) {
  if (z < NEAR - 1) { m.add(new THREE.CylinderGeometry(r * 0.82, r, y1 - y0, 6, 1, true), ironCol, at(x, (y0 + y1) / 2, z)); for (const y of [y0 + 0.4, y1 - 0.1]) m.add(new THREE.CylinderGeometry(r * 1.7, r * 1.7, 0.26, 6), ironCol, at(x, y, z)); return; }
  const g = new THREE.CylinderGeometry(r * 0.82, r, y1 - y0, 10, 1, true); m.add(g, ironCol, at(x, (y0 + y1) / 2, z));
  for (const [y, R, h] of [[y0 + 0.15, 1.9, 0.3], [y0 + 0.42, 1.5, 0.24], [y0 + 1.5, 1.25, 0.12], [y1 - 0.5, 1.3, 0.12], [y1 - 0.12, 1.75, 0.24]]) m.add(new THREE.CylinderGeometry(r * R, r * R * 1.05, h, 10), y === y0 + 1.5 || y === y1 - 0.5 ? brassCol : ironCol, at(x, y, z));
  for (let i = 0; i < 8; i++) { const a = i * 0.785; frondlet(m, x + Math.cos(a) * r * 1.1, y1 - 0.42, z + Math.sin(a) * r * 1.1, a, r); }
}
/** Cast leaf on a capital. */
function frondlet(m: Mesher, x: number, y: number, z: number, a: number, r: number) { m.add(new THREE.ConeGeometry(r * 0.32, r * 1.7, 4), brassCol, at(x, y, z, 1, 1, 0.4, Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35)); }

/** One arch of the colonnade with its fan of glazing bars. */
function arch(b: Bags, x: number, y: number, z: number, w: number, seed: number, broken: boolean) {
  const m = b.iron.at(x), r = w / 2, c = V(x, y, z), P = (a: number, R: number) => V(c.x + Math.cos(a) * R, c.y + Math.sin(a) * R * 0.95, z), N = 16;
  for (const [R, t] of [[r, 0.13], [r * 0.66, 0.05], [r * 0.3, 0.05]]) { const pts: THREE.Vector3[] = []; for (let i = 0; i <= N; i++) pts.push(P(Math.PI - (i / N) * Math.PI * (broken && R < r ? 0.62 : 1), R)); pipe(m, pts, t, ironCol, 20, 5); }
  for (let i = 1; i < 8; i++) { if (broken && i > 4) { if (i === 6) bar(m, P(Math.PI * (1 - i / 8), r), P(Math.PI * (1 - i / 8) + 0.1, r * 0.72), 0.035, IRON); continue; } const a = Math.PI * (1 - i / 8); bar(m, P(a, r * 0.3), P(a, r), 0.035, IRON); }
  for (let i = 0; i < 7; i++) { const a = Math.PI * (1 - (i + 0.5) / 8 - 0.0625); if (!broken || i < 4) ring(m, P(a, r * 0.83).x, P(a, r * 0.83).y, z, 0.2, 0.03, brassCol, 12); }
  // Scrolls in the shoulders.
  for (const s of [-1, 1]) for (const [d, R] of [[0.62, 0.42], [1.35, 0.26]]) ring(m, x + s * (r - d * 0.55), y + r * 0.95 - 0.1 + (d > 1 ? 0.35 : -0.15), z, R, 0.045, ironCol, 16);
  if (h1(seed) > 0.25) { // a hanging fernery
    const top = y + r * 0.95 - 0.1, L = 1.1 + h1(seed * 3) * 1.3, by = top - L; chain(m, x, by, top, z + 0.1); basket(b, x, by, z + 0.1, 0.62, seed); }
}
export function basket(b: Bags, x: number, y: number, z: number, s: number, seed: number) {
  const m = b.iron.at(x), f = b.flora.at(x); for (const [Y, R] of [[0, 1], [-0.32, 0.86], [-0.58, 0.52]]) m.add(new THREE.TorusGeometry(R * s, 0.03, 3, 12), brassCol, at(x, y + Y * s - 0.5 * s, z, 1, 1, 1, Math.PI / 2));
  for (let i = 0; i < 6; i++) { const a = i * 1.047; pipe(m, [V(x, y, z), V(x + Math.cos(a) * s * 0.7, y - s * 0.3, z + Math.sin(a) * s * 0.7), V(x + Math.cos(a) * s, y - 0.5 * s, z + Math.sin(a) * s), V(x + Math.cos(a) * s * 0.6, y - s * 1.05, z + Math.sin(a) * s * 0.6), V(x, y - s * 1.25, z)], 0.018, IRON, 7, 3); }
  f.add(new THREE.SphereGeometry(s * 0.9, 9, 6, 0, 6.3, 1.5, 1.6), C(0x3b4a2c), at(x, y - 0.5 * s, z, 1, 0.75, 1));
  for (let i = 0; i < 15; i++) { const a = (i / 14 - 0.5) * 4.1; frond(f, V(x + Math.sin(a) * s * 0.4, y - 0.45 * s, z + 0.1), a, h1(i + seed) - 0.3, s * (1.5 + h1(i * 3 + seed)), 0.15, seed + i, 11, 1.15); }
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + seed, X = x + Math.cos(a) * s * 0.75, Z = z + Math.abs(Math.sin(a)) * s * 0.75, Y = y - s * (0.35 + h1(i) * 0.4); b.glow.at(x).add(new THREE.IcosahedronGeometry(0.085, 0), i % 3 ? 0xff7a58 : 0xffc65a, at(X, Y, Z), 0.03); } b.glows.add(x, y - 0.4 * s, z + 0.5, 1.7 * s, 0xff9a5c, 0.35);
}

export function house(b: Bags, far: { solid: Chunks; glow: Chunks }) {
  const c = new THREE.Color();
  NAVE.forEach((s, si) => {
    const n = Math.round((s.x1 - s.x0) / BAY), w = (s.x1 - s.x0) / n;
    for (let i = 0; i <= n; i++) {
      const x = s.x0 + i * w, m = b.iron.at(x), id = h1(i * 3.7 + si * 11), y = s.y, last = i === n || i === 0;
      column(m, x, y - 0.3, y + SPRING, NEAR, 0.27); if (!last || id > 0.4) column(m, x, y + T1 + 0.1, y + T2, NEAR, 0.18);
      bar(m, V(x, y + SPRING, NEAR), V(x, y + T1, NEAR), 0.14, ironCol, 6);
      if (i < n) { const mx = x + w / 2, broken = h1(i * 5.3 + si) > 0.72; arch(b, mx, y + SPRING, NEAR, w - 0.5, i * 7 + si * 31, broken);
        // Gallery rail between the tiers.
        c.copy(IRON); brick(m, x, x + w, y + T1 - 0.12, y + T1 + 0.1, NEAR - 0.35, NEAR + 0.3, 0.05, c); c.copy(BRASS); brick(m, x, x + w, y + T1 + 0.78, y + T1 + 0.86, NEAR + 0.12, NEAR + 0.24, 0.02, c); for (let k = 0; k < 14; k++) { const X = x + ((k + 0.5) / 14) * w; bar(m, V(X, y + T1, NEAR + 0.18), V(X, y + T1 + 0.8, NEAR + 0.18), 0.022, IRON); if (k % 2) ring(m, X + w / 28, y + T1 + 0.45, NEAR + 0.18, 0.13, 0.018, brassCol, 9); }
        const pts: THREE.Vector3[] = [], gone = h1(i * 9.1 + si) > 0.7; for (let k = 0; k <= 12; k++) { const a = Math.PI * (1 - (k / 12) * (gone ? 0.5 : 1)); pts.push(V(mx + Math.cos(a) * (w / 2 - 0.2), y + T2 - 0.1 + Math.sin(a) * 2, NEAR)); } pipe(m, pts, 0.08, ironCol, 22, 5); }
      // Rib of the vault, from colonnade to far wall. Broken ones stop in mid-air.
      const fm = far.solid.at(x), cut = h1(i * 2.3 + si * 5) > 0.68 ? 0.3 + id * 0.25 : 1, rib = (off: number, r: number) => { const pts: THREE.Vector3[] = []; for (let k = 0; k <= 16; k++) { const a = (k / 16) * Math.PI * cut; pts.push(V(x + off, y + T2 + Math.sin(a) * 5.6, lerp(NEAR, FAR, (1 - Math.cos(a)) / 2))); } pipe(fm, pts, r, ironCol, 18, 4); return pts; };
      rib(0, 0.15); if (i < n) rib(w / 2, 0.06);
      if (cut === 1 && i < n) for (const k of [0.2, 0.36, 0.5, 0.64, 0.8]) { const a = k * Math.PI, Y = y + T2 + Math.sin(a) * 5.6, Z = lerp(NEAR, FAR, (1 - Math.cos(a)) / 2); bar(fm, V(x, Y, Z), V(x + w, Y, Z), 0.05, IRON); for (let q = 0; q < 4; q++) if (h1(i * 7 + k * 31 + q) > 0.35 && k < 0.7) b.glass.push({ x: x + ((q + 0.5) / 4) * w, y: Y + 0.8, z: Z - 0.8, w: w / 4 - 0.1, h: 1.7, tint: h1(q + i), seed: h1(i * 13 + q * 3 + k) }); }
    }
    // Far wall: tall windows between slim piers.
    const fn = Math.round((s.x1 - s.x0) / 4.6), fw = (s.x1 - s.x0) / fn;
    for (let i = 0; i <= fn; i++) { const x = s.x0 + i * fw, m = far.solid.at(x), y = s.y; column(m, x, y - 0.4, y + 10.5, FAR, 0.2); bar(m, V(x, y + 10.5, FAR), V(x, y + T2, FAR), 0.12, ironCol); if (i === fn) break;
      const mx = x + fw / 2, r = fw / 2; const pts: THREE.Vector3[] = []; for (let k = 0; k <= 10; k++) { const a = Math.PI * (1 - k / 10); pts.push(V(mx + Math.cos(a) * r, y + 9.4 + Math.sin(a) * r * 1.35, FAR)); } pipe(m, pts, 0.1, ironCol, 12, 4);
      for (const k of [0.25, 0.5, 0.75]) bar(m, V(x + fw * k, y + 0.6, FAR), V(x + fw * k, y + 9.4 + (k === 0.5 ? 3 : 2.5), FAR), 0.045, IRON); for (const h of [0.6, 3, 5.4, 7.6, 9.4]) bar(m, V(x, y + h, FAR), V(x + fw, y + h, FAR), h === 0.6 ? 0.14 : 0.05, IRON); ring(m, mx, y + 10.7, FAR, 0.62, 0.05, brassCol, 12);
      for (let q = 0; q < 4; q++) for (const [h0, h1_] of [[0.6, 3], [3, 5.4], [5.4, 7.6], [7.6, 9.4], [9.4, 11.4]]) { const sd = h1(i * 17 + q * 5.1 + h0 * 3 + si); if (sd > 0.9) continue; b.glass.push({ x: x + ((q + 0.5) / 4) * fw, y: y + (h0 + h1_) / 2, z: FAR, w: fw / 4 - 0.1, h: h1_ - h0 - 0.08, tint: h1(i + q * 3 + h0), seed: sd }); } }
    // Basin wall behind the pools, and the broken ends of the building.
    const wm = b.stone.at(s.x0); let row = 0;
    for (let y = s.y + 0.32; y > s.low; row++) { const t = Math.min(0.9, y - s.low); for (let x = s.x0; x < s.x1; ) { const e = Math.min(s.x1, x + 1.5 + h1(x * 3.1 + row) * 0.5), id = h1(x * 1.7 + row * 5); c.copy(C(0x5f9a92)).lerp(C(0x3d6f7c), id).multiplyScalar(0.62 + 0.28 * h1(id * 9)); c.lerp(MOSS, clamp(noise(x * 0.4, y * 0.5, 7) - 0.35, 0, 0.5)); brick(b.stone.at(x), x + 0.02, e - 0.02, y - t + 0.02, y - 0.02, BACK - 0.6, BACK - 0.1 + (id - 0.5) * 0.08, 0.05, c); x = e; } y -= t; }
    c.copy(DEEP); quad(wm, V(s.x0, s.low, BACK - 0.3), V(s.x1, s.low, BACK - 0.3), V(s.x1, s.y, BACK - 0.3), V(s.x0, s.y, BACK - 0.3), c);
    for (const X of [s.x0, s.x1]) { if (si === 1 && X === s.x1) continue; const m = b.stone.at(X); for (let y = s.y + 0.32; y > s.low; ) { const t = Math.min(0.9, y - s.low); for (let z = FAR - 0.5; z < BACK - 0.6; z += 1.4) { c.copy(C(0x7f9688)).multiplyScalar(0.6 + 0.4 * h1(z + y)).lerp(DEEP, clamp((s.y - y) / 11, 0, 0.8)); const f = X === s.x0; quad(m, V(X, y - t + 0.03, f ? z : z + 1.36), V(X, y - t + 0.03, f ? z + 1.36 : z), V(X, y - 0.02, f ? z + 1.36 : z), V(X, y - 0.02, f ? z : z + 1.36), c); } y -= t; } }
    c.copy(DEEP).multiplyScalar(0.5); quad(wm, V(s.x0, s.low, FAR), V(s.x1, s.low, FAR), V(s.x1, s.low, BACK), V(s.x0, s.low, BACK), c);
  });
  dome(b, far); gantry(b); undercroft(b); plumbing(b);
}

/** The palm dome over the rain tower: the landmark of the level. */
function dome(b: Bags, far: { solid: Chunks; glow: Chunks }) {
  const X = 169, Z = -17, R = 13.5, y0 = 21.5, y1 = 30, m = far.solid.at(X), N = 20, P = (a: number, r: number, y: number) => V(X + Math.cos(a) * r, y, Z + Math.sin(a) * r);
  const prof = (k: number): [number, number] => [R * Math.cos(k * 1.42) * (1 + 0.1 * Math.sin(k * 3.1)) + 0.4 * k, y1 + 12.4 * Math.sin(k * 1.5)];
  for (let i = 0; i < N; i++) { const a = (i / N) * 6.283, e = ((i + 1) / N) * 6.283, back = Math.sin(a) < -0.1; bar(m, P(a, R, y0 - 6), P(a, R, y1), 0.17, ironCol, 6);
    const pts: THREE.Vector3[] = []; for (let k = 0; k <= 10; k++) { const [r, y] = prof(k / 10); pts.push(P(a, r, y)); } pipe(m, pts, 0.13, ironCol, 12, 4);
    for (const y of [y0, y0 + 3, y0 + 6, y1]) bar(m, P(a, R, y), P(e, R, y), y === y1 || y === y0 ? 0.2 : 0.06, y === y1 ? brassCol : ironCol);
    for (const k of [0.2, 0.4, 0.6, 0.8]) { const [r, y] = prof(k); bar(m, P(a, r, y), P(e, r, y), 0.06, IRON); }
    const mid = (a + e) / 2, am = V(X + Math.cos(mid) * R, 0, Z + Math.sin(mid) * R); { const q: THREE.Vector3[] = []; for (let k = 0; k <= 8; k++) { const t = lerp(a, e, k / 8); q.push(P(t, R, y1 - 2.2 + Math.sin((k / 8) * Math.PI) * 1.7)); } pipe(m, q, 0.07, brassCol, 12, 4); }
    if (back && Math.abs(Math.cos(mid)) < 0.93) for (let k = 0; k < 3; k++) { const sd = h1(i * 5 + k * 7); if (sd < 0.86) b.glass.push({ x: am.x, y: y0 + 1.5 + k * 3, z: am.z, w: 4.05 * Math.abs(Math.sin(mid)), h: 2.8, tint: h1(i + k), seed: sd }); } }
  const top = prof(1)[1]; for (const [y, r, h] of [[top, 2.4, 0.5], [top + 1.3, 1.9, 2.2], [top + 2.6, 2.3, 0.35]]) m.add(new THREE.CylinderGeometry(r, r * 1.05, h, 14, 1, y === top + 1.3), y === top + 1.3 ? ironCol : brassCol, at(X, y, Z)); m.add(new THREE.ConeGeometry(1.9, 3.4, 14), ironCol, at(X, top + 4.4, Z)); m.add(new THREE.SphereGeometry(0.4, 10, 8), brassCol, at(X, top + 6.3, Z));
  far.glow.at(X).add(new THREE.CylinderGeometry(1.7, 1.7, 1.9, 14, 1, true), 0xffb85a, at(X, top + 1.3, Z)); b.glows.add(X, top + 1.3, Z + 2, 7, 0xffc070, 0.55, 0.45);
  // Palms far below the dome.
  for (let i = 0; i < 7; i++) palm(b, X - 9 + i * 3.1, 7.4, -9.5 - h1(i) * 6, 7 + h1(i * 3) * 7, 3.2, i + 60);
}
export function palm(b: Bags, x: number, y: number, z: number, H: number, s: number, seed: number) {
  const m = b.flora.at(x), R = rng(seed * 131 + 7), lean = (R() - 0.5) * H * 0.22, pts = [V(x, y - 0.6, z), V(x + lean * 0.15, y + H * 0.4, z), V(x + lean * 0.55, y + H * 0.75, z), V(x + lean, y + H, z)], cv = new THREE.CatmullRomCurve3(pts), n = Math.round(H * 2.2);
  for (let i = 0; i < n; i++) { const p = cv.getPoint(i / n), r = lerp(0.3, 0.15, i / n) * (s / 2.6), c = C(0x6b5a44).lerp(C(0x9a8058), h1(i + seed)); m.add(new THREE.CylinderGeometry(r * 1.25, r * 0.85, (H / n) * 1.15, 7, 1, true), c, at(p.x, p.y, p.z, 1, 1, 1, 0, 0, -lean / H)); }
  const t = pts[3]; for (let i = 0; i < 13; i++) { const a = (i / 12 - 0.5) * 3.9; frond(m, t.clone(), a, (h1(i * 5 + seed) - 0.4) * 1.3, s * (0.85 + 0.4 * h1(i + seed)), 0.16, seed + i * 3, 16, 1.25 + Math.abs(a) * 0.12); }
}

/** Beyond the dome the roof is gone; an arm of ironwork still carries the last basins on chains. */
function gantry(b: Bags) {
  const m = b.iron.at(195), Z = -3.1, Y = (x: number) => 45.6 - 0.0095 * (x - 193) ** 2, A: THREE.Vector3[] = [], B: THREE.Vector3[] = []; for (let x = 176; x <= 213; x += 2.3) { A.push(V(x, Y(x), Z)); B.push(V(x, Y(x) - 1.5 + 0.02 * Math.abs(x - 193), Z)); }
  pipe(m, A, 0.14, ironCol, 50, 6); pipe(m, B, 0.1, ironCol, 50, 6); for (let i = 0; i < A.length - 1; i++) { bar(m, A[i], B[i + 1], 0.045, IRON); bar(m, B[i], A[i + 1], 0.045, IRON); ring(m, (A[i].x + A[i + 1].x) / 2, (A[i].y + B[i].y) / 2, Z, 0.3, 0.04, brassCol, 12); }
  for (const [x, y] of [[183.8, 29.2], [190.7, 29.2], [197.7, 32.7], [202.3, 32.7], [205.2, 34.1], [209.7, 34.1]]) for (const z of [-3.3]) { chain(m, x, y - 0.3, Y(x) - 1.4, z, 0.03); m.add(new THREE.TorusGeometry(0.16, 0.045, 5, 12), brassCol, at(x, y + 0.05, z)); }
  // A little lamp house at the very end.
  const X = 208.2, y = 34.1, f = b.iron.at(X); for (let i = 0; i < 7; i++) { const a = Math.PI + (i / 6) * Math.PI, px = X + Math.cos(a) * 1.9, pz = -1.5 + Math.sin(a) * 1.7; bar(f, V(px, y, pz), V(px, y + 4, pz), 0.07, ironCol, 6); const q: THREE.Vector3[] = []; for (let k = 0; k <= 6; k++) { const t = k / 6; q.push(V(lerp(px, X, t * t), y + 4 + Math.sin(t * 1.57) * 1.9, lerp(pz, -1.7, t * t))); } pipe(f, q, 0.05, ironCol, 10, 4); }
  for (const h of [0.5, 2.6, 4]) { const q: THREE.Vector3[] = []; for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI; q.push(V(X + Math.cos(a) * 1.9, y + h, -1.5 + Math.sin(a) * 1.7)); } pipe(f, q, h === 4 ? 0.09 : 0.04, h === 4 ? brassCol : ironCol, 20, 4); } f.add(new THREE.ConeGeometry(0.2, 0.9, 8), brassCol, at(X, y + 6.3, -1.7));
}

/** What holds the garden up: corbelled brick, roots and old lamps, dissolving into the cloud. */
function undercroft(b: Bags) {
  const c = new THREE.Color(), R = rng(8);
  for (const [a, e, y] of [[-14, 9, -7], [9, 56, -8.4], [56, 66, -8.5], [72, 106, -9], [106, 149, -9], [149, 180, 3.6]] as const) { const n = Math.round((e - a) / 3.4), w = (e - a) / n; for (let i = 0; i < n; i++) { const x = a + (i + 0.5) * w, m = b.stone.at(x), D = 1.4 + R() * 2.6, L = 5;
    for (let k = 0; k < L; k++) { const t = k / L, W = w * (1 - t * 0.82) * 0.5, y1 = y - t * D; c.copy(C(0x5c8a84)).lerp(DEEP, 0.35 + t * 0.55).multiplyScalar(0.8 + R() * 0.3); brick(m, x - W, x + W, y1 - D / L, y1, -3 + t * 2, 1.7 - t * 1.6, 0.08, c); }
    m.add(new THREE.SphereGeometry(0.22, 8, 6), brassCol, at(x, y - D - 0.1, -0.6)); for (let k = 0; k < 3; k++) { const X = x + (R() - 0.5) * w, l = 1 + R() * 2.6; pipe(b.flora.at(x), [V(X, y + 0.2, 1.2), V(X + (R() - 0.5) * 0.5, y - l * 0.5, 1.4), V(X + (R() - 0.5) * 0.9, y - l, 1.1)], 0.035, 0x5c5a3c, 8, 4); } } }
}

/** Brass pipes, valves and gauges: the old rain works. */
function plumbing(b: Bags) {
  const run = (pts: [number, number, number][], r = 0.13) => { const m = b.iron.at(pts[0][0]), P = pts.map(p => V(...p)); for (let i = 0; i < P.length - 1; i++) { bar(m, P[i], P[i + 1], r, brassCol, 9); m.add(new THREE.SphereGeometry(r * 1.02, 9, 7), brassCol, at(P[i + 1].x, P[i + 1].y, P[i + 1].z)); const l = P[i].distanceTo(P[i + 1]), d = V(0, 0, 0).subVectors(P[i + 1], P[i]).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d); for (let k = 0.35; k < l; k += 1.7) m.add(new THREE.CylinderGeometry(r * 1.45, r * 1.45, 0.11, 9), BRASS, new THREE.Matrix4().compose(P[i].clone().addScaledVector(d, k), q, V(1, 1, 1))); } };
  const wheel = (x: number, y: number, z: number, s = 0.3) => { const m = b.iron.at(x); ring(m, x, y, z, s, 0.045, C(0xb5523a), 18); for (let i = 0; i < 3; i++) { const a = i * 1.047; bar(m, V(x - Math.cos(a) * s, y - Math.sin(a) * s, z), V(x + Math.cos(a) * s, y + Math.sin(a) * s, z), 0.028, C(0xb5523a)); } m.add(new THREE.SphereGeometry(0.08, 8, 6), brassCol, at(x, y, z + 0.03)); };
  const gauge = (x: number, y: number, z: number) => { const m = b.iron.at(x); m.add(new THREE.CylinderGeometry(0.26, 0.26, 0.14, 18), brassCol, at(x, y, z, 1, 1, 1, Math.PI / 2)); b.glow.at(x).add(new THREE.CircleGeometry(0.2, 18), 0x7a6238, at(x, y, z + 0.075)); bar(m, V(x, y, z + 0.09), V(x + 0.11, y + 0.1, z + 0.09), 0.014, C(0x3a2418)); b.glows.add(x, y, z + 0.2, 0.6, 0xffc070, 0.16); };
  const z = 2.16; // along the front faces of the masonry
  run([[-9, -1.9, z], [-1.5, -1.9, z], [-1.5, -3.6, z], [7.6, -3.6, z], [7.6, -6.4, z]]); wheel(-1.5, -1.9, z + 0.2); gauge(3, -3.35, z + 0.12);
  run([[20, -1.4, z], [20, -5.2, z], [23.4, -5.2, z], [23.4, -8, z]]); wheel(20, -3.2, z + 0.18);
  run([[45.2, 6.4, z], [45.2, 1.2, z], [48.8, 1.2, z], [48.8, -2.4, z]]); wheel(45.2, 3.4, z + 0.2, 0.36); gauge(47, 1.5, z + 0.12); run([[57.2, 0.6, z], [57.2, -3, z], [64.6, -3, z], [64.6, -7, z]]); gauge(61, -2.75, z + 0.12);
  run([[73.2, 2, z], [73.2, -4.4, z], [76.8, -4.4, z], [76.8, -8, z]]); wheel(73.2, -0.6, z + 0.2); run([[95, 10, z], [95, 3.6, z], [97, 3.6, z], [97, -2.6, z]], 0.16); wheel(95, 6.4, z + 0.22, 0.4); gauge(96, 3.9, z + 0.14);
  run([[107, 7.4, z], [107, 1.4, z], [112.8, 1.4, z], [112.8, -5, z]]); wheel(107, 4.4, z + 0.2); gauge(110, 1.7, z + 0.12); run([[122.4, 12.4, z], [122.4, 9.8, z], [143.4, 9.8, z], [143.4, 6.4, z]], 0.16); wheel(131, 9.8, z + 0.22, 0.42); gauge(136, 10.1, z + 0.14); gauge(126, 10.1, z + 0.14);
  run([[150.4, 8.4, z], [150.4, 5.4, z], [158, 5.4, z]]); wheel(154, 5.4, z + 0.2); run([[178.4, 27.4, z], [178.4, 19, z], [174, 19, z], [174, 24.4, z], [172.2, 24.4, z]], 0.16); wheel(178.4, 23, z + 0.22, 0.42); gauge(176, 19.3, z + 0.14); run([[173, 12.4, z], [173, 5, z]]); gauge(173, 9, z + 0.16);
}

/** Other glasshouses adrift in the evening. */
export function distant(b: { solid: Chunks; glow: Chunks; glows: Glows }) {
  const R = rng(515), falls: { x: number; y: number; z: number; w: number; h: number }[] = [], list: [number, number, number, number][] = [[69, -1, -30, 4.5], [70, 8, -58, 7]];
  for (let i = 0; i < 8; i++) list.push([-34 + i * 33 + R() * 12, -3 + R() * 10, -48 - R() * 20, 6 + R() * 4]); for (let i = 0; i < 7; i++) list.push([-60 + i * 48 + R() * 16, -2 + R() * 22, -80 - R() * 30, 9 + R() * 7]);
  list.push([196, 25, -30, 5], [214, 31, -36, 6.5], [203, 14, -42, 8], [187, 38, -60, 7], [222, 20, -58, 10], [184, 17, -34, 4]);
  list.forEach(([x, y, z, r], i) => {
    const m = b.solid.at(x), g = b.glow.at(x), kind = i % 3, sg = z < -60 ? 12 : 16, H = kind === 1 ? 1.35 : kind === 2 ? 0.8 : 1.05;
    // Hanging root of stone and garden.
    m.add(new THREE.CylinderGeometry(r * 1.12, r * 1.02, r * 0.22, sg), (_x, Y, _z, o) => o.set(0xa7a98c).multiplyScalar(0.7 + 0.4 * h1(Math.floor(Y * 3))), at(x, y - r * 0.11, z)); const cone = new THREE.ConeGeometry(r * 1.02, r * 1.7, sg, 5, true), p = cone.attributes.position; for (let k = 0; k < p.count; k++) { const s = 0.75 + 0.5 * noise(p.getX(k) * 0.6 + i, p.getY(k) * 0.7, p.getZ(k) * 0.6); p.setX(k, p.getX(k) * s); p.setZ(k, p.getZ(k) * s); } cone.computeVertexNormals(); m.add(cone, (_x, Y, _z, o) => o.copy(C(0x5d8a80)).lerp(DEEP, clamp((y - Y) / (r * 1.8), 0, 1)), at(x, y - r * 1.07, z, 1, 1, 1, Math.PI));
    // Dome: a lit heart behind ribs.
    const prof: [number, number][] = []; for (let k = 0; k <= 8; k++) { const t = k / 8; prof.push([r * Math.pow(Math.cos(t * 1.5), 0.8) * (1 + (kind === 1 ? 0.14 * Math.sin(t * 3.1) : 0)), r * 0.42 + r * H * Math.sin(t * 1.55)]); }
    for (let a = 0; a < sg; a++) { const A = (a / sg) * 6.283, q = [V(x + Math.cos(A) * r, y, z + Math.sin(A) * r), ...prof.map(([R0, Y]) => V(x + Math.cos(A) * R0, y + Y, z + Math.sin(A) * R0))]; if (Math.sin(A) < -0.3) continue; for (let k = 0; k < q.length - 1; k += 1) bar(m, q[k], q[k + 1], 0.022 * r, IRON, 3); }
    for (const [R0, Y] of [[r, 0.42 * r], prof[3], prof[5]]) m.add(new THREE.TorusGeometry(R0, 0.02 * r, 4, sg * 2), ironCol, at(x, y + (Y === 0.42 * r ? Y : Y), z, 1, 1, 1, Math.PI / 2)); m.add(new THREE.ConeGeometry(r * 0.07, r * 0.5, 6), brassCol, at(x, y + prof[8][1] + r * 0.2, z));
    g.add(new THREE.LatheGeometry([[r * 0.93, 0], [r * 0.93, r * 0.42], ...prof.slice(1).map(([a, q]) => [a * 0.93, q] as [number, number])].map(([a, q]) => new THREE.Vector2(Math.max(0.001, a), q)), sg), (X, Y, _z, o) => { const t = clamp((Y - y) / (r * 1.5), 0, 1), n = noise(X * 0.9 + i * 3, Y * 0.9); const w = 0.5 + 0.5 * Math.sin(Math.atan2(_z - z, X - x) * 8 + Y * 2.2 / r); o.set(0xffb04a).lerp(C(0x0f4a48), clamp(t * 1.9 + (n - 0.5) * 1.1 + w * 0.18, 0, 1)).multiplyScalar(0.62 - t * 0.35); }, at(x, y, z));
    b.glows.add(x, y + r * 0.4, z + r, r * 1.9, 0xffb45c, 0.3, 0.5);
    for (let k = 0; k < 6; k++) fern(m, x + (R() - 0.5) * r * 2, y, z + r * (0.7 + R() * 0.35), r * (0.22 + R() * 0.16), i * 9 + k, 6, 5);
    if (i % 2 === 0) falls.push({ x: x + (R() - 0.5) * r, y: y + 0.05, z: z + r * 1.05, w: r * 0.14, h: 8 + r * 1.5 });
  });
  falls.push({ x: 65.4, y: -0.7, z: -6.5, w: 1.1, h: 13 }, { x: 72.7, y: 2.1, z: -8.5, w: 1.2, h: 15 }, { x: 65.8, y: -0.7, z: -13, w: 1.4, h: 13 }, { x: 180.7, y: 7.5, z: -8, w: 1.2, h: 16 }, { x: 107.2, y: 7.5, z: -7.4, w: 1.4, h: 5.4 }, { x: 107.2, y: 7.5, z: -12.4, w: 1.8, h: 5.4 });
  return falls;
}
