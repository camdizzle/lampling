/** What sim-trove.ts hides in a level: tinderboxes and matchboxes, turnkeys, cords, lids, the rooms they lead to, what comes out of a box, and the tucks, who walk about in a paper shell. */
import * as THREE from 'three';
import { shadeGeo } from './actors-shade';
import { halo, lathe, merge, rng, tube } from './art';
import type { Extras, Frame } from './contracts';
import { level } from './level';
import { METAL, clamp01, flame, glowMat, gp, mesh, rough } from './props-kit';
import { Motes } from './props-things';
import { findsOf } from './sim-kit';
import type { State } from './sim';
import { PICTURES, TROVE, TURN, hasPicture, planOf, turned, type Box, type Room } from './sim-trove';

const BRASS = 0xe0a850, D = new THREE.Object3D(), HID = new THREE.Matrix4().makeScale(0, 0, 0), SEE = 30;
const slab = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
/** A flame cut out of brass, on the side towards us. */
const sign = (c: number, glow: number, k = 1) => gp(lathe([[0.001, -0.19], [0.07, -0.175], [0.125, -0.13], [0.155, -0.06], [0.155, 0.01], [0.13, 0.08], [0.09, 0.15], [0.05, 0.22], [0.02, 0.28], [0.001, 0.33]], 24).scale(k, k, 0.35).translate(0, -0.03, 0.47), c, glow);
/** A tin box for a flint and steel, its rims of brass: full it glows round its sign, burnt out it is dark. */
function tinder(full: boolean) {
  const body = full ? 0xb4453a : 0x4a4658, rim = full ? BRASS : 0x6c6676, parts = [gp(slab(0.9, 0.9, 0.9), (x, y, _z, c) => c.set(body).multiplyScalar(0.82 + 0.22 * (y + 0.45) + (Math.abs(x) > 0.44 ? -0.1 : 0)), full ? 0.16 : 0)];
  for (const a of [-1, 1]) for (const b of [-1, 1]) parts.push(gp(slab(0.98, 0.09, 0.09, 0, a * 0.45, b * 0.45), rim, METAL), gp(slab(0.09, 0.98, 0.09, a * 0.45, 0, b * 0.45), rim, METAL), gp(slab(0.09, 0.09, 0.98, a * 0.45, b * 0.45, 0), rim, METAL));
  for (const a of [-1, 1]) for (const b of [-1, 1]) parts.push(gp(new THREE.SphereGeometry(0.055, 8, 6).translate(a * 0.45, b * 0.45, 0.48), full ? 0xffd88a : 0x827c8c, METAL));
  parts.push(gp(new THREE.TorusGeometry(0.28, 0.028, 7, 30).translate(0, 0, 0.455), rim, METAL), sign(full ? 0xffc04a : 0x6a6474, full ? 1.5 : 0)); return merge(parts);
}
/** A matchbox: a drawer of blue paper in a sleeve, with the strip to strike on, and matches looking out. */
function matches() {
  const parts = [gp(slab(0.94, 0.94, 0.8), (_x, y, z, c) => c.set(z > 0.39 ? 0xf3dcae : 0x3f6f9c).multiplyScalar(0.9 + 0.12 * y), 0.1), gp(slab(0.98, 0.15, 0.84, 0, -0.34, 0), 0x7a4a3c), gp(slab(0.98, 0.05, 0.84, 0, 0.42, 0), 0xd9573f, 0.1), gp(slab(0.98, 0.04, 0.84, 0, -0.22, 0), 0xd9573f, 0.1)];
  for (let i = 0; i < 3; i++) { const x = (i - 1) * 0.23; parts.push(gp(new THREE.BoxGeometry(0.05, 0.4, 0.04).translate(x, 0.04, 0.42), 0xc99a62), gp(new THREE.SphereGeometry(0.062, 10, 8).scale(1, 1.3, 0.7).translate(x, 0.27, 0.43), 0xe8503a, 0.5)); } return merge(parts);
}
/** The winding key of a music box, lying on its back: a foot, a stem and two ears. */
function turnkey() {
  const ear = (e: number) => gp(new THREE.TorusGeometry(0.17, 0.055, 8, 24).scale(1.15, 0.85, 1).translate(e * 0.24, 0.5, 0), BRASS, METAL);
  return merge([gp(lathe([[0.001, 0.34], [0.1, 0.34], [0.07, 0.2], [0.07, 0.1], [0.14, 0.06], [0.14, 0]], 18), BRASS, METAL), ear(-1), ear(1), gp(new THREE.SphereGeometry(0.1, 14, 10).translate(0, 0.5, 0), 0x6fd8ff, 1.1)]);
}
const keyFoot = () => merge([gp(lathe([[0.001, 0.12], [0.3, 0.12], [0.36, 0.07], [0.42, 0]], 28), 0x3d6a9a, 0.1), gp(new THREE.TorusGeometry(0.33, 0.03, 7, 30).rotateX(Math.PI / 2).translate(0, 0.11, 0), BRASS, METAL)]);
/** The lid of a cellar: round, of brass and dark wood, a ring on it, and light in the gap. */
const lid = () => merge([gp(lathe([[0.001, 0.07], [0.62, 0.07], [0.66, 0.03], [0.66, 0]], 36), (x, _y, z, c) => c.set(Math.abs(((x + 3) % 0.26) - 0.13) < 0.015 ? 0x3a2430 : z > 0 ? 0x8a5a44 : 0x774a3a), 0.05), gp(new THREE.TorusGeometry(0.66, 0.05, 8, 40).rotateX(Math.PI / 2).translate(0, 0.04, 0), BRASS, METAL), gp(new THREE.TorusGeometry(0.78, 0.018, 6, 40).rotateX(Math.PI / 2).translate(0, 0.02, 0), 0xffc060, 1.5), gp(new THREE.TorusGeometry(0.13, 0.028, 7, 20).rotateX(1.1).translate(0, 0.13, 0.25), BRASS, METAL), ...[-1, 1].map(e => gp(lathe([[0.001, 0.16], [0.05, 0.12], [0.05, 0]], 10).translate(e * 0.82, 0, 0.1), 0xffb050, 1.2))]);
/** A wick for him to keep: a bobbin, its thread alight at the end. */
const wick = () => merge([gp(new THREE.CylinderGeometry(0.24, 0.24, 0.07, 22).translate(0, -0.2, 0), 0xb87a4c), gp(new THREE.CylinderGeometry(0.24, 0.24, 0.07, 22).translate(0, 0.16, 0), 0xb87a4c), gp(new THREE.CylinderGeometry(0.17, 0.17, 0.3, 22), (_x, y, _z, c) => c.set(Math.sin(y * 90) > 0 ? 0x9ff0b0 : 0x5fd08a), 0.55), gp(tube([[0, 0.18, 0], [0.03, 0.3, 0], [-0.02, 0.4, 0]], 0.022, 10, 5), 0xfff0d0, 0.5)]);

