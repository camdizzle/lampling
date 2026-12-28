/** What people have carried out onto the chalk because they could not sleep: their beds, their washing, something to count with. And the gates and the stable everybody walks between. */
import * as THREE from 'three';
import { rng } from '../art';
import { level } from '../level';
import { C, HUE, Heap, Heaps, REST, TAU, clamp, lerp, plain, sheepMat, thingMat, type Paint } from './sheep-kit';

type P3 = [number, number, number];
const IRON = plain(HUE.iron, 0.10, 0.04), BRASS = plain(HUE.brass, 0.75), DARK = plain(HUE.slate, 0, 0, 0, 0.1), WOOD = plain(HUE.wood, 0.02, 0, 1), PALE = plain(C(0xdfe7f3), 0.05, 0, 1), LINEN = plain(HUE.linen, 0.16, 0.02), QUILT = [C(0x5f92ea), C(0xfbf0d8), C(0x2f58c4), C(0xee6a5c), C(0xf2b63c)];
/** Coral thatch, so that every shed is seen from far away. */
const ROOF = C(0xee7a5e), EAVE = C(0xc9503f);
const knob = (g: Heap, x: number, y: number, z: number, r = 0.075) => g.ball(x, y + r * 0.8, z, r, BRASS, 9);

export interface Bed { x: number; /** where its feet stand, and the top of its mattress */ foot: number; top: number; w: number; /** headboard, foot end */ z0: number; z1: number; rail?: number; seed: number; /** head and foot ends that rise over the mattress */ head?: number }
/** A white iron bed with brass knobs, seen from its foot. */
export function bed(g: Heap, o: Bed) {
  const { x, foot, top, w, z0, z1, seed } = o, r = rng(seed), a = w / 2, b = a - 0.05, thick = Math.min(0.30, (top - foot) * 0.5), under = top - thick, rail = o.rail ?? 0.02, head = o.head ?? 0.55;
  // The two ends: posts, an arched bar on top, thin rods between.
  for (const [z, up, n] of [[z1, rail, 5], [z0, head, 6]] as const) {
    const y1 = top + up, low = under - 0.06; for (const s of [-1, 1]) { g.bar([[x + s * b, foot, z], [x + s * b, y1, z]], 0.036, IRON, 2, 8); knob(g, x + s * b, y1, z); g.ball(x + s * b, foot + 0.04, z, 0.06, BRASS, 8, 0.8); g.ball(x + s * b, low, z, 0.052, IRON, 8); }
    const bow = z === z0 ? 0.26 : 0.0; g.bar([[x - b, y1 - 0.06, z], [x - b * 0.5, y1 - 0.04 + bow * 0.8, z], [x, y1 - 0.03 + bow, z], [x + b * 0.5, y1 - 0.04 + bow * 0.8, z], [x + b, y1 - 0.06, z]], 0.026, IRON, 14, 7); g.bar([[x - b, low, z], [x + b, low, z]], 0.024, IRON, 1, 6);
    for (let i = 1; i < n; i++) { const u = i / n, xx = x - b + 2 * b * u; g.bar([[xx, low, z], [xx, y1 - 0.05 + bow * Math.sin(u * Math.PI) * 0.97, z]], 0.012, IRON, 1, 5); }
    if (up > 0.2 || top - foot > 0.8) { const cy = (low + y1 - 0.05) / 2, rr = Math.min(0.17, b * 0.3); g.bar(Array.from({ length: 13 }, (_, i) => { const t = (i / 12) * TAU; return [x + Math.cos(t) * rr, cy + Math.sin(t) * rr, z + 0.012] as P3; }), 0.014, IRON, 18, 5); g.ball(x, cy, z + 0.02, 0.03, BRASS, 7); }
  }
  for (const s of [-1, 1]) g.bar([[x + s * b, under - 0.05, z0], [x + s * b, under - 0.05, z1]], 0.03, IRON, 1, 6);
  // Mattress, and a quilt of patches that hangs down on both sides.
  g.sheet(6, 10, (u, v, p) => { const e = Math.pow(Math.abs(u * 2 - 1), 5); p.set(lerp(x - a + 0.03, x + a - 0.03, u), top - 0.015 - 0.06 * e, lerp(z1 - 0.04, z0 + 0.05, v)); }, (_u, _v, _p, d) => { d.c.copy(HUE.linen); d.a = 0.16; });
  g.sheet(1, 1, (u, v, p) => p.set(lerp(x - a + 0.05, x + a - 0.05, u), lerp(under, top - 0.05, v), z1 - 0.03), plain(HUE.linen, 0.1, 0.18, 3));
  const NX = 5, NZ = 5, zq = lerp(z1, z0, 0.62), drop = Math.min(0.42, thick + 0.16);
  for (let i = 0; i < NX; i++) for (let k = 0; k < NZ; k++) { const c = QUILT[Math.floor(r() * 5)], u0 = i / NX, k0 = k / NZ, at = (t: number): [number, number] => { const L = w + drop * 2, s = t * L - drop; return s < 0 ? [x - a - 0.02 - 0.03 * Math.sin(-s * 6), top + s] : s > w ? [x + a + 0.02 + 0.03 * Math.sin((s - w) * 6), top - (s - w)] : [x - a + s, top + 0.012 - 0.05 * Math.pow(Math.abs((s / w) * 2 - 1), 6)]; };
    g.sheet(3, 3, (u, v, p) => { const [px, py] = at(u0 + u / NX), z = lerp(z1 + 0.02, zq, k0 + v / NZ), puff = 0.022 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI); p.set(px, py + puff - (py < top - 0.05 ? 0.05 * Math.sin(z * 9 + seed) * clamp((top - py) / drop, 0, 1) : 0), z); }, (u, v, _p, d) => { d.c.copy(c); d.a = 0.34; d.b = u < 0.02 || u > 0.98 || v < 0.02 || v > 0.98 ? 0.3 : 0; }); }
  g.sheet(9, 7, (u, v, p) => { const s = u * TAU, t = (v - 0.5) * Math.PI, sq = (q: number) => Math.sign(q) * Math.pow(Math.abs(q), 0.6); p.set(x + sq(Math.cos(t)) * sq(Math.sin(s)) * a * 0.72, top + 0.10 + Math.sin(t) * 0.12, lerp(z0, z1, 0.17) + sq(Math.cos(t)) * sq(Math.cos(s)) * 0.24); }, plain(HUE.linen, 0.3, 0.05));
}

