/** B of World 4, The Seed Drawers: a chest as high as a house, seven of its drawers open. Whatever he lands on comes up at once and grows as high as the room; the last one is a daisy as big as a daisy. The rule is in sim-marks.ts. */
import * as THREE from 'three';
import { rng } from '../art';
import { DRAWERS_AT } from '../levels/houses-four';
import { extras } from './house-kit';
import { EARTH, LEAF, door, flower, garden, leafy, material, scenery, stem } from './house-four-kit';
import { C, GRAIN_X, GRAIN_Y, GRAIN_Z, Lamps, PLAIN, Stuff, clamp01, painting, rbox, sheet, spring, taper, type V3 } from './house-two-kit';

export const createScenery = scenery;
const lamps = new Lamps(8), BACK = -1.35, FRONT = 0.62, ROW = 1.5;
const NAMES = ['Not mustard', 'Beans, high', 'Do not water', 'Ask first', 'Taller ones', 'Tallest', 'Moon'], SHUT = ['Mustard', 'Peas', 'More peas', 'Cress', 'Dill', 'Marrows', 'Empty', 'Not empty', 'Sage', 'Nettles', 'Radish', 'Old', 'Older', 'Sorrel', 'Hops', 'Rue', 'Lovage', 'Mint', 'Kale', 'Chives', 'Tansy', 'Borage'];
/** x of the middle of every shut drawer, and which name it has. */
const shut: [number, number][] = [];
for (let r = 0; r < 6; r++) for (let x = 1.0 - (r % 2 ? 0 : 0.85); x < 15.5; x += 1.6) if (!(r === 0 && x < 2) && !DRAWERS_AT.some(([a, b, y]) => Math.abs(y - 1.4 - r * ROW) < 0.3 && x > a - 0.75 && x < b + 0.75)) shut.push([x, r * ROW]);
const wood = [0xa8622e, 0xb46c34, 0x9c5828, 0xba7640], knob = (s: Stuff, x: number, y: number, z: number, k = 1) => s.add(new THREE.SphereGeometry(0.085 * k, 11, 8).translate(x, y, z), 0xf0bc5c, PLAIN, -0.85);
function chest(s: Stuff) {
  s.add(rbox(7.2, -0.3, BACK - 0.6, 20, 10.9, 0.9, 0.05), 0x5a2e16, GRAIN_X); for (let r = 0; r <= 6; r++) s.add(rbox(7.2, 0.42 + r * ROW - 0.2 + (r ? 0 : -0.4), BACK - 0.08, 19, 0.14, 0.26, 0.04), 0x8a4c22, GRAIN_X); s.add(rbox(7.2, 10.1, BACK + 0.1, 20, 0.5, 1.0, 0.12), 0xc07a40, GRAIN_X);
  shut.forEach(([x, y], i) => { s.add(rbox(x, y + 0.42, BACK, 1.44, 1.3, 0.24, 0.07), wood[(i * 7) % 4], GRAIN_X); knob(s, x, y + 0.72, BACK + 0.2); });
  // The seven that are open: the front, two sides, and dark earth to land on.
  DRAWERS_AT.forEach(([a, b, y], i) => { const x = (a + b) / 2, w = b - a, h = 1.06, c = wood[(i * 3 + 1) % 4]; s.add(rbox(x, y - h, FRONT, w, h + 0.02, 0.16, 0.05), c, GRAIN_X); for (const e of [a + 0.07, b - 0.07]) s.add(rbox(e, y - h + 0.06, (BACK + FRONT) / 2, 0.12, h - 0.1, FRONT - BACK, 0.03), 0x8a4c22, GRAIN_Z); s.add(rbox(x, y - h, (BACK + FRONT) / 2, w - 0.1, 0.12, FRONT - BACK, 0.02), 0x7a4220, GRAIN_Z);
    s.add(sheet(14, 6, (u, v) => [a + 0.1 + (w - 0.2) * u, y - 0.05 + 0.035 * Math.sin(u * 23 + v * 9), BACK + 0.12 + (FRONT - BACK - 0.16) * v]), 0x5a3a26, EARTH); knob(s, x, y - h + 0.24, FRONT + 0.15, 1.3); });
  // The floor: old boards, some spilt seeds.
  for (let i = 0; i < 6; i++) s.add(rbox(7.2, -0.3, BACK + 0.3 + i * 0.72, 22, 0.3, 0.7, 0.03), [0x9a6636, 0x8c5a2e, 0xa4703e][i % 3], GRAIN_X); s.add(rbox(7.2, -5, 0.6, 24, 4.75, 4.2, 0.1), 0x6a4020, GRAIN_X); const R = rng(44); for (let i = 0; i < 70; i++) s.add(new THREE.SphereGeometry(0.045 + 0.05 * R(), 7, 5).scale(1.4, 0.7, 1).rotateY(R() * 3).translate(0.8 + R() * 13, 0.03, -0.9 + R() * 1.9), [0xe8c070, 0x3a2418, 0xd86a3a, 0xf4e6c0][i % 4]);
  s.add(rbox(-0.25, -0.3, 0, 0.5, 11, 3.2, 0.1), 0x8a4c22, GRAIN_Y); s.add(rbox(14.65, -0.3, 0, 0.5, 11, 3.2, 0.1), 0x8a4c22, GRAIN_Y);
}
/** Paper labels in one picture: 7 for the open drawers, the rest for the shut ones. */
function labels() {
  const cols = 4, rows = 8, W = 256, H = 112, all = [...NAMES, ...SHUT], tex = painting(W * cols, H * rows, g => { all.forEach((t, i) => { const x = (i % cols) * W, y = Math.floor(i / cols) * H; g.fillStyle = '#c89a5a'; g.fillRect(x, y, W, H); g.fillStyle = i < 7 ? '#fff3d2' : '#f0dfb6'; g.fillRect(x + 6, y + 6, W - 12, H - 12); g.fillStyle = '#4a2434'; g.textAlign = 'center'; g.textBaseline = 'middle'; let k = 50; do { g.font = `${k}px Salsa, Georgia, serif`; k -= 3; } while (g.measureText(t).width > W - 34); g.fillText(t, x + W / 2, y + H / 2 + 3); }); });
  const P: number[] = [], T: number[] = [], I: number[] = [], put = (i: number, x: number, y: number, z: number, w: number) => { const h = (w * H) / W, n = P.length / 3; for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { P.push(x + (u - 0.5) * w, y + (v - 0.5) * h, z); T.push(((i % cols) + u) / cols, 1 - (Math.floor(i / cols) + 1 - v) / rows); } I.push(n, n + 1, n + 2, n, n + 2, n + 3); };
  DRAWERS_AT.forEach(([a, b, y], i) => put(i, (a + b) / 2, y - 0.4, FRONT + 0.09, 1.25)); shut.forEach(([x, y], i) => put(7 + (i * 5) % SHUT.length, x, y + 1.22, BACK + 0.13, 0.92)); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 })); m.receiveShadow = true; return m;
}
/** What comes up in drawer `i`, its foot at the origin. `h`: how high. */
const HIGH = [5.6, 6.6, 5.0, 4.6, 4.9, 3.6, 3.9];
function plant(s: Stuff, i: number, h: number) {
  const e = i % 2 ? -1 : 1, bend: V3[] = [[0, 0, 0], [0.22 * e, h * 0.4, -0.1], [-0.05 * e, h * 0.75, 0], [0.12 * e, h, 0.1]];
  if (i === 1) { // Beans: a stick, and somebody in a hurry round it.
    s.add(taper([[0, 0, 0], [0, h, 0]], () => 0.06, 2, 7), 0xd8a860, GRAIN_Y); stem(s, Array.from({ length: 22 }, (_, k): V3 => [Math.cos(k * 1.1) * 0.16, (k / 21) * h, Math.sin(k * 1.1) * 0.16]), 0.06); for (let k = 0; k < 11; k++) leafy(s, 0, 0.5 + k * (h / 12), 0, [(k % 2 ? 1 : -1) * (0.75 - 0.02 * k), 0.25, 0.1], 0.2); for (let k = 0; k < 5; k++) { const x = (k % 2 ? -1 : 1) * 0.42, y = 1.5 + k * 1.0; s.add(taper([[x * 0.5, y + 0.1, 0.18], [x, y - 0.1, 0.22], [x * 1.1, y - 0.75, 0.2]], u => 0.045 + 0.05 * Math.sin(u * 3.1), 14, 7), 0xe0503a, LEAF, 0.05); s.within(-x * 0.9, y + 0.4, 0.22, () => flower(s, 0.17, 5, 0xf6b0c8, 0xfff0a0)); } return;
  }
  if (i === 3) { // Something that has caps, not flowers.
    for (const [x, k, r] of [[0, 1, 0.95], [0.62, 0.62, 0.6], [-0.6, 0.45, 0.5]]) { const y = h * k; s.add(taper([[x * 0.4, 0, 0], [x * 0.9, y * 0.5, 0], [x, y, 0]], u => 0.15 * r + 0.06 * (1 - u), 16, 10), 0xfdeed2, GRAIN_Y); s.within(x, y, 0, () => { s.add(new THREE.SphereGeometry(r, 26, 12, 0, 6.3, 0, 1.62).scale(1, 0.72, 0.8), (_x, yy, _z, c) => { c.set(0xb02a1c).lerp(C(0xf0603a), clamp01(yy / r + 0.1)); }, LEAF, 0.04); for (let q = 0; q < 9; q++) { const a = q * 2.4, b = 0.35 + 0.12 * q; s.add(new THREE.SphereGeometry(r * 0.1, 8, 6).scale(1.1, 0.6, 1).translate(Math.cos(a) * Math.sin(b) * r, Math.cos(b) * r * 0.72, Math.abs(Math.sin(a)) * Math.sin(b) * r * 0.8), 0xfff4dc); } }); } return;
  }
  if (i === 4) { // A foxglove: bells, one over the other.
    stem(s, bend, 0.09); for (let k = 0; k < 15; k++) { const u = k / 14, y = h * (0.36 + 0.6 * u), x = 0.1 * e - 0.14 * e * u + (k % 2 ? 0.26 : -0.26) * (1 - 0.6 * u), r = 0.2 * (1 - 0.6 * u); s.within(x, y, 0.14, () => s.add(new THREE.CylinderGeometry(r * 0.45, r, r * 2.4, 12, 3, true).translate(0, -r * 1.2, 0), (_x, yy, _z, c) => { c.set(0xc8488e).lerp(C(0xffc8dc), clamp01(-yy / (r * 2.6))); }, LEAF, 0.05), 0, 1, (k % 2 ? 1 : -1) * 0.5); } leafy(s, 0, 0.2, 0, [0.95, 0.5, 0.1], 0.26); leafy(s, 0, 0.3, 0, [-0.9, 0.6, 0.1], 0.25); return;
  }
  const [r, n, petal, heart] = ([[1.15, 21, 0xffc21a, 0x6a3214], [], [0.95, 6, 0xf0382a, 0x2a1430], [], [], [0.9, 9, 0xff8a3a, 0xffe07a], [0.95, 14, 0xd8d8ff, 0xfff0a0]] as [number, number, number, number][])[i]; stem(s, bend, 0.1); for (let k = 0; k < 4; k++) leafy(s, 0.1 * e, h * (0.12 + k * 0.17), 0, [(k % 2 ? 1 : -1) * (1.0 - 0.12 * k), 0.5, 0.12], 0.27 - 0.03 * k); s.within(0.12 * e, h, 0.16, () => flower(s, r, n, petal, heart, i === 2 ? 1.5 : 1.2, i === 2 ? 0.4 : 0.16), 0, 1, 0, -0.08);
}
/** The one that is right. */
const small = (s: Stuff) => { stem(s, [[0, 0, 0], [0.03, 0.35, 0], [0, 0.66, 0.04]], 0.032); leafy(s, 0, 0.04, 0, [0.3, 0.12, 0.05], 0.07); leafy(s, 0, 0.04, 0, [-0.28, 0.12, 0.05], 0.07); s.within(0, 0.7, 0.06, () => flower(s, 0.24, 14, 0xffffff, 0xffc22a)); };

