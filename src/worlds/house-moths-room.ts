/** The Moth Nursery itself: a hollow gall, cut open like a doll's house, with everything in it that stands still. x runs along the room, the floor is y = 0, he walks at z = 0 and the cut is at z = 1.1. */
import * as THREE from 'three';
import { merge, noise, once, rng } from '../art';
import { at, clamp } from '../actors-kit';
import { BEDS, COLD } from '../levels/houses';
import { BARK, C, K, DOTS, PITH, PLAIN, PLANK, RINGS, Stuff, TILE, WINDOW, WOOD_X, WOOD_Y, WOOL, nookMat, rbox, sheet, taper, veil, type V3 } from './house-moths-kit';

export const FRONT = 1.1, MID = 11, RX = 11.95, RZ = 7.4, BELT = 3.2, UP = 6.5;
/** One colour for each child: its blanket, its quilt, its sock and its star. */
export const QUILTS = [0xe5743a, 0x3f9d8c, 0xdba63a, 0x8670cc, 0xd64a68];
const sgn = Math.sign, pw = (v: number, e: number) => sgn(v) * Math.pow(Math.abs(v), e);
/** How wide the room is at height y, 1 at its belt. */
export const girth = (y: number) => (y > BELT ? Math.pow(Math.max(0, 1 - Math.pow((y - BELT) / UP, 2.6)), 1 / 2.6) : 1 - 0.035 * ((BELT - y) / BELT) ** 2);
/** The back wall behind a place. */
export const wallZ = (x: number, y: number) => { const r = girth(y) || 0.001; return FRONT - RZ * r * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x - MID) / (RX * r)), 2.8)), 1 / 2.8); };
const RIBS = 20, onWall = (a: number, y: number, inset = 0): V3 => { const r = girth(y), t = a * Math.PI; return [MID - pw(Math.cos(t), 2 / 2.8) * (RX * r - inset), y, FRONT - pw(Math.sin(t), 2 / 2.8) * (RZ * r - inset)]; };

const honey = C(0xd9985a), oak = C(0xb9733f), dark = C(0x6e3f38), plum = C(0x54304a), rose = C(0x95606a);
function shell(s: Stuff) {
  // Skin between the ribs, a little puffed out, each panel its own shade: leaves sewn together long ago.
  const H = 26, W = RIBS * 5, top = BELT + UP - 0.0005, tone = new THREE.Color();
  s.add(sheet(W, H, (u, v) => { const y = top * (1 - Math.pow(1 - v, 1.25)), k = (u * RIBS) % 1, puff = 0.16 * Math.sin(k * Math.PI) * Math.min(1, (top - y) / 2); return onWall(u, y, -puff); }), (x, y, z, c) => {
    const a = Math.atan2(FRONT - z, MID - x) / Math.PI, i = Math.floor(clamp(a, 0, 0.999) * 14), h = noise(i * 7.1, Math.floor(y / 2.4 + noise(i * 3.3) * 2) * 5.3), low = clamp(1 - y / 1.6, 0, 1), high = clamp((y - 5) / 5, 0, 1);
    tone.set(h > 0.6 ? 0xa8705f : h > 0.35 ? 0x8f5a60 : 0x7b4f66); c.copy(rose).lerp(tone, 0.7).lerp(plum, high * 0.7).lerp(plum, low * 0.45); const n = 0.86 + 0.26 * noise(x * 0.8, y * 0.8, z * 0.8); c.multiplyScalar(n * 0.9);
  }, PITH);
  for (let i = 0; i <= RIBS; i++) { const u = i / RIBS, pts: V3[] = []; for (let j = 0; j <= 9; j++) pts.push(onWall(u, 9.45 * (1 - Math.pow(1 - j / 9, 1.5)), 0.03)); s.add(taper(pts, v => 0.105 - 0.05 * v, 17, 5), (_x, y, _z, c) => c.copy(honey).lerp(dark, 0.35 + 0.35 * clamp(y / 9, 0, 1)), WOOD_Y); }
  // Two bent hoops hold the ribs, and a knot of wood where they meet.
  for (const [y, r, from] of [[0.16, 0.17, 0.105], [6.35, 0.075, 0]]) { const pts: V3[] = []; /* the lower one leaves the doorway free */ for (let i = 0; i <= 30; i++) pts.push(onWall(from + (1 - from) * (i / 30), y, 0.06)); s.add(taper(pts, () => r, 64, 5), (_x, _y, _z, c) => c.copy(oak).lerp(dark, 0.4), WOOD_X); }
}
/** The cut edge: bark outside, then pale rings, then the warm inside, and below the floor the thick foot of the gall with its winter store. */
function cut(s: Stuff) {
  const n = 2 / 2.9, outer = (a: number): [number, number] => { const c = Math.cos(a), q = Math.sin(a), up = q > 0, w = 0.08 * (noise(Math.cos(a) * 5 + 9, q * 5) - 0.5); return [MID - pw(c, up ? 2 / 2.6 : n) * (RX + 0.72 + w), BELT + (up ? pw(q, 2 / 2.6) * (UP + 0.66 + w) : pw(q, n) * (5.65 + w))]; };
  const inner = (a: number, o: [number, number]): [number, number] => { if (Math.sin(a) > 0) return [MID - pw(Math.cos(a), 2 / 2.6) * RX, BELT + pw(Math.sin(a), 2 / 2.6) * UP]; const y = Math.max(0, o[1]), r = RX * girth(y); return [clamp(o[0], MID - r, MID + r), y]; };
  s.add(sheet(120, 7, (u, v) => { const a = u * Math.PI * 2 + Math.PI, o = outer(a), i = inner(a, o); return [i[0] + (o[0] - i[0]) * v, i[1] + (o[1] - i[1]) * v, FRONT + 0.02 + 0.1 * Math.sin(v * 3.1)]; }), (_x, y, _z, c) => c.set(y > BELT ? 0x8a5a48 : 0xffffff), RINGS);
  const lip: V3[] = [], rind: V3[] = []; for (let i = 0; i <= 60; i++) { const a = (i / 60) * Math.PI; lip.push([MID - pw(Math.cos(a), 2 / 2.6) * RX, BELT + pw(Math.sin(a), 2 / 2.6) * UP, FRONT + 0.03]); } for (let i = 0; i <= 90; i++) { const o = outer((i / 90) * Math.PI * 2); rind.push([o[0], o[1], FRONT - 0.12]); }
  s.add(taper(lip, () => 0.09, 80, 6), (_x, _y, _z, c) => c.copy(honey).lerp(oak, 0.4), WOOD_X); s.add(taper(rind, u => 0.24 + 0.05 * Math.sin(u * 90), 110, 6), 0x4a2f3e, BARK);
  // The winter store: little hollows under the boards.
  const R = rng(4), hole = (x: number, y: number, r: number, f: () => void) => { s.add(new THREE.CircleGeometry(r, 22).translate(x, y, FRONT + 0.15), (a, b, _z, c) => c.set(0x2a1526).lerp(K(0x4a2734), clamp((y - b) / r, 0, 1) * 0.8 + 0 * a)); s.add(at(new THREE.TorusGeometry(r, 0.055, 6, 26), x, y, FRONT + 0.15), 0x9a6244, WOOD_X); f(); };
  const acorn = (x: number, y: number, k: number, rz: number) => s.within(x, y, FRONT + 0.22, () => { s.add(at(new THREE.SphereGeometry(1, 9, 6), 0, 0, 0, 0.11, 0.14, 0.1), (_x, b, _z, c) => c.set(0xd08a44).multiplyScalar(0.8 + b * 1.8)); s.add(at(new THREE.SphereGeometry(1, 9, 4, 0, 7, 0, 1.5), 0, 0.045, 0, 0.13, 0.11, 0.12), 0x6a4238, WOOL); s.add(at(new THREE.CylinderGeometry(0.012, 0.016, 0.07, 5), 0, 0.17, 0), 0x6a4238); }, 0, k, rz);
  hole(3.3, -0.92, 0.44, () => { for (let i = 0; i < 6; i++) acorn(3.05 + (i % 3) * 0.24, -1.16 + Math.floor(i / 3) * 0.21, 0.95, R() * 1.4 - 0.7); });
  hole(8.6, -1.2, 0.5, () => { for (const [x, y, r, c] of [[8.36, -1.42, 0.17, 0xd64a68], [8.72, -1.46, 0.15, 0xf0d9b0], [8.55, -1.2, 0.15, 0x3f9d8c], [8.92, -1.28, 0.12, 0xdba63a]]) yarn(s, x, y, FRONT + 0.2, r, c); });
  // Somebody has taken a room downstairs for the winter.
  hole(15.1, -1.25, 0.42, () => { const z = FRONT + 0.2; s.add(at(new THREE.SphereGeometry(1, 16, 8, 0, 7, 0, 1.6), 15.1, -1.5, z, 0.25, 0.27, 0.12), (a, b, _z, c) => { c.set(0xd64a48); if (Math.hypot(a - 15.02, b + 1.36) < 0.05 || Math.hypot(a - 15.2, b + 1.4) < 0.045 || Math.hypot(a - 15.1, b + 1.26) < 0.03) c.set(0x3a1a28); }); s.add(at(new THREE.SphereGeometry(0.115, 12, 9), 15.36, -1.42, z + 0.03), 0x4a2a3c); s.add(at(new THREE.TorusGeometry(0.032, 0.009, 4, 8, 3), 15.4, -1.415, z + 0.14, 1, 1, 1, 0, 0, 3.14), 0xf6e0b8); s.add(at(new THREE.SphereGeometry(1, 14, 6, 0, 7, 0, 1.57), 15.0, -1.52, z + 0.05, 0.3, 0.16, 0.12), 0x7faa62, WOOL); s.add(new THREE.CircleGeometry(0.4, 20).translate(15.1, -1.25, FRONT + 0.155), 0xc8702e, PLAIN, 0.4); });
  hole(12.5, -1.0, 0.4, () => { for (let i = 0; i < 5; i++) acorn(12.3 + (i % 3) * 0.2, -1.22 + Math.floor(i / 3) * 0.2, 0.85, R() * 1.4 - 0.7); });
  hole(17.9, -1.05, 0.46, () => { for (const [x, h, c] of [[17.68, 0.34, 0xb0483e], [17.95, 0.42, 0xd9912f], [18.18, 0.28, 0x8a5a9a]]) jar(s, x, -1.4, FRONT + 0.16, h, c, 0.11); });
}
/** A ball of wool. */
function yarn(s: Stuff, x: number, y: number, z: number, r: number, c: number) { s.add(at(new THREE.SphereGeometry(1, 12, 8), x, y, z, r * 0.95), c, WOOL); for (let i = 0; i < 4; i++) s.add(at(new THREE.TorusGeometry(r * 0.93, r * 0.09, 3, 11), x, y, z, 1, 1, 1, i * 1.1, i * 0.7, 0), (_x, b, _z, q) => q.set(c).multiplyScalar(0.8 + clamp((b - y) / r, -1, 1) * 0.35)); }
function jar(s: Stuff, x: number, y: number, z: number, h: number, c: number, r = 0.13) { s.add(at(new THREE.LatheGeometry([[0, 0], [0.9, 0], [1, 0.08], [1, 0.72], [0.8, 0.86], [0.8, 0.94]].map(([a, b]) => new THREE.Vector2(a * r, b * h)), 14), x, y, z), (_x, b, _z, q) => q.set(c).lerp(K(0xffe9c8), (b - y) / h > 0.78 ? 0.6 : 0.08)); s.add(at(new THREE.SphereGeometry(1, 12, 5, 0, 7, 0, 1.57), x, y + h * 0.9, z, r * 1.08, r * 0.6, r * 1.08), 0xe8d2a8, WOOL); s.add(at(new THREE.TorusGeometry(r * 0.86, 0.014, 5, 14), x, y + h * 0.9, z, 1, 1, 1, 1.57), 0xb0483e); }
function book(s: Stuff, x: number, y: number, z: number, w: number, h: number, d: number, c: number, ry: number) { s.within(x, y, z, () => { s.add(rbox(0, 0, 0, w, h, d, 0.02, 1), c); s.add(rbox(0.02, h * 0.16, 0.015, w - 0.02, h * 0.68, d, 0.01, 1), 0xf3e0bd, WOOD_X); s.add(rbox(-w * 0.25, -0.002, 0.004, 0.05, h + 0.004, d, 0.004, 1), 0xe0b04a); }, ry); }

