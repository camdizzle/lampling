/** Old Vigil on the board: his body, his neck and his sleeping head, and the feathers of the sun, which was his tail all along. He is drawn as he lies in the end, along the north edge of the land with his head on its corner; `pose` says how far he has got. */
import * as THREE from 'three';
import { C, SLOT, V, ball, clamp, feather, land, lerp, limb, mat, quad, smoothstep, type Kit } from './kit';
import { FAR_AT, NEAR_AT, TALL } from './leg';
import { EVENING_ONLY, FEATHERS, gone, type Joint, type Rig } from './rig';
import { lid } from './corner';
import { h1 } from '../../scenery-kit';

const LILAC = C(0xb3a1fa), VIOLET = C(0x7c66e6), ROSE = C(0xff86b0), BLUSH = C(0xffd3df), CYAN = C(0x4fc6f0), MINT = C(0xb8fbf4), PALE = C(0xe9e2ff), WHITE = C(0xffffff), BLUE = 0x5a74f2, INK = 0x17154e, UP = V(0, 1, 0), FRONT = V(0, 0, 1);
/** His back runs from the breast (u 0, in the west) to the root of the tail (u 1). */
const MID = { x0: -4.9, x1: 4.6, y: 0.10, z: -6.95 }, high = (u: number) => 2.95 * Math.pow(Math.sin(Math.PI * (0.11 + 0.83 * Math.pow(clamp(u, 0, 1.05), 0.76))), 0.74);
/** A point on him: `u` along his back, `a` round it (0 towards us, a quarter turn up), `out` above the feathers. */
export function on(u: number, a: number, out = 0, o = V(0, 0, 0)) { const h = high(u); return o.set(lerp(MID.x0, MID.x1, u), MID.y + Math.sin(a) * (h + out), MID.z + 0.35 * Math.sin(u * 3.1) + Math.cos(a) * (h * 0.66 + out)); }
const TAIL_AT = V(4.35, 1.35, -7.25), /** feathers in each ring of the sun, how long and how wide, and its colours */ RINGS: [number, number, number, number, number][] = [[13, 5.9, 1.45, 0xe8701e, 0xffb44e], [11, 4.4, 1.25, 0xf28a1c, 0xffcf62], [9, 2.95, 1.02, 0xffac32, 0xffeaa0]];

/** Upright, looking at him; and as he lies. */
const facing = (x: THREE.Vector3, up: THREE.Vector3) => { const X = x.normalize(), Z = X.clone().cross(up).normalize(), Y = Z.clone().cross(X); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); };