/** A shed of white boards with a round dark doorway, where a row begins or ends. It opens towards us. */
function gate(g: Heap, x: number, y: number, out: boolean) {
  const w = 2.5, z0 = -4.5, z1 = -1.95, h = 2.05, ar = 0.98, top = 1.92; void out;
  // The front, with a hole in it: from the doorway outwards to the edge.
  g.sheet(28, 3, (u, v, p) => { const a = lerp(-0.18, Math.PI + 0.18, u), c = Math.cos(a), s = Math.sin(a), ix = c * ar, iy = Math.max(0, (top - ar) + s * ar) * (s < 0 ? 0 : 1), k = Math.min(w / 2 / Math.max(1e-3, Math.abs(c)), (h + 0.55 * (1 - Math.abs(c)) - 0.2) / Math.max(1e-3, s)), ox = clamp(c * k, -w / 2, w / 2), oy = s < 0 ? 0 : clamp(s * k + 0.2, 0, h + 0.62 * (1 - Math.abs(ox) / (w / 2))); p.set(x + lerp(ix, ox, v), y + lerp(iy, oy, v), z1); }, PALE, true);
  g.sheet(1, 1, (u, v, p) => p.set(x + lerp(-w / 2, w / 2, u), y + v * (h - 0.1), z1 - 0.9), plain(HUE.ink, 0, 0, 0, 0.8)); g.box(x - w / 2, y, z0, x - w / 2 + 0.06, y + h, z1, PALE); g.box(x + w / 2 - 0.06, y, z0, x + w / 2, y + h, z1, PALE);
  g.bar(Array.from({ length: 11 }, (_, i) => { const a = Math.PI - (i / 10) * Math.PI; return [x + Math.cos(a) * (ar + 0.02), y + top - ar + Math.sin(a) * (ar + 0.02), z1 + 0.03] as P3; }), 0.055, IRON, 20, 6); for (const s of [-1, 1]) g.bar([[x + s * (ar + 0.02), y, z1 + 0.03], [x + s * (ar + 0.02), y + top - ar, z1 + 0.03]], 0.055, IRON, 1, 6);
  // A roof of thick thatch that sags, and a lamp over the door.
  for (const s of [-1, 1]) g.sheet(6, 5, (u, v, p) => { const q = s > 0 ? u : 1 - u, xx = q * (w / 2 + 0.36); p.set(x + s * xx, y + h + 0.78 - 0.66 * (xx / (w / 2)) - 0.05 * Math.sin(q * Math.PI) + 0.035 * Math.sin(v * 21 + q * 5), lerp(z1 + 0.34, z0, v)); }, plain(ROOF, 0.05, 0.03, 1));
  for (const s of [-1, 1]) g.sheet(6, 1, (u, v, p) => { const q = s > 0 ? u : 1 - u, xx = q * (w / 2 + 0.36); p.set(x + s * xx, y + h + 0.78 - 0.66 * (xx / (w / 2)) - 0.05 * Math.sin(q * Math.PI) - (1 - v) * 0.17, z1 + 0.34); }, plain(EAVE, 0.05, 0.03, 1));
  g.bar([[x, y + h + 0.36, z1 + 0.02], [x, y + h + 0.42, z1 + 0.30], [x, y + h + 0.24, z1 + 0.36]], 0.018, DARK, 6, 5); g.ball(x, y + h + 0.10, z1 + 0.36, 0.115, plain(C(0xffd890), 2.0), 10, 1.15); knob(g, x, y + h + 0.80, z1 + 0.30, 0.10);
}
/** A landing stage on thin legs that stand down among the backs. */
function stage(g: Heap, x0: number, x1: number, y: number) {
  const n = Math.round((x1 - x0) / 0.27), r = rng(x0); for (let i = 0; i < n; i++) { const a = lerp(x0, x1, i / n), b = lerp(x0, x1, (i + 1) / n) - 0.025, dy = (r() - 0.5) * 0.02, z = (r() - 0.5) * 0.12; g.box(a, y - 0.09 + dy, -0.12 + z, b, y + dy * 0.5, 1.22 + z, plain(HUE.wood.clone().lerp(HUE.linen, 0.35 + 0.3 * r()), 0.03, 0, 1)); }
  for (const z of [0.0, 1.05]) g.box(x0, y - 0.22, z, x1, y - 0.09, z + 0.10, WOOD); for (let x = x0 + 0.25; x < x1; x += (x1 - x0 - 0.5) / 2 - 0.001) for (const z of [0.05, 1.1]) g.bar([[x, y - 0.1, z], [x + 0.05 * Math.sin(x * 9), y - 2.6, z + 0.1]], 0.055, WOOD, 2, 7);
  const e = x0 < 74 ? x1 - 0.14 : x0 + 0.14; g.bar([[e, y - 0.3, 1.16], [e, y + 0.95, 1.16]], 0.045, IRON, 1, 7); knob(g, e, y + 0.95, 1.16, 0.09); g.bar([[e, y + 0.78, 1.16], [lerp(e, (x0 + x1) / 2, 0.8), y + 0.42, 1.18], [x0 < 74 ? x0 + 0.1 : x1 - 0.1, y + 0.6, 1.2]], 0.016, plain(HUE.blue), 10, 5);
}

