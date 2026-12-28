/** Tallow Keep, the ship that tows the dusk, her ropes, and the bridge that turns. */
import * as THREE from 'three';
import { B, BRIDGE, C, FOOT, Kit, SLOT, TAIL, V, X, Z, ball, base, box, clamp, flat, land, limb, mat, rod, smoothstep, tri, turn, type ColFn } from './kit';
import { FLAME } from './finale';
import { type Bag } from './places';
import { h1 } from '../../scenery-kit';

const BRASS = 0xe0a94a, WIN = 0xffc05c;

/** Towers of dripped wax round an empty brass lamp stand. */
export function buildKeep(b: Bag) {
  const s = 1.08, t = b.t.place('K', s); t.slot = SLOT.keep; const lo = C(0xc98a6a), mid = C(0xf4d6ae), hi = C(0xfff6e2);
  const wax = (y0: number, y1: number): ColFn => (x, y, z, o) => { const u = smoothstep(y, y0, y1); o.copy(lo).lerp(mid, clamp(u * 2, 0, 1)).lerp(hi, clamp(u * 2 - 1, 0, 1)); o.multiplyScalar(0.92 + 0.10 * Math.sin(y * 17 + x * 5 + z * 4)); };
  turn(t, wax(-0.2, 0.3), [[0.001, 0.16], [0.7, 0.15], [0.86, 0.11], [0.98, 0.09], [1.02, 0.04], [1.0, -0.02]], 0, 0, 0.08, 36);
  for (let k = 0; k < 13; k++) { const a = k * 0.483, r = 0.9 + 0.1 * h1(k); t.add(new THREE.SphereGeometry(0.1 + 0.06 * h1(k + 4), 9, 6), wax(-0.1, 0.2), mat(Math.cos(a) * r, 0.05, 0.08 + Math.sin(a) * r, 0, 0, 0, 1.3, 0.55, 1.1)); }
  const tower = (x: number, z: number, r: number, h: number, sd: number, lean: number, lampLit: string | null) => {
    const col = wax(0.05, h), n = 22, sw = Math.sin(lean), P = (y: number) => x - sw * y; turn(t, col, [[r * 1.4, 0], [r * 1.12, 0.06], [r * 1.0, 0.18], [r * 0.96, h * 0.55], [r * 1.0, h - 0.08], [r * 1.07, h - 0.02], [r * 1.05, h + 0.03], [r * 0.92, h + 0.045], [r * 0.76, h + 0.015], [r * 0.6, h - 0.05], [0.001, h - 0.065]], x, 0, z, n, 1, lean);
    for (let k = 0; k < 11; k++) { const a = k * 0.571 + sd, d = 0.10 + h1(k + sd * 7) * h * 0.55, R = r * 1.045, w = (0.045 + 0.03 * h1(k * 3 + sd)) * Math.sqrt(r / 0.3), y0 = h + 0.01, y1 = h - d; const cx = Math.cos(a) * R, cz = Math.sin(a) * R; t.add(new THREE.CapsuleGeometry(w, d, 2, 6), hi, mat((P(y0) + P(y1)) / 2 + cx, (y0 + y1) / 2, z + cz, 0, 0, lean)); t.add(new THREE.SphereGeometry(w * 1.35, 7, 5), hi, mat(P(y1) + cx, y1 - 0.01, z + cz, 0, 0, 0, 1, 1.25, 1)); }
    limb(t, [V(P(h), h - 0.07, z), V(P(h) + 0.01, h + 0.06, z), V(P(h) + 0.05, h + 0.13, z)], 0.018, 0.012, 4, 5, 0x3a2a40, 0); if (lampLit) { b.L.flame(t.world(P(h) + 0.05, h + 0.11, z), 0.11, 0xff9a3c, SLOT.day); b.L.halo(t.world(P(h) + 0.05, h + 0.18, z), 0.55, 0xffa040, 0.7, SLOT.day); }
  };
  tower(0, 0, 0.40, 1.48, 1, 0, null); tower(-0.66, 0.08, 0.21, 0.84, 2, 0.05, 'a'); tower(0.66, 0.04, 0.24, 1.08, 3, -0.045, 'b'); tower(-0.38, 0.40, 0.155, 0.50, 4, 0.02, 'c'); tower(0.44, 0.42, 0.14, 0.42, 5, -0.03, 'd'); tower(-0.36, -0.32, 0.18, 1.24, 6, 0.04, 'e'); tower(0.34, -0.34, 0.16, 1.32, 7, -0.03, 'f');
  // the stand he walked away from, and his flame once he is back
  t.lit(-1, () => { turn(t, BRASS, [[0.17, 0], [0.12, 0.04], [0.055, 0.09], [0.045, 0.2], [0.085, 0.24], [0.045, 0.29], [0.05, 0.36], [0.2, 0.42], [0.31, 0.5], [0.33, 0.56], [0.27, 0.54], [0.001, 0.47]], 0, 1.42, 0, 20); for (let k = 0; k < 7; k++) { const a = k * 0.898 + 0.2, d = V(Math.cos(a), 0, Math.sin(a)), n = V(-d.z, 0, d.x), p = (r: number, y: number, w: number) => V(0, y, 0).addScaledVector(d, r).addScaledVector(n, w), c = C(0xf0bc5a), E: [number, number, number][] = [[0.26, 1.88, 0.07], [0.36, 1.93, 0.135], [0.46, 1.985, 0.135], [0.55, 2.02, 0.08], [0.60, 2.0, 0.0]]; for (let i = 0; i < 4; i++) { const [r0, y0, w0] = E[i], [r1, y1, w1] = E[i + 1], q = c.clone().multiplyScalar(0.82 + 0.10 * i); for (const e of [-1, 1]) { tri(t, p(r0, y0 - 0.03, 0), p(r0, y0, w0 * e), p(r1, y1, w1 * e), q); tri(t, p(r0, y0 - 0.03, 0), p(r1, y1, w1 * e), p(r1, y1 - 0.03, 0), q); } } } });
  b.L.flame(t.world(...FLAME), 0.36, 0xffb04a, SLOT.tallow); b.L.halo(t.world(0, 2.55, 0.2), 2.1, 0xffb450, 0.40, SLOT.tallow);
  // a door between two lanterns, small windows
  t.add(new THREE.CircleGeometry(0.165, 20), 0xc98f3f, mat(0, 0.36, 0.425, 0, 0, 0, 1, 1.45, 1)); t.add(new THREE.CircleGeometry(0.13, 20), 0x2a1a3c, mat(0, 0.35, 0.435, 0, 0, 0, 1, 1.45, 1)); for (const y of [0.72, 0.98, 1.2]) { const x = 0.12 * Math.sin(y * 9); t.add(new THREE.CircleGeometry(0.058, 12), 0xb98058, mat(x, y, 0.40, 0, 0, 0, 1, 1.45, 1)); t.lit(1.4, () => { t.glowSlot = y === 0.98 ? SLOT.one : SLOT.day; t.add(new THREE.CircleGeometry(0.04, 12), y === 0.98 ? 0xffb050 : 0xc88a4c, mat(x, y, 0.408, 0, 0, 0, 1, 1.45, 1)); }); }
  for (const [i, x] of [-0.27, 0.27].entries()) { rod(t, 0x6b4356, V(x, 0.62, 0.42), V(x, 0.62, 0.58), 0.013, 4); rod(t, 0x3a2742, V(x, 0.62, 0.57), V(x, 0.5, 0.57), 0.007, 3); t.glowSlot = SLOT.door + i; t.lit(1.9, () => ball(t, 0xffa84a, 0.07, x, 0.43, 0.57, 1.15, 1)); t.lit(-1, () => t.add(new THREE.ConeGeometry(0.065, 0.05, 8), BRASS, mat(x, 0.52, 0.57))); b.L.halo(t.world(x, 0.43, 0.62), 0.7, 0xffa040, 0.75, SLOT.door + i); }
  t.glowSlot = SLOT.one; t.free();
}