/** Where a feather lies: `x` along it from its root, `y` across. */
type Lie = (x: number, y: number, o: THREE.Vector3) => THREE.Vector3;
const P0 = V(0, 0, 0), PX = V(0, 0, 0), PY = V(0, 0, 0), NN = V(0, 0, 0), N3 = V(0, 0, 0), SIDE = V(0, 0, 0), FULL = [0, 0.34, 0.62, 0.84, 0.955, 1], SHORT = [0.34, 0.62, 0.84, 0.955, 1], LONG = [0.06, 0.30, 0.52, 0.70, 0.84, 0.94, 0.985, 1];
/** One feather of paper that follows what it lies on: a round tip, a fold along its quill, dark where the next one covers it and light at its edge. */
function plume(k: Kit, lie: Lie, len: number, wide: number, dark: THREE.Color, light: THREE.Color, edge: THREE.Color, rows = SHORT) {
  const w = (v: number) => wide * 0.5 * (v < 0.62 ? 0.80 + 0.20 * smoothstep(v, 0, 0.62) : Math.sqrt(Math.max(0, 1 - ((v - 0.62) / 0.38) ** 2))), at = rows.map(v => { const x = v * len, h = w(v), g = [-1, 0, 1].map(e => lie(x, e * h, V(0, 0, 0))); lie(x + 0.02, 0, PX); lie(x, 0.02, PY); lie(x, 0, P0); NN.copy(PX.sub(P0)).cross(PY.sub(P0)).normalize(); SIDE.copy(PY).normalize(); g[1].addScaledVector(NN, h * 0.13); const c = C(0).copy(dark).lerp(light, smoothstep(v, 0.30, 0.86)), e = C(0).copy(c).lerp(edge, 0.25 + 0.75 * smoothstep(v, 0.62, 0.95)); return { g, c, e, l: NN.clone().addScaledVector(SIDE, -0.20).normalize(), r: NN.clone().addScaledVector(SIDE, 0.20).normalize() }; });
  const put = (p: THREE.Vector3, n: THREE.Vector3, c: THREE.Color) => k.vert(p.x, p.y, p.z, n.x, n.y, n.z, c);
  for (let i = 0; i + 1 < at.length; i++) { const a = at[i], b = at[i + 1], end = i + 2 === at.length; for (const s of [0, 1]) { const n = s ? 'r' : 'l', [p, q] = s ? [1, 2] : [0, 1], ca = s ? [a.c, a.e] : [a.e, a.c], cb = s ? [b.c, b.e] : [b.e, b.c]; put(a.g[p], a[n], ca[0]); put(b.g[1], b[n], end ? b.e : s ? cb[0] : cb[1]); put(a.g[q], a[n], ca[1]); if (end) continue; put(a.g[s ? 2 : 0], a[n], a.e); if (s) { put(b.g[1], b[n], b.c); put(b.g[2], b[n], b.e); } else { put(b.g[0], b[n], b.e); put(b.g[1], b[n], b.c); } } }
}