/** Cloth on a line: nightshirts, pillowcases and one very long nightcap. */
function washing(cloth: Heap, g: Heap, x0: number, x1: number, y: number, z: number, seed: number) {
  const r = rng(seed), H = 2.65, sag = (t: number) => 0.42 * 4 * t * (1 - t); for (const x of [x0, x1]) { g.bar([[x, y - 0.1, z], [x + (x === x0 ? -0.12 : 0.12), y + H + 0.12, z]], 0.05, IRON, 2, 7); knob(g, x + (x === x0 ? -0.12 : 0.12), y + H + 0.1, z, 0.08); }
  g.bar(Array.from({ length: 7 }, (_, i) => [lerp(x0 - 0.12, x1 + 0.12, i / 6), y + H - sag(i / 6), z] as P3), 0.012, DARK, 24, 4);
  for (let x = x0 + 0.5; x < x1 - 1.1;) { const kind = r(), w = kind < 0.45 ? 1.0 : 0.72, l = kind < 0.45 ? 1.35 : kind < 0.8 ? 0.85 : 0.62, c = [HUE.linen, C(0xf0705e), C(0xf5bd45), C(0x4f86e6)][Math.floor(r() * 4)], xm = x + w / 2, py = (q: number) => y + H - sag((q - x0) / (x1 - x0)) - 0.01, s0 = r() * 9;
    const at = (hw: (v: number) => number): ((u: number, v: number, p: THREE.Vector3) => void) => (u, v, p) => { const q = xm + (u - 0.5) * 2 * hw(1 - v); p.set(q, py(q) - (1 - v) * l, z + 0.02); }, dab: Paint = (u, v, _p, d) => { d.c.copy(c); d.a = 0.30; d.b = 0.05 + (Math.abs(u - 0.5) > 0.49 ? 0.2 : 0); d.d = s0 > 6 && kind > 0.45 ? 2 : 0; d.e = 1 - v; };
    if (kind < 0.45) { cloth.sheet(8, 8, at(t => (t < 0.12 ? 0.18 + 0.3 * (t / 0.12) : 0.26 + 0.24 * t)), dab); for (const s of [-1, 1]) cloth.sheet(4, 2, (u, v, p) => { const k = s > 0 ? u : 1 - u; p.set(xm + s * (0.26 + 0.30 * k), py(xm) - 0.10 - 0.34 * k - (1 - v) * 0.24, z + 0.03); }, dab); }
    else cloth.sheet(6, 6, at(() => w / 2), dab); for (const s of [-1, 1]) g.box(xm + s * 0.2 - 0.02, py(xm) - 0.06, z - 0.03, xm + s * 0.2 + 0.02, py(xm) + 0.07, z + 0.05, plain(HUE.brass, 0.1)); x += w + 0.28 + 0.4 * r(); }
}
const clothMat = () => sheepMat({ name: 'cloth', own: true, side: THREE.DoubleSide, head: 'vec3 put(out vec3 n){ vec3 p = position; float a = aMark.w, t = uTime * 1.3 + p.x * 1.4; p.z += a * (0.16 * sin(t + a * 2.0) + 0.10 + 0.05 * sin(t * 2.3)); p.x += a * 0.10 * sin(t * 0.7); n = normalize(normal + vec3(0.35 * a * cos(t + a * 2.0), 0.2 * a * sin(t), 0.0)); return p; }',
  frag: '{ paint = vColor.rgb; gInk = vMark.y + 0.10 * smoothstep(0.55, 0.45, abs(fract(vRaw.x * 5.0) - 0.5) * 2.0) * step(1.5, vMark.z); gSoft = 0.8; gLum = vColor.rgb * vec3(0.10, 0.15, 0.22) * (1.2 - vMark.w); gDark = vColor.rgb * vec3(0.12, 0.20, 0.33); }' });

