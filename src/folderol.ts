/** Miss Folderol herself, no taller than he is: a hazel dormouse in a long buttoned coat, with her keys at her waist and her tail tied up so that it does not shed. For her room (folderol-arena.ts), for the board and for the closing scene (vigil-ending.ts). Her feet are at the origin and she looks along +z. */
import * as THREE from 'three';
import { lathe, merge, noise, once } from './art';
import { at, clamp, smooth } from './actors-kit';
import { ink, inkMat } from './props-noon';
import { taper } from './props-kit';

export interface FolderolPose { /** 0..1: arms full, a fright, at ease, asleep */ carry: number; fright: number; ease: number; asleep: number; /** which way she looks, -1..1 */ turn: number;
  /** how far she has walked, in steps; how lively the walk is, 0..1 */ step: number; walk: number; /** 0..1: sits with her legs before her; holds on for dear life; hangs by her hands; holds up a peg; tidies; has her back to us */ sit: number; cling: number; hang: number; peg: number; tidy: number; away: number; /** leans, in radians */ lean: number; /** looks up, -1..1 */ up: number; /** 0..1: head down under a shelf */ duck: number }
export const folderolPose = (): FolderolPose => ({ carry: 0, fright: 0, ease: 0, asleep: 0, turn: 0, step: 0, walk: 0, sit: 0, cling: 0, hang: 0, peg: 0, tidy: 0, away: 0, lean: 0, up: 0, duck: 0 });

type V3 = [number, number, number];
/** Her bones: what each hangs from, and where it is when she stands straight with her tail in the air. */
const BONES = {
  hips: ['', [0, 0.19, 0]], chest: ['hips', [0, 0.36, 0]], head: ['chest', [0, 0.53, 0.01]], earL: ['head', [0.145, 0.83, -0.01]], earR: ['head', [-0.145, 0.83, -0.01]], eyeL: ['head', [0.1, 0.695, 0.205]], eyeR: ['head', [-0.1, 0.695, 0.205]], mouth: ['head', [0, 0.585, 0.243]],
  armL: ['chest', [0.125, 0.45, 0.02]], armR: ['chest', [-0.125, 0.45, 0.02]], handL: ['armL', [0.125, 0.32, 0.02]], handR: ['armR', [-0.125, 0.32, 0.02]], peg: ['handR', [-0.125, 0.20, 0.03]], legL: ['hips', [0.085, 0.13, 0.01]], legR: ['hips', [-0.085, 0.13, 0.01]], keys: ['hips', [0.19, 0.26, 0.09]],
  t1: ['hips', [0, 0.16, -0.13]], t2: ['t1', [0, 0.27, -0.13]], t3: ['t2', [0, 0.38, -0.13]], t4: ['t3', [0, 0.49, -0.13]], t5: ['t4', [0, 0.60, -0.13]], bow: ['t2', [0, 0.30, -0.13]],
} as const;
type Bone = keyof typeof BONES; const NAMES = Object.keys(BONES) as Bone[], IX = Object.fromEntries(NAMES.map((n, i) => [n, i])) as Record<Bone, number>;
const COAT = new THREE.Color(0x4a55c8), COAT2 = new THREE.Color(0x2c2f86), FUR = new THREE.Color(0xe39a4c), FUR2 = new THREE.Color(0xb8662c), CREAM = new THREE.Color(0xffefd4), PINK = 0xf0a08c, WHITE = 0xfffaf0, LILAC = 0xb898f8, BRASS = 0xf0bd58;