export function buildBird(rig: Rig) {
  const at = (p: THREE.Vector3) => new THREE.Matrix4().makeTranslation(p.x, p.y, p.z), root = rig.joint(null), pivot = V(0, -1, MID.z), hull = rig.joint(root, pivot, at(pivot)), q = C(0), w = C(0);
  // ---- the body: overlapping feathers on a round back, a folded wing in three layers
  rig.when = EVENING_ONLY; const LEN = MID.x1 - MID.x0, SHADE = C(0x4a3ab4);
  rig.draw(hull, k => { const A = 20, B = 16; for (let i = 0; i < B; i++) for (let j = 0; j < A; j++) { const u0 = i / B, u1 = (i + 1) / B, a0 = lerp(-0.7, 3.3, j / A), a1 = lerp(-0.7, 3.3, (j + 1) / A); quad(k, on(u0, a0, -0.04), on(u0, a1, -0.04), on(u1, a1, -0.04), on(u1, a0, -0.04), SHADE); } });
  rig.draw(hull, k => {
    for (let i = 0; i < 20; i++) { const u = lerp(-0.045, 0.965, i / 19), n = Math.max(6, Math.round(high(u) * 4.6)); for (let j = 0; j < n; j++) { const a = lerp(-0.30, 2.05, (j + (i % 2) * 0.5) / n), h = Math.max(0.5, high(u) * 0.84), r = h1(i * 7 + j), breast = u < 0.13; w.copy(VIOLET).lerp(SHADE, 0.45); q.copy(LILAC).lerp(PALE, 0.15 + 0.35 * r + 0.25 * Math.sin(a)); if (breast) { w.copy(ROSE).lerp(VIOLET, 0.55); q.copy(ROSE).lerp(PALE, 0.10 + 0.2 * r); } plume(k, (x, y, o) => on(u + x / LEN, a + y / h, 0.015 + 0.17 * x, o), 0.98, 0.74 * (0.75 + 0.25 * Math.min(1, high(u) / 2)), w, q, breast ? BLUSH : PALE); } }
    // the folded wing: long feathers with the colour of clear evenings at their ends, and two shorter rows over them
    for (const [n, l0, l1, wide, a0, a1, u0, u1, out, c0, c1, c2] of [[9, 5.0, 3.7, 0.86, 0.02, 1.02, 0.25, 0.40, 0.17, VIOLET, CYAN, MINT], [8, 3.2, 2.4, 0.78, 0.26, 1.12, 0.18, 0.30, 0.30, VIOLET, C(0x7f8cf8), PALE], [8, 1.7, 1.3, 0.66, 0.42, 1.22, 0.13, 0.23, 0.42, LILAC, C(0xd8ccff), WHITE]] as [number, number, number, number, number, number, number, number, number, THREE.Color, THREE.Color, THREE.Color][]) for (let i = 0; i < n; i++) { const e = (n - 1 - i) / (n - 1), a = lerp(a0, a1, e), u = lerp(u0, u1, e), o0 = out + 0.012 * i; plume(k, (x, y, o) => on(u + x / LEN, a - 0.030 * x * (1 - e) + y / 2.3, o0 + 0.012 * x, o), lerp(l0, l1, e), wide, c0, c1, c2, LONG); }
  }, 0.95, FEATHERS);
  // ---- the tail
  const tail = RINGS.map(([n, long, wide, c0, c1], r) => Array.from({ length: n }, (_, i) => { const e = i / (n - 1) - 0.5, j = rig.joint(root, TAIL_AT.clone().add(V(-0.12 * r, 0.10 * r, 0.16 * r + 0.012 * i))); j.rotation.order = 'YXZ'; const l = long * (0.94 + 0.10 * h1(i * 3 + r));
    rig.draw(j, k => { k.lit(0.10, () => feather(k, V(0, 0.2, 0), UP, FRONT, l, wide, 0.03, c0, c1, 7)); });
    rig.draw(j, k => { k.lit(0.10, () => { limb(k, [V(0, 0.2, 0.03), V(0, l * 0.5, 0.10), V(0, l * 0.92, -0.02)], 0.035, 0.012, 4, 4, 0xfff0c0, 0); const y = l * 0.83, z = 0.10; for (const [s, c, o] of [[0.30, r === 0 ? 0xf0405a : r === 1 ? 0xf05a28 : 0xff8a30, 0], [0.19, 0xffe49a, 0.012], [0.11, r === 1 ? 0x3450d8 : 0x5a3ad0, 0.024]] as const) k.add(new THREE.CircleGeometry(s * wide * 0.72, 14), c, mat(0, y - o * 3, z + o, 0, 0.03, 0, 1, 1.25, 1)); }); }, 0.95, FEATHERS); return { j, open: -e * 4.1, shut: -Math.PI / 2 - 0.16 - e * lerp(0.34, 0.55, r / 2), side: e }; }));
  // ---- the neck, over the north-west corner and round it
  const PTS = [V(-3.9, 1.05, -6.95), V(-5.4, 1.85, -7.2), V(-7.2, 1.95, -6.9), V(-8.45, 1.55, -5.8), V(-8.15, 1.20, -4.55)], HEAD = V(-6.98, land(1.02, 0.25) + 0.76, -3.66), cv = new THREE.CatmullRomCurve3([...PTS, HEAD.clone().add(V(-0.5, 0.05, -0.25))]), J = 7, thick = (u: number) => lerp(1.32, 0.66, smoothstep(u, 0, 0.8)), knots = Array.from({ length: J }, (_, i) => cv.getPointAt(i / J)), neck: Joint[] = [];
  knots.forEach((p, i) => { neck.push(rig.joint(i ? neck[i - 1] : root, i ? p.clone().sub(knots[i - 1]) : p, at(p))); });
  { const F = 21, S = 14, fr = cv.computeFrenetFrames(F, false), pts = Array.from({ length: F + 1 }, (_, i) => cv.getPointAt(i / F)), ring = (i: number, j: number, out = 0) => { const a = (j / S) * 6.283, r = thick(i / F) + out; return pts[i].clone().addScaledVector(fr.normals[i], Math.cos(a) * r).addScaledVector(fr.binormals[i], Math.sin(a) * r); }; let u = 0; const share = (): [number, number, number] => { const v = clamp(u * J, 0, J - 0.001), i = Math.floor(v); return [neck[i].no, neck[Math.min(J - 1, i + 1)].no, smoothstep(v - i, 0.5, 1) * 0.5 + (i < J - 1 ? 0.0 : 0)]; };
    const tube = (v: number, a: number, out: number, o: THREE.Vector3) => { const f = clamp(v, 0, 1) * F, i = Math.min(F - 1, Math.floor(f)), t = f - i, r = thick(v) + out, c = Math.cos(a) * r, s = Math.sin(a) * r; o.copy(pts[i]).lerp(pts[i + 1], t); N1.copy(fr.normals[i]).lerp(fr.normals[i + 1], t); N2.copy(fr.binormals[i]).lerp(fr.binormals[i + 1], t); return o.addScaledVector(N1, c).addScaledVector(N2, s); }, N1 = V(0, 0, 0), N2 = V(0, 0, 0), M = V(0, 0, 0), long = cv.getLength();
    rig.draw(share, k => { for (let i = 0; i < F; i++) for (let j = 0; j < S; j++) { u = (i + 0.5) / F; quad(k, ring(i, j, -0.04), ring(i, j + 1, -0.04), ring(i + 1, j + 1, -0.04), ring(i + 1, j, -0.04), SHADE); } });
    rig.draw(share, k => { const R = 24; for (let i = 0; i <= R; i++) { u = lerp(0.03, 1, i / R); const v = u, n = Math.round(thick(u) * 10), rose = i % 9 === 5 || i % 9 === 6; for (let j = 0; j < n; j++) { const a = ((j + (i % 2) * 0.5) / n) * 6.283, r = h1(i * 5 + j); tube(v, a, 0, N3); tube(v, a, 1, M).sub(N3); if (M.y < -0.35) continue; w.copy(VIOLET).lerp(SHADE, 0.45); q.copy(LILAC).lerp(PALE, 0.1 + 0.35 * r + 0.25 * M.y); if (rose) { w.copy(ROSE).lerp(VIOLET, 0.5); q.copy(ROSE).lerp(PALE, 0.15 * r); } plume(k, (x, y, o) => tube(v - x / long, a + y / thick(v), 0.012 + 0.15 * x, o), 0.70, 0.66 * thick(v) ** 0.5 * 0.92, w, q, rose ? BLUSH : PALE, i === R ? FULL : SHORT); } } }, 0.95, FEATHERS); }
  // ---- the head
  const head = rig.joint(neck[J - 1], HEAD.clone().sub(knots[J - 1])), upper = [1, -1].map(s => rig.joint(head, V(0.40, 0.18, s * 0.56))), pupils = [1, -1].map(s => rig.joint(head, V(0.40, 0.18, s * 0.56))), jaw = rig.joint(head, V(0.72, -0.28, 0)), A = 1.06, D = 0.90, E = 0.84;
  rig.draw(head, k => {
    k.add(new THREE.SphereGeometry(1, 22, 14), (_x, y, _z, o) => { o.copy(LILAC).lerp(ROSE, smoothstep(y, 0.0, -0.6) * 0.6); }, mat(0, 0, 0, 0, 0, 0, A, D, E));
    for (const s of [1, -1]) { ball(k, 0xfff3cf, 0.335, 0.40, 0.18, s * 0.56, 1, 2); k.add(new THREE.SphereGeometry(0.36, 14, 6, 0, Math.PI * 2, 2.02, 1.12), LILAC, mat(0.40, 0.18, s * 0.56)); if (s > 0) for (let i = 0; i < 4; i++) feather(k, V(0.60 - i * 0.15, 0.74 - 0.035 * i, 0.50 + 0.02 * i), V(-0.80, 0.16 - 0.12 * i, 0.10).normalize(), V(0.1, 0.6, 1).normalize(), 0.54 - i * 0.04, 0.20, 0.14, 0xffffff, 0xe6deff, 4); ball(k, 0xff9ab8, 0.16, 0.62, -0.26, s * 0.60, 0.8, 1); }
    limb(k, [V(0.86, 0.00, 0), V(1.18, -0.02, 0), V(1.44, -0.13, 0), V(1.60, -0.36, 0)], 0.28, 0.05, 9, 9, BLUE, 0); for (const s of [1, -1]) ball(k, 0x232a8a, 0.030, 1.10, 0.10, s * 0.19, 1, 0);
    // three small feathers that never lie flat
    for (const [z, l, e] of [[-0.12, 0.50, 0.7], [0.02, 0.60, 0.25], [0.15, 0.46, -0.2]]) feather(k, V(-0.10, 0.84, z), V(-0.35 - e * 0.5, 1, z).normalize(), V(1, 0.3, 0.6).normalize(), l, 0.30, 0.45, PALE, CYAN, 5);
  });
  rig.draw(head, k => { for (let i = 0; i < 10; i++) { const a = lerp(0.72, 2.90, i / 9), n = Math.max(4, Math.round(Math.sin(a) * 13)); for (let j = 0; j < n; j++) { const b = ((j + (i % 2) * 0.5) / n) * 6.283, P = (a: number, b: number, out: number, o: THREE.Vector3) => o.set(Math.cos(a) * (A + out), Math.sin(a) * Math.cos(b) * (D + out), Math.sin(a) * Math.sin(b) * (E + out)); P(a + 0.2, b, 0, N3); if (Math.hypot(N3.x - 0.40, N3.y - 0.18) < 0.46) continue; const low = smoothstep(N3.y, 0.05, -0.5), r = h1(i * 3 + j), sn = Math.max(0.35, Math.sin(a)); w.copy(VIOLET).lerp(ROSE, low * 0.7); q.copy(LILAC).lerp(PALE, 0.2 + 0.4 * r).lerp(ROSE, low * 0.8); plume(k, (x, y, o) => P(a + x, b + y / sn, 0.012 + 0.16 * x, o), 0.52, 0.46, w, q, C(0).copy(PALE).lerp(BLUSH, low)); } } }, 0.95, FEATHERS);
  pupils.forEach((j, i) => rig.draw(j, k => { const s = i ? -1 : 1; ball(k, INK, 0.165, 0.02, 0, s * 0.205, 1.12, 1); ball(k, 0xffffff, 0.045, 0.085, 0.080, s * 0.300, 1, 1); }, 1));
  upper.forEach((j, i) => rig.draw(j, k => { const s = i ? -1 : 1; lid(k, 0xc9b9ff, 0.372, 0, 0, 0, 18); const rim: THREE.Vector3[] = []; for (let n = 0; n <= 16; n++) { const a = 0.05 + (n / 16) * (Math.PI - 0.1); rim.push(V(Math.cos(a) * 0.374, 0, s * Math.sin(a) * 0.374)); } limb(k, rim, 0.030, 0.030, 20, 5, INK, 0); for (let n = 3; n <= 13; n += 2) { const p = rim[n]; feather(k, p, p.clone().normalize().add(V(0, -0.25, 0)).normalize(), UP, 0.17, 0.055, 0.45, INK, INK, 2); } }, 1));
  rig.draw(jaw, k => { limb(k, [V(-0.05, 0.02, 0), V(0.28, -0.02, 0), V(0.62, -0.16, 0)], 0.19, 0.03, 6, 8, 0x3444b8, 0); k.add(new THREE.SphereGeometry(0.15, 10, 6), 0xf06a8c, mat(0.22, 0.08, 0, 0, 0, 0, 1.6, 0.6, 0.8)); });
  const lying = facing(V(0.90, -0.20, 0.42), V(-0.05, 0.84, -0.62)), waking = facing(V(0.52, -0.42, 0.72), V(0.05, 1, 0)), axis = V(-0.62, 0, -0.78).normalize(), R = new THREE.Quaternion(), T = V(0, 0, 0), Q2 = new THREE.Quaternion();

  return {
    /** Everything follows the slots; `time` only breathes. */
    pose(S: Float32Array, time: number, calm: boolean, near: THREE.Object3D, far: THREE.Object3D) {
      const fold = S[SLOT.fold], k = S[SLOT.bird], t = calm ? 0 : time, step = smoothstep(fold, 0, 0.42), sink = clamp((fold - 0.16) / 0.84, 0, 1), down = sink * sink * (3 - 2 * sink), over = Math.sin(clamp(k * 3.2, 0, 1) * Math.PI) * 0.16, high = (TALL - 1.6) * (1 - down) - over;
      rig.evening(fold > 0.15); gone(root, fold > 0.15 ? 1 : 0); root.position.y = high; const breath = Math.sin(t * 0.85), deep = smoothstep(k, 0.6, 1); hull.scale.set(1 + 0.004 * breath * deep, 1 + 0.018 * breath * deep - 0.04 * over, 1 + 0.010 * breath * deep);
      // he lifts the foot that he has stood on for so long, puts it under him, and folds up both legs like paper lanterns
      near.visible = far.visible = fold < 1; if (fold > 0) { near.position.lerpVectors(NEAR_AT, T.set(-1.9, NEAR_AT.y - 1.2, -6.9), step); near.position.y += 1.5 * Math.sin(step * Math.PI); near.rotation.x = 0.30 * Math.sin(step * Math.PI); far.position.copy(FAR_AT); far.position.z = lerp(FAR_AT.z, -6.95, step); for (const o of [near, far]) o.scale.y = clamp((high + 1.6) / TALL, 0.06, 1); } else { near.position.copy(NEAR_AT); far.position.copy(FAR_AT); near.rotation.x = 0; near.scale.y = far.scale.y = 1; }
      // the sun shuts, ring by ring
      tail.forEach((ring, r) => { const e = smoothstep(S[SLOT.tail + r], 0, 1), back = Math.sin(e * Math.PI) * 0.12; ring.forEach(({ j, open, shut, side }, i) => { j.rotation.set(lerp(0.02, -0.82, e), lerp(0, -0.24 - 0.05 * side, e), lerp(open * (1 + 0.012 * Math.sin(t * 0.6 + r)), shut + 0.012 * Math.sin(t * 0.85 + i * 0.4 + r) * deep, e) + back * side); j.scale.set(lerp(1, 0.62, e), lerp(1, 0.94, e), 1); }); });
      // his neck comes down over the land, he yawns on the way, looks once more, and shuts his eyes
      const lay = smoothstep(clamp(k / 0.60, 0, 1), 0, 1), yawn = Math.sin(Math.PI * clamp((k - 0.05) / 0.46, 0, 1)) ** 1.2, shut = smoothstep(k, 0.80, 1.0), up = 1 - lay; neck.forEach((j, i) => { j.quaternion.setFromAxisAngle(axis, up * (i < 2 ? 0.34 : 0.26) + yawn * 0.03 + (i === 6 ? 0 : 0.004) * breath * deep); });
      R.copy(waking).slerp(lying, lay); neck[J - 1].updateWorldMatrix(true, false); neck[J - 1].getWorldQuaternion(Q2).invert(); head.quaternion.copy(Q2.multiply(R)); T.set(0, 0, 1); head.quaternion.multiply(R.setFromAxisAngle(T, 0.30 * yawn * up + 0.02 * breath * deep));
      jaw.rotation.z = -0.95 * yawn - 0.03 * (0.5 + 0.5 * breath) * deep; const squeeze = yawn * 0.75, open = Math.max(shut, squeeze); upper.forEach((j, i) => { const s = i ? -1 : 1; j.rotation.z = 0.55 - 0.40 * open; j.rotation.x = s * lerp(-0.42, 0.98, open); }); pupils.forEach((j, i) => { const s = i ? -1 : 1; j.rotation.set(0.32 * s, 0.24 * s, 0); });
    },
    head,
  };
}
export type Vigil = ReturnType<typeof buildBird>;