/** What the counter says; the number of the last one that jumped over the bed in the gorge. */
export const COUNT = { value: 331 };
/** A board as big as a barn door with the number on it, on brass rollers. */
function counter(g: Heap, group: THREE.Object3D, x: number, y: number, z: number) {
  const w = 6.2, h = 1.72, b = y + 2.95; for (const s of [-1, 1]) { g.bar([[x + s * (w / 2 - 0.35), y - 0.2, z - 0.12], [x + s * (w / 2 - 0.35), b + h + 0.35, z - 0.12]], 0.09, WOOD, 2, 8); g.bar([[x + s * (w / 2 - 0.35), b + 0.1, z - 0.15], [x + s * (w / 2 + 0.35), y - 0.2, z - 1.4]], 0.06, WOOD, 1, 6); knob(g, x + s * (w / 2 - 0.35), b + h + 0.35, z - 0.12, 0.12); }
  g.box(x - w / 2, b, z - 0.22, x + w / 2, b + h, z - 0.02, plain(HUE.slate, 0.02, 0, 1)); for (const yy of [b, b + h]) g.bar([[x - w / 2 - 0.05, yy, z], [x + w / 2 + 0.05, yy, z]], 0.07, PALE, 1, 7); for (const s of [-1, 1]) g.bar([[x + s * (w / 2), b, z], [x + s * (w / 2), b + h, z]], 0.07, PALE, 1, 7);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.3, h - 0.25), sheepMat({ name: 'count', marks: false, uniforms: { uCount: COUNT }, extra: 'uniform float uCount;', carry: 'varying vec2 vQ;', head: 'varying vec2 vQ2;', opts: {}, frag: /* glsl */ `{ vec2 q = vRaw.xy; float cell = 0.82, k = floor(q.x / cell + 3.5), r = 6.0 - k, base10 = pow(10.0, r), n = r > 2.5 ? floor(mod(4817.0 / pow(10.0, r - 3.0) + 0.0005, 10.0)) : 0.0, roll = r > 2.5 ? n : 0.0; float in0 = step(0.0, k) * step(k, 6.5);
      if (r < 2.5) { float c = uCount / base10, whole = floor(c), part = r < 0.5 ? fract(uCount) : smoothstep(1.0 - 1.0 / base10, 1.0, fract(c)) * fract(uCount); roll = mod(whole, 10.0) + part; }
      vec2 p = vec2((fract(q.x / cell + 0.5) - 0.5) * 1.05, q.y / 1.10); float y = p.y + roll - floor(roll), d0 = mod(floor(roll), 10.0), d1 = mod(d0 + 1.0, 10.0), a = figure(d0, vec2(p.x + 0.5, y * 0.95 + 0.5)) + figure(d1, vec2(p.x + 0.5, (y - 1.0) * 0.95 + 0.5)); float slot = smoothstep(0.50, 0.46, abs(p.x)) * smoothstep(0.62, 0.58, abs(p.y)) * in0, ink = smoothstep(0.35, 0.6, a) * slot, round0 = 1.0 - 0.75 * pow(abs(p.y) * 1.6, 3.0);
      paint = mix(vec3(0.13, 0.18, 0.36), vec3(0.96, 0.97, 0.99) * round0, slot); paint = mix(paint, vec3(0.10, 0.15, 0.36), ink); gDark = mix(vec3(0.010, 0.022, 0.050), vec3(0.11, 0.17, 0.26) * round0, slot) * (1.0 - ink); gLum = vec3(1.5, 0.76, 0.18) * ink * round0; }` }));
  f.position.set(x, b + h / 2, z + 0.01); f.updateMatrix(); f.matrixAutoUpdate = false; f.receiveShadow = true; group.add(f);
}

