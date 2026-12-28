/** The room of the Drum House: the inside of a great wooden drum, cut open towards us, and the hill it stands on. */
import * as THREE from 'three';
import { noise, rng } from '../art';
import { C, Heap, PART, TAU, TONES, V, ball, lathe, put, rbox, rod, rope } from './house-drums-kit';

export const MID = 8.2, HIGH = 8.95, /** the ribs divide the wall into so many bays */ RIBS = 11;
const RX = 8.7, BACK = 7.4, FRONT = 2.1, OUT = 0.5;
const OAK = 0x9a5a34, HONEY = 0xc48450, PLUM = 0x6d3c4a, RED = 0xb83a34, CREAM = 0xf2dcb4, BRASS = 0xd9a24a;
/** The front edge of the floor and the wall behind, over x. */
const front = (x: number) => FRONT * Math.sqrt(Math.max(0, 1 - ((x - MID) / (RX + OUT)) ** 2)), behind = (x: number) => -BACK * Math.sqrt(Math.max(0, 1 - ((x - MID) / RX) ** 2));
/** A place on the wall, `t` from 0 at the left to 1 at the right, and the way into the room from there. */
export function onWall(t: number, off = 0) { const a = t * Math.PI, n = V(Math.cos(a) / RX, 0, Math.sin(a) / BACK).normalize(); return { p: V(MID - RX * Math.cos(a) + n.x * off, 0, -BACK * Math.sin(a) + n.z * off), n, turn: Math.atan2(n.x, n.z) }; }
/** Even steps along the wall, from 0 to 1. */
export const STEPS = (() => { const N = 400, at = [0]; let l = 0; for (let i = 1; i <= N; i++) { l += onWall(i / N).p.distanceTo(onWall((i - 1) / N).p); at.push(l); } return (s: number) => { const w = s * l; let i = 1; while (i < N && at[i] < w) i++; return (i - 1 + (w - at[i - 1]) / (at[i] - at[i - 1])) / N; }; })();

/** A strip that runs along the wall. */
const along = (y: number, off: number, n = 60) => Array.from({ length: n + 3 }, (_, i) => { const { p } = onWall(Math.max(0, Math.min(n, i - 1)) / n, off); p.y = y; if (i === 0 || i === n + 2) p.z = 0.95; return p; });
const rim = (y: number, n = 60, out = 0) => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI; return V(MID - (RX + OUT + out) * Math.cos(a), y, (FRONT + out) * Math.sin(a)); });