const SHELL = { snuffer: [0x8a6ad0, 0xd8c4ff], squint: [0xd88a4a, 0xffe0b0], peep: [0x5a8ad8, 0xc8e0ff], skater: [0x3fa8a0, 0xc0fff0], bolster: [0x5a6ac8, 0xd0d8ff], cup: [0xc86a90, 0xffd8e8], ticker: [0xb8863a, 0xffe8b0] } as Record<string, [number, number]>;
const colours = (i: number): [number, number] => SHELL[level.spawns[i].kind] ?? SHELL.snuffer;
/** On its feet: a domed back, a long nose, and eyes that have seen him. It looks towards +x. */
function walker(i: number) {
  const [dark, light] = colours(i), skin = 0xf0d4b4, r = 0.44, parts: THREE.BufferGeometry[] = [];
  const n = 6; for (let k = 0; k < n; k++) { const a = -0.15 + (k / n) * (Math.PI + 0.1), w = ((Math.PI + 0.1) / n) * 1.3, pts: [number, number][] = []; for (let j = 0; j <= 4; j++) { const q = a + (w * j) / 4; pts.push([Math.cos(q), Math.sin(q)]); }
    const g = new THREE.BufferGeometry(), v: number[] = [], idx: number[] = [], m = 12, lift = 1 + 0.035 * (n - k); pts.forEach(([c, s]) => { for (let j = 0; j <= m; j++) { const b = (j / m) * Math.PI, R = r * lift; v.push(R * 1.12 * c * (0.35 + 0.65 * Math.sin(b)) , 0.16 + R * 1.02 * Math.max(0, s) * Math.sin(b), -R * 0.92 * Math.cos(b)); } });
    for (let u = 0; u < 4; u++) for (let j = 0; j < m; j++) { const o = u * (m + 1) + j; idx.push(o, o + 1, o + m + 1, o + 1, o + m + 2, o + m + 1); } g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((v.length / 3) * 2), 2));
    parts.push(gp(g, (x, y, _z, c) => { const q = (Math.atan2(y - 0.16, x) - a) / w; c.set(q < 0.2 || q > 0.9 ? light : dark).multiplyScalar(0.8 + 0.4 * clamp01(y / 0.6)); }, 0.16)); }
  parts.push(gp(new THREE.SphereGeometry(0.34, 18, 12).scale(1.15, 0.5, 0.95).translate(0, 0.2, 0), skin, 0.05), gp(new THREE.SphereGeometry(0.17, 16, 12).scale(1.25, 0.95, 1).translate(0.5, 0.27, 0), skin, 0.08), gp(new THREE.ConeGeometry(0.085, 0.26, 12).rotateZ(-Math.PI / 2 - 0.25).translate(0.72, 0.22, 0), skin, 0.08), gp(new THREE.SphereGeometry(0.035, 8, 6).translate(0.84, 0.19, 0), 0x4a2430), gp(new THREE.ConeGeometry(0.08, 0.34, 8).rotateZ(Math.PI / 2 - 0.2).translate(-0.58, 0.18, 0), dark));
  for (const e of [-1, 1]) parts.push(gp(new THREE.SphereGeometry(0.055, 12, 8).translate(0.58, 0.35, e * 0.1), 0xfff8e8, 0.5), gp(new THREE.SphereGeometry(0.03, 8, 6).translate(0.622, 0.35, e * 0.115), 0x241428), gp(new THREE.ConeGeometry(0.055, 0.15, 7).rotateX(e * 0.5).translate(0.43, 0.46, e * 0.1), light, 0.1)); return merge(parts);
}
const foot = () => gp(new THREE.SphereGeometry(0.09, 10, 8).scale(1.25, 0.8, 1), 0xc89a78);
/** Rolled up: nothing but shell, and a seam with a nose in it. Rolls about the axle that lies across its way. */
export function tuckBall(i: number): THREE.BufferGeometry {
  const c = colours(i), r = 0.4, parts: THREE.BufferGeometry[] = [], n = 9; for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2, g = new THREE.SphereGeometry(r * (1 + 0.05 * (k % 2)), 4, 14, 0, ((Math.PI * 2) / n) * 1.12).rotateX(Math.PI / 2).rotateZ(a); parts.push(gp(g, (x, y, z, o) => { let q = (Math.atan2(y, x) - a) / ((Math.PI * 2) / n); q -= Math.floor(q); o.set(q < 0.2 || Math.abs(z) > r * 0.86 ? c[1] : c[0]); }, 0.18)); }
  parts.push(gp(new THREE.SphereGeometry(0.13, 12, 8).scale(1, 1, 0.4).translate(0, 0, r * 0.97), 0xf0d4b4, 0.1), gp(new THREE.SphereGeometry(0.035, 8, 6).translate(0.03, -0.02, r * 1.1), 0x4a2430), ...[-1, 1].map(e => gp(tube([[e * 0.06 - 0.03, 0.04, r * 1.08], [e * 0.06, 0.025, r * 1.1], [e * 0.06 + 0.03, 0.04, r * 1.08]], 0.009, 8, 5), 0x4a2430))); return merge(parts);
}
function wing() { const o = new THREE.Shape(); o.moveTo(0, 0); o.bezierCurveTo(-0.1, 0.3, -0.5, 0.55, -0.62, 0.34); o.bezierCurveTo(-0.5, 0.3, -0.52, 0.2, -0.44, 0.18); o.bezierCurveTo(-0.36, 0.14, -0.34, 0.06, -0.26, 0.05); o.bezierCurveTo(-0.16, 0.02, -0.1, 0, 0, 0); return gp(new THREE.ShapeGeometry(o, 10), (x, _y, _z, c) => c.set(0xfff6e4).lerp(new THREE.Color(0xa8b8e8), clamp01(-x * 1.2)), 0.35); }