function floor(s: Stuff) {
  s.add(sheet(60, 20, (u, v) => [-1 + 24 * u, 0, FRONT - 7.6 * v]), (x, _y, z, c) => { const near = clamp((z - wallZ(x, 0)) / 1.1, 0, 1); c.set(0xbf7f4e).lerp(K(0x9a5a44), 0.35 * noise(x * 0.4, z * 0.6)).multiplyScalar(0.5 + 0.5 * near); }, PLANK);
  s.add(at(new THREE.CylinderGeometry(0.1, 0.1, 23, 10), MID, -0.085, FRONT + 0.04, 1, 1, 1, 0, 0, Math.PI / 2), 0xc98a52, WOOD_X);
  // A round rug, plaited from old jumpers.
  const hue = [0xf0dcb4, 0xd64a68, 0xf0dcb4, 0x3f7f92, 0xdba63a, 0xf0dcb4, 0xb0483e, 0x54708c, 0xf0dcb4, 0xc85a4e];
  for (let i = 0; i < hue.length; i++) { const r = 0.16 + i * 0.255, m = 36 + i * 8; s.add(sheet(m, 3, (u, v) => { const a = u * 6.28318, b = v * Math.PI, q = r + 0.13 * Math.cos(b); return [7.55 + Math.cos(a) * q * 1.12, 0.012 + Math.sin(b) * (0.045 + 0.022 * Math.abs(Math.sin(a * m * 0.25))), -1.55 + Math.sin(a) * q * 0.78]; }, true), (x, _y, z, c) => c.set(hue[i]).multiplyScalar(0.8 + 0.28 * Math.abs(Math.sin(Math.atan2((z + 1.55) / 0.78, (x - 7.55) / 1.12) * m * 0.25))), WOOL); }
}
/** The three steps are chests and cupboards: everything a big family owns, and nothing wasted. */
function steps(s: Stuff) {
  const wood = [0xb06a42, 0xa35d40, 0x96533f];
  [[13.6, 17.4, 0.9], [16.9, 19.8, 1.8], [19.3, 23.2, 2.7]].forEach(([x0, x1, y], i) => {
    s.add(rbox((x0 + x1) / 2 + 0.03, i ? 0 : -0.02, -2.6, x1 - x0 - 0.02, y - 0.08, 7.3, 0.04, 1), (_x, b, _z, c) => c.set(wood[i]).multiplyScalar(0.62 + 0.4 * clamp(b / y, 0, 1)), WOOD_Y);
    s.add(sheet(24, 10, (u, v) => [x0 - 0.05 + (x1 - x0) * u, y, FRONT + 0.05 - 7 * v]), (_x, _y, z, c) => c.set(0xc98a56).multiplyScalar(0.62 + 0.38 * clamp((z + 5.2) / 2, 0, 1)), PLANK); s.add(rbox((x0 + x1) / 2 - 0.02, y - 0.13, -2.4, x1 - x0 + 0.1, 0.128, 7.06, 0.055, 2), 0xd49a5e, WOOD_X);
  });
  const Z = FRONT - 0.02, drawer = (x: number, y: number, w: number, h: number, c: number) => { s.add(rbox(x, y, Z, w, h, 0.12, 0.04), c, WOOD_X); s.add(rbox(x, y + 0.05, Z + 0.035, w - 0.13, h - 0.1, 0.09, 0.03), C(c).multiplyScalar(1.16), WOOD_X); s.add(at(new THREE.SphereGeometry(0.052, 10, 8), x, y + h * 0.52, Z + 0.13), 0xf0c060, PLAIN, -0.9); };
  /** An open cupboard with a round top; `f` fills it. */
  const nook = (x: number, y: number, w: number, h: number, lit: number, f: (z: number) => void) => {
    const a = new THREE.Shape(), r = w / 2; a.moveTo(-r, 0); a.lineTo(-r, h - r); a.absarc(0, h - r, r, Math.PI, 0, true); a.lineTo(r, 0); s.add(new THREE.ShapeGeometry(a, 16).translate(x, y, Z + 0.075), (px, py, _z, c) => { const e = 1 - Math.hypot((px - x) / r, (py - y - h * 0.4) / h) * 0.9; c.set(0x2e1628).lerp(K(lit ? 0xf59a3c : 0x5c3038), clamp(e, 0, 1) * (lit ? 0.9 : 0.7)); }, PLAIN, lit);
    const pts: V3[] = []; pts.push([x - r, y, Z + 0.09]); for (let i = 0; i <= 12; i++) { const g = Math.PI - (i / 12) * Math.PI; pts.push([x + Math.cos(g) * r, y + h - r + Math.sin(g) * r, Z + 0.09]); } pts.push([x + r, y, Z + 0.09]); s.add(taper(pts, () => 0.052, 40, 6), 0xdda664, WOOD_X); s.add(rbox(x, y - 0.06, Z + 0.1, w + 0.2, 0.08, 0.2, 0.03), 0xdda664, WOOD_X); f(Z + 0.16);
  };
  // First step: three drawers and folded blankets.
  drawer(14.2, 0.12, 0.88, 0.58, 0x9e5a3e); drawer(15.16, 0.12, 0.88, 0.58, 0x9e5a3e); nook(16.2, 0.14, 0.86, 0.6, 0, z => { for (let i = 0; i < 4; i++) s.add(rbox(16.2 + 0.03 * (i % 2), 0.16 + i * 0.1, z - 0.02, 0.62 - i * 0.03, 0.095, 0.1, 0.045), [0x3f7f92, 0xf0dcb4, 0xd64a68, 0xdba63a][i], WOOL); });
  // Second: books, a night-light, small drawers above.
  for (let i = 0; i < 3; i++) drawer(17.36 + i * 0.68, 1.22, 0.62, 0.4, [0x3f7a78, 0xb8584a, 0xc98f3f][i]);
  nook(17.52, 0.16, 0.86, 0.92, 0, z => { [[0.09, 0.62, 0xb0483e], [0.12, 0.5, 0x3f7f92], [0.08, 0.66, 0xdba63a], [0.1, 0.54, 0x6a5a9c], [0.1, 0.44, 0xe8d2a8]].reduce((x, [w, h, c], i) => { s.within(x + w / 2, 0.16, z - 0.03, () => { s.add(rbox(0, 0, 0, w, h * 0.9, 0.1, 0.02, 1), c); s.add(rbox(0, h * 0.62, 0.005, w + 0.002, 0.03, 0.1, 0.002, 1), 0xf3d58a); }, 0, 1, i === 4 ? 0.22 : 0); return x + w + 0.02; }, 17.2); });
  nook(18.6, 0.16, 0.86, 0.92, 0.75, z => { s.add(at(new THREE.SphereGeometry(0.17, 16, 12), 18.6, 0.44, z), 0xffc878, PLAIN, 1.2); s.add(at(new THREE.ConeGeometry(0.27, 0.16, 12), 18.6, 0.66, z), 0xb0483e); s.add(at(new THREE.CylinderGeometry(0.07, 0.1, 0.12, 10), 18.6, 0.22, z), 0xe8d2a8); });
  // Third: jars of honey and jam, a wooden bird, and two wide drawers.
  drawer(20.2, 1.92, 1.36, 0.52, 0x8c4a40); drawer(21.66, 1.92, 1.36, 0.52, 0x8c4a40);
  nook(20.15, 1.0, 1.2, 0.8, 0, z => { for (const [x, h, c] of [[19.78, 0.4, 0xe8962e], [20.05, 0.34, 0xb0483e], [20.32, 0.44, 0xe8962e], [20.55, 0.3, 0x6a5a9c]]) jar(s, x, 1.0, z - 0.03, h, c, 0.115); }); nook(21.6, 1.0, 1.2, 0.8, 0.45, z => { s.add(at(new THREE.SphereGeometry(1, 14, 10), 21.55, 1.22, z, 0.22, 0.15, 0.1), 0x4aa08a, WOOD_X); s.add(at(new THREE.SphereGeometry(0.095, 12, 9), 21.77, 1.39, z), 0x4aa08a, WOOD_X); s.add(at(new THREE.ConeGeometry(0.03, 0.1, 8), 21.89, 1.38, z, 1, 1, 1, 0, 0, -1.57), 0xe5a83a); s.add(at(new THREE.ConeGeometry(0.09, 0.26, 6), 21.27, 1.29, z, 1, 1, 0.4, 0, 0, 1.1), 0xd64a68); s.add(at(new THREE.SphereGeometry(0.016, 6, 5), 21.81, 1.41, z + 0.09), 0x1a1020); });
  drawer(20.2, 0.16, 1.36, 0.6, 0x7e4440); drawer(21.66, 0.16, 1.36, 0.6, 0x7e4440);
}
/** A bed: one big leaf, folded up into a boat, on two bent twigs. `mattress`: how high above its floor the child lies. */
export const BEDSIZE = [1, 0.96, 1, 0.94, 0.76], MATTRESS = 0.6;
export const bedAt = (i: number): V3 => [BEDS[i].x, BEDS[i].y - 0.85, -1.35];
const LEAF: [number, number][] = [[0x4f8a5a, 0x9cc070], [0xc97a34, 0xf0b45c], [0x3f7f78, 0x86bd98], [0xb04a48, 0xe88a68], [0x7d9a48, 0xd2cf72]];
function beds(s: Stuff) {
  BEDS.forEach((_, i) => { const [x, y, z] = bedAt(i), [deep, pale] = LEAF[i]; s.within(x, y, z, () => {
    const hull = (u: number, v: number): V3 => { const a = u * 2 - 1, b = v * 2 - 1, wide = 0.47 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(a), 2.6)), 0.55), end = Math.pow(Math.abs(a), 3); return [a * 0.76 + (a > 0 ? 0.05 : -0.03) * end, 0.24 + 0.4 * Math.pow(Math.abs(b), 2.3) + (a > 0 ? 0.46 : 0.3) * end * (1 - 0.3 * Math.abs(b)) + 0.02 * Math.sin(a * 16) * Math.abs(b), b * wide * (1 + 0.12 * Math.abs(b))]; };
    s.add(sheet(26, 16, hull), (a, b, c, o) => { const vein = Math.abs(Math.sin((a * 1.3 + Math.abs(c) * 1.4) * 13)); o.set(deep).lerp(K(pale), clamp((b - 0.25) * 1.15, 0, 0.75)).multiplyScalar(vein < 0.16 ? 1.3 : 0.92); if (Math.abs(c) < 0.03) o.set(pale); });
    const rim = (g: number): V3[] => Array.from({ length: 15 }, (_, j) => hull(j / 14, g > 0 ? 1 : 0)); for (const g of [1, -1]) s.add(taper(rim(g), () => 0.026, 20, 5), pale);
    // The stalk curls over the pillow and carries a seed for a night-light; the tip curls over the feet.
    const top = hull(1, 0.5), foot = hull(0, 0.5); s.add(taper([[0.3, 0.25, 0], [0.7, 0.42, 0], top, [0.88, 1.12, 0], [0.76, 1.32, 0], [0.56, 1.3, 0.02], [0.54, 1.16, 0.03]], u => 0.045 - 0.022 * u, 26, 6), C(deep).lerp(K(0x7a4a34), 0.5), WOOD_Y); s.add(at(new THREE.SphereGeometry(1, 12, 9), 0.54, 1.07, 0.03, 0.062, 0.08, 0.062), 0xffc46a, PLAIN, 1.5); s.add(at(new THREE.ConeGeometry(0.075, 0.06, 7), 0.54, 1.155, 0.03), deep);
    s.add(taper([foot, [foot[0] - 0.05, foot[1] + 0.12, 0], [foot[0] + 0.03, foot[1] + 0.2, 0], [foot[0] + 0.1, foot[1] + 0.14, 0]], u => 0.04 - 0.03 * u, 12, 5), pale);
    for (const g of [-0.42, 0.44]) for (const q of [1, -1]) s.add(taper([[g, 0.3, 0.12 * q], [g * 1.12, 0.16, 0.3 * q], [g * 1.25, 0, 0.36 * q]], u => 0.045 - 0.012 * u, 8, 6), 0x7a4a38, WOOD_Y);
    s.add(at(new THREE.SphereGeometry(1, 14, 8), 0, 0.46, 0, 0.6, 0.13, 0.27), (_a, b, _c, o) => o.set(0xf6e6cc).multiplyScalar(0.7 + clamp(b - 0.3, 0, 0.3)), WOOL); s.add(at(new THREE.SphereGeometry(1, 18, 8), 0.43, 0.61, 0, 0.21, 0.09, 0.25, 0, 0, 0.35), (a, b, c, o) => { o.set(0xfff4e2); if (Math.abs(Math.sin(a * 24 + c * 9)) < 0.16) o.set(QUILTS[i]).lerp(K(0xffffff), 0.25); o.multiplyScalar(0.85 + (b - 0.5) * 0.6); });
    // A bedside mat.
    s.add(sheet(20, 4, (u, v) => [Math.cos(u * 6.283) * v * 0.62, 0.015 + 0.012 * Math.sin(v * 3), 0.62 + Math.sin(u * 6.283) * v * 0.26], true), (a, _b, c, o) => o.set(Math.sin(Math.hypot(a, (c - 0.62) * 2.4) * 22) > 0 ? QUILTS[i] : 0xf0dcb4), WOOL);
  }, 0, BEDSIZE[i]); });
}
/** Where the five wait in the cold, each on something of its own. `y`: how high the seat is. */
export const SEATS = COLD.map((c, i) => ({ x: c.x, y: [0.52, 0.55, 0.45, 0.55, 0.28][i], z: -0.95 }));
function seats(s: Stuff) {
  const [a, b, c, d, e] = SEATS, z = a.z;
  s.add(at(new THREE.CylinderGeometry(0.34, 0.31, 0.1, 18), a.x, 0.39, z), 0xc4824c, WOOD_X); for (let i = 0; i < 3; i++) { const g = i * 2.094 + 0.5; s.add(taper([[a.x + Math.cos(g) * 0.2, 0.38, z + Math.sin(g) * 0.2], [a.x + Math.cos(g) * 0.33, 0, z + Math.sin(g) * 0.33]], () => 0.045, 4, 6), 0x8a5238, WOOD_Y); } s.add(at(new THREE.SphereGeometry(1, 18, 10), a.x, 0.47, z, 0.33, 0.08, 0.31), QUILTS[3], WOOL);
  [[0.78, 0.13, 0.56, 0x3f7f92, 0.12], [0.7, 0.15, 0.52, 0xb0483e, -0.18], [0.74, 0.12, 0.5, 0xdba63a, 0.2], [0.6, 0.14, 0.46, 0x5c7a52, -0.05]].reduce((y, [w, h, l, q, r]) => { book(s, b.x, y, z, w, h, l, q, r); return y + h; }, 0);
  s.add(at(new THREE.SphereGeometry(1, 24, 14), c.x, 0.22, z, 0.44, 0.24, 0.42), (x, _y, zz, o) => o.set(Math.floor((Math.atan2(zz - z, x - c.x) / 6.2832 + 0.5) * 12) % 2 ? 0xc85a4e : 0xf0dcb4), WOOL); s.add(at(new THREE.SphereGeometry(0.05, 8, 6), c.x, 0.46, z, 1, 0.6, 1), 0xdba63a);
  s.add(at(new THREE.CylinderGeometry(0.33, 0.37, 0.54, 16, 3), d.x, 0.27, z), (_x, y, _z, o) => o.set(y > 0.53 ? 0xe0b076 : 0x9a6a5a), BARK); s.add(new THREE.CircleGeometry(0.31, 20).rotateX(-1.5708).translate(d.x, 0.545, z), (x, _y, zz, o) => o.set(Math.sin(Math.hypot(x - d.x, zz - z) * 60) > 0 ? 0xe8bc82 : 0xc98f58));
  // A thimble, upside down, for the smallest.
  s.add(at(new THREE.LatheGeometry([[0, 0.28], [0.15, 0.275], [0.19, 0.24], [0.235, 0.05], [0.26, 0.04], [0.26, 0], [0.24, 0]].map(([p, q]) => new THREE.Vector2(p, q)), 20), e.x, 0, z), (x, y, zz, o) => o.set(0xe8c070).multiplyScalar(y > 0.07 && Math.sin(y * 90) * Math.sin(Math.atan2(zz - z, x - e.x) * 14) > 0.35 ? 0.6 : 1), PLAIN, -0.75);
}
/** Pot-bellied, tiled, and cold when he comes in. Its door faces the room. */
function stove(s: Stuff) {
  const x = 11.05, z = -4.15, tile = C(0x2f8a88), deep = C(0x1a5560), iron = 0x3a2e40;
  s.add(at(new THREE.CylinderGeometry(1.5, 1.55, 0.1, 28), x, 0.05, z + 0.2), 0x7a6070, PITH);
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; s.add(taper([[x + Math.cos(a) * 0.6, 0.5, z + Math.sin(a) * 0.6], [x + Math.cos(a) * 0.86, 0.3, z + Math.sin(a) * 0.86], [x + Math.cos(a) * 0.9, 0.08, z + Math.sin(a) * 0.9]], u => 0.1 - 0.03 * u, 8, 7), 0xd9a04c, PLAIN, -0.9); }
  s.add(at(new THREE.LatheGeometry([[0, 0.36], [0.72, 0.38], [0.86, 0.48], [1.04, 0.8], [1.08, 1.15], [1.0, 1.5], [0.82, 1.76], [0.7, 1.84]].map(([a, b]) => new THREE.Vector2(a, b)), 32), x, 0, z), (_x, y, _z, o) => o.copy(deep).lerp(tile, clamp(y / 1.3, 0, 1)), TILE);
  for (const [y, r] of [[0.42, 0.8], [1.8, 0.78]]) s.add(at(new THREE.TorusGeometry(r, 0.06, 7, 36), x, y, z, 1, 1, 1, Math.PI / 2), 0xd9a04c, PLAIN, -0.95);
  s.add(at(new THREE.LatheGeometry([[0.72, 1.84], [0.94, 1.9], [0.94, 1.98], [0.5, 2.06], [0.27, 2.12], [0.24, 2.2]].map(([a, b]) => new THREE.Vector2(a, b)), 32), x, 0, z), iron, PLAIN, -0.35);
  // Mouth of the fire: its glass glows with the stove.
  const m = z + 1.02; s.add(at(new THREE.TorusGeometry(0.42, 0.075, 8, 30), x, 1.04, m + 0.02, 1.1, 1, 1), 0xd9a04c, PLAIN, -0.95); s.add(new THREE.CircleGeometry(0.45, 26).scale(1.08, 1, 1).translate(x, 1.04, m), 0x2a1620);
  for (let i = -2; i <= 2; i++) s.add(at(new THREE.CylinderGeometry(0.018, 0.018, 0.8 - Math.abs(i) * 0.13, 5), x + i * 0.15, 1.04, m + 0.12), 0x4a3038, PLAIN, -0.5); s.add(at(new THREE.CylinderGeometry(0.02, 0.02, 0.86, 5), x, 1.04, m + 0.13, 1, 1, 1, 0, 0, 1.571), 0x4a3038, PLAIN, -0.5);
  s.add(rbox(x, 0.44, m - 0.06, 0.7, 0.12, 0.3, 0.03), 0xd9a04c, PLAIN, -0.9);
  // The pipe wanders up and out through the wall.
  const pipe: V3[] = [[x + 0.28, 2.1, z - 0.1], [x + 0.28, 3.4, z - 0.1], [x + 0.28, 4.7, z - 0.1], [x + 0.5, 5.35, z - 0.15], [x + 1.25, 5.65, z - 0.3], [x + 1.6, 6.3, z - 0.4], [x + 1.62, 7.4, z - 0.4], [x + 1.62, 9, z - 0.4]]; s.add(taper(pipe, () => 0.2, 60, 12), (_x, y, _z, o) => o.set(0x4a3a4c).multiplyScalar(0.85 + 0.2 * noise(y * 3)), PLAIN, -0.45); for (const [a, b, c, r] of [[x + 0.28, 3.0, z - 0.1, 0], [x + 0.28, 4.5, z - 0.1, 0], [x + 1.62, 6.8, z - 0.4, 0]]) s.add(at(new THREE.TorusGeometry(0.21, 0.045, 6, 18), a, b, c, 1, 1, 1, 1.571, r), 0xc08a48, PLAIN, -0.9);
  // Kettle.
  s.within(x - 0.4, 2.06, z + 0.28, () => { s.add(at(new THREE.LatheGeometry([[0, 0], [0.28, 0], [0.36, 0.1], [0.36, 0.24], [0.24, 0.4], [0.1, 0.44], [0.05, 0.47], [0.05, 0.52], [0, 0.54]].map(([a, b]) => new THREE.Vector2(a, b)), 22), 0, 0, 0), 0xc4483e); s.add(taper([[-0.3, 0.16, 0], [-0.46, 0.26, 0], [-0.54, 0.42, 0]], u => 0.065 - 0.025 * u, 8, 7), 0xc4483e); s.add(at(new THREE.TorusGeometry(0.25, 0.028, 6, 18, Math.PI), 0, 0.36, 0), 0xe0b050, PLAIN, -0.9); s.add(at(new THREE.SphereGeometry(0.055, 8, 6), 0, 0.56, 0), 0xe0b050, PLAIN, -0.9); }, 0.35);
  // Logs beside it.
  for (const [a, b, c, r] of [[12.75, 0.17, -3.7, 0.17], [13.12, 0.16, -3.75, 0.16], [12.94, 0.44, -3.7, 0.16]]) s.within(a, b, c, () => { s.add(at(new THREE.CylinderGeometry(r, r, 1, 12), 0, 0, 0, 1, 1, 1, Math.PI / 2), 0x6a4440, BARK); s.add(new THREE.CircleGeometry(r * 0.93, 14).translate(0, 0, 0.505), (p, q, _z, o) => o.set(Math.sin(Math.hypot(p, q) * 70) > 0 ? 0xe8bc82 : 0xc08a54)); }, 0.1);
  s.add(taper([[12.55, 0, -3.45], [12.6, 0.62, -3.45]], () => 0.04, 3, 6), 0x7a4a38, WOOD_Y); s.add(taper([[13.33, 0, -3.45], [13.28, 0.62, -3.45]], () => 0.04, 3, 6), 0x7a4a38, WOOD_Y);
}
/** Curtains, sill and frame. The glass itself is drawn by `glass`. */
function windowFrame(s: Stuff) {
  const { x, y, z, r } = WINDOW, F = z + 0.1; s.add(at(new THREE.TorusGeometry(r + 0.1, 0.17, 9, 56), x, y, F), (a, b, _z, c) => c.copy(honey).lerp(oak, noise(Math.atan2(b - y, a - x) * 3)), WOOD_X); s.add(at(new THREE.TorusGeometry(r - 0.06, 0.06, 6, 50), x, y, F + 0.08), 0xe8b878, WOOD_X);
  s.add(taper([[x, y - r, F], [x + 0.03, y - 0.5, F + 0.04], [x - 0.03, y + 0.6, F + 0.04], [x, y + r, F]], () => 0.062, 14, 7), 0xc98a52, WOOD_Y); s.add(taper([[x - r, y - 0.2, F], [x - 0.5, y - 0.13, F + 0.04], [x + 0.6, y - 0.17, F + 0.04], [x + r, y - 0.12, F]], () => 0.062, 14, 7), 0xc98a52, WOOD_X);
  // A deep sill with a small pot, and a candle stub she left for them.
  s.add(rbox(x, y - r - 0.32, F + 0.22, 3.5, 0.16, 0.8, 0.06), 0xd49a5e, WOOD_X); for (const q of [-1.2, 1.2]) s.add(taper([[x + q, y - r - 0.3, F + 0.4], [x + q, y - r - 0.62, F + 0.24], [x + q, y - r - 0.85, F + 0.02]], u => 0.09 - 0.04 * u, 8, 7), 0xb0703f, WOOD_Y);
  const sy = y - r - 0.16; s.add(at(new THREE.LatheGeometry([[0, 0], [0.17, 0], [0.24, 0.3], [0.27, 0.3], [0.27, 0.37], [0.22, 0.37], [0.2, 0.32], [0, 0.32]].map(([a, b]) => new THREE.Vector2(a, b)), 18), x - 1.15, sy, F + 0.3), 0xc8604a); const R = rng(12); for (let i = 0; i < 11; i++) { const a = i * 2.4, l = 0.3 + R() * 0.3; s.within(x - 1.15, sy + 0.33, F + 0.3, () => s.add(sheet(3, 5, (u, v) => { const w = 0.09 * Math.sin(v * 3.1) * (u * 2 - 1); return [w, v * l * (1 - 0.35 * v), v * v * l * 0.6 + Math.abs(w) * 0.4]; }), (_x, b, _z, c) => c.set(0x5fa070).lerp(K(0xc8dc90), b * 1.6)), a, 1, 0); }
  s.add(at(new THREE.CylinderGeometry(0.2, 0.15, 0.05, 16), x + 1.1, sy + 0.03, F + 0.32), 0xe0b050, PLAIN, -0.9); s.add(at(new THREE.CylinderGeometry(0.075, 0.085, 0.24, 12), x + 1.1, sy + 0.17, F + 0.32), 0xf8ead0, PLAIN, 0.15); s.add(at(new THREE.SphereGeometry(1, 10, 8), x + 1.1, sy + 0.38, F + 0.32, 0.045, 0.09, 0.045), 0xffb040, PLAIN, 3);
  // Curtains on a twig, tied back, spotted by a small paw.
  s.add(taper([[x - 2.75, y + 2.0, F + 0.3], [x - 1, y + 2.1, F + 0.34], [x + 1, y + 2.06, F + 0.34], [x + 2.75, y + 2.16, F + 0.3]], () => 0.07, 20, 7), 0x8a5238, WOOD_X); for (const q of [-2.78, 2.78]) s.add(at(new THREE.SphereGeometry(0.13, 10, 8), x + q, y + (q < 0 ? 2.0 : 2.16), F + 0.3), 0xe0b050, PLAIN, -0.8);
  for (const g of [-1, 1]) s.add(sheet(40, 16, (u, v) => { const tie = Math.exp(-(((v - 0.62) / 0.16) ** 2)), wide = 1.0 - 0.62 * tie - 0.12 * v, a = x + g * (2.62 - 0.03 * v) - g * wide * u * 1.1; return [a, y + 2.03 - v * 3.75 + 0.05 * Math.sin(u * 9), F + 0.36 + 0.085 * Math.sin(u * 40) * (1 - 0.4 * tie) + 0.16 * tie]; }), (a, b, _z, c) => { c.set(0x2f7f86).lerp(K(0x1f5668), noise(a * 6, b)); if (b < y - 1.5) c.set(0xf0c878); }, DOTS);
  for (const g of [-1, 1]) s.add(at(new THREE.TorusGeometry(0.21, 0.045, 6, 18), x + g * 2.38, y - 0.3, F + 0.5, 1, 0.55, 1, 1.35), 0xf0c060);
}
/** Night behind the glass: a moon, bare twigs, snow falling, and frost ferns that melt back as the room warms. */
export function glass() {
  const o = veil(new THREE.CircleGeometry(WINDOW.r, 48).translate(WINDOW.x, WINDOW.y, WINDOW.z + 0.06), /* glsl */ `
    float twig(vec2 p, vec2 a, vec2 b, float w){ vec2 q = p - a, d = b - a; float h = clamp(dot(q, d) / dot(d, d), 0.0, 1.0); return smoothstep(w, w * 0.4, length(q - d * h) + 0.02 * h); }
    float fern(vec2 p){ float r = length(p), a = atan(p.y, p.x), s = 0.0; for (int i = 0; i < 3; i++) { float n = 9.0 + float(i) * 8.0, c = (fract(a / 6.2832 * n + 0.3 * float(i)) - 0.5) / n * 6.2832 * r, l = 1.0 - r; float stem = smoothstep(0.018, 0.0, abs(c + 0.03 * sin(r * 14.0 + float(i)))); float barb = smoothstep(0.35, 0.0, abs(fract((l - abs(c) * 0.9) * 26.0) - 0.5)) * smoothstep(0.13, 0.02, abs(c)); s = max(s, max(stem, barb * 0.75)); } return s; }
    void main(){ vec2 p = (vU - 0.5) * 2.0; float r = length(p);
      vec3 c = mix(vec3(0.44, 0.27, 0.52), vec3(0.05, 0.07, 0.29), smoothstep(-0.9, 0.35, p.y)); c = mix(c, vec3(0.80, 0.44, 0.50), smoothstep(-0.35, -0.95, p.y) * 0.6);
      vec2 m = p - vec2(0.30, 0.38); float d = length(m); c += vec3(0.42, 0.5, 1.0) * exp(-d * 3.6) * 0.45; c = mix(c, vec3(1.25, 1.18, 1.0) * (0.86 + 0.14 * vn(m * 9.0)), smoothstep(0.215, 0.195, d));
      vec2 st = p * 9.0; c += step(0.93, h21(floor(st))) * smoothstep(0.12, 0.0, length(fract(st) - 0.5)) * step(0.25, d);
      float w = 0.0; w = max(w, twig(p, vec2(-1.1, -0.55), vec2(-0.25, -0.12), 0.055)); w = max(w, twig(p, vec2(-0.6, -0.30), vec2(-0.35, 0.28), 0.035)); w = max(w, twig(p, vec2(-0.25, -0.12), vec2(0.35, -0.02), 0.035)); w = max(w, twig(p, vec2(-0.05, -0.09), vec2(0.10, -0.42), 0.028)); w = max(w, twig(p, vec2(-0.47, 0.0), vec2(-0.72, 0.30), 0.026)); c = mix(c, vec3(0.13, 0.08, 0.22), w); 
      for (int i = 0; i < 2; i++) { float k = float(i); vec2 q = p * (6.0 + 3.0 * k); q.y += uTime * (0.55 + 0.25 * k); q.x += 0.3 * sin(uTime * 0.6 + floor(q.y) * 2.0); vec2 id = floor(q); vec2 f = fract(q) - 0.5 - 0.3 * (vec2(h21(id + k), h21(id + 7.0 + k)) - 0.5); c += vec3(0.75, 0.82, 1.0) * smoothstep(0.13, 0.04, length(f)) * step(0.45, h21(id + 3.0)); }
      float edge = mix(0.46, 0.90, uCosy) + 0.12 * (vn(p * 5.0) - 0.5), ice = smoothstep(edge, edge + 0.32, r); float f = fern(p) * smoothstep(edge - 0.16, edge + 0.1, r); c = mix(c, vec3(0.42, 0.52, 0.86), ice * 0.62); c = mix(c, vec3(0.80, 0.88, 1.0), f * 0.62);
      gl_FragColor = vec4(c * (0.80 + 0.12 * uMoon), 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`, {}, false); (o.material as THREE.ShaderMaterial).transparent = false; (o.material as THREE.ShaderMaterial).depthWrite = true; return o;
}

