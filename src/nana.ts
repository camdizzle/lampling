/** Nana Fathom herself: a snail as big as a hill, with a lighthouse for the top of her shell and a shawl round her neck. For her level, and small for the board.
 * Her shape is in nana-shape.ts, her paint in nana-mat.ts; here she is put together and moved. `createNana()` is about 10 high, her foot at the origin, looking along +x: whoever wants her smaller scales `group`. `createNana(true)` is the real one, 43 high, as nana-shell.ts and whoever draws her far away over the harbour want her; the places in `NanaPose.eyes` are in these units. */
import * as THREE from 'three';
import { C } from './worlds/fathom-look';
import { nanaMat, paint, type Paint } from './nana-mat';
import { BUD, FACE, LIGHT, SKIN, Skin, TIN, WOOL, barnacles, cap, collar, foot, hole, lighthouse, whorls, windows, type P } from './nana-shape';
import { drench } from './sea';

export interface EyePose { /** where it is; absent: up on its stalk, ahead of her */ at?: THREE.Vector3; /** the point it looks at; absent: the far end of the sea */ look?: THREE.Vector3; /** 0 wide open, 1 shut (0.46) */ lid?: number; /** how wide its pupil is, 0 to 1 (0.5) */ wide?: number; /** where its stalk takes hold, seen from the eye; absent: behind and below */ from?: THREE.Vector3; /** its own share of `tuck`, for peeping out with one eye */ tuck?: number }
/** `walk` 0 to 1: how fast she goes. `lamp`: how far her light is lit. `sit`: she has lain down. `awake`: her eyes are open. All 0 if absent. */
export interface NanaPose {
  time: number; dt: number; walk?: number; lamp?: number; sit?: number; awake?: number;
  /** 0 to 1: how far she has drawn herself in, and how hard she trembles */ tuck?: number; shiver?: number;
  /** how brightly the windows of her four storeys burn, from below; and up to which height (0 to 43) her own light has run */ lit?: number[]; run?: number;
  /** her two eyes, the one nearer to us first */ eyes?: EyePose[]; /** 0 to 1 */ smile?: number; blush?: number; startled?: number; /** 0 to 1: how far the inner ends of her brows go up */ worry?: number;
  /** which way the beam of her lamp points, in radians, 0 along +x; absent: no beam */ beam?: number;
}
export interface Nana { group: THREE.Group; update(p: NanaPose): void; /** where the middle of her head and of her two eyes are, in her own units */ head: THREE.Vector3; eyes: THREE.Vector3[]; /** her lamp, in her own units */ lamp: THREE.Vector3 }

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), L = THREE.MathUtils.lerp, UP = v(0, 1, 0);
export const EYE = 1.95;
/** Where her head is when she looks out, and when she hides. */
const HEAD = { out: v(20.9, 11.2, 5.8), in: v(16.4, 6.5, 4.8), yaw: 0.56 }, NECK = [v(11.0, 1.6, 4.2), v(18.9, 0.6, 5.2)], EYES = [v(18.8, 19.4, 7.8), v(23.8, 20.4, 4.8)], ROOT = [v(-1.02, 2.72, 0.3), v(1.02, 2.72, 0.3)];