/** The long stable at the end of the way home. Every stall has its number, and the first one is empty. */
export const STABLE = { x0: 239.0, w: 2.55, n: 6, z: -2.1 };
function stable(g: Heap, group: THREE.Object3D) {
  const { x0, w, n, z } = STABLE, h = 2.75, x1 = x0 + w * n, ar = 0.92, top = 1.95; g.box(x0 - 0.3, 0, z - 3.2, x1 + 0.3, h, z - 1.6, plain(HUE.ink, 0, 0, 0, 0.9));
  for (let k = 0; k < n; k++) { const x = x0 + w * (k + 0.5), a0 = w / 2; g.sheet(28, 3, (u, v, p) => { const a = lerp(-0.18, Math.PI + 0.18, u), c = Math.cos(a), s = Math.sin(a), iy = s < 0 ? 0 : top - ar + s * ar, q = Math.min(a0 / Math.max(1e-3, Math.abs(c)), (h - 0.2) / Math.max(1e-3, s)); p.set(x + lerp(c * ar, clamp(c * q, -a0, a0), v), lerp(iy, s < 0 ? 0 : clamp(s * q + 0.2, 0, h), v), z); }, PALE, true);
    g.bar(Array.from({ length: 11 }, (_, i) => { const a = Math.PI - (i / 10) * Math.PI; return [x + Math.cos(a) * ar, top - ar + Math.sin(a) * ar, z + 0.03] as P3; }), 0.05, IRON, 20, 6); for (const s of [-1, 1]) g.bar([[x + s * ar, 0, z + 0.03], [x + s * ar, top - ar, z + 0.03]], 0.05, IRON, 1, 6);
    // Straw, and the brass plate with the number.
    g.sheet(8, 3, (u, v, p) => p.set(lerp(x - ar * 1.05, x + ar * 1.05, u), 0.02 + 0.20 * v * (0.6 + 0.4 * Math.sin(u * 17 + k)), lerp(z + 0.25, z - 1.4, v)), plain(C(0xe6c566), 0.35, 0, 1)); }
  for (let i = 0; i <= n; i++) { const x = x0 + w * i; g.bar([[x, 0, z + 0.05], [x, h, z + 0.05]], 0.07, IRON, 1, 7); knob(g, x, h * 0.62, z + 0.10, 0.05); }
  const L = x1 - x0 + 1.4; for (const [za, zb, ya, yb] of [[z + 0.75, z - 1.5, h - 0.10, h + 1.35], [z - 3.6, z - 1.5, h - 0.1, h + 1.35]] as const) g.sheet(40, 6, (u, v, p) => p.set(x0 - 0.7 + L * u, lerp(ya, yb, v) + 0.03 * Math.sin(u * 60 + v * 9) - 0.10 * Math.sin(v * Math.PI) - 0.10 * Math.sin(u * Math.PI), lerp(za, zb, v)), plain(ROOF, 0.05, 0.03, 1)); g.sheet(40, 1, (u, v, p) => p.set(x0 - 0.7 + L * u, h - 0.10 - 0.20 * (1 - v) + 0.03 * Math.sin(u * 60) - 0.10 * Math.sin(u * Math.PI), z + 0.75), plain(EAVE, 0.05, 0.03, 1));
  const plates = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.58, 0.46), sheepMat({ name: 'plate', marks: false, uniforms: { uFirst: { value: x1 } }, extra: 'uniform float uFirst;', frag: `{ vec2 q = vRaw.xy; float k = floor((uFirst - vWP.x) / ${w.toFixed(2)}) + 1.0, d = max(abs(q.x) - 0.24, abs(q.y) - 0.18) , in0 = length(max(vec2(abs(q.x) - 0.24, abs(q.y) - 0.18), 0.0)) - 0.05; if (in0 > 0.0) discard; float a = smoothstep(0.35, 0.6, sum(q / 0.36, 0.0, k, 1.0)), one = 1.0 - step(1.5, k); paint = mix(vec3(0.70, 0.44, 0.08), vec3(0.12, 0.16, 0.36), a); gDark = vec3(0.10, 0.06, 0.02) * (1.0 - a); gLum = mix(vec3(0.30, 0.15, 0.03), vec3(1.6, 0.9, 0.25) * (1.0 + one), a) + one * vec3(0.35, 0.18, 0.04); d; }` }), n), m = new THREE.Matrix4(); for (let k = 0; k < n; k++) plates.setMatrixAt(k, m.makeTranslation(x0 + w * (k + 0.5), 2.20, z + 0.06)); plates.frustumCulled = false; group.add(plates);
}