/** The floors of a room and what is behind them: a loft lies on clouds under the stars, a cellar is a store for lamp oil. */
function roomLook(r: Room, n: number, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group(), rnd = rng(77 + n * 13), loft = r.kind === 'loft', parts: THREE.BufferGeometry[] = [], back: THREE.BufferGeometry[] = [], cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  // What lies behind is one big sheet, so that nothing of the level's own sky is in the picture.
  back.push(gp(new THREE.PlaneGeometry(150, 90, 1, 40).translate(cx, cy, -16), (_x, y, _z, c) => { const k = clamp01((y - r.y + 8) / 30); if (loft) c.set(0xe88a78).lerp(new THREE.Color(0x6a4a9a), clamp01(k * 1.9)).lerp(new THREE.Color(0x18204e), clamp01(k * 1.7 - 0.7)); else c.set(0x1c1228).lerp(new THREE.Color(0x3a2238), clamp01(1 - Math.abs(y - cy) / 12)); }, loft ? 0.75 : 0.4));
  const cloud = (x: number, y: number, z: number, s: number, a: number, b: number, glow: number, into = parts) => { for (let i = 0; i < 4; i++) into.push(gp(new THREE.SphereGeometry(s * (0.55 + 0.4 * rnd()), 14, 10).scale(1.25, 0.8, 0.9).translate(x + (i - 1.5) * s * 0.72, y + s * 0.22 * rnd(), z + (rnd() - 0.5) * s * 0.5), (_x, v, _z, c) => c.set(a).lerp(new THREE.Color(b), clamp01((v - y) / s + 0.45)), glow)); };
  for (const [x, y, w, h, room] of planOf(level).walls) {
    if (room !== n) continue;
    if (loft) { parts.push(gp(rough(new THREE.BoxGeometry(w, 0.34, 2.6, Math.ceil(w * 2), 1, 4).translate(x + w / 2, y + h - 0.17, 0), 0.03, 2, n), (_x, v, _z, c) => c.set(v > y + h - 0.1 ? 0xfff2e0 : 0xd8b8d8), 0.22)); for (let q = 0.5; q < w; q += 1.05) cloud(x + q, y + h - 0.72, 0.1, 0.62, 0xa888c8, 0xfff0e4, 0.2); }
    else { const flat = w > h; parts.push(gp(slab(w, h, 3, x + w / 2, y + h / 2, -0.2), (_x, v, z, c) => c.set(v > y + h - 0.02 ? 0x9a6a58 : z > 1 ? 0x5e3c4c : 0x4a3044), 0.06)); const nx = Math.max(1, Math.round(w)), ny = Math.max(1, Math.round(h)); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) parts.push(gp(slab(w / nx - 0.07, h / ny - 0.07, 0.1, x + ((i + 0.5) * w) / nx, y + ((j + 0.5) * h) / ny, 1.32), new THREE.Color(0x7a5060).multiplyScalar(0.8 + 0.35 * rnd()).getHex(), flat ? 0.07 : 0.04)); }
  }
  if (loft) {
    for (let i = 0; i < 9; i++) cloud(r.x - 8 + i * 6, r.y - 2 - 2 * rnd(), -5 - 5 * rnd(), 1.7 + rnd(), 0x8a6ab8, 0xffc0b0, 0.3, back);
    for (let i = 0; i < 60; i++) back.push(gp(new THREE.OctahedronGeometry(0.05 + 0.07 * rnd()).translate(r.x - 22 + 74 * rnd(), r.y + 5 + 16 * rnd(), -15), 0xfff0c8, 1.5));
    back.push(gp(new THREE.TorusGeometry(2.1, 0.55, 12, 40, 4.1).rotateZ(-2.1).scale(1, 1, 0.3).translate(r.x + 22, r.y + 11, -14), 0xffe6b0, 0.9));
    // Paper lanterns on a string, over the whole length, and a flag where the way back is.
    for (let i = 0; i < 7; i++) { const x = r.x + 1 + i * 4.6, y = r.y + 8.6 - 0.5 * (i % 2), c = [0xff8a5a, 0xffd060, 0x80d8c0, 0xd090ff][i % 4]; parts.push(gp(new THREE.SphereGeometry(0.34, 14, 10).scale(1, 1.15, 1).translate(x, y, -2), c, 0.9), gp(tube([[x - 2.3, y + 1 - 0.5 * ((i + 1) % 2), -2], [x, y + 0.4, -2], [x + 2.3, y + 1 - 0.5 * ((i + 1) % 2), -2]], 0.015, 14, 4), 0xffe8c0, 0.3)); }
  } else {
    for (let i = 0; i < 26; i++) for (let j = 0; j < 9; j++) { const k = 0.7 + 0.5 * rnd(); back.push(gp(slab(1.05, 0.92, 0.2, r.x - 3 + i * 1.1 - (j % 2) * 0.55, r.y + 1.5 + j, -3.2), new THREE.Color(0x553246).multiplyScalar(k).getHex(), 0.1)); }
    for (let i = 0; i < 4; i++) { const x = r.x + 2.6 + i * 4.4; back.push(gp(slab(3, 0.14, 0.9, x, r.y + 4.2, -2.6), 0x8a5a44, 0.08)); for (let k = 0; k < 5; k++) { const c = [0xffb050, 0x70d8c8, 0xff7a6a, 0xc090ff][Math.floor(rnd() * 4)], h = 0.5 + 0.35 * rnd(); back.push(gp(lathe([[0.001, 0], [0.19, 0], [0.21, h * 0.5], [0.08, h * 0.72], [0.08, h], [0.001, h]], 12).translate(x - 1.15 + k * 0.57, r.y + 4.27, -2.55), c, 0.5)); } }
    for (const x of [r.x + 4.8, r.x + 13.6]) back.push(gp(lathe([[0.001, 0], [0.8, 0.05], [0.95, 0.9], [0.8, 1.75], [0.001, 1.8]], 20).translate(x, r.y + 1, -2), (_x, y, _z, c) => c.set(Math.abs(y - r.y - 1.5) < 0.07 || Math.abs(y - r.y - 2.3) < 0.07 ? BRASS : 0x7a4a38), 0.08));
  }
  const a = mesh(merge(parts), mat, false), b = mesh(merge(back), mat, false, false); g.add(a, b); const glow = (x: number, y: number, c: number, s: number) => { const h = halo(c, s, 0.5); h.position.set(x, y, 0.6); g.add(h); };
  if (loft) glow(r.x + r.w - 0.5, r.y + 3.2, 0xffe0a0, 3.4); else { glow(r.x + r.w + 0.4, r.y + 2.2, 0xffc060, 4.4); glow(r.x + 1, r.y + 7.4, 0xffa050, 3); } return g;
}