/** Tubes whose course changes with every picture, all in one mesh. */
class Tubes {
  pos: Float32Array; nor: Float32Array; g = new THREE.BufferGeometry(); private T = v(0, 0, 0); private A = v(0, 0, 0); private B = v(0, 0, 0); private O = v(0, 0, 0);
  constructor(n: number, private N: number, private M: number, col: number) {
    const V = n * (N + 1) * (M + 1), k = new Float32Array(V * 4), c = new Float32Array(V * 3), C1 = new THREE.Color(col), ix: number[] = []; this.pos = new Float32Array(V * 3); this.nor = new Float32Array(V * 3);
    for (let q = 0, w = 0; q < n; q++) for (let j = 0; j <= N; j++) for (let i = 0; i <= M; i++, w++) { k[w * 4] = SKIN; k[w * 4 + 2] = i / M; k[w * 4 + 3] = j / N; C1.toArray(c, w * 3); if (j < N && i < M) { const a = w, b = w + 1, d = w + M + 1, e = d + 1; ix.push(a, b, d, b, e, d); } }
    this.g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); this.g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3)); this.g.setAttribute('color', new THREE.BufferAttribute(c, 3)); this.g.setAttribute('aK', new THREE.BufferAttribute(k, 4)); this.g.setIndex(ix);
  }
  set(q: number, p: THREE.Vector3[], r: (t: number) => number, wide = 1) {
    const { N, M, T, A, B, O } = this; let w = q * (N + 1) * (M + 1) * 3; for (let j = 0; j <= N; j++) {
      const t = j / N, s = 1 - t, R = r(t), dR = (r(Math.min(1, t + 0.02)) - r(Math.max(0, t - 0.02))) / 0.04; O.set(0, 0, 0).addScaledVector(p[0], s * s * s).addScaledVector(p[1], 3 * s * s * t).addScaledVector(p[2], 3 * s * t * t).addScaledVector(p[3], t * t * t); T.set(0, 0, 0).addScaledVector(p[0], -3 * s * s).addScaledVector(p[1], 3 * s * (s - 2 * t)).addScaledVector(p[2], 3 * t * (2 * s - t)).addScaledVector(p[3], 3 * t * t); const len = T.length() || 1; T.divideScalar(len);
      A.set(0.02, 0.05, 1).cross(T).normalize(); B.crossVectors(T, A); const sl = dR / len; for (let i = 0; i <= M; i++, w += 3) { const a = (i / M) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a); for (let e = 0; e < 3; e++) { const nA = A.getComponent(e), nB = B.getComponent(e); this.pos[w + e] = O.getComponent(e) + (nA * ca + nB * sa * wide) * R; this.nor[w + e] = nA * ca + nB * sa - T.getComponent(e) * sl; } }
    }
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
  }
}