// ------------------------------------------------------------------ the Dusk Hauler
export const SHIP = { x: X(6.42), y: 1.32, z: Z(-1.15), s: 1.0 };
const W = (u: number) => 0.40 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + u * 0.88)), 0.6), LIFT = (u: number) => 0.40 * Math.pow(Math.abs(u - 0.46) * 2, 2.3);
export const HOOKS = [-1.32, -0.95, -0.5, -0.05, 0.4, 0.85, 1.25].map(x => V(x, 0.14 + LIFT(x / 3.1 + 0.5), W(x / 3.1 + 0.5) + 0.02));
/** One sail: the corners it has while it is open and while it is tied up, and the height of its yard. */
export interface Rig { open: [number, number]; tied: [number, number]; y: number }
/** Bow to the west. `set` holds the open sails, `rolled` the same sails tied up. */
export function buildShip(t: Kit, set: Kit, rolled: Kit, halos: (x: number, y: number, z: number, s: number, c: number, p: number) => void): Rig[] {
  const rig: Rig[] = [];
  for (const k of [t, set, rolled]) { k.free(); k.slot = SLOT.awake; k.glowSlot = SLOT.one; } const NX = 30, NY = 9, hullC = [0x5a3f86, 0x4a3478, 0x6a4c94].map(C), P = (i: number, j: number) => { const u = i / NX, a = (j / NY) * Math.PI, w = W(u); return V((u - 0.5) * 3.1, 0.12 + LIFT(u) - Math.sin(a) * (0.54 - 0.16 * Math.abs(u - 0.5)), -Math.cos(a) * w * (1 - 0.22 * Math.sin(a))); };
  for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const q = hullC[(j + Math.floor(h1(Math.floor(i / 5 + (j % 2) * 0.5) + j * 9) * 3)) % 3].clone().multiplyScalar(0.86 + 0.28 * (j % 2)), a = P(i, j), c = P(i + 1, j), d = P(i, j + 1), e = P(i + 1, j + 1), n = c.clone().sub(a).cross(d.clone().sub(a)).normalize(); if (n.dot(V(0, a.y - 0.2, a.z)) < 0) n.negate(); for (const v of [a, d, c, c, d, e]) t.vert(v.x, v.y, v.z, n.x, n.y, n.z, q); }
  t.lit(-1, () => { for (const e of [-1, 1]) { const rail = Array.from({ length: 15 }, (_, i) => { const u = i / 14; return V((u - 0.5) * 3.1, 0.15 + LIFT(u), e * W(u)); }); t.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rail), 34, 0.032, 5), BRASS); t.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rail.map(v => V(v.x * 0.98, v.y - 0.16, v.z * 1.0))), 28, 0.014, 4), 0xc98f3f); } });
  const deck: ColFn = (x, _y, z, o) => o.set(Math.floor(z * 16 + 40) % 2 ? 0x9a7a9c : 0x866a90); for (let i = 1; i < NX - 1; i++) { const u = i / NX, u2 = (i + 1) / NX, q = C(0); for (const [x, y, z] of [[u, 0, -1], [u, 0, 1], [u2, 0, -1], [u2, 0, -1], [u, 0, 1], [u2, 0, 1]]) { const px = (x - 0.5) * 3.1, pz = z * W(x) * 0.94; deck(px, y, pz, q); t.vert(px, 0.13 + LIFT(x) * 0.7, pz, 0, 1, 0, q); } }
  // stern castle with lit windows, bowsprit with a caged lamp, a winch on deck
  box(t, 0x6a4c94, 0.56, 0.40, 0.60, 1.16, 0.42, 0); box(t, 0xd9a24c, 0.64, 0.05, 0.68, 1.16, 0.64, 0); box(t, 0x5a3f86, 0.36, 0.2, 0.46, 1.24, 0.76, 0); box(t, 0xd9a24c, 0.42, 0.04, 0.52, 1.24, 0.88, 0); t.lit(1.7, () => { for (const x of [0.98, 1.16, 1.34]) { box(t, WIN, 0.11, 0.15, 0.02, x, 0.45, 0.305); } box(t, WIN, 0.1, 0.08, 0.02, 1.24, 0.77, 0.235); }); halos(1.16, 0.45, 0.45, 1.0, 0xffa850, 0.6);
  limb(t, [V(-1.35, 0.42, 0), V(-1.8, 0.72, 0), V(-2.12, 0.86, 0)], 0.055, 0.025, 6, 5, 0x9a7a9c, 0); t.lit(-1, () => { t.add(new THREE.ConeGeometry(0.09, 0.07, 8), BRASS, mat(-2.1, 0.80, 0)); t.add(new THREE.CylinderGeometry(0.06, 0.05, 0.03, 8), BRASS, mat(-2.1, 0.60, 0)); }); t.lit(2, () => ball(t, 0xffb050, 0.08, -2.1, 0.69, 0, 1.1, 1)); halos(-2.1, 0.7, 0.05, 0.9, 0xffa040, 0.8);
  t.add(new THREE.CylinderGeometry(0.1, 0.1, 0.32, 10), 0xb8703e, mat(0.42, 0.26, 0.05, 0, Math.PI / 2)); for (const p of HOOKS) t.lit(-1, () => t.add(new THREE.TorusGeometry(0.045, 0.014, 5, 10), BRASS, mat(p.x, p.y, p.z)));
  const dark = C(0x2c2262), light = C(0x8a6cd4), edge = C(0xc8a8ff);
  [[-0.92, 1.55, 0.86], [-0.05, 1.95, 1.04], [0.76, 1.52, 0.80]].forEach(([x, h, w], n) => {
    const o0 = set.tris * 3, r0 = rolled.tris * 3;
    limb(t, [V(x, 0.05, 0), V(x + 0.02, h * 0.6, 0), V(x + 0.04, h + 0.18, 0)], 0.05, 0.026, 5, 6, 0x9a7a9c, 0); for (const y of [h, h * 0.36]) rod(t, 0x9a7a9c, V(x + 0.02 - w * 0.58, y, 0.05), V(x + 0.02 + w * 0.58, y, 0.05), 0.022, 5); t.lit(-1, () => ball(t, BRASS, 0.04, x + 0.04, h + 0.2, 0));
    const N = 14, M = 9, S = (i: number, j: number) => { const a = i / N - 0.5, v = j / M; return V(x + 0.02 + a * w * (1.06 - 0.10 * Math.sin(v * 3.1)) - 0.10 * Math.sin(v * 3.1), h - 0.03 - v * h * 0.62, 0.07 + 0.30 * Math.sin(v * 3.0) * (1 - 2.6 * a * a) + 0.025 * Math.sin(a * 24) * v); };
    const vn = (i: number, j: number) => { const a = S(Math.min(N, i + 1), j).sub(S(Math.max(0, i - 1), j)), c = S(i, Math.min(M, j + 1)).sub(S(i, Math.max(0, j - 1))); return c.cross(a).normalize(); }, col = (i: number, j: number) => { const v = j / M, a = Math.abs(i / N - 0.5) * 2, q = light.clone().lerp(dark, smoothstep(v, 0.0, 0.85)); if (a > 0.86 || v > 0.9) q.lerp(edge, 0.32); if (i % 5 === 0) q.multiplyScalar(0.88); return q; };
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) for (const [p, r] of [[i, j], [i, j + 1], [i + 1, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]]) { const v = S(p, r), m = vn(p, r); set.vert(v.x, v.y, v.z, m.x, m.y, Math.abs(m.z), col(p, r), 0.012 * Math.sin((r / M) * 3.1)); }
    // a snuffed lamp is her mark
    if (n === 1) { const at = (px: number, py: number) => V(x - 0.08 + px, h - 0.03 - h * 0.31 + py, 0.41); for (const [a, c, d] of [[[-0.15, -0.02], [0.15, -0.02], [0, 0.24]], [[-0.1, -0.06], [0.1, -0.06], [0.08, -0.2]], [[-0.1, -0.06], [0.08, -0.2], [-0.08, -0.2]]]) tri(set, at(a[0], a[1]), at(c[0], c[1]), at(d[0], d[1]), C(0xcdb4ff)); }
    { const c = new THREE.CapsuleGeometry(0.075, w * 0.95, 3, 8); rolled.add(c, 0xa88ce8, mat(x + 0.02, h - 0.07, 0.07, 0, 0, Math.PI / 2)); for (const e of [-0.3, 0, 0.3]) rolled.add(new THREE.TorusGeometry(0.082, 0.014, 4, 12), BRASS, mat(x + 0.02 + e * w, h - 0.07, 0.07, Math.PI / 2)); }
    tri(t, V(x + 0.04, h + 0.19, 0), V(x + 0.04, h + 0.05, 0), V(x + 0.36, h + 0.13, 0.05), C(0xf07a9a), [0, 0, 0.05]); rig.push({ open: [o0, set.tris * 3], tied: [r0, rolled.tris * 3], y: h - 0.07 });
  });
  for (const [a, c] of [[V(-2.0, 0.84, 0), V(-0.88, 1.66, 0)], [V(-0.88, 1.68, 0), V(-0.01, 2.1, 0)], [V(-0.01, 2.1, 0), V(0.80, 1.66, 0)], [V(0.80, 1.66, 0), V(1.3, 0.9, 0)]]) rod(t, 0xb8a0c8, a, c, 0.007, 3);
  return rig;
}