export function room(h: Heap) {
  const wood = (a: number, b: number, k = 1.4) => { const c0 = C(a), c1 = C(b); return (x: number, y: number, z: number, o: THREE.Color) => o.copy(c0).lerp(c1, noise(x * k, y * k * 0.4, z * k)); };
  { // The wall, stave by stave.
    const N = 48, g = new THREE.PlaneGeometry(1, 1, N * 2 + 2, 3), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const u = Math.round(uv.getX(i) * (N * 2 + 2)) - 1, y = uv.getY(i) * HIGH, s = Math.max(0, Math.min(N * 2, u)), q = onWall(STEPS(s / (N * 2))).p; if (u < 0 || u > N * 2) q.z = 0.9; p.setXYZ(i, q.x, y, q.z); uv.setXY(i, u / 2 + 1, y); }
    g.computeVertexNormals(); const lo = C(PLUM), hi = C(0x3a2340); h.add(g, (_x, y, _z, o) => o.copy(lo).lerp(hi, Math.pow(y / HIGH, 1.4)).multiplyScalar(0.62 + 0.38 * Math.min(1, y / 0.7)), { grain: 5 });
  }
  { // The floor, all in one piece: its boards and its rug are drawn by the shader.
    const n = 64, v: number[] = [], ix: number[] = []; for (let i = 0; i <= n; i++) { const x = MID - (RX + OUT) * Math.cos((i / n) * Math.PI), b = x < MID - RX || x > MID + RX ? 0 : behind(x); for (const k of [0, 0.5, 1]) v.push(x, 0, front(x) + (b - front(x)) * k); if (i < n) for (const k of [0, 1]) { const a = i * 3 + k; ix.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); const c = C(0xa9683f), d = C(0x4a2636); h.add(g, (x, _y, z, o) => o.copy(c).lerp(d, z < 0 ? 0.55 * Math.max(0, 1 - (z - behind(x)) / 1.6) : 0), { grain: 6 });
  }
  // Skirting, hoops, and the rope that keeps the great skin tight.
  h.add(rope(along(0.14, 0.02), 0.17, 58, 6), wood(0x7a4634, OAK), { grain: 1 }).add(rope(along(6.95, 0.06), 0.15, 58, 8), RED).add(rope(along(7.17, 0.03), 0.05, 58, 5), BRASS, { k: -1 }).add(rope(along(6.73, 0.03), 0.05, 58, 5), BRASS, { k: -1 }).add(rope(along(8.75, 0.14), 0.24, 58, 8), wood(OAK, HONEY), { grain: 1 });
  h.add(rope(along(8.9, 1.7, 40).slice(1, -1), 0.1, 70, 7), wood(OAK, HONEY), { grain: 1 });
  const zig: THREE.Vector3[] = []; for (let i = 0; i <= 44; i++) { const t = STEPS(i / 44), q = onWall(t, 0.13).p; q.y = i % 2 ? 7.1 : 8.62; zig.push(q); if (i % 2) { const w = onWall(t, 0.1); h.add(new THREE.CapsuleGeometry(0.055, 0.3, 2, 6), HONEY, { grain: 2 }, put(w.p.x, 6.78, w.p.z, 0.25 * w.n.z, 0, -0.25 * w.n.x)); } }
  for (let i = 0; i < 44; i++) h.add(rod(zig[i], zig[i + 1], 0.035, 5), 0xcba478);
  for (let i = 1; i < RIBS; i++) {
    const t = STEPS(i / RIBS), w = onWall(t, 0.08), into = onWall(t, 1.7).p, rib = rbox(0.36, HIGH, 0.34, 0.06), p = rib.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k) / HIGH; p.setX(k, p.getX(k) * (1 - 0.32 * (1 - 4 * y * y))); }
    h.add(rib, wood(OAK, HONEY, 2), { grain: 2 }, put(w.p.x, HIGH / 2, w.p.z, 0, w.turn)); h.add(rbox(0.5, 0.42, 0.46, 0.07), wood(0x8a4e34, OAK), { grain: 2 }, put(w.p.x, 0.2, w.p.z, 0, w.turn));
    // An arm at the top that carries the roof.
    const a = w.p.clone().setY(7.3), b = w.p.clone().lerp(into, 0.3).setY(8.2), c = into.clone().setY(8.78); c.y = 8.86; h.add(rope([a, b, c], 0.13, 10, 7), wood(OAK, HONEY, 2), { grain: 2 }).add(ball(0.16, 9, 7), BRASS, { k: -1 }, put(c.x, c.y - 0.04, c.z));
    for (const y of [2.05, 6.4]) h.add(ball(0.07, 6, 4), BRASS, { k: -1 }, put(w.p.x + w.n.x * 0.19, y, w.p.z + w.n.z * 0.19));
  }
  { // The great skin overhead, with lamplight in it.
    const v = new THREE.RingGeometry(0.001, 1, 56, 4); v.rotateX(Math.PI / 2); v.scale(RX + 0.2, 1, BACK + 0.2); const p = v.attributes.position; for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i) / RX, p.getZ(i) / BACK); p.setY(i, HIGH + 0.25 * (1 - r * r)); if (p.getZ(i) > 0) p.setZ(i, p.getZ(i) * 0.24); p.setX(i, p.getX(i) + MID); }
    v.computeVertexNormals(); const a = C(0xffc98a), b = C(0xc8603e); h.add(v, (x, _y, z, o) => o.copy(a).lerp(b, Math.min(1, Math.hypot((x - MID) / RX, z / BACK))), { grain: 4, id: PART.skin, k: 0.55, w: () => 0 });
  }
  heart(h, wood); windows(h); door(h, wood); outside(h, wood);
}
type Wood = (a: number, b: number, k?: number) => (x: number, y: number, z: number, o: THREE.Color) => void;