/** Her head, its middle at the origin, looking along +z: round, with full cheeks, a small chin, and two feelers under it. */
function head(k: Skin, near: boolean) {
  const M = near ? 56 : 24, N = near ? 36 : 16, bump = (n: THREE.Vector3, q: THREE.Vector3, w: number) => Math.exp((n.dot(q) - 1) / w), Q = [v(-0.72, -0.24, 0.62).normalize(), v(0.72, -0.24, 0.62).normalize(), v(0, -0.7, 0.7).normalize(), v(0, -0.1, 1).normalize(), v(-0.33, 0.9, 0.1).normalize(), v(0.33, 0.9, 0.1).normalize()];
  k.rows(Array.from({ length: N + 1 }, (_, j) => Array.from({ length: M }, (_, i) => { const a = (i / M) * Math.PI * 2, b = (j / N - 0.5) * Math.PI, n = v(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)), r = 3.0 * (1 + 0.17 * (bump(n, Q[0], 0.1) + bump(n, Q[1], 0.1)) + 0.05 * bump(n, Q[2], 0.05) + 0.06 * bump(n, Q[3], 0.12) + 0.13 * (bump(n, Q[4], 0.05) + bump(n, Q[5], 0.05))), slim = 1 - 0.16 * Math.max(0, n.y); return [n.x * r * 1.08 * slim, n.y * r, n.z * r * slim]; })), (i, j) => [i / M, j / N], C.skin, FACE, 0, true);
  for (const s of [-1, 1]) { k.rope(C.skin, [[s * 0.95, -2.1, 2.0], [s * 1.35, -2.5, 2.7], [s * 1.85, -2.5, 3.3], [s * 2.15, -2.1, 3.65]], t => 0.33 - 0.10 * t, near ? 12 : 5, near ? 12 : 6, SKIN); k.ball(0xff8a7a, 0.34, s * 2.2, -1.98, 3.72, SKIN, 0, 1, near ? 14 : 7); }
}
/** One of her brows: a tuft of white wool, above an eye that looks along +z. */
function brow(k: Skin, near: boolean) { k.rope(0xfffaf0, Array.from({ length: 7 }, (_, i) => { const q = i / 3 - 1; return [q * 1.3, -0.42 * q * q + 0.10 * Math.sin(i * 2.2), -0.30 * q * q]; }), t => 0.08 + 0.36 * Math.pow(Math.sin(Math.PI * t), 0.7) * (1 + 0.14 * Math.sin(t * 40)), near ? 26 : 8, near ? 10 : 5, WOOL, 0.7); }
/** Her shawl, round her neck: its middle at the origin, up along +y, its knot towards +z. */
function shawl(k: Skin, near: boolean) {
  const M = near ? 72 : 30, N = near ? 14 : 6, f = (i: number, j: number): P => { const a = (i / M) * Math.PI * 2, q = j / N, d = Math.pow(1 - q, 1.0), point = Math.pow(Math.max(0, Math.cos(a)), 6), R = 2.86 + 1.55 * Math.pow(d, 1.25) + d * 0.22 * Math.sin(a * 9 + 0.7) + 0.12 * Math.sin(q * 3.14); return [Math.sin(a) * R, 1.25 - 2.9 * d - 1.35 * point * d + 0.14 * d * Math.cos(a * 9), Math.cos(a) * R * 1.02 + point * 0.4]; };
  k.rows(Array.from({ length: N + 1 }, (_, j) => Array.from({ length: M }, (_, i) => f(i, j))), (i, j) => [i / M, j / N], C.tower, WOOL, 0, true);
  // A rolled collar, a knot, and glass floats from old nets for a fringe.
  k.rope(0xff8a4a, Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * Math.PI * 2 + 0.01; return [Math.sin(a) * 2.95, 1.3 + 0.1 * Math.sin(a * 2), Math.cos(a) * 2.95]; }), 0.34, near ? 48 : 18, near ? 9 : 5, WOOL, 0.3); if (!near) return;
  k.ball(0xff8a4a, 0.52, 0, 1.0, 3.35, WOOL, 0.3, 0.85, 14); for (const s of [-1, 1]) k.rope(0xff8a4a, [[s * 0.2, 0.9, 3.5], [s * 0.6, 0.1, 3.95], [s * 0.75, -0.9, 4.15]], t => 0.22 + 0.2 * t, 8, 9, WOOL, 0.3);
  const cols = [0xff6a4a, 0xffc048, 0x3ad0b0, 0x5a8aff, 0xffa8c8]; for (let i = 0; i < 24; i++) { const p = f((i / 24) * M, 0), s = 1.02; k.beam(C.rope, [p[0], p[1] + 0.05, p[2]], [p[0] * s, p[1] - 0.24, p[2] * s], 0.035, 0.035, 4, TIN); k.ball(cols[i % 5], 0.21, p[0] * s, p[1] - 0.42, p[2] * s, BUD, 0.35, 1, 10); }
}
/** The ball of an eye. Lids, iris and all are painted by nana-mat.ts; it looks along +z. */
function ball(near: boolean) { const g = new THREE.SphereGeometry(EYE, near ? 44 : 20, near ? 32 : 14), n = g.attributes.position.count, c = new Float32Array(n * 3), k = new Float32Array(n * 4), C1 = new THREE.Color(C.skin); for (let i = 0; i < n; i++) { C1.toArray(c, i * 3); k[i * 4] = 12; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('aK', new THREE.BufferAttribute(k, 4)); return g; }
const BEAM = 60;
/** The beam: two long cones of light, thin at the ends. It costs one pass over what it covers and nothing else. */
function beam(U: { value: number }) {
  const g = new THREE.CylinderGeometry(7.5, 0.6, BEAM, 28, 1, true).translate(0, BEAM / 2 + 0.8, 0).rotateZ(-Math.PI / 2), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uOn: U, uC: { value: new THREE.Color(0xffd890) } }, vertexShader: 'varying float l; varying vec3 n, w; void main(){ l = position.x / 61.0; n = normalize(normalMatrix * normal); vec4 q = modelViewMatrix * vec4(position, 1.0); w = -q.xyz; gl_Position = projectionMatrix * q; }', fragmentShader: 'uniform float uOn; uniform vec3 uC; varying float l; varying vec3 n, w; void main(){ float e = pow(abs(dot(normalize(n), normalize(w))), 1.6); gl_FragColor = vec4(uC * uOn * e * pow(1.0 - l, 1.5) * 0.34, 1.0); }' });
  const o = new THREE.Mesh(g, m); o.renderOrder = 7; o.frustumCulled = false; return o;
}