const geometry = once(() => {
  const out: THREE.BufferGeometry[] = [];
  /** `to`: the bone it hangs on, or how much of the second bone a point follows. */
  const add = (g: THREE.BufferGeometry, c: Parameters<typeof ink>[1], to: Bone | [Bone, Bone, (x: number, y: number, z: number) => number] | ((y: number) => [Bone, Bone, number]), shine = 0.16) => {
    const n = ink(g, c, shine, 1), p = n.attributes.position, si = new Uint16Array(p.count * 4), sw = new Float32Array(p.count * 4);
    for (let i = 0; i < p.count; i++) { const [a, b, w] = typeof to === 'string' ? [to, to, 0] as const : typeof to === 'function' ? to(p.getY(i)) : [to[0], to[1], clamp(to[2](p.getX(i), p.getY(i), p.getZ(i)), 0, 1)] as const; si[i * 4] = IX[a]; si[i * 4 + 1] = IX[b]; sw[i * 4] = 1 - w; sw[i * 4 + 1] = w; }
    n.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); n.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); out.push(n);
  }, ball = (x: number, y: number, z: number, sx: number, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0, d = 13) => at(new THREE.SphereGeometry(1, d, Math.max(6, d * 0.7 | 0)), x, y, z, sx, sy, sz, rx, ry, rz);
  const waist = (_x: number, y: number) => smooth(y, 0.22, 0.4), torso: [Bone, Bone, typeof waist] = ['hips', 'chest', waist];
  // The coat: a long skirt cut wide, a small waist, a high collar.
  { const g = lathe([[0.001, 0.075], [0.19, 0.075], [0.232, 0.085], [0.226, 0.13], [0.198, 0.20], [0.168, 0.27], [0.158, 0.32], [0.160, 0.38], [0.146, 0.44], [0.112, 0.50], [0.070, 0.535]], 40), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), k = 1 + 0.055 * Math.sin(a * 9) * (1 - smooth(y, 0.08, 0.27)); p.setXYZ(i, x * k, y, z * k * (z > 0 ? 1.04 : 0.98)); } g.computeVertexNormals();
    add(g, (x, y, z, c) => { c.copy(COAT2).lerp(COAT, smooth(y, 0.05, 0.4) * 0.8 + 0.2 * Math.max(0, z * 4)); if (y < 0.092) c.set(WHITE); else if (Math.abs(x) < 0.012 && z > 0 && y > 0.1) c.copy(COAT2); }, torso); }
  add(at(new THREE.TorusGeometry(0.163, 0.013, 8, 36), 0, 0.300, 0.002, 1, 1, 1, Math.PI / 2), 0x23245e, torso);
  for (let i = 0; i < 4; i++) { const y = 0.455 - i * 0.062; add(ball(0.030, y, [0.146, 0.163, 0.168, 0.182][i], 0.014, 0.014, 0.008, 0, 0, 0, 9), BRASS, torso, -1); }
  for (const s of [1, -1]) { add(at(new THREE.SphereGeometry(0.088, 16, 6, 0, Math.PI * 2, 0, 1.1), s * 0.056, 0.468, 0.062, 1.05, 0.55, 0.95, 0.95, s * 0.35, -s * 0.45), WHITE, 'chest', 0.3); add(ball(s * 0.034, 0.505, 0.128, 0.034, 0.020, 0.013, 0, 0, s * 0.35, 10), LILAC, 'chest', 0.3); } add(ball(0, 0.505, 0.136, 0.013, 0.013, 0.011, 0, 0, 0, 8), 0x9a78e8, 'chest', 0.3);
  // Her head: a cream face with two hazel patches, cheeks full of what she has not said.
  { const g = new THREE.SphereGeometry(1, 34, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const f = Math.max(0, z), cheek = Math.exp(-((Math.abs(x) - 0.55) ** 2) * 7 - (y + 0.34) ** 2 * 7) * f, nose = Math.exp(-(x * x) * 9 - (y + 0.22) ** 2 * 11) * f; x *= 1 + 0.16 * cheek; z += 0.20 * nose + 0.08 * cheek; y *= y < 0 ? 0.88 : 0.96; p.setXYZ(i, x * 0.242, 0.70 + y * 0.225, z * 0.222); } g.computeVertexNormals();
    add(g, (x, y, z, c) => { const f = smooth(z, 0.04, 0.12), low = 1 - smooth(y, 0.615, 0.675), snout = (1 - smooth(Math.abs(x), 0.018, 0.060)) * (1 - smooth(y, 0.72, 0.84)), cream = Math.max(low * smooth(z, -0.02, 0.09), snout * f); c.copy(FUR2).lerp(FUR, smooth(y, 0.52, 0.86) * 0.6 + 0.4 * smooth(z, -0.2, 0.15)).lerp(CREAM, cream); const pink = Math.exp(-((Math.abs(x) - 0.155) ** 2) * 900 - (y - 0.605) ** 2 * 1100) * f; c.lerp(new THREE.Color(0xff8a72), pink * 0.75); }, 'head', 0.2); }
  add(ball(0, 0.665, 0.262, 0.024, 0.018, 0.017, 0, 0, 0, 12), 0x7a2f42, 'head', 0.1); for (const s of [1, -1]) {
    const L = s > 0 ? 'L' : 'R' as const, e = (n: string) => (n + L) as Bone;
    add(ball(s * 0.1, 0.695, 0.194, 0.052, 0.066, 0.026, -0.05, s * 0.42, 0, 18), 0x1b1026, e('eye'), 0.05); add(ball(s * 0.1 + 0.014, 0.724, 0.219, 0.017, 0.021, 0.009, 0, 0, 0, 8), 0xffffff, e('eye'), 1.2); add(ball(s * 0.1 - 0.015, 0.668, 0.217, 0.009, 0.010, 0.006, 0, 0, 0, 7), 0xcfd8ff, e('eye'), 0.8);
    add(ball(s * 0.092, 0.796, 0.182, 0.026, 0.008, 0.009, -0.4, 0, -s * 0.28, 8), 0x8a4a22, 'head', 0.1);
    // Big soft ears, thin at the edge.
    add(ball(s * 0.182, 0.895, -0.02, 0.088, 0.092, 0.026, -0.12, s * 0.35, -s * 0.2, 20), (_x, _y, z, c) => c.copy(FUR2).lerp(FUR, z > -0.03 ? 0.8 : 0.2), e('ear'), 0.2); add(ball(s * 0.187, 0.892, 0.0, 0.063, 0.067, 0.018, -0.12, s * 0.35, -s * 0.2, 16), PINK, e('ear'), 0.35);
    for (const [dy, dz, l] of [[0.03, 0, 0.17], [0.0, 0.01, 0.185], [-0.028, 0, 0.16]]) add(taper([[s * 0.075, 0.645 + dy * 0.4, 0.232], [s * (0.09 + l * 0.6), 0.65 + dy * 1.9, 0.235 + dz], [s * (0.08 + l), 0.63 + dy * 2.6, 0.20]], u => 0.0030 * (1.1 - u), 5, 3), 0x6a3a28, 'head', 0.4);
    // Sleeves with white cuffs, and paws.
    add(taper([[s * 0.118, 0.46, 0.01], [s * 0.128, 0.39, 0.018], [s * 0.127, 0.30, 0.02]], u => 0.052 - 0.012 * Math.abs(u - 0.4) + 0.006 * u, 10, 12), (_x, y, _z, c) => c.copy(COAT2).lerp(COAT, 0.35 + smooth(y, 0.3, 0.46) * 0.6), [e('arm'), e('hand'), (_x, y) => 1 - smooth(y, 0.29, 0.35)]); add(ball(s * 0.118, 0.462, 0.012, 0.052, 0.050, 0.052, 0, 0, 0, 14), COAT, [e('arm'), 'chest', () => 0.3]);
    add(taper([[s * 0.127, 0.325, 0.02], [s * 0.126, 0.27, 0.024], [s * 0.125, 0.232, 0.026]], u => 0.046 + 0.004 * u, 8, 12), COAT, e('hand')); add(at(new THREE.TorusGeometry(0.043, 0.0125, 8, 18), s * 0.125, 0.232, 0.026, 1, 1, 1, Math.PI / 2), WHITE, e('hand'), 0.3); add(ball(s * 0.125, 0.203, 0.030, 0.038, 0.040, 0.034, 0, 0, 0, 12), CREAM, e('hand'), 0.25); add(ball(s * 0.099, 0.208, 0.045, 0.013, 0.020, 0.013, 0, 0, s * 0.5, 8), CREAM, e('hand'), 0.25);
    add(taper([[s * 0.085, 0.15, 0.01], [s * 0.086, 0.09, 0.01], [s * 0.087, 0.03, 0.01]], () => 0.034, 6, 10), FUR2, e('leg')); add(ball(s * 0.090, 0.026, 0.050, 0.044, 0.027, 0.080, 0, s * 0.12, 0, 14), (_x, _y, z, c) => c.copy(CREAM).lerp(new THREE.Color(PINK), smooth(z, 0.07, 0.13) * 0.8), e('leg'), 0.2);
  }
  add(ball(0, 0.585, 0.243, 0.020, 0.024, 0.010, -0.2, 0, 0, 12), 0x5a1428, 'mouth', 0.05);
  // A clothes peg behind her ear, and the one she will have in her hand.
  const peg = (x: number, y: number, z: number, rz: number, b: Bone) => { for (const s of [1, -1]) { const g = new THREE.BoxGeometry(0.017, 0.135, 0.022); g.translate(s * 0.0125, 0, 0); g.applyMatrix4(new THREE.Matrix4().makeRotationZ(s * 0.07)); g.rotateZ(rz); g.translate(x, y, z); add(g, 0xf2cf8e, b, 0.25); } const r = at(new THREE.TorusGeometry(0.020, 0.006, 6, 12), x, y, z, 1, 1, 1.4, 0, Math.PI / 2, 0); add(r, 0x9aa4c8, b, -1); }; peg(-0.235, 0.80, 0.06, 0.75, 'head'); peg(-0.125, 0.235, 0.075, 0, 'peg');
  // The keys to everything she has locked away.
  add(at(new THREE.TorusGeometry(0.030, 0.006, 6, 16), 0.200, 0.245, 0.095, 1, 1, 1, 0, 1.1, 0), BRASS, 'keys', -1); for (const [a, l] of [[-0.35, 0.075], [0.0, 0.095], [0.38, 0.07]]) { const k: THREE.BufferGeometry[] = [new THREE.BoxGeometry(0.010, l, 0.010).translate(0, -l / 2, 0), new THREE.TorusGeometry(0.012, 0.0045, 5, 10).translate(0, 0.006, 0), new THREE.BoxGeometry(0.026, 0.009, 0.009).translate(0.012, -l + 0.008, 0), new THREE.BoxGeometry(0.020, 0.009, 0.009).translate(0.010, -l + 0.026, 0)]; for (const g of k) { g.rotateZ(a); g.rotateY(1.1); g.translate(0.202, 0.215, 0.098); add(g, BRASS, 'keys', -1); } }
  // The tail, thick and soft, that she keeps tied up.
  { const chain = (y: number): [Bone, Bone, number] => { const u = clamp((y - 0.16) / 0.11, 0, 4.999), i = Math.floor(u), T: Bone[] = ['t1', 't2', 't3', 't4', 't5', 't5']; return [T[i], T[i + 1], smooth(u - i, 0.25, 1) * (i < 4 ? 1 : 0)]; };
    const NR = 38, g = new THREE.CylinderGeometry(1, 1, 1, 26, NR, false), p = g.attributes.position; for (let i = 0; i < p.count; i++) {
      // Fur in overlapping tufts, each row half a tuft further round.
      const u = p.getY(i) + 0.5, x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), q = Math.hypot(x, z), tie = Math.exp(-(((u - 0.24) / 0.045) ** 2)), row = u * 7 + 0.5 * Math.sin(a * 2 + 1), f = row - Math.floor(row), tuft = Math.abs(Math.sin(a * 3.5 + Math.floor(row) * 1.57)) * f * smooth(u, 0.28, 0.4);
      const r = (0.040 + 0.092 * Math.pow(Math.sin(Math.PI * Math.pow(clamp(u, 0, 1), 0.72)), 0.8)) * (1 - 0.55 * tie) * (0.96 + 0.16 * noise(a * 2.2 + 9, u * 9, 3) + 0.10 * tuft) * (1 - 0.94 * smooth(u, 0.9, 1.0)); p.setXYZ(i, Math.cos(a) * r * q, 0.13 + u * 0.60, -0.13 + Math.sin(a) * r * q); } g.computeVertexNormals();
    add(g, (x, y, z, c) => { const u = (y - 0.13) / 0.6; c.copy(FUR2).lerp(FUR, 0.1 + 1.1 * noise(x * 34, y * 12, z * 34)).lerp(CREAM, smooth(u, 0.80, 0.98) * 0.85); }, chain, 0.2);
    const bow: [number, number, number, number, number][] = [[1, 0.052, 0.052, 0.034, 0.35], [-1, 0.052, 0.052, 0.034, 0.35]]; for (const [s, dx, w, h, r] of bow) add(ball(s * dx, 0.300, -0.205, w, h, 0.016, 0, 0, s * r, 12), LILAC, 'bow', 0.45); add(ball(0, 0.297, -0.212, 0.018, 0.020, 0.016, 0, 0, 0, 9), 0x8f6ce8, 'bow', 0.4); add(at(new THREE.TorusGeometry(0.066, 0.017, 7, 20), 0, 0.295, -0.13, 1, 1, 1, Math.PI / 2), LILAC, 'bow', 0.45);
    for (const s of [1, -1]) add(taper([[0, 0.29, -0.21], [s * 0.03, 0.24, -0.225], [s * 0.042, 0.185, -0.215]], u => 0.010 + 0.010 * u, 6, 5), LILAC, 'bow', 0.45); }
  return merge(out);
});