// ------------------------------------------------------------------ ropes
const TOWED = ['4', '2', '1', '3', 'N', '5', '6'], TOP: Record<string, number> = { '1': 1.45, '2': 1.0, '3': 1.85, '4': 1.75, N: 2.1, '5': 1.2, '6': 1.85 };
/** Seven tow ropes, bent and swung on the graphics card. `slack` runs from 0 (taut) to 1 (let go). */
export class Ropes {
  mesh: THREE.Mesh; order = TOWED; u = { uFrom: { value: TOWED.map(() => V(0, 0, 0)) }, uTo: { value: TOWED.map(id => { const [c, r] = FOOT[id]; return V(X(c), land(c, r) + TOP[id], Z(r)); }) }, uPull: { value: TOWED.map(() => new THREE.Vector2()) } };
  constructor() {
    const k: number[] = [], N = 26; for (let i = 0; i < 7; i++) { for (let j = 0; j < N; j++) for (const [a, e] of [[0, -1], [0, 1], [1, -1], [1, -1], [0, 1], [1, 1]]) k.push(i, (j + a) / N, e, 0); for (let j = 1; j < 10; j++) for (const [e, d] of [[-1, 1], [1, 1], [0, 2]]) k.push(i, j / 10, e, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((k.length / 4) * 3), 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(k, 4));
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...B, ...this.u }, side: THREE.DoubleSide, transparent: true,
      vertexShader: /* glsl */ `attribute vec4 aK; varying vec3 vC; varying float vA; uniform vec3 uFrom[7], uTo[7]; uniform vec2 uPull[7]; uniform float uTime; vec3 at(int i, float t){ float gone = uPull[i].x, u = t * (1.0 - gone); vec3 a = uFrom[i], b = uTo[i], p = mix(a, b, u); float n = distance(a, b), s = sin(3.1416 * t); p.y -= s * (0.10 + n * 0.045 + gone * 1.6) + gone * u * 1.2; p.x += s * 0.05 * sin(uTime * 0.9 + float(i) * 2.0 + t * 5.0) * (1.0 + gone * 6.0); return p; }
        void main(){ int i = int(aK.x + 0.5); float open = uPull[i].y; vec3 p = at(i, aK.y), q = at(i, min(1.0, aK.y + 0.02)), o = at(i, max(0.0, aK.y - 0.02)); vec4 v = viewMatrix * vec4(p, 1.0), d = viewMatrix * vec4(q - o, 0.0); vec2 n = normalize(vec2(-d.y, d.x)); bool pen = aK.w > 0.5; vC = pen ? vec3(0.34, 0.20, 0.72) : mix(vec3(0.30, 0.26, 0.72), vec3(0.95, 0.78, 1.45), open); // strong at the ship and at its knot, only a breath where it hangs over the roads
          float far = smoothstep(0.10, 0.34, aK.y), knot = smoothstep(0.86, 0.99, aK.y); vA = mix(0.30, 0.95, open) * mix(1.0, 0.13, far * (1.0 - knot)); if (pen) vA *= 1.0 - smoothstep(0.24, 0.36, aK.y);
          if (!pen) v.xy += n * aK.z * mix(0.011, 0.021, open) * mix(1.0, 0.55, far); else { float s = 0.075 * open; if (aK.w < 1.5) { vec3 w = normalize(q - o); v = viewMatrix * vec4(p + w * aK.z * s, 1.0); } else { vec3 w = p + vec3(0.03 * sin(uTime * 2.0 + aK.y * 30.0), -0.21 * open, 0.03); v = viewMatrix * vec4(w, 1.0); vC *= 1.5; } } if (uPull[i].x > 0.98) v = vec4(0.0, 0.0, 9.0, 1.0); gl_Position = projectionMatrix * v; }`,
      fragmentShader: `varying vec3 vC; varying float vA; void main(){ gl_FragColor = vec4(vC, vA); ${TAIL} }` })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 2;
  }
}
/** The chain that holds the ship to her keep, and the gangway. */
export function mooring(t: Kit) { t.free(); t.slot = SLOT.awake; const a = V(SHIP.x + 1.45, SHIP.y + 0.35, SHIP.z + 0.1), [kc, kr] = FOOT.K, d = V(X(kc) - 0.71, land(kc, kr) + 0.95, Z(kr) + 0.09), P = Array.from({ length: 12 }, (_, i) => { const u = i / 11, o = a.clone().lerp(d, u); o.y -= 0.22 * Math.sin(u * Math.PI); return o; }); for (let i = 0; i < 11; i++) rod(t, 0xe8c88a, P[i], P[i + 1], 0.018, 4); }