/** Mother Hush as the children draw her: moon eyes, the lantern in her arms, and all five in a row. */
const portrait = once(() => {
  const c = document.createElement('canvas'); c.width = 320; c.height = 256; const x = c.getContext('2d')!, el = (a: number, b: number, r: number, q: number, col: string, t = 0) => { x.fillStyle = col; x.beginPath(); x.ellipse(a, b, r, q, t, 0, 7); x.fill(); };
  const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#f3dcae'); g.addColorStop(1, '#e4b98a'); x.fillStyle = g; x.fillRect(0, 0, 320, 256); const R = rng(8); for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(120,70,60,${R() * 0.07})`; x.fillRect(R() * 320, R() * 256, 1 + R() * 9, 1.5); }
  x.lineCap = 'round'; const wing = (s: number) => { x.save(); x.translate(160, 118); x.scale(s, 1); x.fillStyle = '#8f7fb4'; x.strokeStyle = '#4a3664'; x.lineWidth = 4; x.beginPath(); x.moveTo(18, 6); x.bezierCurveTo(50, -74, 138, -84, 128, -28); x.bezierCurveTo(124, 8, 84, 14, 60, 18); x.bezierCurveTo(96, 34, 88, 82, 58, 76); x.bezierCurveTo(34, 72, 22, 36, 18, 6); x.fill(); x.stroke(); el(90, -28, 21, 19, '#d9cfe4'); el(90, -28, 14, 13, '#3a2850'); el(94, -31, 8, 8, '#ffe39a'); el(90, -29, 7, 8, '#3a2850'); el(62, 48, 11, 12, '#d9cfe4'); el(62, 48, 6, 7, '#3a2850'); x.restore(); }; wing(1); wing(-1);
  el(160, 150, 44, 48, '#6d5a8c'); for (let i = 0; i < 4; i++) { x.strokeStyle = i % 2 ? '#cfc3da' : '#a695bf'; x.lineWidth = 8; x.beginPath(); x.arc(160, 116 + i * 14, 36 - Math.abs(i - 1) * 3, 0.5, 2.64); x.stroke(); } el(160, 110, 46, 20, '#ddd3e2'); el(160, 82, 38, 33, '#b8a8cc');
  x.strokeStyle = '#6d5a8c'; x.lineWidth = 4; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(160 + s * 14, 54); x.quadraticCurveTo(160 + s * 26, 18, 160 + s * 62, 26); x.stroke(); for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(160 + s * (22 + i * 7), 38 - i * 3 + (i > 3 ? 4 : 0)); x.lineTo(160 + s * (26 + i * 8), 26 - i * 2.5); x.stroke(); } el(160 + s * 16, 82, 13, 15, '#2a1a3c'); el(160 + s * 16, 82, 9.5, 11, '#ffd27a'); el(160 + s * 16, 83, 6, 7.5, '#2a1a3c'); el(160 + s * 16 - 3, 77, 3, 3, '#ffffff'); }
  x.strokeStyle = '#4a3664'; x.lineWidth = 2.6; x.beginPath(); x.arc(160, 99, 6, 0.3, 2.84); x.stroke(); const lamp = x.createRadialGradient(160, 156, 2, 160, 156, 42); lamp.addColorStop(0, 'rgba(255,214,110,1)'); lamp.addColorStop(0.35, 'rgba(255,190,90,.7)'); lamp.addColorStop(1, 'rgba(255,190,90,0)'); x.fillStyle = lamp; x.fillRect(110, 110, 100, 92); x.strokeStyle = '#8a5a24'; x.lineWidth = 3.4; x.strokeRect(150, 142, 20, 27);
  ['#e5743a', '#3f9d8c', '#dba63a', '#8670cc', '#d64a68'].forEach((q, i) => { const a = [52, 98, 226, 270, 160][i], r = [20, 18, 21, 18, 12][i], b = 222 - r * 0.4 + (i === 4 ? 10 : 0); el(a, b + r * 0.9, r * 0.8, r * 0.8, q); el(a, b, r, r * 0.86, '#f8e2b4'); for (const s of [-1, 1]) { el(a + s * r * 0.4, b, r * 0.2, r * 0.28, '#2a1a3c'); x.strokeStyle = '#8a5a44'; x.lineWidth = 2; x.beginPath(); x.moveTo(a + s * r * 0.3, b - r * 0.8); x.lineTo(a + s * r * 0.7, b - r * 1.4); x.stroke(); el(a + s * r * 0.62, b + r * 0.34, r * 0.16, r * 0.11, '#f09a80'); } });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
});
function pictures(s: Stuff) {
  const [x, y] = PICTURE; for (const [a, b, w, h] of [[0, 0.86, 2.36, 0.16], [0, -1.02, 2.36, 0.16], [-1.1, -0.9, 0.16, 1.8], [1.1, -0.9, 0.16, 1.8]]) s.within(x, y, PICTURE[2], () => s.add(rbox(a, b, 0.02, w, h, 0.14, 0.05), 0xd9a050, WOOD_X), PICTURE[3], 1, 0.03);
  // Five notches on a rib: how tall everybody is. The last one is very low.
  const px = 13.55, pz = wallZ(px, 2.5) + 0.12; s.add(rbox(px, 1.05, pz, 0.32, 2.3, 0.08, 0.04), 0xe8c890, WOOD_Y); [2.05, 2.25, 1.75, 1.6, 0.8].forEach((h, i) => { s.add(rbox(px + 0.03, 1.05 + h, pz + 0.05, 0.3, 0.05, 0.03, 0.01, 1), QUILTS[i]); s.add(at(new THREE.SphereGeometry(0.055, 8, 6), px + 0.24, 1.075 + h, pz + 0.06), QUILTS[i]); });
}
export const PICTURE: [number, number, number, number] = [2.55, 5.35, wallZ(2.55, 5.35) + 0.42, 0.5];
export function painting() { const o = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.75).translate(0, 0, 0.04), nookPlain(portrait())); o.position.set(...(PICTURE.slice(0, 3) as V3)); o.rotation.set(0, PICTURE[3], 0.03, 'XYZ'); return o; }
const nookPlain = (map: THREE.Texture) => new THREE.MeshStandardMaterial({ map, roughness: 0.95, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.16 });