/** Wattle hurdles along the back of the land, stools, candles, slates: everybody has been sitting here for a while. */
function hurdle(g: Heap, x: number, y: number, z: number, w: number, seed: number) {
  const r = rng(seed), n = Math.round(w / 0.32); for (let i = 0; i <= n; i++) { const q = x + (i / n) * w, t = (r() - 0.5) * 0.06; g.bar([[q, y - 0.35, z], [q + t, y + 0.85 + 0.12 * r(), z]], 0.026, WOOD, 1, 5); }
  for (let k = 0; k < 6; k++) { const yy = y + 0.08 + k * 0.125; g.sheet(n * 4, 1, (u, v, p) => p.set(x + u * w, yy + v * 0.085 + 0.015 * Math.sin(u * 9 + k * 3), z + 0.045 * Math.sin(u * n * Math.PI + (k % 2) * Math.PI)), plain(HUE.wood.clone().lerp(HUE.linen, 0.2 + 0.4 * r()), 0.02, 0.05, 1)); }
}
function candle(g: Heap, x: number, y: number, z: number, h = 0.3) { g.turned([[0.10, 0], [0.12, 0.02], [0.05, 0.035], [0.05, 0.05]], 10, x, z, BRASS, y); g.bar([[x, y + 0.04, z], [x, y + h, z]], 0.034, LINEN, 1, 7); g.ball(x, y + h + 0.07, z, 0.035, plain(C(0xffd890), 3.0), 7, 1.9); }
function stool(g: Heap, x: number, y: number, z: number) { for (const [a, b] of [[-0.16, -0.12], [0.16, -0.12], [0, 0.16]]) g.bar([[x + a * 1.3, y, z + b * 1.3], [x + a * 0.8, y + 0.46, z + b * 0.8]], 0.024, WOOD, 1, 6); g.turned([[0.02, 0.44], [0.25, 0.45], [0.26, 0.49], [0.24, 0.515], [0.01, 0.52]], 14, x, z, WOOD, y); }
/** A frame with brass and blue beads for whoever has run out of chalk. */
function beads(g: Heap, x: number, y: number, z: number, w: number, h: number, seed: number) { const r = rng(seed); for (const s of [-1, 1]) { g.bar([[x + s * w / 2, y - 0.2, z], [x + s * w / 2, y + h, z]], 0.07, IRON, 1, 8); knob(g, x + s * w / 2, y + h, z, 0.11); } for (const yy of [0.35, h - 0.08]) g.bar([[x - w / 2, y + yy, z], [x + w / 2, y + yy, z]], 0.05, IRON, 1, 7); const n = 5; for (let k = 0; k < n; k++) { const yy = y + 0.35 + ((k + 0.5) / n) * (h - 0.43), left = Math.floor(r() * 9); g.bar([[x - w / 2, yy, z], [x + w / 2, yy, z]], 0.012, DARK, 1, 4); for (let i = 0; i < 10; i++) { const q = i < left ? x - w / 2 + 0.22 + i * 0.215 : x + w / 2 - 0.22 - (9 - i) * 0.215; g.ball(q, yy, z, 0.10, i === 4 || i === 5 ? BRASS : plain(k % 2 ? HUE.blue : HUE.linen, 0.25), 9, 1.15); } } }

