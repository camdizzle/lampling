/** The beacon tree: a colossal spiral trunk with glowing knots and a crown like a sunset. */
import * as THREE from 'three';
import { PAL, noise, rng } from './art';
import { C, V, clamp, island, leafBall, lerp, limb, type ColFn } from './scenery-kit';
import { LEAVES, lantern, vine, type Bags } from './scenery-land';

const AX = (y: number) => 190 + 0.75 * Math.sin(y * 0.17 + 0.6), AZ = (y: number) => -8.6 + 0.35 * Math.cos(y * 0.2), TW = 0.15;
const RAD = (y: number) => 3.25 * (1 + 0.62 * Math.exp(-(y - 1.5) / 1.9)) * lerp(1, 0.7, clamp((y - 2) / 30, 0, 1)) * (1 + 0.45 * Math.pow(clamp((y - 28) / 9, 0, 1), 2));
/** Surface radius: six fat strands wound round each other. */
const surf = (a: number, y: number) => { const f = a + y * TW, l = Math.pow(Math.abs(Math.cos(f * 3)), 0.55); return { l, r: RAD(y) * (0.8 + 0.23 * l) + 0.055 * Math.sin(f * 33 + noise(y * 0.6, f * 2) * 5) + 0.22 * (noise(Math.cos(f) * 2.4, y * 0.35, Math.sin(f) * 2.4) - 0.5) }; };
const on = (a: number, y: number, out = 0) => { const r = surf(a, y).r + out; return V(AX(y) + Math.cos(a) * r, y, AZ(y) + Math.sin(a) * r); };

