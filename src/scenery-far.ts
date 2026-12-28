/** Background islands with trees, lit cottages and waterfalls. */
import * as THREE from 'three';
import { rng } from './art';
import { C, Chunks, Glows, V, island, leafBall, limb } from './scenery-kit';
import { LEAVES, barkCol, type Leafy } from './scenery-land';

export function far(b: { solid: Chunks; leaf: Chunks; glow: Chunks; glows: Glows }) {
  const R = rng(4242), falls: { x: number; y: number; z: number; w: number; h: number }[] = [], list: [number, number, number, number][] = [];
  for (let i = 0; i < 13; i++) list.push([-14 + i * 18.5 + R() * 8, -4.5 + R() * 5.5, -19 - R() * 16, 5 + R() * 6]);
  for (let i = 0; i < 11; i++) list.push([-34 + i * 26 + R() * 12, -5 + R() * 11, -42 - R() * 26, 7 + R() * 7]);
  for (let i = 0; i < 10; i++) list.push([-60 + i * 35 + R() * 16, -6 + R() * 17, -78 - R() * 32, 9 + R() * 9]);
  list.push([170.5, 12, -21, 5], [208.5, 9, -24, 6], [171, 24, -30, 6.5], [212, 21, -27, 5.5], [165, 31, -44, 8], [216, 33, -42, 7], [150, 17, -52, 11], [232, 15, -56, 10]);
  const kinds: Leafy[] = ['coral', 'gold', 'rose', 'teal'];
  list.forEach(([x, top, z, w], i) => {
    const d = w * (0.55 + R() * 0.2), m = b.solid.at(x), leaf = b.leaf.at(x), hh = 0.8 + R() * 1.2;
    island(m, m, { x0: x - w / 2, x1: x + w / 2, top, h: hh, zF: z + d / 2, zB: z - d / 2, under: w * (0.55 + R() * 0.45), seed: i * 31 + 7, step: Math.max(0.8, w * 0.1), fine: Math.max(0.45, w * 0.07), round: d * 0.44, drip: 1.1 });
    const nt = 2 + Math.floor(R() * 2 + w * 0.12), s = 0.75 + w * 0.045, home = i % 3 === 1, hx = x + w * 0.18;
    for (let k = 0; k < nt; k++) { let tx = x + ((k + 0.5) / nt - 0.5) * w * 0.78 + R() - 0.5; if (home && Math.abs(tx - hx) < 1.5 * s) tx = hx - 1.7 * s; const tz = z - d * 0.12 + (R() - 0.5) * d * 0.4, H = (1.7 + R() * 1.1) * s, c = V(tx + (R() - 0.5) * s, top + H + 0.5 * s, tz), cols = LEAVES[kinds[Math.floor(R() * 4)]];
      limb(m, [V(tx, top - 0.1, tz), V(tx + (R() - 0.5) * 0.8 * s, top + H * 0.5, tz), c], 0.19 * s, 0.09 * s, 7, 6, barkCol, 0.1, 1, 0.8);
      for (let q = 0; q < 4; q++) { const a = q * 2.1 + k, r = (q ? 0.72 + R() * 0.25 : 1.05) * s, p = c.clone().add(V(q ? Math.cos(a) * 0.95 * s : 0, q ? (R() - 0.3) * 0.7 * s : 0.15 * s, q ? Math.sin(a) * 0.5 * s : 0)), core = new THREE.IcosahedronGeometry(r * 0.8, z < -60 ? 0 : 1); core.translate(p.x, p.y, p.z); m.add(core, C(0).copy(cols[1]).multiplyScalar(0.4)); leafBall(leaf, p, r, c, q ? 26 : 42, 0.72 * s, cols, R); }
      if (R() < 0.75) { const lx = c.x + (R() - 0.5) * 1.6 * s, ly = c.y - 1.15 * s; b.glow.at(x).add(new THREE.IcosahedronGeometry(0.13 * s, 1).translate(lx, ly, tz + 0.7 * s), 0xffa53d); b.glows.add(lx, ly, tz + 0.8 * s, 1.1 * s, 0xffa040, 0.6, 0.45); } }
    if (home) { // a crooked cottage with a lit window
      const hz = z + d * 0.12, W = 0.95 * s, H = 0.85 * s, T = (g: THREE.BufferGeometry, c: number, X: number, Y: number, Z: number, rz = 0) => m.add(g.rotateZ(rz).translate(hx + X, top + Y, hz + Z), c);
      T(new THREE.BoxGeometry(W, H, W), 0xc9a08a, 0, H / 2, 0, 0.03); const roof = new THREE.ConeGeometry(W * 0.98, H * 1.25, 4); roof.rotateY(Math.PI / 4); T(roof, 0x8a3f5c, 0.03, H * 1.55, 0, -0.06); T(new THREE.CylinderGeometry(0.09 * s, 0.1 * s, 0.5 * s, 6), 0x7a5a6a, W * 0.3, H * 1.75, 0);
      for (const wx of [-0.24, 0.24]) b.glow.at(x).add(new THREE.BoxGeometry(W * 0.22, H * 0.3, 0.04).translate(hx + wx * W, top + H * 0.55, hz + W / 2 + 0.02), 0xffb44f); b.glows.add(hx, top + H * 0.55, hz + W * 0.6, 1.7 * s, 0xff9a40, 0.5, 0.6); }
    for (let k = 0; k < 2; k++) { const lx = x + (R() - 0.5) * w * 0.7, lz = z + d * 0.28, ph = 0.75 * s; m.add(new THREE.CylinderGeometry(0.03 * s, 0.045 * s, ph, 5).translate(lx, top + ph / 2, lz), 0x5a4058); b.glow.at(x).add(new THREE.IcosahedronGeometry(0.1 * s, 1).translate(lx, top + ph, lz), 0xffc060); b.glows.add(lx, top + ph, lz + 0.1, 0.9 * s, 0xffa040, 0.7, 0.55); }
    if (i % 5 === 2 || i === 0 || i === 34) falls.push({ x: x - w * 0.22, y: top + 0.06, z: z + d * 0.46, w: 0.5 * s + w * 0.035, h: 7 + w * 0.6 });
  });
  return falls;
}