// ------------------------------------------------------------------ the Turning Bridge
export function buildBridge(t: Kit, fixed: Kit) {
  const y = 0; t.free(); t.slot = SLOT.awake; t.glowSlot = SLOT.bridge; const wood = [0xb8745a, 0xcc8c66, 0xa8644e, 0xd89a72], L = BRIDGE.half;
  for (let i = 0; i < 21; i++) box(t, wood[Math.floor(h1(i * 3) * 4)], 0.148, 0.05, 0.58 + 0.04 * h1(i), -L + 0.08 + i * ((2 * L - 0.16) / 20), y + 0.03, 0, (h1(i + 9) - 0.5) * 0.05); for (const z of [-0.3, 0.3]) { box(t, 0x7a4a5c, 2 * L + 0.04, 0.09, 0.06, 0, y, z); for (let i = 0; i < 5; i++) { const x = -L + 0.1 + (i * (2 * L - 0.2)) / 4; rod(t, 0x7a4a5c, V(x, y, z), V(x, y + 0.36, z), 0.026, 6, 0.02); t.lit(1.8, () => ball(t, 0xffa53d, 0.05, x, y + 0.41, z, 1.1, 1)); } for (let i = 0; i < 4; i++) { const w = (2 * L - 0.2) / 4, x = -L + 0.1 + i * w, m = V(x + w / 2, y + 0.23, z); rod(t, 0xf2c26a, V(x, y + 0.33, z), m, 0.01, 3); rod(t, 0xf2c26a, m, V(x + w, y + 0.33, z), 0.01, 3); } }
  t.lit(0.9, () => { for (let i = 0; i < 9; i++) box(t, 0xffb850, 0.15, 0.012, 0.07, -L + 0.28 + i * ((2 * L - 0.56) / 8), y + 0.062, 0); });
  // pier, ring gear and the chain down the bank from the great wheel
  const b = fixed; b.free(); b.slot = SLOT.awake; const yb = base(6), [cx, cz] = [X(BRIDGE.c), Z(6)]; b.add(flat(new THREE.CylinderGeometry(0.30, 0.40, 0.5, 12)), 0x9a86b4, mat(cx, yb - 0.31, cz)); b.lit(-1, () => { b.add(new THREE.TorusGeometry(0.38, 0.05, 5, 26), BRASS, mat(cx, yb - 0.07, cz, 0, Math.PI / 2)); for (let k = 0; k < 16; k++) { const a = k * 0.3927; box(b, BRASS, 0.08, 0.09, 0.08, cx + Math.cos(a) * 0.45, yb - 0.07, cz + Math.sin(a) * 0.45, -a); } });
  const p = [V(X(6.78), base(1.7) + 0.02, Z(1.75)), V(X(6.60), base(2.9) + 0.15, Z(2.85)), V(X(6.25), base(4.2) + 0.12, Z(4.2)), V(X(6.25), base(5.2) + 0.08, Z(5.1)), V(cx - 0.3, yb - 0.02, cz - 0.32)], cv = new THREE.CatmullRomCurve3(p); b.lit(-1, () => { const N = 60; for (let i = 0; i <= N; i++) { const q = cv.getPointAt(i / N), e = cv.getTangentAt(i / N); b.add(new THREE.TorusGeometry(0.036, 0.012, 4, 7), 0xe8b050, mat(q.x, q.y, q.z, Math.atan2(e.x, e.z) + Math.PI / 2, i % 2 ? Math.PI / 2 : 0, 0, 1.45, 1, 1)); } }); for (const i of [1, 2, 3]) { rod(b, 0x7a4a5c, V(p[i].x, p[i].y - 0.45, p[i].z), V(p[i].x, p[i].y + 0.06, p[i].z), 0.03, 5); b.lit(-1, () => ball(b, BRASS, 0.04, p[i].x, p[i].y + 0.09, p[i].z, 1, 0)); }
}