/** Things that hang: socks on a line, a garland of paper leaves, bunches of dried flowers. */
function hanging(s: Stuff) {
  const line = (a: V3, b: V3, sag: number) => (u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u], rope = (f: (u: number) => V3, r = 0.02) => s.add(taper(Array.from({ length: 13 }, (_, i) => f(i / 12)), () => r, 40, 5), 0xe8d0a0);
  // Four socks each would never fit: one each, largest to smallest.
  const w = line([11.55, 4.35, -4.05], [15.7, 4.75, -4.75], 0.42); rope(w); QUILTS.forEach((q, i) => { const p = w(0.16 + i * 0.165), k = [1.05, 1, 1, 0.92, 0.6][i]; s.within(p[0], p[1], p[2] + 0.03, () => { const pts: V3[] = [[0, 0, 0], [0, -0.28, 0], [0.01, -0.44, 0], [0.13, -0.55, 0], [0.28, -0.56, 0]]; s.add(at(taper(pts, u => 0.105 + 0.02 * Math.sin(u * 9) - (u > 0.94 ? 0.05 : 0), 18, 9), 0, 0, 0, 1, 1, 0.6), (a, b, _z, c) => { c.set(q); if (Math.abs(((b * 9) % 1) + 0.5) < 0.24 && a < 0.12) c.lerp(K(0xfff0d8), 0.75); if (a > 0.2) c.set(0xf6e6cc); }, WOOL); s.add(at(new THREE.SphereGeometry(1, 10, 8), 0.29, -0.56, 0, 0.1, 0.1, 0.065), 0xf6e6cc, WOOL); s.add(rbox(0, -0.06, 0, 0.25, 0.1, 0.16, 0.045), 0xf6e6cc, WOOL); s.add(rbox(0, 0.0, 0.03, 0.05, 0.15, 0.05, 0.015, 1), 0xb0703f); }, 0.1, k, 0.05 * Math.sin(i * 2.3)); });
  const g = line([1.7, 7.35, -2.6], [13.2, 8.25, -3.6], 0.75), R = rng(3), hue = [0xe5743a, 0xf0c060, 0x4a9a8a, 0xd64a68, 0xf6e0b8, 0x8670cc]; rope(g, 0.022); for (let i = 1; i < 23; i++) { const p = g(i / 23), l = 0.36 + 0.12 * R(); s.within(p[0], p[1], p[2], () => s.add(sheet(4, 7, (u, v) => { const a = (u * 2 - 1) * 0.15 * Math.pow(Math.sin(Math.min(1, v * 1.02) * 3.14), 0.8); return [a, -v * l, Math.abs(a) * 0.55 + 0.05 * Math.sin(v * 3)]; }), (a, b, _z, c) => { c.set(hue[i % hue.length]); if (Math.abs(a) < 0.012 || Math.abs(Math.sin((b * 1 + Math.abs(a)) * 30)) < 0.12) c.multiplyScalar(0.7); }), R() * 1.2 - 0.6, 1, R() * 0.5 - 0.25); }
  for (const [x, y, q] of [[19.35, 7.4, 0xd6708a], [20.3, 6.9, 0xe0a83a]] as const) { const z = -2.6, S = rng(x); s.add(taper([[x, y + 1.6, z], [x, y, z]], () => 0.018, 3, 4), 0xe8d0a0); for (let i = 0; i < 15; i++) { const a = i * 2.4, d = 0.1 + 0.26 * S(), l = 0.55 + S() * 0.3, e: V3 = [x + Math.cos(a) * d, y - l, z + Math.sin(a) * d]; s.add(taper([[x, y + 0.12, z], [x + Math.cos(a) * d * 0.25, y - 0.2, z + Math.sin(a) * d * 0.25], e], () => 0.012, 5, 4), 0x8a8a52); s.add(at(new THREE.IcosahedronGeometry(0.075 + 0.03 * S(), 0), ...e), i % 4 ? q : 0xf6e0b8); } s.add(at(new THREE.TorusGeometry(0.06, 0.03, 6, 12), x, y - 0.03, z, 1, 1, 1, 1.57), 0xd64a68); }
}
/** Gold paper stars she stuck to the ceiling, so that nobody is afraid of the dark; and a shelf over the beds. */
function high(s: Stuff) {
  const R = rng(14), n = new THREE.Vector3(), q = new THREE.Quaternion(), m = new THREE.Matrix4(), Z = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i < 34; i++) { const u = 0.1 + 0.8 * R(), y = 6.75 + 2.35 * Math.pow(R(), 0.8), p = onWall(u, y, 0.05), a = onWall(u + 0.01, y, 0.05), b = onWall(u, y + 0.05, 0.05); n.set(a[0] - p[0], a[1] - p[1], a[2] - p[2]).cross(new THREE.Vector3(b[0] - p[0], b[1] - p[1], b[2] - p[2])).normalize(); if (n.z < 0) n.negate(); q.setFromUnitVectors(Z, n); const k = 0.09 + 0.09 * R(), g = new THREE.CircleGeometry(k, 10), e = g.attributes.position; for (let j = 1; j < e.count; j++) if (j % 2) { e.setX(j, e.getX(j) * 0.44); e.setY(j, e.getY(j) * 0.44); } g.rotateZ(R() * 3); m.compose(new THREE.Vector3(...p), q, new THREE.Vector3(1, 1, 1)); s.add(g.applyMatrix4(m), 0xf0bc58, PLAIN, 0.5); }
  const x = 17.75, y = 4.75, z = wallZ(x, y) + 0.42; s.add(rbox(x, y, z, 3.1, 0.11, 0.62, 0.04), 0xc98a52, WOOD_X); for (const g of [-1.15, 1.15]) s.add(taper([[x + g, y, z + 0.2], [x + g, y - 0.3, z], [x + g, y - 0.55, z - 0.2]], u => 0.07 - 0.03 * u, 6, 6), 0x8a5238, WOOD_Y);
  [[0.12, 0.62, 0x3f7f92], [0.1, 0.54, 0xdba63a], [0.14, 0.68, 0xb0483e], [0.1, 0.5, 0x6a5a9c]].reduce((a, [w, h, c]) => { s.add(rbox(a + w / 2, y + 0.11, z, w, h, 0.4, 0.02), c); s.add(rbox(a + w / 2, y + 0.11 + h * 0.7, z + 0.006, w + 0.004, 0.035, 0.4, 0.003), 0xf3d58a); return a + w + 0.015; }, x - 1.4);
  jar(s, x - 0.55, y + 0.11, z, 0.46, 0xe8962e, 0.16); s.add(at(new THREE.SphereGeometry(0.1, 10, 8), x - 0.55, y + 0.3, z + 0.08), 0xffb850, PLAIN, 1); jar(s, x - 0.14, y + 0.11, z + 0.04, 0.34, 0xb0483e, 0.14);
  s.add(at(new THREE.LatheGeometry([[0, 0], [0.15, 0], [0.21, 0.26], [0.24, 0.26], [0.24, 0.32], [0, 0.3]].map(([a, b]) => new THREE.Vector2(a, b)), 14), x + 0.4, y + 0.11, z), 0x3f8580); for (let i = 0; i < 9; i++) s.within(x + 0.4, y + 0.4, z, () => s.add(sheet(2, 4, (u, v) => { const w = 0.07 * Math.sin(v * 3.1) * (u * 2 - 1); return [w, v * 0.42 - 0.5 * v * v * 0.6, v * v * 0.4 + 0.1 * v]; }), 0x6a9a62), i * 2.4);
  for (let i = 0; i < 3; i++) { const a = x + 0.88 + i * 0.27; s.add(at(new THREE.CylinderGeometry(0.1, 0.085, 0.19, 12), a, y + 0.205, z), [0xe5743a, 0xf0dcb4, 0x8670cc][i]); s.add(at(new THREE.TorusGeometry(0.055, 0.016, 5, 10), a + 0.1, y + 0.21, z), [0xe5743a, 0xf0dcb4, 0x8670cc][i]); }
}
/** Small things underfoot, all of them near the wall or behind him. */
function toys(s: Stuff) {
  // A cot-side basket of wool by the chair.
  s.add(at(new THREE.LatheGeometry([[0, 0.02], [0.42, 0.02], [0.52, 0.2], [0.54, 0.44], [0.5, 0.46], [0.46, 0.2]].map(([a, b]) => new THREE.Vector2(a, b)), 26), 1.75, 0, -2.0), (x, y, z, c) => c.set(0xc08a50).multiplyScalar(0.72 + 0.4 * Math.abs(Math.sin(y * 34 + Math.floor(Math.atan2(z + 2.0, x - 1.75) * 8) * 1.57)))); for (const [a, b, c, r, q] of [[1.55, 0.5, -1.85, 0.2, 0xd64a68], [1.98, 0.48, -1.95, 0.19, 0x3f9d8c], [1.75, 0.55, -2.25, 0.22, 0xf0dcb4], [1.78, 0.68, -1.92, 0.15, 0xdba63a]]) yarn(s, a, b, c, r, q);
  s.add(taper([[1.7, 0.7, -1.7], [1.35, 1.25, -1.6]], () => 0.018, 2, 5), 0xe8c890); s.add(at(new THREE.SphereGeometry(0.04, 8, 6), 1.34, 1.27, -1.6), 0xd64a68);
  // Wooden blocks and a paper boat on the boards by the stove.
  for (const [x, y, z, r, q] of [[9.1, 0, -3.3, 0.3, 0xd64a68], [9.42, 0, -3.12, -0.2, 0xdba63a], [9.24, 0.27, -3.22, 0.7, 0x3f9d8c]]) s.within(x, y, z, () => { s.add(rbox(0, 0, 0, 0.27, 0.27, 0.27, 0.035), q, WOOD_X); s.add(new THREE.CircleGeometry(0.07, 5).translate(0, 0.135, 0.139), 0xfff0d0); }, r);
  s.within(4.35, 0.02, -2.6, () => { const p = new THREE.BufferGeometry(); p.setAttribute('position', new THREE.Float32BufferAttribute([-0.42, 0.24, 0, -0.2, 0, 0.12, 0.2, 0, 0.12, -0.42, 0.24, 0, 0.2, 0, 0.12, 0.42, 0.24, 0, -0.42, 0.24, 0, 0.2, 0, -0.12, -0.2, 0, -0.12, -0.42, 0.24, 0, 0.42, 0.24, 0, 0.2, 0, -0.12, -0.2, 0.1, 0.05, 0.2, 0.1, 0.05, 0, 0.42, 0, -0.2, 0.1, -0.05, 0, 0.42, 0, 0.2, 0.1, -0.05], 3)); p.computeVertexNormals(); s.add(p, 0xf6ecd8); }, -0.5);
}
/** Soft dark under everything that stands. */
function footprints() {
  const g: THREE.BufferGeometry[] = [], put = (x: number, y: number, z: number, w: number, d: number) => { const q = new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, y + 0.018, z); g.push(q); };
  BEDS.forEach((_, i) => { const [x, y, z] = bedAt(i); put(x, y + 0.004, z, 1.75 * BEDSIZE[i], 1.15); }); for (const s of SEATS) put(s.x, 0.075, s.z, 1.15, 0.95); put(11.05, 0.09, -4, 2.9, 2.6); put(3.5, 0, -2.7, 3, 2.4); put(1.75, 0, -2, 1.5, 1.3); put(12.95, 0, -3.7, 1.3, 1.5); put(9.27, 0, -3.2, 0.9, 0.8);
  const o = veil(merge(g), 'void main(){ float d = length(vU - 0.5) * 2.0; float a = smoothstep(1.0, 0.15, d); gl_FragColor = vec4(0.045, 0.015, 0.05, a * a * 0.62); }', {}, false); o.renderOrder = -2; return o;
}
export function room() {
  const group = new THREE.Group(), walls = new Stuff(), things = new Stuff(), flat = new Stuff(), mat = nookMat();
  shell(walls); cut(walls); floor(walls); steps(walls); beds(flat); seats(flat); stove(things); windowFrame(flat); pictures(flat); hanging(flat); high(flat); toys(flat);
  const o = walls.mesh(mat, false), t = things.mesh(mat); group.add(o, t, flat.mesh(mat, false), glass(), painting(), footprints()); return group;
}