/** `night`: 0 day, 1 night, for places that have no pools of night of their own, such as the board. */
export function createFolderol(night?: { value: number }) {
  const group = new THREE.Group(), mat = inkMat({ rim: 0xffc890, edge: 0.55 }); group.name = 'folderol';
  if (night) { const before = mat.onBeforeCompile; mat.onBeforeCompile = (sh, r) => { before.call(mat, sh, r); sh.uniforms.uNightHere = night; sh.fragmentShader = sh.fragmentShader.replace('uniform vec3 uRim;', 'uniform vec3 uRim; uniform float uNightHere;').replace('gE = nightField(vWP); gN = night01(gE);', 'gE = 60.0; gN = uNightHere;'); }; mat.customProgramCacheKey = () => 'folderol-here'; }
  const B = {} as Record<Bone, THREE.Bone>, rest = {} as Record<Bone, THREE.Vector3>; for (const n of NAMES) { const b = new THREE.Bone(), [up, p] = BONES[n] as unknown as [Bone | '', V3], q = up ? (BONES[up][1] as unknown as V3) : [0, 0, 0]; b.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); rest[n] = b.position.clone(); B[n] = b; if (up) B[up].add(b); }
  const m = new THREE.SkinnedMesh(geometry(), mat); m.castShadow = true; m.frustumCulled = false; m.add(B.hips); m.bind(new THREE.Skeleton(NAMES.map(n => B[n]))); group.add(m); let blink = 2, nod = 0;
  return {
    group,
    pose(time: number, p: FolderolPose) {
      const r = (n: Bone, x: number, y = 0, z = 0) => B[n].rotation.set(x, y, z), S = Math.sin, L = THREE.MathUtils.lerp, z = p.asleep, calm = 1 - Math.max(p.cling, p.fright, p.carry, p.hang), ph = p.step * 3.4, w = p.walk * (1 - p.sit), sit = Math.max(p.sit, z), breath = S(time * (z > 0.5 ? 1.3 : 2.2)), shake = p.fright * S(time * 34) * 0.012;
      group.rotation.set(0, p.turn * 1.1 + p.away * 2.55, p.lean);
      B.hips.position.set(rest.hips.x + shake, rest.hips.y - 0.085 * sit - 0.02 * z + 0.030 * w * Math.abs(S(ph)) - 0.02 * p.cling - 0.03 * p.duck, rest.hips.z); r('hips', 0.10 * w + 0.10 * p.carry - 0.18 * p.cling * p.sit, 0.10 * w * S(ph), 0); const br = 0.012 * breath * (1 + z); B.chest.scale.set(1 + br, 1 + br, 1 + br * 1.6);
      r('chest', 0.10 * w + 0.34 * z - 0.12 * p.carry + 0.24 * p.cling + 0.75 * p.duck - 0.06 * p.ease * p.up, -0.12 * w * S(ph), 0.05 * p.tidy * S(time * 5));
      nod = -0.42 * p.up; r('head', nod + 0.30 * z - 0.10 * w - 0.12 * p.cling + 0.25 * p.duck + 0.18 * p.tidy + 0.05 * w * S(ph * 2), 0.18 * p.tidy * S(time * 1.3) + 0.15 * z, 0.05 * S(time * 0.9) * calm + 0.24 * z + 0.05 * S(ph) * w); 
      const back = 0.75 * p.cling + 0.35 * w - 0.35 * p.fright + 0.45 * z, flick = Math.pow(Math.max(0, S(time * 0.83 + 1)), 40) * 0.5 * calm; r('earL', -back + flick, 0, -0.12 * p.cling - 0.25 * z); r('earR', -back + 0.6 * flick, 0, 0.12 * p.cling + 0.25 * z); B.earL.scale.setScalar(1 + 0.10 * p.fright); B.earR.scale.setScalar(1 + 0.10 * p.fright);
      // Eyes: a blink now and then, wide in a fright, a line in her sleep.
      blink = (time * 0.37) % 1; const lid = blink > 0.965 ? 1 - Math.abs((blink - 0.9825) / 0.0175) : 0, open = clamp((1 - 0.9 * lid) * (1 - 0.93 * z) * (1 + 0.22 * p.fright) * (1 - 0.35 * p.tidy), 0.07, 1.3); for (const e of ['eyeL', 'eyeR'] as const) { B[e].scale.set(1 + 0.14 * p.fright + 0.16 * z, open, z > 0.5 ? 0.9 : 1); B[e].position.y = rest[e].y - 0.022 * z; }
      const o = clamp(p.fright * 1.15 + 0.5 * p.up * p.ease, 0, 1.2); B.mouth.scale.set(0.45 + 0.6 * o, 0.14 + 0.95 * o, 1);
      // Arms. Left and right mirror each other in y and z.
      const arm = (s: 1 | -1) => { const A = s > 0 ? 'armL' : 'armR', H = s > 0 ? 'handL' : 'handR', pg = s < 0 ? p.peg * (1 - z) : 0, wave = S(time * 13 + (s > 0 ? 0 : 1.9)), fr = p.fright * (1 - p.cling) * (1 - p.carry) * (1 - p.hang) * (1 - z);
        // Folded before her, unless there is something better to do with them.
        let ax = -0.42, az = 0.16, hx = -1.15, hz = -0.62; const to = (k: number, a: number, b: number, c: number, d: number) => { ax = L(ax, a, k); az = L(az, b, k); hx = L(hx, c, k); hz = L(hz, d, k); };
        to(p.tidy, -0.75 + 0.35 * S(time * 6 + (s > 0 ? 0 : 1.6)), 0.12, -0.6, -0.2); to(w * (1 - p.carry), 0.75 * S(ph + (s > 0 ? 0 : Math.PI)), 0.22, -0.7, -0.1); to(p.cling, -0.10, 0.62, -0.25, 0.25); to(p.cling * p.fright, -0.4 + 0.5 * wave, 1.9 + 0.55 * wave, -0.3, 0.2); to(fr, -1.5 + 0.12 * wave, 0.45, -1.35, -0.35); to(p.carry, -1.35, 0.42, -0.35, -0.75); to(p.hang, -3.0, 0.95, -0.1, -0.55); to(pg, -0.95 + 0.05 * S(time * 1.7), 0.18, -1.55, 0.10); to(z, -0.85, 0.05, -1.35, -0.75);
        r(A, ax, 0, az * s); r(H, hx, 0, hz * s); }; arm(1); arm(-1); B.peg.scale.setScalar(Math.max(0.001, p.peg * (1 - z))); r('peg', 1.5, 0, 0);
      for (const s of [1, -1] as const) { const q = s > 0 ? 'legL' : 'legR', sw = S(ph + (s > 0 ? 0 : Math.PI)); r(q, -1.38 * sit * (1 - 0.25 * z) + 0.85 * w * sw + p.hang * (0.35 + 0.3 * S(time * 5 + s)) + p.cling * p.fright * 0.4 * S(time * 15 + s), 0, s * (0.10 * sit - 0.12 * p.cling * p.sit)); B[q].position.set(rest[q].x, rest[q].y - 0.03 * sit + 0.035 * w * Math.max(0, sw), rest[q].z + 0.10 * sit); }
      r('keys', 0.1 * S(time * 2) - 0.4 * w * Math.abs(S(ph)), 0, 0.3 * p.lean + 0.25 * w * S(ph * 2));
      // Her tail stands like a question mark, streams when she runs, bristles in a fright, and is her blanket when she sleeps.
      const lazy = S(time * 1.6), run = Math.max(w, p.cling * 0.7), fluff = 1 + 0.30 * p.fright + 0.12 * p.ease; const T = ['t1', 't2', 't3', 't4', 't5'] as const, stand = [-1.55, 0.55, 0.62, 0.42, -0.55], flow = [-1.75, 0.10, 0.12, -0.08, -0.10], curl = [-0.35, 0.30, 0.62, 0.72, 0.5];
      T.forEach((n, i) => { r(n, L(L(stand[i], flow[i], run), curl[i], z) + (0.05 * lazy + 0.10 * run * S(time * 9 - i * 0.9)) * (i ? 1 : 0.3) - 0.35 * p.fright * (i === 1 ? -1 : 0), 0, L(0.10 * S(time * 1.6 - i * 0.7) + 0.12 * run * S(time * 7 - i), i ? 0 : -1.32, z)); }); B.t3.scale.set(fluff, 1, fluff); B.t2.scale.set(1, 1, 1); B.bow.scale.setScalar(1 + 0.12 * p.ease); r('bow', 0, 0, 0.12 * S(time * 2.4) * p.ease);
    },
  };
}