/** The heart of the house: a drum as big as a gate in the wall behind. */
export const HEART = { x: MID, y: 4.05, z: -6.95, r: 2.95 };
function heart(h: Heap, wood: Wood) {
  const { x, y, z, r } = HEART, at: [number, number, number] = [x, y, z], face = new THREE.RingGeometry(0.001, r - 0.1, 44, 8), p = face.attributes.position, mid = C(0x1d6a78), edge = C(0x16294f), line = C(0xd9a860); for (let i = 0; i < p.count; i++) p.setZ(i, 0.12);
  // A dark skin, so that he is always seen before it, with a flower painted on it that lights up ring by ring.
  const w = (px: number, py: number) => 1 - Math.min(1, ((px - x) ** 2 + (py - y) ** 2) / (r * r));
  h.add(face, (px, py, _z, o) => { const q = Math.hypot(px - x, py - y) / r; o.copy(mid).lerp(edge, q); }, { id: PART.heart, at, k: 1, grain: 4, w }, put(x, y, z));
  for (const q of [2.62, 2.5]) h.add(new THREE.RingGeometry(q - 0.03, q + 0.02, 72), line, { id: PART.heart, at, k: 1.2, w: () => 0.25 }, put(x, y, z + 0.14));
  const leaf = (l: number, wide: number) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(wide, l * 0.2, wide, l * 0.75, 0, l); s.bezierCurveTo(-wide, l * 0.75, -wide, l * 0.2, 0, 0); return new THREE.ShapeGeometry(s, 10); };
  // Five petals, ten, twenty: one ring for each phrase.
  for (const [n, from, l, wide, ring] of [[5, 0.3, 0.78, 0.36, 0], [10, 0.98, 0.72, 0.29, 1], [20, 1.7, 0.66, 0.24, 2]] as const) for (let i = 0; i < n; i++) { const g = leaf(l, wide), inner = leaf(l * 0.62, wide * 0.5), a = ((i + (ring % 2) * 0.5) / n) * TAU; g.translate(0, from, 0.15 + ring * 0.004); inner.translate(0, from + l * 0.12, 0.17); const c = TONES[(i + ring) % 5]; h.add(g, C(c).lerp(C(0xffffff), 0.06), { id: PART.bloom + ring, at, k: 1, w }, put(x, y, z, 0, 0, a)).add(inner, C(c).lerp(C(0xfff2d0), 0.6), { id: PART.bloom + ring, at, k: 1, w }, put(x, y, z, 0, 0, a)); }
  h.add(new THREE.CircleGeometry(0.26, 24), 0xffe0a0, { id: PART.bloom, at, k: 1, w }, put(x, y, z + 0.17));
  h.add(new THREE.TorusGeometry(r, 0.2, 8, 60), wood(OAK, HONEY), { grain: 3 }, put(x, y, z + 0.05)).add(new THREE.TorusGeometry(r - 0.17, 0.07, 5, 60), RED, {}, put(x, y, z + 0.2)).add(new THREE.TorusGeometry(r + 0.17, 0.05, 5, 60), BRASS, { k: -1 }, put(x, y, z + 0.12));
  for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU; h.add(ball(0.065, 6, 4), BRASS, { k: -1 }, put(x + Math.cos(a) * r, y + Math.sin(a) * r, z + 0.25)); }
}
/** Two round windows. Their panes are drawn by `outlook`, like the mouth of the door. */
const PANES = [1.5, RIBS - 1.5].map(k => { const { p, n, turn } = onWall(STEPS(k / RIBS), 0.05); return { x: p.x, y: 4.75, z: p.z, n, turn, r: 0.78 }; });
function windows(h: Heap) {
  for (const { x, y, z, n, turn, r } of PANES) { h.add(new THREE.TorusGeometry(r, 0.13, 8, 36), OAK, { grain: 3 }, put(x, y, z, 0, turn)); for (const q of [0, Math.PI / 2]) h.add(new THREE.CylinderGeometry(0.035, 0.035, r * 2, 6), OAK, { grain: 2 }, put(x + n.x * 0.04, y, z + n.z * 0.04, 0, turn, q)); }
}
/** The way out, a little arch in the left wall. */
export const DOOR_AT = { x: 0.1, z: -1.25, turn: 0.72 };
function door(h: Heap, wood: Wood) {
  const { x, z, turn } = DOOR_AT, at = (px: number, py: number, pz: number, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().makeRotationY(turn).setPosition(x, 0, z).multiply(put(px, py, pz, rx, ry, rz)), arch = (w: number, y: number) => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.lineTo(-w, y); s.absarc(0, y, w, Math.PI, 0, true); s.lineTo(w, 0); return s; };
  // A thick wooden mouth, and behind it the light of outside.
  const block = arch(0.86, 1.4), hole = new THREE.Path(); hole.moveTo(-0.58, 0); hole.lineTo(-0.58, 1.4); hole.absarc(0, 1.4, 0.58, Math.PI, 0, true); hole.lineTo(0.58, 0); block.holes.push(hole); h.add(new THREE.ExtrudeGeometry(block, { depth: 0.45, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2, curveSegments: 20 }), wood(OAK, HONEY, 2), { grain: 2 }, at(0, 0, -0.35));
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI; h.add(ball(0.06, 6, 4), BRASS, { k: -1 }, at(Math.cos(a) * 0.72, 1.4 + Math.sin(a) * 0.72, 0.16)); } for (const s of [-1, 1]) for (const y of [0.35, 0.85]) h.add(ball(0.06, 6, 4), BRASS, { k: -1 }, at(s * 0.72, y, 0.16));
  [0.66, 0.56, 0.4, 0.3, 0.13].forEach((r, i) => h.add(new THREE.CircleGeometry(r, 30), [0xc9a878, 0x9a3432, 0xd9b888, 0x1f6266, 0xd9a24a][i], { grain: 4 }, put(x + 0.62, 0.008 + i * 0.004, z + 0.8, -Math.PI / 2, 0, 0.5, 1, 0.8, 1)));
}