export function createExtras() {
  const group = new THREE.Group(), mat = material(lamps, 'drawers'), s = new Stuff(); chest(s); const way = door(mat, -0.95); group.add(garden(40, 16, 7, 9.6, BACK - 7), s.mesh(mat), labels(), way.group);
  const tall = DRAWERS_AT.map(([a, b, y], i) => { const k = new Stuff(); plant(k, i, HIGH[i]); const m = k.mesh(mat); m.position.set((a + b) / 2, y - 0.06, -0.72); m.visible = false; group.add(m); return m; }), d = new Stuff(); small(d); const daisy = d.mesh(mat); daisy.visible = false; group.add(daisy);
  const warm = C(0xffc860), white = C(0xfff0c0); return extras(group, (st, f) => {
    const h = st.house!, q = h.drawers!; way.update(h.gift > 0 ? clamp01(h.gift * 1.6) : 0, h.push); daisy.visible = false;
    tall.forEach((m, i) => { const t = q.up[i], [a, b, y] = DRAWERS_AT[i], x = (a + b) / 2, right = q.n === 7 && q.last === i; m.visible = t > 0 && !right; const k = spring(t / 1.5), sway = 0.02 * Math.sin(f.time * 1.1 + i * 2) + 0.12 * Math.exp(-t * 1.6) * Math.sin(t * 9); if (m.visible) { m.scale.set(0.35 + 0.65 * k, Math.max(0.02, k), 0.35 + 0.65 * k); m.rotation.z = sway; }
      if (right) { const g = spring((t - 0.7) / 1.1); daisy.visible = t > 0.7; daisy.position.set(x + 0.5, y - 0.06, 0.1); daisy.scale.setScalar(Math.max(0.02, g)); daisy.rotation.z = sway; }
      lamps.set(i, x, y + (right ? 0.7 : 1.4), 0.35, t > 0 ? (right ? 0.9 : 0.3) + 1.3 * Math.exp(-t * 1.5) : 0, right ? white : warm); });
    lamps.set(7, 7, 9.4, 0, 1.6, warm);
  });
}