/** Three pictures on the sides of a paper drum that turns over the last lamp: a mote, a moth and a star. */
function drum() {
  const parts: THREE.BufferGeometry[] = [], r = 0.52, back = [0x3a5a8a, 0x6a4a9a, 0x9a4a4a];
  PICTURES.forEach((_, i) => { const on = (g: THREE.BufferGeometry, c: number, glow: number) => parts.push(gp(g.translate(0, 0, r * 0.58).rotateY((i * Math.PI * 2) / 3), c, glow)), flat = (s: THREE.Shape, z: number) => new THREE.ShapeGeometry(s, 12).translate(0, 0, z), star = (n: number, a: number, b: number) => { const s = new THREE.Shape(); for (let k = 0; k < n * 2; k++) { const q = (k * Math.PI) / n + Math.PI / 2, R = k & 1 ? b : a; s[k ? 'lineTo' : 'moveTo'](Math.cos(q) * R, Math.sin(q) * R); } s.closePath(); return s; };
    on(new THREE.BoxGeometry(r * 1.8, 1.16, 0.03), back[i], 0.35); on(new THREE.BoxGeometry(r * 1.8, 0.05, 0.07).translate(0, 0.57, 0), BRASS, METAL); on(new THREE.BoxGeometry(r * 1.8, 0.05, 0.07).translate(0, -0.57, 0), BRASS, METAL); on(new THREE.BoxGeometry(0.05, 1.16, 0.07).translate(r * 0.9, 0, 0), BRASS, METAL);
    if (i === 0) { on(flat(star(4, 0.38, 0.11), 0.03), 0xffc040, 1.3); on(new THREE.CircleGeometry(0.1, 16).translate(0, 0, 0.04), 0xfffbe0, 1.2); }
    else if (i === 2) { on(flat(star(5, 0.4, 0.17), 0.03), 0xff8a4a, 1.2); on(flat(star(5, 0.22, 0.09), 0.04), 0xffe6a0, 1.2); }
    else { for (const e of [-1, 1]) { on(new THREE.CircleGeometry(0.2, 18).scale(1, 1.15, 1).translate(e * 0.19, 0.1, 0.03), 0xe0c8ff, 1); on(new THREE.CircleGeometry(0.14, 16).translate(e * 0.14, -0.18, 0.032), 0xc0a0f0, 1); on(new THREE.CircleGeometry(0.06, 12).translate(e * 0.2, 0.12, 0.04), 0x6a4ab0, 0.3); } on(new THREE.CircleGeometry(0.07, 14).scale(0.8, 3.2, 1).translate(0, 0, 0.045), 0xfff0d8, 0.9); } });
  parts.push(gp(new THREE.SphereGeometry(0.06, 10, 8).translate(0, 0.72, 0), BRASS, METAL), gp(new THREE.CylinderGeometry(0.02, 0.02, 1.5, 6), BRASS, METAL)); return merge(parts);
}
export function createTroveLook(): Extras & { /** what the level's own drawing should see: who wears a shell is nowhere, and motes that are boxes are gone */ veil(s: State): State } {
  const group = new THREE.Group(), p = planOf(level), mat = glowMat({ life: false }); group.name = 'trove';
  const many = (g: THREE.BufferGeometry, n: number) => { const m = new THREE.InstancedMesh(g, mat, Math.max(1, n)); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; m.count = n; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(m); return m; };
  const T = p.boxes.filter(b => b.kind === 't').length, M = p.boxes.length - T, full = many(tinder(true), T), burnt = many(tinder(false), T), paper = many(matches(), M + (p.keys.length ? level.motes.length + p.motes.length : 0)), bump = p.boxes.map(() => 0);
  const inRooms = p.motes.length ? new Motes(p.motes) : null, asMotes = p.keys.length && M ? new Motes(p.boxes.map(b => ({ x: b.x + 0.5, y: b.y + 0.45 }))) : null, /** a bonus house has no drawing of its own for motes */ lying = level.house && level.motes.length ? new Motes(level.motes) : null; for (const m of [inRooms, asMotes, lying]) if (m) group.add(m.group);
  const keys = p.keys.map(q => { const g = new THREE.Group(), k = mesh(turnkey(), mat), h = halo(0x7fd8ff, 2.2, 0.4); h.position.set(0, 0.45, -0.2); g.add(mesh(keyFoot(), mat), k, h); g.position.set(q.x, q.y, 0); group.add(g); return { g, k, h, down: 0 }; });
  const lids = p.hatches.map(q => { const g = new THREE.Group(), m = mesh(lid(), mat), h = halo(0xffb860, 2.6, 0.35); h.position.y = 0.35; g.add(m, h); g.position.set(q.x, q.y, 0.1); group.add(g); return { g, h }; });
  const cordG = (() => { const parts: THREE.BufferGeometry[] = []; for (let s = 0; s < 2; s++) parts.push(gp(tube(Array.from({ length: 90 }, (_, i) => { const a = i * 0.62 + s * Math.PI; return [0.05 * Math.cos(a), i * 0.14, 0.05 * Math.sin(a)] as [number, number, number]; }), 0.05, 200, 5), s ? 0xffe0a0 : 0xe88a5a, 0.35)); for (let i = 1; i < 12; i++) parts.push(gp(new THREE.SphereGeometry(0.1, 10, 7).scale(1, 0.7, 1).translate(0, i * 1.05, 0), 0xffc860, 0.6)); parts.push(gp(lathe([[0.001, 0.1], [0.09, 0.04], [0.14, -0.3], [0.001, -0.3]], 12), 0xe8604a, 0.4)); return merge(parts); })();
  const cords = p.cords.map(() => { const g = new THREE.Group(), puff: THREE.BufferGeometry[] = []; for (let i = 0; i < 5; i++) puff.push(gp(new THREE.SphereGeometry(0.75 - 0.1 * Math.abs(i - 2), 16, 12).scale(1.2, 0.75, 1).translate((i - 2) * 0.75, 0.1 * (i % 2), 0.2 * (i % 2)), (_x, y, _z, c) => c.set(0xc8a8e0).lerp(new THREE.Color(0xfff4e8), clamp01(y + 0.6)), 0.25)); const rope = mesh(cordG, mat, false), top = mesh(merge(puff), mat, false); g.add(rope, top); g.visible = false; group.add(g); return { g, rope, top }; });
  const rooms = p.rooms.map((r, i) => { const g = roomLook(r, i, mat); g.visible = false; group.add(g); return g; });
  const wickG = wick(), prizes = Array.from({ length: 3 }, () => { const g = new THREE.Group(), w = mesh(wickG, mat, false), fl = flame(0xfff4c0, 0xff9a3a, 1.2), h = halo(0xffd080, 2.6, 0.6), shades = [0, 1].map(i => { const f = findsOf(level)[i], m = new THREE.Group(); if (f) m.add(mesh(shadeGeo(f.shade).translate(0, -0.55, 0), mat, false)); g.add(m); return m; }); h.position.set(0, 0.35, -0.3); g.add(w, fl, h); g.visible = false; group.add(g); return { g, w, fl, h, shades }; });
  const footG = foot(), wingG = wing(), wingM = glowMat({ life: false }, { side: THREE.DoubleSide }), tucks = p.tucks.map(([i, w]) => { const g = new THREE.Group(), turn = new THREE.Group(), feet = [0, 1, 2, 3].map(k => { const f = mesh(footG, mat, false); turn.add(f); f.position.set(k < 2 ? 0.24 : -0.24, 0.07, k % 2 ? 0.2 : -0.2); return f; }), wings = w ? [-1, 1].map(e => { const m = mesh(wingG, wingM, false); m.position.set(0, 0.52, e * 0.2); turn.add(m); return m; }) : []; turn.add(mesh(walker(i), mat)); g.add(turn); group.add(g); return { i, g, turn, feet, wings, yaw: 0, hit: 0, n: 0 }; });
  const turning = hasPicture(level) ? (() => { const g = new THREE.Group(), m = mesh(drum(), mat, false), h = halo(0xffd890, 3.4, 0.35); h.position.z = -0.7; g.add(m, h); g.position.set(level.goal.x, level.goal.y + 4.1, 0); g.scale.setScalar(1.15); group.add(g); return { g, m, h, at: 0, held: -1, done: 0 }; })() : null;
  const centre = (b: Box) => [b.x + 0.5, b.y + 0.5] as const; let wasOver = false, hush = 0;
  return {
    group, reset() { bump.fill(0); if (turning) turning.done = 0; },
    onEvent(e) { if (e.i !== undefined && e.type.startsWith('box')) bump[e.i] = 1; if (e.type === 'tuck-wings' || e.type === 'tuck-wake') { const q = tucks.find(t => t.i === e.i); if (q) q.hit = 1; } },
    veil(s) {
      if (!s.trove || !p.tucks.length && !turned(s)) return s; const out = { ...s }; if (p.tucks.length) { out.enemies = s.enemies.slice(); for (const [i] of p.tucks) out.enemies[i] = { ...s.enemies[i], x: -999, alive: true }; }
      if (turned(s)) out.motes = s.motes.map((m, i) => m || level.motes[i].ice === undefined && Math.abs(level.motes[i].x - s.x) < TROVE.reach); return out;
    },
    update(s: State, f: Frame) {
      const t = s.trove; group.visible = !!t && !(level.gates && s.side); if (!t || !group.visible) return; if (turning) turning.held = t.pic;
      if (turning) { const q = turning; q.g.visible = Math.abs(level.goal.x - f.hx) < SEE + 6 && t.room < 0; if (q.g.visible) { const want = q.held >= 0 ? q.held : Math.floor(s.t / TURN) % 3, d = ((want - q.at) % 3 + 3) % 3; q.at = (q.at + d * (1 - Math.exp(-22 * f.dt))) % 3; if (q.held >= 0) q.done = Math.min(1, q.done + f.dt * 1.5); const u = Math.sin(clamp01(q.done) * Math.PI); q.m.rotation.y = (-q.at * Math.PI * 2) / 3; q.g.position.y = level.goal.y + 4.1 + 0.08 * Math.sin(f.time * 2) + 0.3 * u; q.g.scale.setScalar(1.15 * (1 + 0.5 * u)); (q.h.material as THREE.SpriteMaterial).opacity = 0.35 + 0.5 * u; } }
      const over = turned(s), near = (x: number) => Math.abs(x - f.hx) < SEE, fade = over && t.key < TROVE.warns && Math.sin(t.key * 19) < 0;
      let a = 0, b = 0, c = 0; const set = (m: THREE.InstancedMesh, n: number, x: number, y: number, k = 1, tilt = 0) => { D.position.set(x, y, 0); D.rotation.set(0, 0, tilt); D.scale.setScalar(k); D.updateMatrix(); m.setMatrixAt(n, k ? D.matrix : HID); };
      p.boxes.forEach((q, i) => { bump[i] = Math.max(0, bump[i] - f.dt * 5); const [x, y] = centre(q); if (!near(x) || q.room !== t.room) return; const up = 0.32 * Math.sin(bump[i] * Math.PI), unseen = q.dim && t.left[i] === (q.holds === 'ten' ? TROVE.ten : 1); if (unseen || q.holds === 'cord' && t.left[i] <= 0) return;
        if (q.kind === 't') { if (t.left[i] > 0) set(full, a++, x, y + up); else set(burnt, b++, x, y + up); } else if (t.left[i] > 0 && !over) set(paper, c++, x, y + up); });
      if (over && !fade) { const put = (x: number, y: number) => { if (near(x) && c < paper.instanceMatrix.count) set(paper, c++, x, y, 1, 0); }; if (t.room < 0) level.motes.forEach((m, i) => { if (!s.motes[i] && m.ice === undefined) put(m.x, m.y); }); p.motes.forEach((m, i) => { if (!t.got[i] && m.room === t.room) put(m.x, m.y); }); }
      for (const [m, n] of [[full, a], [burnt, b], [paper, c]] as const) { m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; }
      if (inRooms) { inRooms.group.visible = t.room >= 0 && !over; if (inRooms.group.visible) inRooms.update(t.got, f.dt, f.time, f.hx); }
      lying?.update(s.motes, f.dt, f.time, f.hx);
      if (asMotes) { if (over !== wasOver) hush = 0.4; hush = Math.max(0, hush - f.dt); asMotes.group.visible = over || hush > 0; if (asMotes.group.visible) asMotes.update(p.boxes.map((q, i) => !(over && !fade && q.kind === 'm' && !q.dim && q.room === t.room && t.left[i] > 0)), f.dt, f.time, f.hx); } wasOver = over;
      keys.forEach((k, i) => { const on = t.keyAt === i && over; k.g.visible = near(p.keys[i].x) && t.room < 0; k.down += ((on ? 1 : 0) - k.down) * (1 - Math.exp(-16 * f.dt)); k.k.position.y = 0.06 - 0.2 * k.down + (on ? 0 : 0.03 * Math.sin(f.time * 2.4)); k.k.rotation.y = on ? -t.key * 3.2 : f.time * 0.8; (k.h.material as THREE.SpriteMaterial).opacity = on ? 0.15 : 0.36 + 0.12 * Math.sin(f.time * 3); });
      lids.forEach((l, i) => { l.g.visible = near(p.hatches[i].x) && t.room < 0; (l.h.material as THREE.SpriteMaterial).opacity = 0.28 + 0.1 * Math.sin(f.time * 2.2) + clamp01(t.dip / TROVE.dip) * 0.5; });
      cords.forEach((o, i) => { const q = p.cords[i], secs = t.cords[i]; o.g.visible = secs > 0 && t.room < 0 && near(q.x); if (!o.g.visible) return; const k = clamp01(secs / 0.45), top = p.boxes[q.box].y + TROVE.tall + 1, down = (1 - k * k * (3 - 2 * k)) * (top - q.y); o.rope.position.set(0, 0.55 + down, 0); o.rope.rotation.z = t.climb === i ? 0.012 * Math.sin(f.time * 9) : 0.01 * Math.sin(f.time * 1.7); o.rope.scale.y = (top - q.y) / 12.4; o.top.position.set(0, top - q.y + 0.35, 0); o.top.scale.setScalar(k); o.g.position.set(q.x, q.y, -0.05); });
      rooms.forEach((g, i) => { g.visible = t.room === i; });
      prizes.forEach((o, i) => { const q = t.prizes[i]; o.g.visible = !!q; if (!q) return; const wk = q.what === 'wick', br = q.what === 'bright', k = Math.min(1, 0.4 + q.t * 3) * (q.t > 26 && Math.sin(q.t * 20) < 0 ? 0.3 : 1); o.g.position.set(q.x, q.y + 0.35 + (q.vy ? 0 : 0.06 * Math.sin(f.time * 3)), 0.2); o.g.scale.setScalar(k); o.w.visible = wk; o.w.rotation.y = f.time * 1.6; o.fl.visible = wk || br; o.fl.scale.setScalar(br ? 1.05 : 0.34); o.fl.position.y = br ? -0.4 : 0.36; o.shades.forEach((m, j) => { m.visible = q.what === `shade${j}`; m.rotation.set(0, f.time * 1.3, q.vy ? 0.35 * Math.sin(q.t * 3.4) : 0); m.scale.setScalar(1.25); }); });
      tucks.forEach((o, n) => { const e = s.enemies[o.i]; o.g.visible = e.alive && near(e.x) && t.room < 0; o.hit = Math.max(0, o.hit - f.dt * 3.5); if (!o.g.visible) return; const want = e.vx > 0 ? 0 : Math.PI; o.yaw += (want - o.yaw) * (1 - Math.exp(-9 * f.dt)); const fly = t.wings[n], go = f.time * 9; o.turn.rotation.y = o.yaw + Math.sin(o.yaw) * 0.001; o.turn.rotation.z = fly ? 0.08 * Math.sin(f.time * 5.2) : 0; const sq = 0.35 * Math.sin(o.hit * Math.PI); o.g.position.set(e.x, e.y, 0.02); o.g.scale.set(1.12 * (1 + sq * 0.5), 1.12 * (1 - sq), 1.12 * (1 + sq * 0.5)); o.feet.forEach((m, k) => { const u = go + (k === 0 || k === 3 ? 0 : Math.PI); m.position.y = 0.07 + 0.07 * Math.max(0, Math.sin(u)); m.position.x = (k < 2 ? 0.24 : -0.24) + 0.07 * Math.cos(u); }); o.wings.forEach((m, k) => { m.visible = fly; m.rotation.x = (k ? 1 : -1) * (0.5 + 0.7 * Math.sin(f.time * 17)); }); });
    },
  };
}