/** Seen past the edges of the room, and all round it on a tall screen. */
function outside(h: Heap, wood: Wood) {
  // The cut edges of the wall, and the shell below: the house is one great goblet drum.
  for (const s of [-1, 1]) { h.add(rbox(OUT, HIGH + 0.2, 1.1, 0.08), wood(0xd9a066, 0xe8bd86, 2), { grain: 2 }, put(MID + s * (RX + OUT / 2 + 0.12), HIGH / 2, 0.36)); for (const y of [-0.17, 6.95]) h.add(rbox(OUT + 0.1, 0.26, 1.24, 0.06), RED, {}, put(MID + s * (RX + OUT / 2 + 0.08), y, 0.36)); }
  const shell = lathe([[0.66, -10], [0.56, -9.3], [0.43, -8], [0.42, -7], [0.52, -5.6], [0.78, -3.4], [0.97, -2.1], [1.02, -1.45], [1.02, -0.5], [1, -0.02]], 72); shell.scale(RX + OUT, 1, FRONT); shell.computeVertexNormals(); const a = C(0xa05c40), b = C(0x54304c), teal = C(0x1f6a70), gold = C(0xd99a4c); h.add(shell, (x, y, _z, o) => { o.copy(a).lerp(b, Math.min(1, -y / 9)).multiplyScalar(0.86 + 0.28 * noise(Math.round(x * 1.4) * 3.1, 2)); }, { grain: 2 }, put(MID, 0, 0));
  // Painted hoops round the waist and the foot, and a row of small lit windows between them.
  for (const [y, k, c, w] of [[-3.55, 0.775, RED, 0.16], [-3.85, 0.735, BRASS, 0.06], [-6.6, 0.445, RED, 0.16], [-8.45, 0.468, RED, 0.16], [-8.2, 0.45, BRASS, 0.06]] as const) h.add(rope(Array.from({ length: 33 }, (_, i) => { const q = (i / 32) * Math.PI; return V(MID - (RX + OUT) * k * Math.cos(q), y, FRONT * k * Math.sin(q) + 0.02); }), w, 40, 6), c, c === BRASS ? { k: -1 } : {});
  for (let i = 0; i < 9; i++) { const q = ((i + 1) / 10) * Math.PI, k = 0.625, x = MID - (RX + OUT) * k * Math.cos(q), z = FRONT * k * Math.sin(q) + 0.1, big = i % 2 ? 0.26 : 0.36; h.add(new THREE.CircleGeometry(big, 24), 0xffb45c, { k: 0.95 }, put(x, -4.95, z, 0.5)).add(new THREE.TorusGeometry(big, 0.075, 6, 26), i % 2 ? teal : gold, {}, put(x, -4.95, z, 0.5)); }
  for (const q of rim(-0.17, 26, 0.17)) h.add(ball(0.055, 6, 4), BRASS, { k: -1 }, put(q.x, q.y, q.z));
  h.add(rope(rim(-0.17), 0.17, 58, 8), RED).add(rope(rim(-0.02, 60, 0.03), 0.045, 58, 5), BRASS, { k: -1 }).add(rope(rim(-0.36, 60, 0.02), 0.05, 58, 5), BRASS, { k: -1 });
  const n = 32; let was = V(); for (let i = 0; i <= n; i++) { const c = (i / n) * Math.PI, up = i % 2 === 0, k = up ? 1.035 : 0.965, q = V(MID - (RX + OUT) * k * Math.cos(c), up ? -0.4 : -2.5, (FRONT * k + 0.05) * Math.sin(c)); if (i) h.add(rod(was, q, 0.05, 5), CREAM); was = q; if (!up) h.add(new THREE.CapsuleGeometry(0.11, 0.55, 3, 7), HONEY, { grain: 2 }, put(q.x, q.y - 0.1, q.z)); }
  // Above: the hoop and the skin, seen from below on a tall screen.
  const dome = new THREE.SphereGeometry(1, 48, 10, 0, TAU, 0, Math.PI / 2); dome.scale(RX + OUT, 1.5, 3); const glow = C(0xffb870), far = C(0xb0583e); h.add(dome, (_x, y, _z, o) => o.copy(glow).lerp(far, (y - 9.4) / 1.6), { id: PART.skin, k: 0.35, w: () => 0, grain: 4 }, put(MID, 9.35, -1));
  h.add(rope(rim(9.2), 0.34, 58, 9), wood(OAK, HONEY), { grain: 1 }).add(rope(rim(9.62, 60, -0.05), 0.1, 58, 6), RED);
  h.add(rbox(0.22, 1.3, 0.22, 0.04), OAK, { grain: 2 }, put(MID, 11.3, -1)).add(new THREE.ConeGeometry(0.75, 0.6, 9), RED, {}, put(MID, 12.95, -1)).add(lathe([[0.1, 0], [0.44, 0.14], [0.56, 0.45], [0.44, 0.78], [0.1, 0.9]], 16), 0xffc878, { k: 1.4 }, put(MID, 11.85, -1));
  // The hill, a stair of round stones, and more hills in the dusk.
  const R = rng(5), hill = (x: number, y: number, z: number, rx: number, ry: number, c0: number, c1: number) => { const g = new THREE.SphereGeometry(1, 32, 9, 0, TAU, 0, Math.PI / 2); g.scale(rx, ry, rx * 0.5); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + (noise(p.getX(i) * 0.4 + x, p.getZ(i) * 0.4) - 0.5) * 0.7); g.computeVertexNormals(); const a0 = C(c0), a1 = C(c1); h.add(g, (_x, py, _z, o) => o.copy(a0).lerp(a1, Math.max(0, Math.min(1, (py - y) / ry))), { k: 0.35 }, put(x, y, z)); };
  hill(MID, -19, -1, 26, 10.2, 0x163a48, 0x3d8a68); hill(-12, -15, -16, 22, 14, 0x243a5e, 0x3f7480); hill(28, -15, -18, 24, 16.5, 0x243a5e, 0x427a84); hill(6, -15, -30, 46, 18, 0x3a3f74, 0x6a5f98);
  for (let i = 0; i < 18; i++) { const near = i < 8, x = near ? MID + (i % 2 ? 1 : -1) * (4.9 + i * 0.95 + R()) : (i % 2 ? 26 : -12) + (R() - 0.5) * 22, z = near ? -2.4 - R() * 2 : i % 2 ? -13 : -11, mid = near ? MID : i % 2 ? 28 : -12, rr = near ? 26 : i % 2 ? 24 : 22, top = near ? 10.2 : i % 2 ? 16.5 : 14, y = (near ? -19 : -15) + top * Math.sqrt(Math.max(0, 1 - ((x - mid) / rr) ** 2)) - (near ? 0.6 : 1.4), s = near ? 0.8 + R() * 0.7 : 1 + R() * 0.8;
    h.add(new THREE.CylinderGeometry(0.1 * s, 0.17 * s, 1.6 * s, 6), 0x3a2a4c, {}, put(x, y + 0.8 * s, z)); const c = C(i % 3 ? 0x2f6a78 : 0x8a4a78), d = C(i % 3 ? 0x4f9a86 : 0xc8687a); for (let k = 0; k < 3; k++) h.add(new THREE.IcosahedronGeometry((0.75 + R() * 0.35) * s, 1), (_x, py, _z, o) => o.copy(c).lerp(d, Math.max(0, Math.min(1, (py - y - 1.4 * s) / (1.8 * s)))), { k: 0.25 }, put(x + (R() - 0.5) * 1.2 * s, y + (1.7 + R() * 0.9) * s, z + (R() - 0.5) * 0.6)); }
  // Grass and night flowers at the foot, round which the fireflies go.
  for (let i = 0; i < 54; i++) { const x = MID + (R() - 0.5) * 19, z = 2.6 + R() * 5, y = -19 + 10.2 * Math.sqrt(Math.max(0, 1 - ((x - MID) / 26) ** 2 - ((z + 1) / 13) ** 2)) - 0.1, s = 0.5 + R() * 0.7; if (i % 3) for (const a of [-0.35, 0.05, 0.4]) h.add(new THREE.ConeGeometry(0.06 * s, 0.9 * s, 4), 0x4f9f74, { k: 0.12 }, put(x + a * 0.35 * s, y + 0.4 * s, z, 0, 0, -a)); else { h.add(new THREE.CylinderGeometry(0.02, 0.03, 0.7 * s, 4), 0x3c7a60, {}, put(x, y + 0.35 * s, z)); for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU; h.add(ball(0.1 * s, 6, 4), TONES[i % 5], { k: 0.5 }, put(x + Math.cos(a) * 0.12 * s, y + (0.75 + 0.12 * Math.sin(a)) * s, z)); } h.add(ball(0.07 * s, 6, 4), 0xffe6a8, { k: 1 }, put(x, y + 0.75 * s, z + 0.08)); } }
}
/** The sky behind it all: dusk, and morning once the house has given its gift. */
export function sky() {
  const u = { uDay: { value: 0 }, uTime: { value: 0 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(320, 200), new THREE.ShaderMaterial({ uniforms: u, depthWrite: false, fog: false, vertexShader: 'varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `varying vec3 vP; uniform float uDay, uTime; float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main(){ float y = clamp((vP.y + 18.0) / 62.0, 0.0, 1.0); vec3 n = mix(mix(vec3(0.62, 0.24, 0.30), vec3(0.20, 0.14, 0.38), smoothstep(0.05, 0.42, y)), vec3(0.035, 0.055, 0.20), smoothstep(0.35, 0.95, y)), d = mix(mix(vec3(0.92, 0.36, 0.13), vec3(0.62, 0.22, 0.24), smoothstep(0.05, 0.42, y)), vec3(0.11, 0.17, 0.42), smoothstep(0.35, 0.95, y)); vec3 c = mix(n, d, uDay);
        vec2 g = vP.xy * 0.55, i = floor(g); float s = h(i); vec2 q = fract(g) - 0.5 - 0.35 * vec2(h(i + 3.0) - 0.5, h(i + 7.0) - 0.5); c += vec3(1.0, 0.93, 0.8) * step(0.86, s) * smoothstep(0.09, 0.02, length(q)) * smoothstep(0.3, 0.6, y) * (0.7 + 0.3 * sin(uTime * 2.0 + s * 90.0)) * (1.0 - 0.8 * uDay);
        vec2 o = vP.xy - vec2(-2.6, 20.4); float r = length(o); c = mix(c, vec3(1.0, 0.93, 0.78) * (0.92 - 0.10 * step(length(o - vec2(0.6, 0.5)), 0.5) - 0.08 * step(length(o + vec2(0.8, 0.3)), 0.35)), smoothstep(2.05, 1.95, r)); c += vec3(0.34, 0.26, 0.26) * exp(-max(0.0, r - 2.0) * 0.30) * 0.6 * (1.0 - 0.5 * uDay);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); m.position.set(MID, 10, -58); m.renderOrder = -10; m.matrixAutoUpdate = false; m.updateMatrix(); return { mesh: m, u };
}
/** What is seen through the door and the windows: a hill and a few stars, and morning once the house has given its gift. */
export function outlook() {
  const u = { uDay: { value: 0 } }, group = new THREE.Group(), mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: /* glsl */ `varying vec2 vP; uniform float uDay; float star(vec2 p, float r){ return smoothstep(r, r * 0.4, length(vP - p)); }
    void main(){ float y = clamp(vP.y / 2.0, 0.0, 1.0), hill = 0.42 + 0.10 * sin(vP.x * 3.4 + 0.6), s = max(max(star(vec2(0.22, 1.62), 0.04), star(vec2(-0.28, 1.36), 0.045)), max(star(vec2(0.10, 1.14), 0.03), star(vec2(-0.42, 1.02), 0.03)));
      vec3 n = mix(vec3(0.36, 0.20, 0.36), vec3(0.03, 0.07, 0.24), smoothstep(0.15, 0.85, y)) + vec3(1.0, 0.9, 0.7) * s, d = mix(vec3(0.80, 0.27, 0.05), vec3(0.50, 0.30, 0.17), y), c = mix(n, d, uDay);
      c = mix(c, mix(vec3(0.03, 0.09, 0.13), vec3(0.13, 0.16, 0.04), uDay), step(vP.y, hill)); gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const arch = new THREE.Shape(); arch.moveTo(-0.6, 0); arch.lineTo(-0.6, 1.4); arch.absarc(0, 1.4, 0.6, Math.PI, 0, true); arch.lineTo(0.6, 0);
  const way = new THREE.Mesh(new THREE.ShapeGeometry(arch, 20), mat); way.position.set(DOOR_AT.x - 0.28 * Math.sin(DOOR_AT.turn), 0, DOOR_AT.z - 0.28 * Math.cos(DOOR_AT.turn)); way.rotation.y = DOOR_AT.turn; group.add(way);
  const round = new THREE.CircleGeometry(0.78, 36); round.translate(0, 0.98, 0); for (const w of PANES) { const m = new THREE.Mesh(round, mat); m.position.set(w.x, w.y - 0.98, w.z); m.rotation.y = w.turn; group.add(m); }
  return { group, day: u.uDay };
}