export function things(group: THREE.Object3D) {
  const h = new Heaps(30), cloth = new Heaps(30), D = -1.5, seen = new Set<string>();
  for (const o of level.solids) if (o.kind === 'flock' && !seen.has(o.x + '/' + o.y)) { seen.add(o.x + '/' + o.y); const x = o.x + o.w / 2, end = x + o.mx!; for (const [q, out] of [[x, true], [end, false]] as const) { if (q > 200) continue; const y = q < 15 || q > 41 && q < 56 || q > 92 && q < 105 || q > 135 ? 0 : D; gate(h.at(q), q + (out ? -0.4 : 0.4), y, out); } }
  bed(h.at(7), { x: 7, foot: 0, top: 0.78, w: 1.5, z0: -3.3, z1: -1.15, seed: 1, rail: 0.22 }); bed(h.at(29), { x: 29, foot: D, top: D + 0.78, w: 1.5, z0: -3.3, z1: -1.15, seed: 2, rail: 0.22 });
  bed(h.at(74), { x: 74, foot: D, top: 0.1, w: 1.8, z0: -1.75, z1: 0.72, seed: 3, head: 0.75 });
  for (const x of [114, 126]) bed(h.at(x), { x, foot: D, top: 0.55, w: 1.6, z0: -1.6, z1: 0.80, seed: x, head: 0.62 });
  for (const o of level.solids) if (o.kind === 'leaf') stage(h.at(o.x), o.x, o.x + o.w, o.y + o.h);
  stable(h.at(240), group); counter(h.at(50.0), group, 50.0, 0, -4.9);
  washing(cloth.at(-14), h.at(-14), -18, -8.5, 0, -4.2, 4); washing(cloth.at(98), h.at(98), 96.6, 103.4, 0, -4.4, 5); washing(cloth.at(142), h.at(142), 137, 145.5, 0, -4.4, 6);
  beads(h.at(10.5), 11.6, 0, -3.9, 2.9, 2.5, 3); beads(h.at(131), 131.6, D, -3.9, 2.9, 2.5, 7);
  // Beds that went for a walk by themselves on the long meadow.
  [160, 171.5, 186, 199, 213, 226].forEach((x, i) => bed(h.at(x), { x: x + i, foot: 0, top: 0.62 + 0.1 * (i % 3), w: 1.4 + 0.25 * (i % 2), z0: -5.1, z1: -3.2, seed: 20 + i, rail: 0.35, head: 0.75 })); [165, 193, 220].forEach((x, i) => washing(cloth.at(x), h.at(x), x, x + 5.5, 0, -4.7, 30 + i));
  const r = rng(6); for (const [a, b, y] of [[-21, -19, 0], [-6, 2, 0], [16.6, 26, D], [32, 39.6, D], [106, 111, D], [117, 123, D], [147, 151, 0], [155, 159, 0], [176, 184, 0], [205, 211, 0], [230, 234, 0]]) for (let x = a; x < b - 1; x += 2.3 + 1.2 * r()) hurdle(h.at(x), x, y - 0.22, -5.15, 1.9, x * 3 + 90);
  for (const [x, y, z] of [[-6.2, 0, -1.7], [-14.5, 0, -1.9], [20.5, D, -2.4], [35, D, -2.2], [46.6, 0, -2.3], [98.6, 0, -2.5], [108.5, D, -2.4], [120.8, D, -2.6], [139, 0, -2.2], [178, 0, -2.6], [207, 0, -2.4]]) { const g = h.at(x); stool(g, x, y, z); candle(g, x + 0.06, y + 0.52, z, 0.22 + 0.16 * r()); if (r() < 0.6) candle(g, x + 0.42, y, z + 0.2, 0.18); const s = r() * 0.5; g.box(x - 0.75, y, z + 0.02, x - 0.32, y + 0.46 + s * 0.2, z + 0.06, plain(HUE.slate, 0.05)); g.box(x - 0.78, y + 0.46 + s * 0.2, z + 0.01, x - 0.29, y + 0.50 + s * 0.2, z + 0.07, WOOD); }
  h.build(thingMat(), group); cloth.build(clothMat(), group); void REST;
}