export function createNana(full = false, near = full): Nana {
  const group = new THREE.Group(), all = new THREE.Group(), P0: Paint = paint(), E = [paint(), paint()], mat = drench(nanaMat(P0)), eyeMat = E.map(e => drench(nanaMat({ ...P0, uEye: e.uEye }))); group.name = 'nana'; group.add(all); if (!full) all.scale.setScalar(10 / LIGHT.top);
  const make = (k: Skin, cast = true) => { const m = new THREE.Mesh(k.geometry(), mat); m.castShadow = cast; m.receiveShadow = true; return m; };
  // What does not move by itself: shell, lighthouse, windows. And her foot, which moves in the shader.
  const s = new Skin(); whorls(s, near ? 84 : 34); collar(s, near); lighthouse(s, near ? 32 : 16); for (const w of windows()) hole(s, w); if (near) barnacles(s);
  const shell = make(s); all.add(shell); const f = new Skin(); foot(f, near ? 150 : 60); const sole = make(f); all.add(sole); const kc = new Skin(); cap(kc, near ? 28 : 14); const hat = make(kc); hat.position.y = LIGHT.cap; all.add(hat);
  const kh = new Skin(); head(kh, near); const face = make(kh); all.add(face); const ks = new Skin(); shawl(ks, near); const wrap = make(ks); all.add(wrap);
  const tubes = new Tubes(3, near ? 26 : 12, near ? 22 : 10, C.skin), neck = new THREE.Mesh(tubes.g, mat); neck.castShadow = neck.receiveShadow = true; neck.frustumCulled = false; all.add(neck);
  const eg = ball(near), eyes = [0, 1].map(i => { const m = new THREE.Mesh(eg, eyeMat[i]); m.castShadow = true; all.add(m); return m; }), kb = new Skin(); brow(kb, near); const bg = kb.geometry(), brows = [0, 1].map(() => { const m = new THREE.Mesh(bg, mat); all.add(m); return m; });
  // Her lamp: a round pane, and light that is there only once it burns.
  const lampU = { value: 0 }, core = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.16, LIGHT.cap - LIGHT.gallery - 0.5, 20, 1), new THREE.MeshStandardMaterial({ color: 0x141c38, roughness: 0.15, emissive: C.lamp, emissiveIntensity: 0 })); core.position.y = (LIGHT.cap + LIGHT.gallery) / 2 + 0.2; drench(core.material); all.add(core); const ray = beam(lampU); ray.position.y = LIGHT.lamp; ray.visible = false; all.add(ray);

  const at = { head: HEAD.out.clone(), eyes: EYES.map(q => q.clone()), lamp: v(0, LIGHT.lamp, 0) }, q = new THREE.Quaternion(), tilt = new THREE.Quaternion(), M = new THREE.Matrix4(), g = [v(1, 0, 0), v(1, 0, 0)], a = v(0, 0, 0), b = v(0, 0, 0), c = v(0, 0, 0), bez = [v(0, 0, 0), v(0, 0, 0), v(0, 0, 0), v(0, 0, 0)], blink = [3, 3], O = v(0, 0, 0), N = v(0, 0, 0);
  return { group, head: at.head, eyes: at.eyes, lamp: at.lamp, update(p) {
    const t = p.time, walk = p.walk ?? 0, tuck = p.tuck ?? 0, sit = p.sit ?? 0, awake = p.awake ?? 1, sh = (p.shiver ?? 0) * 0.07 * Math.sin(t * 61), step = walk * Math.sin(t * 1.5), breath = Math.sin(t * 0.9);
    const lit = p.lit; P0.uLit.value.set(lit?.[0] ?? 0, lit?.[1] ?? 0, lit?.[2] ?? 0, lit?.[3] ?? 0); P0.uRun.value = p.run ?? ((p.lamp ?? 0) > 0 ? (p.lamp ?? 0) * 50 : -50); P0.uMood.value.set(walk, p.smile ?? 0.5, p.blush ?? 0.5, p.startled ?? 0);
    all.position.set(sh * 0.6, -0.55 * sit + 0.05 * step, sh * 0.3); shell.rotation.z = hat.rotation.z = 0.012 * step + sh * 0.02; shell.position.y = 0.05 * breath; hat.position.set(0, LIGHT.cap + 0.05 * breath - 1.1 * tuck, 0); hat.rotation.x = 0.03 * Math.sin(t * 0.7); core.position.x = 0;
    // Head and neck: they lean forward as she goes, and sink into the lip of her shell when she is frightened.
    const H = at.head.lerpVectors(HEAD.out, HEAD.in, tuck); H.x += 0.35 * step + sh; H.y += (1 - tuck) * (0.16 * breath - 1.6 * sit); face.position.copy(H); face.rotation.set(0.05 * breath * (1 - tuck) + 0.18 * tuck, HEAD.yaw, 0.03 * Math.sin(t * 0.5));
    bez[0].copy(NECK[0]); bez[1].copy(NECK[1]).lerp(HEAD.in, tuck * 0.6); bez[2].copy(H).add(O.set(-0.3, L(-5.2, -1.4, tuck), -0.5)); bez[3].copy(H).add(O.set(-0.25, -0.9, -0.4)); tubes.set(0, bez, u => 3.9 - 1.42 * Math.sin(Math.min(1, u * 1.25) * 1.5708) + 0.3 * u * u, 1.12);
    a.copy(H).add(O.set(-0.3, L(-3.35, -2.6, tuck), -0.45)); wrap.position.copy(a); wrap.rotation.set(0.05, HEAD.yaw * 0.9, -0.06 - 0.14 * (1 - tuck)); wrap.scale.set(1, L(1, 0.7, tuck), 1);
    // Eyes: up on their stalks and looking out over the sea, or wherever she wants them.
    for (let i = 0; i < 2; i++) {
      const e = p.eyes?.[i], P1 = at.eyes[i], tk = e?.tuck ?? tuck; if (e?.at) P1.copy(e.at); else P1.copy(EYES[i]).add(O.set(0.5 * Math.sin(t * 0.37 + i * 1.3) + 0.4 * step, 0.35 * Math.sin(t * 0.53 + i * 2.1) - 1.6 * sit, 0.3 * Math.sin(t * 0.41 + i)));
      N.copy(ROOT[i]).applyQuaternion(face.quaternion); b.copy(N).add(H); if (tk > 0) P1.lerp(c.copy(N).multiplyScalar(1.45).add(H), tk);
      if (e?.look) c.copy(e.look).sub(P1).normalize(); else c.set(0.80 + 0.10 * Math.sin(t * 0.23), 0.06 + 0.05 * Math.sin(t * 0.31 + 1), 0.62).normalize(); if (tk > 0) c.lerp(O.set(0.35, -0.1, 0.9), tk).normalize(); g[i].lerp(c, p.dt > 0 ? 1 - Math.exp(-7 * p.dt) : 1).normalize();
      M.lookAt(g[i], O.set(0, 0, 0), UP); q.setFromRotationMatrix(M); eyes[i].quaternion.copy(q); eyes[i].position.copy(P1);
      // The stalk comes up out of her head and takes hold of the eye from behind and below.
      if (e?.from) a.copy(e.from).normalize(); else a.set(-g[i].x * 0.62, -g[i].y * 0.62 - 0.78, -g[i].z * 0.62).normalize(); const far = b.distanceTo(P1); bez[0].copy(b).addScaledVector(N, -0.42); bez[1].copy(b).addScaledVector(N, 0.12 * far); bez[1].y += 0.10 * far; bez[2].copy(P1).addScaledVector(a, EYE * 0.8 + 0.34 * far * (1 - tk)); bez[3].copy(P1).addScaledVector(a, EYE * 0.72);
      tubes.set(1 + i, bez, u => 0.58 + 0.72 * (1 - u) ** 3.2 + 0.5 * u ** 6);
      // Her brows ride on the upper lid; the inner ends rise when she worries.
      const wo = p.worry ?? 0.5, up = 1.04 - 0.34 * L(1, e?.lid ?? 0.46, awake) + 0.0 + 0.1 * (p.startled ?? 0); a.set((i ? -1 : 1) * 0.12, Math.sin(up), Math.cos(up)).multiplyScalar(EYE * 1.12).applyQuaternion(q); brows[i].position.copy(P1).add(a); brows[i].quaternion.copy(q).multiply(tilt.setFromEuler(new THREE.Euler(-up * 0.7, 0, (i ? -1 : 1) * (0.42 * wo - 0.12))));
      blink[i] -= p.dt; if (blink[i] < -0.22) blink[i] = 2.6 + 2.2 * Math.abs(Math.sin(t * 7.3)); if (i) blink[1] = blink[0]; const bl = blink[i] < 0 ? Math.sin((Math.PI * -blink[i]) / 0.22) : 0, lid = L(L(1, e?.lid ?? 0.46, awake), 1, tk); const u = E[i].uEye.value; u.x = L(lid, 1, bl); u.y = Math.max(0.12, lid > 0.6 ? (lid - 0.6) * 2.5 : 0, bl); u.z = e?.wide ?? 0.5; u.w = Math.min(1, Math.max(0, (e?.wide ?? 0.5) * 2 - 1));
    }
    const la = p.lamp ?? 0; lampU.value = la; (core.material as THREE.MeshStandardMaterial).emissiveIntensity = la * 3.2; ray.visible = la > 0.01 && p.beam !== undefined; if (p.beam !== undefined) ray.rotation.y = p.beam;
  } };
}
