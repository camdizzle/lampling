/** The three dreams one can ride: a bath with oars, a house that swims, and a whale in a hat. The Waiting Room has them large, and the bubble over his head small (dream.ts). The origin is where he stands on them, and they look towards +x; each has fewer than 6,000 triangles. */
import * as THREE from 'three';
import type { DreamId } from '../gifts';
import { CLOTH, GRAIN_X, K, PLAIN, Stuff, clamp01, rbox, sheet, taper, type V3 } from './house-two-kit';

/** `go`: how hard it works, 0 on the bench and 1 on its way. `beat`: which stroke it is in; it goes up by one for each. */
export interface DreamBody { group: THREE.Group; pose(t: number, go: number, beat: number): void }
const lathe = (p: number[][], n = 20) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), n), GOLD = 0xf0bd68, NIGHT = 0x2a1626;
const part = (mat: THREE.Material, x: number, y: number, z: number, f: (s: Stuff) => void) => { const g = new THREE.Group(), s = new Stuff(); g.position.set(x, y, z); f(s); g.add(s.mesh(mat)); return g; };

function bath(mat: THREE.Material): DreamBody {
  const group = new THREE.Group(), PINK = 0xf2a0a0, WHITE = 0xfff4e4, rim = (a: number, k = 1): V3 => [Math.cos(a) * 1.28 * k + (Math.cos(a) > 0 ? 0.05 : 0), 0.44 + 0.13 * Math.cos(a) ** 2, Math.sin(a) * 0.62 * k];
  group.add(part(mat, 0, 0, 0, s => {
    s.add(sheet(36, 9, (u, v) => { const a = u * Math.PI * 2, k = Math.sin((0.1 + 0.9 * v) * Math.PI / 2) ** 0.62, r = rim(a, k); return [r[0], -0.24 + (r[1] + 0.24) * (1 - Math.cos(v * Math.PI / 2)), r[2]]; }, true), (_x, y, _z, c) => c.set(PINK).lerp(K(0xc85a78), clamp01(-y * 2 + 0.1)), PLAIN, -0.05);
    s.add(taper(Array.from({ length: 25 }, (_, i) => rim((i / 24) * Math.PI * 2)), () => 0.055, 44, 7), WHITE, PLAIN, -0.05); s.add(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2).scale(1.2, 1, 0.58).translate(0, 0.27, 0), 0x7fd0d8, PLAIN, 0.12);
    for (const [x, z] of [[-0.75, 0.3], [0.75, 0.3], [-0.75, -0.3], [0.75, -0.3]]) s.add(taper([[x, -0.12, z], [x * 1.12, -0.24, z * 1.5], [x * 1.05, -0.33, z * 1.4], [x * 1.16, -0.38, z * 1.5]], u => 0.075 - 0.03 * u, 7, 6), GOLD, PLAIN, -0.8);
    // Foam, heaped up fore and aft.
    for (let i = 0; i < 17; i++) { const a = i * 2.4, far = 0.35 + 0.6 * ((i * 0.37) % 1), x = Math.cos(a) * 1.02 * far + (i % 2 ? 0.28 : -0.28), z = Math.sin(a) * 0.4 * far, r = 0.12 + 0.09 * ((i * 0.61) % 1); if (Math.abs(x) < 0.34 && z > -0.2) continue; s.add(new THREE.IcosahedronGeometry(r, 2).translate(x, 0.33 + 0.05 * Math.sin(i), z), (_x, y, _z, c) => c.set(0xbfd8f4).lerp(K(0xffffff), clamp01((y - 0.25) * 5))); }
    // The tap is the figurehead, and a towel the flag.
    s.add(taper([[1.1, 0.42, 0], [1.16, 0.85, 0], [1.42, 0.93, 0], [1.5, 0.76, 0]], () => 0.05, 14, 8), GOLD, PLAIN, -0.8); for (const z of [-0.14, 0.14]) { s.add(taper([[1.13, 0.64, 0], [1.13, 0.66, z]], () => 0.025, 2, 6), GOLD, PLAIN, -0.8); s.add(new THREE.IcosahedronGeometry(0.06, 1).translate(1.13, 0.67, z * 1.15), z < 0 ? 0x5a8fd0 : 0xe5443a); }
    s.add(taper([[-1.12, 0.45, -0.12], [-1.16, 1.95, -0.12]], () => 0.03, 4, 7), 0xb8744a, GRAIN_X); s.add(new THREE.IcosahedronGeometry(0.06, 1).translate(-1.16, 2.0, -0.12), GOLD, PLAIN, -0.8);
  }));
  const flag = part(mat, -1.15, 1.88, -0.12, s => s.add(sheet(14, 7, (u, v) => [-0.72 * u, -0.5 * v - 0.08 * u, 0.06 * Math.sin(u * 7)]).toNonIndexed(), (x, _y, _z, c) => c.set(Math.floor(-x * 9.7) % 2 ? 0xe5443a : 0xfff0d2), CLOTH));
  const oars = [1, -1].map(d => { const g = part(mat, 0.16, 0.52, d * 0.62, s => { s.add(taper([[0, 0, -d * 0.35], [0, 0, d * 1.1]], () => 0.034, 3, 7), 0xb8744a, GRAIN_X); s.add(new THREE.SphereGeometry(0.17, 10, 8).scale(0.95, 0.2, 2).translate(0, 0, d * 1.3), 0xf6c45a, GRAIN_X); }); group.add(g); return { g, d }; }); group.add(flag);
  return { group, pose(t, go, beat) { const a = beat * Math.PI * 2; for (const { g, d } of oars) { g.rotation.set(d * (0.62 + 0.4 * Math.sin(a) * go), d * (0.1 - 0.62 * Math.cos(a) * go), 0); } flag.rotation.y = 0.2 * Math.sin(t * 2.1) + 0.25 * Math.sin(a) * go; flag.rotation.x = 0.1 * Math.sin(t * 3.3); } };
}
function house(mat: THREE.Material): DreamBody {
  const group = new THREE.Group(), WALL = 0xffe2b4, ROOF = 0xd8503a, w = 1.72, d = 1.06;
  group.add(part(mat, 0, 0, 0, s => {
    s.add(rbox(0, -0.9, 0, w, 0.62, d, 0.08, 2), WALL, CLOTH);
    // A roof with a flat ridge, laid with scales.
    s.add(sheet(1, 1, (u, v) => [(u - 0.5) * 1.55, 0, (0.5 - v) * 0.44]), 0xb83c30, CLOTH); for (const z of [1, -1]) for (let i = 0; i < 4; i++) s.add(sheet(11, 1, (u, v) => { const k = (i + v * 1.25) / 4; return [(u - 0.5) * (1.55 + 0.6 * k), -0.36 * k + 0.03 * v, z * (0.22 + 0.46 * k + 0.03 * v)]; }).toNonIndexed(), (x, _y, _z, c) => c.set(ROOF).multiplyScalar(0.82 + 0.3 * Math.abs(Math.sin(x * 7 + i * 1.6))), CLOTH);
    for (const x of [1, -1]) s.add(sheet(3, 1, (u, v) => [x * (0.775 + 0.3 * v), -0.34 * v, (u - 0.5) * (0.44 + 0.94 * v)]), ROOF, CLOTH);
    s.add(rbox(-0.62, -0.05, 0, 0.26, 0.42, 0.26, 0.04), 0xb8744a, CLOTH); s.add(rbox(-0.62, 0.36, 0, 0.34, 0.08, 0.34, 0.03), 0xfff0d2);
    // Goggles over its two windows, on both sides, and a door for a mouth.
    for (const z of [1, -1]) { for (const x of [0.12, 0.58]) { s.add(new THREE.TorusGeometry(0.17, 0.05, 7, 20).translate(x, -0.52, z * (d / 2 + 0.02)), 0x2f7f86); s.add(new THREE.CircleGeometry(0.15, 18).rotateY(z > 0 ? 0 : Math.PI).translate(x, -0.52, z * (d / 2 + 0.03)), 0xffd070, PLAIN, 0.75); s.add(new THREE.CircleGeometry(0.06, 14).rotateY(z > 0 ? 0 : Math.PI).translate(x + 0.045, -0.51, z * (d / 2 + 0.045)), NIGHT); s.add(new THREE.CircleGeometry(0.02, 8).rotateY(z > 0 ? 0 : Math.PI).translate(x + 0.065, -0.485, z * (d / 2 + 0.05)), 0xffffff, PLAIN, 0.6); } s.add(rbox(-0.38, -0.56, z * d / 2, 1.0, 0.07, 0.04, 0.02), 0x2f7f86); s.add(new THREE.TorusGeometry(0.09, 0.022, 6, 12, Math.PI).rotateZ(Math.PI).translate(0.36, -0.66, z * (d / 2 + 0.02)), NIGHT); }
    s.add(rbox(w / 2, -0.56, 0, 0.04, 0.07, d, 0.02), 0x2f7f86);
    // The rubber ring round its middle.
    const g = sheet(32, 8, (u, v) => { const a = u * Math.PI * 2, b = v * Math.PI * 2, q = 0.14, c = Math.cos(a), e = Math.sin(a), R = 1 / Math.pow(Math.abs(c) ** 4 + Math.abs(e) ** 4, 0.25); return [c * R * (w / 2 + 0.08 + q * Math.cos(b)), -0.78 + q * Math.sin(b), e * R * (d / 2 + 0.08 + q * Math.cos(b))]; }).toNonIndexed(); let n = 0; s.add(g, (_x, _y, _z, c) => c.set(Math.floor((Math.floor(n++ / 6) % 32) / 4) % 2 ? 0xe5443a : 0xfff4e4), PLAIN, -0.05);
  }));
  const arm = (z: number) => part(mat, 0.72, -0.5, z * 0.5, s => { s.add(taper([[0, 0, 0], [0.3, 0.04, z * 0.1], [0.62, 0, z * 0.12]], u => 0.095 - 0.015 * u, 16, 8).toNonIndexed(), (x, _y, _z, c) => c.set(Math.floor(x * 11) % 2 ? 0x3a5fb0 : 0xfff0d2), CLOTH); s.add(new THREE.SphereGeometry(0.13, 10, 8).scale(1.15, 0.6, 1).translate(0.72, 0, z * 0.12), 0xffc890, CLOTH); s.add(new THREE.SphereGeometry(0.05, 6, 5).translate(0.68, 0.05, z * 0.02), 0xffc890, CLOTH); });
  const leg = (z: number) => part(mat, -0.8, -0.74, z * 0.26, s => { s.add(taper([[0, 0, 0], [-0.3, 0, 0], [-0.5, 0, 0]], () => 0.08, 10, 8).toNonIndexed(), (x, _y, _z, c) => c.set(Math.floor(-x * 11) % 2 ? 0x3a5fb0 : 0xfff0d2), CLOTH); s.add(sheet(6, 3, (u, v) => [-0.48 - 0.42 * v, 0.03 * Math.sin(v * 3), (u - 0.5) * (0.14 + 0.3 * v)]), 0xf6b04a, PLAIN); });
  const arms = [arm(1), arm(-1)], legs = [leg(1), leg(-1)]; group.add(...arms, ...legs);
  return { group, pose(t, go, beat) { const a = beat * Math.PI * 2; arms.forEach((o, i) => { const k = a + i * Math.PI; o.rotation.z = go * (-k % (Math.PI * 2)) + (1 - go) * (-1.15 + 0.06 * Math.sin(t * 1.4 + i)); o.rotation.y = (i ? 1 : -1) * 0.12; }); legs.forEach((o, i) => { o.rotation.z = go * 0.5 * Math.sin(a * 3 + i * Math.PI) + (1 - go) * 1.3; }); } };
}
function whale(mat: THREE.Material): DreamBody {
  const group = new THREE.Group(), TOP = 0x3f6fb8, LOW = 0xf6e2c4, HAT = 0xb8323a, prof = (u: number) => Math.pow(Math.sin(Math.PI * Math.pow(u, 0.62)), 0.55) * (0.24 + 0.76 * clamp01(u * 1.9)), mid = -0.44;
  group.add(part(mat, 0, 0, 0, s => {
    s.add(sheet(30, 22, (u, v) => { const r = v <= 0 || v >= 1 ? 0.004 : prof(v), a = u * Math.PI * 2; return [-1.45 + 2.95 * v, mid + 0.2 * (1 - v) ** 3 + Math.cos(a) * 0.45 * r, Math.sin(a) * 0.6 * r]; }, true), (x, y, z, c) => { const low = clamp01((mid - 0.1 - y + 0.05 * Math.cos(x * 3)) * 22); c.set(TOP).lerp(K(0x6fa0dc), clamp01((y - mid) * 1.3)).lerp(K(LOW), low); if (low > 0.5 && Math.sin(z * 46) > 0.55) c.multiplyScalar(0.82); }, PLAIN, -0.04);
    for (const z of [1, -1]) { s.add(new THREE.SphereGeometry(0.075, 12, 9).scale(1, 1.1, 0.5).translate(0.98, mid + 0.07, z * 0.53), 0xfff8ec); s.add(new THREE.SphereGeometry(0.045, 10, 8).scale(1, 1.15, 0.5).translate(0.995, mid + 0.065, z * 0.562), NIGHT); s.add(taper([[1.47, mid - 0.06, z * 0.1], [1.32, mid - 0.13, z * 0.34], [1.02, mid - 0.13, z * 0.54], [0.84, mid - 0.04, z * 0.575]], () => 0.016, 12, 5), 0x23406e); s.add(new THREE.CircleGeometry(0.07, 12).rotateY(z > 0 ? 0.35 : Math.PI - 0.35).translate(0.82, mid - 0.075, z * 0.6), 0xf0909a); }
    // A bow tie, because he has been waiting to be asked.
    s.within(1.28, mid - 0.38, 0, () => { for (const z of [1, -1]) s.add(new THREE.ConeGeometry(0.11, 0.24, 8).scale(0.6, 1, 1).rotateX(z * Math.PI / 2).translate(0, 0, z * 0.13), 0xf6c45a, CLOTH); s.add(new THREE.IcosahedronGeometry(0.06, 1), 0xe5443a, CLOTH); });
  }));
  const hat = part(mat, 1.08, mid + 0.4, 0, s => { s.add(lathe([[0, 0.02], [0.4, 0.0], [0.44, 0.05], [0.36, 0.05], [0.28, 0.04], [0.27, 0.3], [0.3, 0.46], [0.26, 0.5], [0, 0.5]], 22), HAT, CLOTH); s.add(lathe([[0.285, 0.05], [0.292, 0.15], [0.27, 0.15]], 22), 0xf6c45a, CLOTH); s.add(taper([[0.05, 0.12, 0.28], [0, 0.4, 0.34], [-0.14, 0.62, 0.32]], u => 0.02 + 0.05 * Math.sin(u * Math.PI), 9, 6), 0xfff0d2, CLOTH); });
  const tail = part(mat, -1.36, mid + 0.18, 0, s => { s.add(taper([[0.2, -0.03, 0], [-0.05, 0.03, 0], [-0.26, 0.14, 0]], u => 0.13 - 0.06 * u, 8, 9), TOP, PLAIN); for (const z of [1, -1]) s.add(new THREE.SphereGeometry(0.3, 12, 8).scale(0.62, 0.16, 1).rotateY(z * 0.65).translate(-0.36, 0.18, z * 0.24), (_x, y, _z, c) => c.set(TOP).lerp(K(0x6fa0dc), clamp01((y - 0.16) * 14)), PLAIN); });
  const fins = [1, -1].map(z => part(mat, 0.42, mid - 0.2, z * 0.5, s => s.add(new THREE.SphereGeometry(0.3, 12, 8).scale(0.55, 0.15, 1).translate(-0.05, 0, z * 0.24), 0x35609f, PLAIN))), jet = part(mat, 0.5, mid + 0.42, 0, s => { for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.4; s.add(taper([[0, 0, 0], [Math.cos(a) * 0.05, 0.4, Math.sin(a) * 0.05], [Math.cos(a) * 0.24, 0.62, Math.sin(a) * 0.24], [Math.cos(a) * 0.36, 0.42, Math.sin(a) * 0.36]], u => 0.045 - 0.02 * u, 10, 6), 0xbfe4ff, PLAIN, 0.25); s.add(new THREE.IcosahedronGeometry(0.055, 1).translate(Math.cos(a) * 0.37, 0.34, Math.sin(a) * 0.37), 0xe4f4ff, PLAIN, 0.35); } }); group.add(hat, tail, ...fins, jet);
  return { group, pose(t, go, beat) { const a = beat * Math.PI * 2, s = Math.sin(a + 0.6); tail.rotation.z = 0.42 * Math.sin(a * 2) * go + 0.08 * Math.sin(t * 1.3); fins.forEach((o, i) => { o.rotation.x = (i ? -1 : 1) * (0.35 + 0.4 * Math.sin(a * 2 + 1) * go); }); hat.position.y = mid + 0.4 + 0.1 * Math.max(0, s) * go; hat.rotation.z = -0.1 + 0.08 * s * go; const k = go * Math.max(0, Math.sin(a - 0.4)); jet.scale.set(0.4 + 0.6 * k, Math.max(0.01, k * (1 + 0.1 * Math.sin(t * 17))), 0.4 + 0.6 * k); jet.visible = k > 0.03; } };
}
export const dreamBody = (id: DreamId, mat: THREE.Material): DreamBody => ({ bath, house, whale })[id](mat);