export function beacon(b: Bags) {
  const R = rng(1990), bark = b.bark.at(190), dk = C(0x35233f), md = C(0x6d4350), hi = C(0xa8715a), moss = C(PAL.moss);
  island(b.rock.at(190), b.turf.at(190), { x0: 176.5, x1: 205, top: 1.95, h: 5, zF: -2.9, zB: -16, under: 7, seed: 401, step: 0.8, fine: 0.4, round: 5 });
  { // trunk
    const NA = 108, NY = 100, Y0 = 1, Y1 = 41, p: number[] = [], c: number[] = [], ix: number[] = [], q = C(0);
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NA; i++) { const y = lerp(Y0, Y1, j / NY), a = (i / NA) * Math.PI * 2, s = surf(a, y), P = on(a, y); p.push(P.x, P.y, P.z);
      const g = noise(P.x * 1.2, y * 0.5, P.z * 1.2), fine = 0.5 + 0.5 * Math.sin((a + y * TW) * 33 + noise(y * 0.6, (a + y * TW) * 2) * 5); q.copy(dk).lerp(md, clamp(s.l * 1.5 - 0.35, 0, 1)).lerp(hi, clamp(s.l - 0.6, 0, 1) * (0.5 + g * 0.9)).multiplyScalar(0.66 + 0.34 * fine);
      q.lerp(moss, clamp((6 - y) / 6, 0, 1) * 0.55 * g * 1.5 ); c.push(q.r, q.g, q.b); }
    for (let j = 0; j < NY; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, d = a + NA + 1; ix.push(a, d, a + 1, a + 1, d, d + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const n = g.toNonIndexed(), col = new THREE.BufferGeometry(); col.setAttribute('c', new THREE.Float32BufferAttribute(c, 3)); col.setIndex(ix); const cc = col.toNonIndexed().attributes.c; let k = 0;
    bark.add(n, (_x, _y, _z, o) => { o.setRGB(cc.getX(k), cc.getY(k), cc.getZ(k)); k++; });
  }
  const bc: ColFn = (x, y, z, o) => { const n = noise(x * 1.7, y * 0.8, z * 1.7); o.copy(dk).lerp(hi, 0.25 + n * 0.7); if (y < 5) o.lerp(moss, 0.35 * noise(x, y, z + 9)); };
  // Strands that let go of the trunk and wind round it.
  for (const [a0, y0, y1, tw, r] of [[0.4, 1.5, 31, -0.2, 0.42], [2.6, 2, 27, -0.23, 0.34], [4.4, 1.5, 33, -0.17, 0.38]]) { const P: THREE.Vector3[] = []; for (let i = 0; i <= 26; i++) { const y = lerp(y0, y1, i / 26); P.push(on(a0 + (y - y0) * tw, y, 0.1 + 0.15 * Math.sin(i))); } limb(bark, P, r, 0.14, 90, 8, bc, 0.14, 6); }
  // Veins of light lie in the grooves; knots of light sit on the strands.
  const glow = b.glow.at(190);
  for (const k of [0, 2, 4]) { const P: THREE.Vector3[] = []; for (let i = 0; i <= 60; i++) { const y = lerp(3, 33, i / 60); P.push(on(Math.PI / 6 + (k * Math.PI) / 3 - y * TW, y, 0.16)); } limb(glow, P, 0.06, 0.035, 110, 5, 0xc9742c, 0.3, 9); }
  for (const [y, da, s] of [[7.4, 0.5, 0.8], [10.6, -0.35, 1.15], [13.2, 0.7, 0.75], [17.6, 0.1, 1.05], [19.4, -0.75, 0.7], [22.2, 0.6, 1], [23.2, -0.3, 0.6], [28.6, -0.65, 0.9], [28, 0.55, 0.8], [33.4, 0, 1.2]]) {
    const a = Math.PI / 2 - da, P = on(a, y, -0.06), nrm = V(Math.cos(a), 0, Math.sin(a)), q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), nrm), M = (sx: number, sy: number, sz: number) => new THREE.Matrix4().compose(P, q, V(sx * s, sy * s, sz * s));
    for (const [r, t] of [[0.5, 0.15], [0.74, 0.11]]) bark.add(new THREE.TorusGeometry(r, t, 7, 22), bc, M(0.82, 1.15, 0.9)); glow.add(new THREE.SphereGeometry(0.42, 16, 12), (x, Y, _z, o) => o.set(0xff9a35).lerp(C(0xffe2a0), clamp(1 - Math.hypot(x - P.x, Y - P.y) / (0.4 * s), 0, 1)), M(0.8, 1.12, 0.4)); b.glows.add(P.x, P.y, P.z + 0.35, 2.1 * s, 0xff9438, 0.36, 0.06); }
  // Roots
  for (let i = 0; i < 13; i++) { const a = (i / 13) * 6.283 + R() * 0.3, L = 4 + R() * 4, y = 2, front = Math.sin(a) > 0, ry = 4.4 + R() * 1.2, P = [on(a, ry + 1.6, -1.7), on(a, ry, -0.35)]; for (let k = 1; k <= 5; k++) { const t = k / 5, rr = RAD(3) + t * L, w = a + Math.sin(k * 1.7 + i) * 0.13; let z = AZ(y) + Math.sin(w) * rr * (front ? 0.62 : 0.9); z = Math.min(z, -1.9 - 0.12 * k); P.push(V(190 + Math.cos(w) * rr * 1.15, y + 1.9 * Math.pow(1 - t, 1.7) + (k % 2 ? 0.16 : -0.12) - t * 0.15, z)); } limb(bark, P, 0.85, 0.13, 26, 10, bc, 0.15, 2); }
  // Boughs and crown
  const y0 = 31, crown = V(190, 39, -9), sets = [[...LEAVES.gold, ...LEAVES.coral], LEAVES.coral, [...LEAVES.rose, ...LEAVES.coral], LEAVES.gold, LEAVES.rose], dark = C(0x8a3d4c);
  const ball = (x: number, y: number, z: number, r: number, k: number, n: number, size = 1.25, cr = crown) => { const c = V(x, y, z), core = new THREE.IcosahedronGeometry(r * 0.72, 2); core.scale(1, 0.8, 1); core.translate(x, y, z); b.bark.at(x).add(core, dark); leafBall(b.leaf.at(x), c, r, cr, n, size, sets[k % sets.length], R, 0.82, 0); };
  [[-17, 4.5, -2.5], [-11, 8, -5], [16, 5, -2.5], [11, 9, -5], [-4.5, 9.5, -1.5], [5, 9.5, -2], [0, 13, -4], [-22, 2, -7], [22, 1.5, -7]].forEach(([dx, dy, dz], i) => {
    const s = V(AX(y0) + Math.sign(dx) * 1.2, y0 - (Math.abs(dx) > 14 ? 3 : 0), AZ(y0) + dz * 0.1), e = V(190 + dx, y0 + dy, -8.6 + dz * 0.6);
    limb(b.bark.at(190), [s, V(lerp(s.x, e.x, 0.35), lerp(s.y, e.y, 0.25) - 0.4, lerp(s.z, e.z, 0.4)), V(lerp(s.x, e.x, 0.7), lerp(s.y, e.y, 0.72), lerp(s.z, e.z, 0.8)), e], 0.95, 0.22, 20, 9, bc, 0.16, 2);
    const near = Math.abs(dx) < 9 ? 1 : 0, r = 3.7 + R() * 0.8; ball(e.x, e.y + 1.4 + near * 0.6, e.z, r, i, 190);
    for (let k = 0; k < 3; k++) { const a = k * 2.1 + i; ball(e.x + Math.cos(a) * r * 0.95, e.y + 1.7 + near + R() * 1.6, e.z + Math.sin(a) * r * 0.5 - 0.5, 2.3 + R() * 0.8, i + k, 104); }
  });
  for (let i = 0; i < 9; i++) ball(174 + i * 4 + R() * 2, 43 + 4.5 * Math.sin((i / 8) * Math.PI) + R() * 2, -11 - R() * 4, 3.8 + R(), i, 120, 1.4);
  for (const [x, y, z, r] of [[184.6, 40.2, -5.6, 3], [188.4, 39.9, -5, 2.8], [192.2, 40, -5.2, 2.9], [195.8, 40.4, -5.8, 3.1], [190.2, 42.6, -5.4, 3.4]]) ball(x, y, z, r, Math.round(x), 130, 1.15, V(190, 41, -9));
  // Low side boughs give the climb its landmarks.
  for (const [y, dx, dy, dz, k] of [[11.5, -9.5, 2.8, -1.5, 3], [14, 9.8, 3, -2, 1], [21.5, 10, 2, -1.5, 0], [22.6, -10.5, 2.6, -2, 2]]) { const e = V(190 + dx, y + dy, -8.8 + dz); limb(bark, [V(AX(y) + Math.sign(dx) * 1.5, y - 0.6, AZ(y)), V(190 + dx * 0.45, y + dy * 0.2, -8.6 + dz * 0.4), V(190 + dx * 0.8, y + dy * 0.75, -8.8 + dz * 0.8), e], 0.6, 0.15, 14, 8, bc, 0.16, 2);
    const cr = V(e.x, e.y + 0.3, e.z - 0.4); ball(e.x, e.y + 0.7, e.z, 1.9, k, 92, 0.95, cr); ball(e.x + Math.sign(dx) * 1.6, e.y + 0.4, e.z, 1.35, k + 1, 56, 0.9, cr); ball(e.x - Math.sign(dx) * 1.7, e.y + 0.9, e.z - 0.4, 1.3, k, 52, 0.9, cr);
    for (let i = 0; i < 4; i++) lantern(b, e.x + (i - 1.5) * 0.95, e.y - 1.5 - R() * 1.1, e.z + 0.8, 1.35, 1.6, i % 3 ? 0xffa53d : 0xff7a52); }
  // Curtains and lanterns under the crown, all behind the climb.
  for (let i = 0; i < 26; i++) { const x = 169 + (i / 25) * 42 + R(), mid = Math.abs(x - 190) < 7, y = mid ? 38.5 : 35.5, z = -6.2 - R() * 2.5; vine(b, x, y, z, (mid ? 2 : 3.5) + R() * 4, R, [...LEAVES.gold, ...LEAVES.coral]); }
  for (let i = 0; i < 24; i++) { const x = 171 + (i / 23) * 38 + R(), mid = Math.abs(x - 190) < 7; lantern(b, x, (mid ? 35.4 : 32) + R() * 2.4, -5.6 - R() * 2, 1.7 + R() * 0.8, 3.4, i % 4 ? 0xffa53d : 0xff7a52); }
}
