/** Folk of The Long Noon: squints, drifters, peeps and skimmers, all far too tired, and the hero's reflection in the flats. Model front is +z. */
import * as THREE from 'three';
import { lathe, merge, noise, rng, tube } from './art';
import { createHero } from './actors-hero';
import { at, clamp, damp, smooth } from './actors-kit';
import type { Frame } from './contracts';
import { level, type CreatureKind, type Side } from './level';
import { facet, taper } from './props-kit';
import { ink, inkMat } from './props-noon';
import { wheel } from './night';
import { ROAM, napping, type Enemy, type GameEvent, type State } from './sim';
import { inPool } from './sim-base';

/** Along the edge of a thin sliver interpolated colours can run far past their ends, and one such dot would bloom like a lamp. */
function bounded<T extends THREE.Material>(m: T) { const first = m.onBeforeCompile, key = m.customProgramCacheKey(); m.onBeforeCompile = (sh, r) => { first.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = clamp(outgoingLight, vec3(0.0), vec3(6.0));\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'bounded' + key; return m; }

const TAU = Math.PI * 2, C = new THREE.Color(), mix = THREE.MathUtils.lerp, V = new THREE.Vector3(), Q = new THREE.Quaternion();

/* ------------------------------------------------------------------ rigs: one skinned mesh, so one draw, per creature */

/** A joint: its parent and where it sits at rest, in model space. */
type Joint = [parent: number, x: number, y: number, z: number];
/** Which joint moves a vertex: one, or two and the share of the second. */
type Hold = number | ((x: number, y: number, z: number) => [number, number, number]);
type Piece = [g: THREE.BufferGeometry, hold: Hold, /** too small to show in its shadow */ fine?: boolean];
/** What the shadow needs comes first, so that it can stop there. */
function sew(pieces: Piece[]) {
  const all = merge([...pieces.filter(p => !p[2]), ...pieces.filter(p => p[2])].map(([g, hold]) => {
    const p = g.attributes.position, n = p.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const [a, b, k] = typeof hold === 'number' ? [hold, 0, 0] : hold(p.getX(i), p.getY(i), p.getZ(i)); si[i * 4] = a; si[i * 4 + 1] = b; sw[i * 4] = 1 - k; sw[i * 4 + 1] = k; }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); return g;
  }));
  all.userData.cast = pieces.reduce((n, p) => n + (p[2] ? 0 : p[0].attributes.position.count), 0); return all;
}
function rig(g: THREE.BufferGeometry, mat: THREE.Material, joints: Joint[], reach: number, shadow = true) {
  const m = new THREE.SkinnedMesh(g, mat), b = joints.map(() => new THREE.Bone());
  joints.forEach(([p, x, y, z], i) => { const o = p < 0 ? [0, 0, 0, 0] : joints[p]; b[i].position.set(x - (p < 0 ? 0 : o[1]), y - (p < 0 ? 0 : o[2]), z - (p < 0 ? 0 : o[3])); (p < 0 ? m : b[p]).add(b[i]); });
  m.updateMatrixWorld(true); const sk = new THREE.Skeleton(b); m.bind(sk); m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.5, 0), reach); m.castShadow = shadow; m.receiveShadow = false; m.onBeforeShadow = () => g.setDrawRange(0, g.userData.cast); m.onAfterShadow = () => g.setDrawRange(0, Infinity);
  g.addEventListener('dispose', () => sk.dispose()); return { m, b };
}

/* ------------------------------------------------------------------ eyes, shared by all */

/** An eyeball looking along +z, its lid (a cap over the upper half: turn it about x to close) and a sagging rim below. */
function eye(x: number, y: number, z: number, r: number, ball: number, lid: number, still: number, skin: number, lash: number, pupil = 0.62): Piece[] {
  const th = [Math.PI, 2, 1.2, pupil + 0.121, pupil + 0.12, pupil + 0.001, pupil, 0], g = lathe(th.map(a => [Math.sin(a) * r + 1e-5, Math.cos(a) * r] as [number, number]), 18); g.rotateX(Math.PI / 2);
  { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) n.setXYZ(i, p.getX(i) / r, p.getY(i) / r, p.getZ(i) / r); }
  const cos = [Math.cos(pupil + 0.0005) * r, Math.cos(pupil + 0.1205) * r], cap = new THREE.SphereGeometry(r * 1.1, 16, 5, 0, TAU, 0, Math.PI / 2), hem = new THREE.TorusGeometry(r * 1.09, r * 0.085, 4, 14); hem.rotateX(Math.PI / 2);
  const bag = new THREE.SphereGeometry(r * 1.06, 12, 3, 0, TAU, Math.PI * 0.68, Math.PI * 0.32);
  const wet = ink(g, (_x, _y, pz, o) => o.set(pz > cos[0] ? 0x0e0a2a : pz > cos[1] ? 0x4a63d8 : 0xfff6e8), (_x, _y, pz) => (pz > cos[0] ? 0 : pz > cos[1] ? 0.8 : 0.62));
  const spark = ink(at(new THREE.SphereGeometry(r * 0.15, 6, 4), -r * 0.26, r * 0.26, r * 0.86, 1, 1, 0.7), 0xffffff, 1.4);
  return [[wet.translate(x, y, z), ball], [spark.translate(x, y, z), ball, true], [ink(cap, skin, 0.16).translate(x, y, z), lid, true], [ink(hem, lash, 0).translate(x, y, z), lid, true], [ink(bag, skin, 0.1).translate(x, y, z), still, true]];
}

/* ------------------------------------------------------------------ the sleepwalker's nightcap: whoever wears one will come to you. Put to sleep for good, it has lost it. */

const CAP_UP = 0.17;
/** Three joints up a long cap whose hem lies at height y; `first` is its own first one. Joint 1 wears it, but it hangs from none, so that it can come off. */
const capJoints = (first: number, y: number, z: number): Joint[] => [0, 1, 2].map(i => [i ? first + i - 1 : -1, 0, y + i * CAP_UP, z]);
function capPieces(first: number, y: number, z: number, r: number): Piece[] {
  const hold: Hold = (_x, py) => { const f = clamp((py - y) / CAP_UP - 0.35, 0, 1.999), k = Math.floor(f); return [first + k, first + k + 1, smooth(f - k, 0, 1)]; }, teal = 0x0c8f93, pale = 0xd6f5ea;
  const cloth = taper([[0, y - 0.01, z], [0, y + 0.18, z], [0, y + 0.38, z], [0, y + 0.58, z]], u => r * Math.pow(1 - u, 0.85) + 0.016, 22, 14), hem = new THREE.TorusGeometry(r * 0.99, 0.034, 6, 18); hem.rotateX(Math.PI / 2);
  // Broad slanting bands, a rolled hem and a drop of crystal at the end that catches what light there is.
  return [[ink(cloth, (x, py, pz, o) => o.set(Math.sin((py - y) * 30 + Math.atan2(x, pz - z)) > 0.45 ? pale : teal), 0.5), hold], [ink(hem.translate(0, y, z), pale, 0.7), first], [ink(facet(at(new THREE.OctahedronGeometry(0.075), 0, y + 0.64, z, 0.8, 1.25, 0.8)), 0x59e6f0, 2, 1), first + 2]];
}

/* ------------------------------------------------------------------ squint and drifter: a hermit crab and its parasol */

const RIBS = 8, HUB: [number, number, number] = [0, 1.06, -0.06], RIB0 = 2, STALK = 10, BALL = 12, LID = 14, CLAW = 16, LEG = 18, CRAB_CAP = 24;
const ribAngle = (i: number) => (i / RIBS) * TAU + TAU / RIBS / 2;
/** The canopy at u (0 hub, 1 hem) under a rib: radius and drop. */
const canopy = (u: number): [number, number] => [0.72 * Math.sin(u * 1.32), -0.4 * (1 - Math.cos(u * 1.42))];
function crabJoints(): Joint[] {
  const j: Joint[] = [[-1, 0, 0.3, 0], [0, 0, 0.42, -0.06]]; for (let i = 0; i < RIBS; i++) j.push([1, ...HUB]);
  for (const s of [1, -1]) j.push([0, s * 0.1, 0.4, 0.14]); for (const s of [1, -1]) j.push([s > 0 ? STALK : STALK + 1, s * 0.135, 0.56, 0.25]); for (const s of [1, -1]) j.push([s > 0 ? STALK : STALK + 1, s * 0.135, 0.56, 0.25]);
  for (const s of [1, -1]) j.push([0, s * 0.22, 0.28, 0.14]); for (const s of [1, -1]) for (let i = 0; i < 3; i++) j.push([0, s * 0.18, 0.24, 0.1 - i * 0.12]); return j;
}
/** The joint of the long point on a `sharp` one's parasol. */
const spikeOf = (cap: boolean) => CRAB_CAP + (cap ? 3 : 0);
function crabGeometry(wide: number, cap = false, sharp = false) {
  const out: Piece[] = [], r = rng(31), skin = 0xb0609a, dark = 0x6c3a78, pale = 0xe6b4d0;
  // Cloth: striped gores slung between ribs, each vertex shared by its two nearest ribs, so it folds like the real thing.
  const G = 5, R = 6, cloth = new THREE.PlaneGeometry(1, 1, RIBS * G, R), p = cloth.attributes.position, seat: [number, number][] = [];
  for (let i = 0; i < p.count; i++) {
    const c = i % (RIBS * G + 1), row = Math.floor(i / (RIBS * G + 1)), u = 0.03 + 0.97 * (row / R), f = c / G, k = f - Math.floor(f), sag = Math.sin(k * Math.PI), a = f * (TAU / RIBS) + TAU / RIBS / 2, [cr, cy] = canopy(u), rr = cr * wide * (1 - 0.13 * sag * u * u); seat.push([f, u]);
    p.setXYZ(i, HUB[0] + Math.sin(a) * rr, HUB[1] + cy + 0.055 * sag * u * u, HUB[2] + Math.cos(a) * rr);
  }
  cloth.computeVertexNormals(); { const n = cloth.attributes.normal, w = RIBS * G; for (let k = 0; k <= R; k++) { const a = k * (w + 1), b = a + w; V.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, V.x, V.y, V.z); n.setXYZ(b, V.x, V.y, V.z); } }
  const flat = cloth.index!, seats = Array.from({ length: flat.count }, (_, i) => seat[flat.getX(i)]), col = new Float32Array(flat.count * 3), gk = new Float32Array(flat.count * 2), g = ink(cloth, 0xffffff);
  for (let i = 0; i < flat.count; i += 3) {
    const gore = Math.floor((seats[i][0] + seats[i + 1][0] + seats[i + 2][0]) / 3);
    for (let k = i; k < i + 3; k++) {
      const [f, u] = seats[k], x = g.attributes.position.getX(k), z = g.attributes.position.getZ(k), crust = smooth(noise(x * 7 + 3, z * 7, 2) * 0.75 + 0.55 * (1 - u), 0.52, 0.72), blue = gore % 2 === 0;
      C.set(blue ? 0x3f4fc0 : 0xf2dfe2).multiplyScalar(1 - 0.16 * Math.abs(Math.sin(f * Math.PI)) * u); if (u > 0.93) C.set(0x232c7e); C.lerp(WHITE, crust * 0.85); col.set([C.r, C.g, C.b], k * 3);
      gk[k * 2] = u > 0.93 ? 1 : 0.22 + crust * 0.04 + (blue ? 0.4 : 0); gk[k * 2 + 1] = 1 - crust * 0.3;
    }
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('gk', new THREE.BufferAttribute(gk, 2));
  let n = 0; out.push([g, () => { const f = seats[n++][0], i = Math.floor(f) % RIBS; return [RIB0 + i, RIB0 + ((i + 1) % RIBS), f - Math.floor(f)]; }]);
  for (let i = 0; i < RIBS; i++) {
    const a = ribAngle(i), s = Math.sin(a), c = Math.cos(a), pt = (u: number, d = 0.012): [number, number, number] => { const [cr, cy] = canopy(u); return [s * cr * wide, HUB[1] + cy - d, HUB[2] + c * cr * wide]; };
    out.push([ink(tube([pt(0.05), pt(0.4), pt(0.75), pt(1.02)], 0.011, 6, 3), 0x232c7e, 0.5), RIB0 + i, true], [ink(at(new THREE.SphereGeometry(0.026, 6, 4), ...pt(1.04, 0)), 0xfff3dc, 0.85), RIB0 + i, true]);
    // Salt grown on the cloth over the years.
    for (let k = 0; k < 2; k++) { const u = 0.16 + r() * 0.42, [cr, cy] = canopy(u), q = a + (r() - 0.5) * 0.2, z = 0.035 + r() * 0.04, o = new THREE.OctahedronGeometry(z); o.scale(0.8, 1.35, 0.8); o.rotateZ((r() - 0.5) * 1.2); o.translate(Math.sin(q) * cr * wide, HUB[1] + cy + z * 0.5, HUB[2] + Math.cos(q) * cr * wide); out.push([ink(facet(o), 0xe8f0ff, 0.38, 0.7), RIB0 + i, true]); }
  }
  out.push([ink(tube([[0, 0.34, -0.08], [0.015, 0.7, -0.07], [0, 1.06, -0.06]], 0.022, 8, 6), 0x6a4a78, 0.1), 1], [ink(lathe([[0.001, 0.17], [0.018, 0.13], [0.012, 0.09], [0.04, 0.06], [0.075, 0.02], [0.08, -0.01], [0.001, -0.02]], 12).translate(...HUB), 0xfff3dc, 0.5), 1]);
  // The prickly one: a point as long as the crab is tall, pale with cobalt rings, on a brass foot.
  if (sharp) { const k = spikeOf(cap), [x, y, z] = HUB; out.push([ink(lathe([[0.001, 0.86], [0.012, 0.8], [0.032, 0.5], [0.056, 0.16], [0.07, 0.04]], 12).translate(x, y, z), (_x, py, _z, o) => o.set(py - y > 0.62 ? 0xff5a3c : Math.sin((py - y) * 34) > 0.35 ? 0x232c7e : 0xfff3dc), 0.7, 1), k], [ink(new THREE.TorusGeometry(0.085, 0.032, 6, 16).rotateX(Math.PI / 2).translate(x, y + 0.03, z), 0xd8963a, 0.5, 1), k]); }
  // The crab: plump, soft and rather flat.
  const plump = new THREE.SphereGeometry(1, 16, 10), q = plump.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i), z = q.getZ(i), a = Math.atan2(q.getX(i), z), k = 1 + 0.03 * Math.cos(a * 6) * (1 - y * y); q.setXYZ(i, q.getX(i) * 0.285 * k, 0.3 + y * (y > 0 ? 0.17 : 0.15), z * 0.23 * k); } plump.computeVertexNormals();
  out.push([ink(plump, (x, y, z, o) => { o.set(skin).lerp(C.set(pale), smooth(0.32 - y, 0, 0.14) * 0.85); if (noise(x * 22, y * 22, z * 22) > 0.72 && y > 0.32) o.lerp(C.set(dark), 0.6); }, 0.14), 0]);
  // A small, put-upon mouth.
  out.push([ink(tube([[-0.045, 0.292, 0.222], [-0.02, 0.306, 0.232], [0.02, 0.306, 0.232], [0.045, 0.292, 0.222]], 0.0085, 8, 4), 0x3a1a48), 0, true]);
  for (const [i, s] of [[0, 1], [1, -1]] as const) {
    out.push([ink(taper([[s * 0.1, 0.38, 0.13], [s * 0.115, 0.47, 0.18], [s * 0.132, 0.54, 0.22]], () => 0.034, 6, 7), skin, 0.14), STALK + i], ...eye(s * 0.135, 0.56, 0.25, 0.098, BALL + i, LID + i, STALK + i, skin, 0x4a2050));
    const k = s > 0 ? 1.3 : 0.92, X0 = s * 0.22, arm = (v: [number, number, number][]) => v.map(([x, y, z]) => [X0 + s * x * k, 0.28 + y * k, 0.14 + z * k] as [number, number, number]);
    out.push([ink(taper(arm([[-0.05, -0.02, -0.03], [0.09, -0.05, 0.04], [0.13, 0.03, 0.11]]), u => 0.04 * k * (0.8 + 0.4 * u), 5, 6), skin, 0.14), CLAW + i]);
    for (const [e, bend, len, wd] of [[1, 0.07, 0.2, 0.062], [-1, -0.05, 0.15, 0.042]]) out.push([ink(taper(arm([[0.12, 0.05, 0.11], [0.12 + e * 0.055, 0.13, 0.135], [0.12 + bend, 0.08 + len, 0.14]]), u => wd * k * Math.pow(1 - u, 0.55) + 0.006, 8, 6), (_x, y, _z, o) => o.set(skin).lerp(C.set(0xffe3e0), smooth(y, 0.4, 0.52)), 0.2), CLAW + i]);
    if (cap && i === 0) out.push(...capPieces(CRAB_CAP, HUB[1] - 0.005, HUB[2], 0.185));
    for (let l = 0; l < 3; l++) { const z = 0.1 - l * 0.12, sp = (l - 0.6) * -0.1; out.push([ink(taper([[s * 0.17, 0.26, z], [s * 0.33, 0.31, z + sp * 0.6], [s * 0.42, 0.17, z + sp], [s * 0.47, 0.0, z + sp * 1.3]], u => 0.036 * (1 - 0.72 * u) + 0.004, 8, 5), (x, _y, _z, o) => o.set(skin).lerp(C.set(dark), smooth(Math.abs(x), 0.36, 0.46)), 0.14), LEG + i * 3 + l]); }
  }
  return sew(out);
}
const WHITE = new THREE.Color(0xfffaf2);

/* ------------------------------------------------------------------ peep: a ball of down on two legs */

const PEEP: Joint[] = [[-1, 0, 0.3, 0], [0, 0, 0.62, 0], [1, 0.27, 0.56, 0.02], [1, -0.27, 0.56, 0.02], [0, 0.11, 0.26, 0], [0, -0.11, 0.26, 0], [4, 0.115, 0.13, 0.02], [5, -0.115, 0.13, 0.02], [1, 0.135, 0.6, 0.27], [1, -0.135, 0.6, 0.27], [1, 0.135, 0.6, 0.27], [1, -0.135, 0.6, 0.27], [1, 0, 0.5, 0.32], [1, 0, 0.88, 0], [-1, 0, 0, 0]];
const PEEP_CAP = PEEP.length;
function peepGeometry(cap = false) {
  const out: Piece[] = [], r = rng(8), cy = 0.53, soft: Hold = (_x, y) => [0, 1, smooth(y, 0.34, 0.66)];
  const slate = new THREE.Color(0x5367c2), lilac = new THREE.Color(0x8b70d4), face = new THREE.Color(0xf6e6ee), tip = new THREE.Color(0xe3e6ff);
  const tone = (x: number, y: number, z: number, o: THREE.Color) => o.copy(slate).lerp(lilac, smooth(y - cy, -0.05, 0.36)).lerp(face, smooth(z, 0.14, 0.3) * smooth(0.3 - Math.hypot(x * 0.85, y - 0.57), 0, 0.1));
  const core = new THREE.SphereGeometry(1, 16, 10); core.scale(0.33, 0.33, 0.31); core.translate(0, cy, 0); out.push([ink(core, (x, y, z, o) => { tone(x, y, z, o); o.multiplyScalar(0.8); }, 0.16), soft]);
  // Down: little curled barbs that take the ball's own normal, so they shade as one soft mass.
  const barb = new THREE.ConeGeometry(1, 1, 3, 2, true); barb.translate(0, 0.44, 0); { const p = barb.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + 0.9 * Math.pow(Math.max(0, p.getY(i)), 2)); }
  const n = 290, d = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4(), S = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996 + r() * 0.35, s = Math.sqrt(1 - y * y); d.set(Math.cos(a) * s, y, Math.sin(a) * s); const nx = d.x, ny = d.y, nz = d.z, fine = smooth(nz, 0.55, 0.85) * smooth(0.75 - Math.abs(ny), 0, 0.3), px = nx * 0.325, py = cy + ny * 0.325, pz = nz * 0.305;
    d.y -= 0.95; d.normalize(); Q.setFromUnitVectors(up, d); const len = (0.1 + r() * 0.05) * (1 - 0.6 * fine), g = barb.clone(); g.applyMatrix4(M.compose(V.set(px, py, pz), Q, S.set(0.058, len, 0.058)));
    const f = ink(g, (x, yy, z, o) => { tone(nx * 0.33, cy + ny * 0.33, nz * 0.31, o); o.lerp(tip, 0.3 * clamp(Math.hypot(x - px, yy - py, z - pz) / len, 0, 1)); }, (x, yy, z) => 0.12 + 0.42 * clamp(Math.hypot(x - px, yy - py, z - pz) / len, 0, 1)), N = f.attributes.normal; for (let k = 0; k < N.count; k++) { V.set(N.getX(k) * 0.22 + nx, N.getY(k) * 0.22 + ny, N.getZ(k) * 0.22 + nz).normalize(); N.setXYZ(k, V.x, V.y, V.z); } out.push([f, soft, i % 3 > 0]);
  }
  // A crest nobody has combed, or the cap that hides it.
  if (cap) out.push(...capPieces(PEEP_CAP, 0.82, -0.02, 0.19)); else for (const [x, z, b, l] of [[0, 0.02, 0.07, 0.2], [0.04, -0.03, 0.16, 0.16], [-0.045, 0, -0.13, 0.17], [0.02, 0.06, -0.05, 0.12]]) out.push([ink(taper([[x, 0.8, z], [x + b * 0.25, 0.82 + l * 0.6, z], [x + b, 0.82 + l, z + 0.03]], u => 0.012 + 0.026 * Math.sin(Math.PI * (0.15 + 0.8 * u)), 6, 5), (_x, y, _z, o) => o.copy(lilac).lerp(tip, smooth(y, 0.88, 1)), 0.45), 13]);
  for (const [i, s] of [[0, 1], [1, -1]] as const) {
    // Stub wings, three soft feathers each.
    for (let k = 0; k < 3; k++) { const w = new THREE.SphereGeometry(1, 8, 5); at(w, s * (0.33 + 0.012 * k), 0.47 - 0.045 * k, -0.03 - 0.06 * k, 0.045, 0.125 - 0.018 * k, 0.07, 0.3, 0, s * (0.35 + 0.18 * k)); out.push([ink(w, k ? 0x6474c4 : 0x7f8dda, 0.25), 2 + i]); }
    out.push(...eye(s * 0.135, 0.6, 0.27, 0.105, 8 + i, 10 + i, 1, 0x8f7fcc, 0x35306e, 0.5));
    // Tired rings under the eyes.
    out.push([ink(at(new THREE.TorusGeometry(0.112, 0.012, 4, 9, 2.1), s * 0.135, 0.593, 0.31, 1, 1, 1, 0, 0, Math.PI + 0.52), 0x7a6bb8), 1]);
    out.push([ink(taper([[s * 0.11, 0.28, 0], [s * 0.116, 0.2, -0.012], [s * 0.115, 0.125, 0.02]], () => 0.021, 5, 6), 0x3b3a86, 0.2), 4 + i], [ink(taper([[s * 0.115, 0.135, 0.02], [s * 0.115, 0.07, 0], [s * 0.115, 0.02, -0.005]], () => 0.018, 5, 6), 0x3b3a86, 0.2), 6 + i]);
    for (const a of [-0.55, 0, 0.55, Math.PI]) { const l = a > 3 ? 0.07 : 0.125; out.push([ink(taper([[s * 0.115, 0.022, 0], [s * 0.115 + Math.sin(a) * l * 0.6, 0.024, Math.cos(a) * l * 0.6], [s * 0.115 + Math.sin(a) * l, 0.012, Math.cos(a) * l]], u => 0.019 - 0.007 * u, 3, 4), 0x3b3a86, 0.25), 6 + i]); }
  }
  // Two halves of a short bill, turned down at the end like his father's.
  out.push([ink(taper([[0, 0.525, 0.27], [0, 0.528, 0.37], [0, 0.505, 0.43], [0, 0.468, 0.445]], u => 0.052 * (1 - u) + 0.006, 9, 8), 0x4a4596, 0.3), 1], [ink(taper([[0, 0.49, 0.27], [0, 0.478, 0.35], [0, 0.468, 0.4]], u => 0.036 * (1 - u) + 0.005, 6, 7), 0x6a5cb4, 0.3), 12]);
  for (const s of [-1, 0, 1]) out.push([ink(taper([[s * 0.03, 0.46, -0.27], [s * 0.06, 0.5, -0.38], [s * 0.1, 0.58 - Math.abs(s) * 0.03, -0.44]], u => 0.035 * Math.sin(0.4 + u * 2.5), 7, 5), 0x8f9ae4, 0.3), 0]);
  // One loose feather, which rides on its breath while it sleeps.
  const loose = new THREE.SphereGeometry(1, 8, 6), lp = loose.attributes.position; for (let i = 0; i < lp.count; i++) { const v = lp.getY(i) * 0.5 + 0.5; lp.setXYZ(i, lp.getX(i) * 0.042 * (0.6 + 0.6 * v), lp.getY(i) * 0.11, lp.getZ(i) * 0.012 + 0.06 * v * v + Math.abs(lp.getX(i)) * 0.015); } loose.computeVertexNormals();
  out.push([ink(loose, 0xeef0ff, 0.7), 14]); return sew(out);
}

/* ------------------------------------------------------------------ skimmer: a ray as clear as glass */

const TAIL = 9, TAIL0 = 5, S_BALL = TAIL0 + TAIL, S_LID = S_BALL + 2, STEP = 0.2;
const RAY: Joint[] = [[-1, 0, 0, 0], [0, 0.2, 0, 0], [0, -0.2, 0, 0], [1, 0.5, 0, -0.06], [2, -0.5, 0, -0.06], ...Array.from({ length: TAIL }, (_, i) => [-1, 0, 0, -0.42 - i * STEP] as Joint), [0, 0.13, 0.1, 0.27], [0, -0.13, 0.1, 0.27], [0, 0.13, 0.1, 0.27], [0, -0.13, 0.1, 0.27]];
/** Outline of the ray at half-span s (0 spine, 1 wing tip): nose edge, tail edge, thickness. */
const ray = (s: number): [number, number, number] => [0.47 - 0.62 * Math.pow(s, 1.7) + 0.05 * Math.sin(s * Math.PI), -0.45 + 0.62 * Math.pow(s, 0.72) - 0.34 * Math.pow(s, 2.4) + (s > 0.02 ? 0.025 * Math.sin(s * 13) : 0), 0.105 * Math.pow(1 - s, 1.35) + 0.007];
const SPAN = 0.88;
function rayGeometry() {
  const glass: Piece[] = [], drawn: Piece[] = [], line = 0x2438a8, wing: Hold = x => { const s = Math.abs(x), l = x > 0; return s < 0.35 ? [0, l ? 1 : 2, smooth(s, 0.06, 0.34)] : [l ? 1 : 2, l ? 3 : 4, smooth(s, 0.36, 0.68)]; };
  const top = (s: number, k: number, lift = 0): [number, number, number] => { const [a, b, h] = ray(Math.abs(s)); return [s * SPAN, h * Math.pow(Math.sin(Math.PI * clamp(k, 0.02, 0.98)), 0.6) + lift, mix(a, b, k)]; };
  for (const side of [1, -0.45]) {
    const W = 26, H = 9, g = new THREE.PlaneGeometry(1, 1, W, H), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const [x, y, z] = top((i % (W + 1)) / W * 2 - 1, Math.floor(i / (W + 1)) / H); p.setXYZ(i, x, y * side, z); }
    g.computeVertexNormals(); if (side < 0) { const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); }
    glass.push([ink(g, (x, _y, z, o) => o.set(0x5a9cee).lerp(C.set(0xa878f0), smooth(Math.abs(x), 0.2, 0.75)).lerp(C.set(0xd8f0ff), smooth(z, -0.1, 0.35) * 0.5), 0.62, x => 0.12 + 0.2 * smooth(Math.abs(x), 0.45, 0.8)), wing]);
  }
  // Drawn lines: the outline, the fin rays and the spine. These are what you see of it at noon.
  for (const e of [0, 1]) drawn.push([ink(taper(Array.from({ length: 25 }, (_, i) => { const s = i / 12 - 1; const t = top(s, e); return [t[0], 0.004, t[2]] as [number, number, number]; }), u => 0.021 - 0.008 * Math.abs(u * 2 - 1), 34, 4), line, 1.5), wing]);
  for (const s0 of [0.2, 0.38, 0.56, 0.73]) for (const l of [1, -1]) drawn.push([ink(taper([top(l * s0 * 0.45, 0.3, 0.004), top(l * s0 * 0.8, 0.45, 0.004), top(l * s0, 0.66, 0.004), top(l * Math.min(0.97, s0 * 1.12), 0.93, 0.002)], u => 0.0115 * (1 - 0.5 * u), 7, 3), 0x4b7be8, 1.1), wing]);
  for (let i = 0; i < 6; i++) drawn.push([ink(at(new THREE.IcosahedronGeometry(0.03 - i * 0.003, 0), 0, 0.055 - i * 0.004, 0.14 - i * 0.1), i % 2 ? 0x59e0f0 : 0xff86c8, 2.2), 0]);
  drawn.push([ink(at(new THREE.SphereGeometry(1, 10, 8), 0, 0.03, 0.12, 0.055, 0.035, 0.075), 0xff6fb4, 1.7), 0]);
  for (const [i, s] of [[0, 1], [1, -1]] as const) drawn.push(...eye(s * 0.13, 0.1, 0.27, 0.098, S_BALL + i, S_LID + i, 0, 0x5d86e6, line, 0.6));
  // The mouth, a small worried curve under the nose.
  drawn.push([ink(tube([[-0.05, 0.045, 0.462], [0, 0.056, 0.476], [0.05, 0.045, 0.462]], 0.008, 6, 4), line, 0.8), 0]);
  // The thread, with a few beads of light on it.
  const thread: Hold = (_x, _y, z) => { const f = clamp((-0.42 - z) / STEP, 0, TAIL - 1.001), k = Math.floor(f); return z > -0.44 ? [0, TAIL0, smooth(-z, 0.36, 0.44)] : [TAIL0 + k, TAIL0 + k + 1, f - k]; }, end = -0.42 - STEP * (TAIL - 1);
  drawn.push([ink(taper(Array.from({ length: 20 }, (_, i) => [0, 0, mix(-0.38, end, i / 19)] as [number, number, number]), u => 0.027 * (1 - 0.65 * u), 26, 4), line, 1.3), thread]);
  for (let i = 1; i < TAIL; i += 2) { const z = -0.42 - i * STEP * (i === TAIL - 1 ? 1 : 0.98); drawn.push([ink(at(new THREE.OctahedronGeometry(i === TAIL - 2 ? 0.055 : 0.036), 0, 0, z, 1, 1, 1.5), i % 4 === 1 ? 0xff86c8 : 0x59e0f0, 2), thread]); }
  return sew([...drawn, ...glass]);
}

/* ------------------------------------------------------------------ acting */

interface Folk { /** joint of the long point, or 0, and how far the parasol is shut, 0..1 */ spike: number; shut: number; m: THREE.SkinnedMesh; b: THREE.Bone[]; kind: CreatureKind; x: number; y: number; dir: number; yaw: number; phase: number; asleep: boolean; /** seconds since it dropped off */ nap: number; spin: number; vy: number; seed: number; /** sleepwalkers: first joint of the cap */ cap: number; /** 0 dozing, 1 on its way */ up: number; /** how startled it is just now, 0..1 */ start: number; /** the side its cap trails to, eased */ tail: number; /** only dozing while the rolling night lies over it */ lull: boolean; /** seconds since it was struck */ hit: number; /** a yawn as the night comes, 0..1 */ yawn: number; /** where the cap sits on joint 1, and how far it has come off, 0..1 */ seat: THREE.Vector3; off: number }
const turnTo = (o: THREE.Object3D, x: number, y: number, z: number) => o.rotation.set(x, y, z);
const breath = (t: number, seed: number) => 0.5 + 0.5 * Math.sin(t * 1.55 + seed);
/** Lids sink, sink, and spring open again: -1 wide, 0 half shut, 1 closed. */
function nodding(t: number, seed: number) { const c = (t * 0.21 + seed * 0.37) % 1; return c < 0.72 ? 0.85 * smooth(c, 0.4, 0.7) + (c % 0.24 < 0.02 ? 1 - smooth(c, 0.4, 0.7) : 0) : c < 0.76 ? 1 : -0.75 + 0.7 * smooth(c, 0.8, 1); }

const WORN = new THREE.Matrix4(), LAID = new THREE.Matrix4(), BACK = new THREE.Matrix4(), ONE = new THREE.Vector3(), OUT = new THREE.Vector3(), UPWARD = new THREE.Vector3(0, 1, 0);
/** The cap hangs limp in a doze, stands on end at the start, and streams out behind on the way. Who is asleep for good has dropped it: it lies flat on the ground by its head. */
function actCap(a: Folk, t: number, k: number, up: number) {
  const { b, m, off } = a, root = b[a.cap], doze = Math.max(k, 1 - a.up); for (let i = 0; i < 3; i++) {
    const wave = Math.sin(a.phase * 1.1 - i * 0.9) * 0.13 * a.up * (1 - k) + Math.sin(t * 1.55 + a.seed - i * 0.5) * 0.05 * doze, bend = mix(0.3 + 0.16 * i, i ? 0.86 : 0.62, doze);
    turnTo(a.b[a.cap + i], 0, 0, a.tail * bend * (1 - 0.95 * a.start) + wave + a.start * 0.16 * Math.sin(t * 46 + i));
    if (off > 0 && i) { const o = b[a.cap + i].rotation; o.set(mix(0, 0.62, off), 0, o.z * (1 - off)); }
  }
  b[0].updateMatrix(); b[1].updateMatrix(); root.updateMatrix(); WORN.makeTranslation(a.seat).multiply(BACK.extractRotation(root.matrix)).premultiply(b[1].matrix).premultiply(b[0].matrix);
  if (off > 0) {
    const s = a.dir > 0 ? 1 : -1; Q.setFromUnitVectors(UPWARD, OUT.set(s, 0.03, 0.22).normalize()); LAID.compose(V.set(s * 0.62, 0.075 + 0.3 * Math.sin(Math.PI * off), 0.36), Q, ONE.set(0.4, 1, 1));
    // The body turns and tips; the ground it lies on does not.
    m.updateMatrix(); BACK.makeScale(1, up, 1).setPosition(a.x, a.y * up, 0); LAID.premultiply(BACK).premultiply(BACK.copy(m.matrix).invert()); const w = WORN.elements, l = LAID.elements; for (let i = 0; i < 16; i++) w[i] = mix(w[i], l[i], off);
  }
  root.matrix.copy(WORN); root.matrixWorldNeedsUpdate = true;
}
function actCrab(a: Folk, t: number, adrift: boolean) {
  const { b, seed } = a, k = a.asleep ? smooth(a.nap, 0.22, 1.05) : 0, jolt = a.asleep && !a.lull ? Math.exp(-a.nap * 5) * (1 - k) : 0, w = adrift ? t * 2.3 + seed : a.phase, air = breath(t, seed), still = a.cap ? (1 - a.up) * (1 - k) : 0, wide = a.start * (1 - k), nod = mix(nodding(t, seed), 0.42 + 0.22 * air, still) * (1 - wide) - wide, step = adrift ? 0 : (1 - k) * (1 - still), yawn = a.yawn * (1 - k), quiver = 0.05 * yawn * Math.sin(t * 24);
  const low = adrift ? 0.02 : -0.115; b[0].position.y = mix(0.3 + step * Math.abs(Math.sin(w)) * 0.025 + jolt * 0.05 - still * (0.03 - 0.03 * air) + 0.2 * wide + 0.05 * yawn, 0.3 + low, k); turnTo(b[0], mix(adrift ? 0.05 : 0, 0.1, k), 0, step * Math.sin(w) * 0.075 + (adrift ? Math.sin(w * 0.5) * 0.08 * (1 - k) : 0)); b[0].scale.set(1 + 0.03 * air * k, 1 + 0.07 * air * k, 1 + 0.03 * air * k);
  // The parasol: tipped back to see by, or pulled down over everything.
  b[1].position.y = 0.12 - k * (adrift ? 0.24 : 0.2) - still * 0.03 + wide * 0.05; turnTo(b[1], mix(adrift ? -0.05 : -0.2, 0.05, k) + step * Math.sin(w * 2) * 0.02 + still * (0.16 + 0.07 * air) - wide * 0.15 - yawn * 0.3, 0, still * a.tail * (0.12 + 0.05 * air) - (a.cap ? step * a.dir * 0.09 : 0) + step * (Math.sin(w - 0.9) * 0.09 - a.dir * 0.08));
  const puff = adrift ? Math.sin(w - 0.6) * 0.17 - 0.08 : 0.06 + Math.sin(w * 2 - 0.6) * 0.05 * step - jolt * 0.5 + still * (0.04 + 0.05 * air) - wide * 0.42;
  if (a.spike) { const up = (1 - a.shut) * (1 - k); b[a.spike].scale.set(0.6 + 0.4 * up, Math.max(0.04, up), 0.6 + 0.4 * up); }
  for (let i = 0; i < RIBS; i++) { const q = ribAngle(i), front = Math.cos(q); let fold = mix(puff + (nod > 0.4 ? 0.05 : 0), (front > 0.3 ? 0.42 : front > -0.5 ? 0.74 : 0.95) + 0.075 * air, k); if (a.spike) fold = mix(fold * 0.5 - 0.12, 0.98 - 0.12 * front, a.shut * (1 - k)) * (1 - k) + fold * k; b[RIB0 + i].quaternion.setFromAxisAngle(V.set(front, 0, -Math.sin(q)), fold); }
  for (let i = 0; i < 2; i++) {
    const s = i ? -1 : 1, look = Math.sin(t * 0.7 + seed) * 0.35, lid = mix((nod > 0 ? mix(-0.42, 0.6, nod) : -0.42 + nod * 0.6) + (i ? 0.1 : 0) - jolt * 1.2, 0.6, Math.max(k, yawn));
    turnTo(b[STALK + i], mix(nod > 0 ? nod * 0.2 : nod * 0.12, 0.5, k) - 0.32 * yawn, 0, s * (mix(-0.1, -0.35, k) - jolt * 0.3 - 0.16 * yawn)); turnTo(b[BALL + i], 0.06, look + a.dir * 0.2, 0); turnTo(b[LID + i], lid, 0, -s * 0.16);
    // Adrift it holds on to the stick with one claw and lets the other hang.
    const rub = !adrift && i === 0 ? smooth(Math.sin(t * 0.55 + seed), 0.9, 0.97) * (1 - k) : 0;
    turnTo(b[CLAW + i], mix(adrift ? (i ? 0.5 : -0.5) : 0.12 * Math.sin(w + i) - rub * 0.3, 0.75, k), s * mix(adrift && !i ? -0.9 : -0.1 - rub * 0.5, -0.7, k), (yawn * 1.15 + quiver) * s + s * mix(adrift ? (i ? -0.7 + 0.2 * Math.sin(w) : 0.45) : -0.38 + 0.08 * Math.sin(w * 0.5 + i * 2) + rub * (0.5 + 0.12 * Math.sin(t * 16)) + s * wide * 1.1 - still * 0.3, 0.25, k));
    for (let l = 0; l < 3; l++) { const p = w + l * 2.1 + i * Math.PI, o = b[LEG + i * 3 + l]; if (adrift) turnTo(o, 0.2 * Math.sin(p * 0.8), 0, s * mix(-0.75 + 0.22 * Math.sin(p), -1.05, k)); else turnTo(o, 0, step * Math.cos(p) * 0.4 + s * k * 0.3, s * (step * Math.max(0, Math.sin(p)) * 0.42 + k * 0.36)); }
  }
}
function actPeep(a: Folk, t: number) {
  // A sleepwalker dozes on its feet, sunk down between its knees.
  const still = a.cap ? (1 - a.up) * (a.asleep ? 1 - smooth(a.nap, 0, 0.2) : 1) : 0, wide = a.asleep ? 0 : a.start;
  const { b, m, seed } = a, k = a.asleep ? smooth(a.nap, 0.12, 0.62) : 0, w = a.phase, on = (1 - k) * (1 - still), air = breath(t, seed), flop = k + (a.asleep ? Math.sin(a.nap * 13) * Math.exp(-a.nap * 4.5) * 0.12 * k : 0), side = a.dir > 0 ? -1 : 1, yawn = a.yawn * (1 - k), quiver = 0.06 * yawn * Math.sin(t * 26);
  // Over it goes, on its side, feet out, facing whoever put it to bed.
  m.rotation.z = side * flop * 1.28; m.position.x += -side * -0.36 * flop; m.position.y += (0.3 * Math.sin(Math.PI * clamp(a.nap / 0.55, 0, 1)) * (a.asleep ? (a.lull ? 0.3 : 1) : 0) + 0.17 * flop) * Math.sign(m.scale.y);
  b[0].position.y = 0.3 + on * Math.abs(Math.sin(w)) * 0.075 - still * 0.1 + wide * 0.2; turnTo(b[0], on * 0.2, 0, on * Math.sin(w) * 0.13); b[0].scale.set(1 + 0.05 * air * k, 1 + 0.03 * air * k, 1 + 0.07 * air * k);
  b[1].position.y = 0.32 + on * Math.sin(w * 2 - 0.9) * 0.022; turnTo(b[1], on * 0.07 * Math.sin(w * 2 - 0.5) + k * 0.12 + still * (0.16 + 0.1 * air) - yawn * 0.42, on * Math.sin(t * 2.1 + seed) * 0.12, on * Math.sin(w - 0.8) * 0.1); b[1].scale.setScalar(1 + 0.045 * air * k);
  turnTo(b[13], -0.3 * on + Math.sin(w * 2 - 1.4) * 0.35 * on, 0, Math.sin(w - 1.2) * 0.4 * on + k * side * 0.5); turnTo(b[12], (0.12 + 0.3 * Math.max(0, Math.sin(t * 5 + seed))) * on + 0.22 * air * k + 0.85 * yawn, 0, 0);
  for (let i = 0; i < 2; i++) {
    const s = i ? -1 : 1, p = w + i * Math.PI, blink = (t * 0.9 + seed) % 2.3 < 0.12 ? 0.9 : 0;
    turnTo(b[2 + i], 0, 0, s * (on * (0.9 + 0.55 * Math.sin(w * 2 + i)) + (k + still) * (0.12 + 0.1 * air) + wide * 0.9 + yawn * 1.1 + quiver)); turnTo(b[4 + i], mix(mix(Math.cos(p) * -0.85, -0.9, still), 0.55 - i * 0.25, k), 0, s * k * 0.12); turnTo(b[6 + i], mix(mix(Math.max(0, Math.sin(p)) * 1.15, 1.8, still), 0.75, k), 0, 0);
    // Wide awake, one lid twitching: it has no idea how tired it is.
    turnTo(b[8 + i], 0.05, Math.sin(t * 1.7 + seed) * 0.25, 0); turnTo(b[10 + i], mix((i ? -0.8 + 0.3 * Math.max(0, Math.sin(t * 19)) * smooth(Math.sin(t * 1.1 + seed), 0.6, 0.9) : -1.15) + blink * 1.7, 0.6, Math.max(k, yawn, still * (0.52 + 0.16 * air))), 0, s * 0.12);
  }
  // The feather, floating over its bill.
  const f = b[14], up = smooth(a.nap, 0.6, 1.4) * k; f.scale.setScalar(Math.max(0.001, up)); const h = 0.16 + 0.24 * air; f.position.set(side * h * 0.95 + 0.02 * Math.sin(t * 2.3), 0.48 + 0.04 * Math.cos(t * 1.3), 0.44); turnTo(f, 0.3 * Math.sin(t * 1.55), 0.4 * Math.sin(t * 0.9), -side * 1.35 + 0.3 * Math.cos(t * 1.55 + seed));
}
const F = new THREE.Vector3(), N = new THREE.Vector3(), R = new THREE.Vector3(), M = new THREE.Matrix4(), UP = new THREE.Matrix4();
/** The skimmer's path is one closed loop, half by day and half by night. Everything is worked out in the frame of the side it is on, where the loop simply carries on below the waterline. */
function actRay(a: Folk, t: number, range: number, side: Side, base: number, homeX: number) {
  const { b, seed } = a, k = a.asleep ? smooth(a.nap, 0.15, 0.9) : 0, sgn = side ? -1 : 1, th = t * 1.5 + a.seed, curve = (q: number, o: THREE.Vector3) => o.set(homeX + Math.cos(q) * 0.9, base + sgn * Math.sin(q) * range, 0);
  curve(th + 0.3, F).sub(curve(th - 0.3, N)); if (k > 0) { F.normalize(); F.lerp(V.set(a.dir, 0, 0), k); } F.normalize();
  // Its back is towards the outside of the loop, rolled to face the camera.
  const out = sgn * Math.sin(th), roll = mix(0.95, 0.32, k); N.set(-F.y, F.x, 0); if (N.x * Math.cos(th) + N.y * out < 0 || (k > 0.5 && N.y < 0)) N.negate(); N.multiplyScalar(Math.cos(roll)); N.z = Math.sin(roll); R.crossVectors(N, F).normalize(); M.makeBasis(R, N, F); b[0].quaternion.setFromRotationMatrix(M); b[0].position.set(0, 0, 0);
  const flap = Math.sin(t * 5.2 + seed) * 0.42 * (1 - k) + 0.12 + (breath(t, seed) * 0.16 - 0.1) * k, lag = Math.sin(t * 5.2 + seed - 0.9) * 0.5 * (1 - k) + k * (0.1 * Math.sin(t * 1.55 + seed - 0.8) - 0.12);
  for (let i = 0; i < 2; i++) { const s = i ? -1 : 1; b[1 + i].rotation.z = s * flap; b[3 + i].rotation.z = s * lag; turnTo(b[S_BALL + i], -1.3, 0, 0.25 * Math.sin(t * 0.8 + seed)); turnTo(b[S_LID + i], mix(-1.95 + 0.4 * clamp(nodding(t, seed), -0.4, 1), -0.72, k), 0, 0); }
  // The thread lies along the way it came, or curls on the water while it sleeps.
  let q = th; V.set(0, 0, -0.42).applyQuaternion(b[0].quaternion); let px = V.x, py = V.y, pz = V.z; const wet = -0.03;
  for (let i = 0; i < TAIL; i++) {
    const j = b[TAIL0 + i]; if (i) {
      q -= STEP / Math.max(0.5, Math.hypot(0.9 * Math.sin(q), range * Math.cos(q))); curve(q, V); const tx = V.x - a.x, ty = V.y - a.y, u = i / TAIL, sx = -a.dir * (0.42 + i * STEP * 0.72), sy = wet + 0.012 * Math.sin(t * 1.2 - i), sz = 0.16 * Math.sin(i * 0.9 - t * 0.7) + 0.1;
      let dx = mix(tx, sx, k) + 0.03 * Math.sin(t * 6 - i) * u - px, dy = mix(ty, sy, k) + 0.04 * Math.sin(t * 7 - i * 0.9) * u - py, dz = mix(0, sz, k) - pz; const l = STEP / (Math.hypot(dx, dy, dz) || 1); px += dx *= l; py += dy *= l; pz += dz *= l; F.set(-dx, -dy, -dz).normalize();
    } else F.set(0, 0, 1).applyQuaternion(b[0].quaternion);
    j.position.set(px, py, pz); N.set(0, 0, 1); if (Math.abs(F.z) > 0.95) N.set(0, 1, 0); R.crossVectors(N, F).normalize(); N.crossVectors(F, R); UP.makeBasis(R, N, F); j.quaternion.setFromRotationMatrix(UP);
  }
}

export function createNoonfolk() {
  const group = new THREE.Group(), has = (...k: CreatureKind[]) => level.spawns.some(s => k.includes(s.kind)); const capped = (k: CreatureKind) => level.spawns.some(s => s.kind === k && s.roams); group.name = 'noonfolk';
  const cloth = bounded(inkMat({ rim: 0x86b6ff }, { side: THREE.DoubleSide })), down = bounded(inkMat({ rim: 0x9aa8ff, edge: 0.5 })), clear = has('skimmer') ? bounded(inkMat({ glass: true, rim: 0x7fe6ff, edge: 0.85 }, { side: THREE.DoubleSide, roughness: 0.25, depthWrite: true })) : null;
  const walkG = has('squint') ? crabGeometry(0.94) : null, sharpG = [false, true].map(cap => (level.spawns.some(s => s.kind === 'squint' && s.sharp && !!s.roams === cap) ? crabGeometry(0.94, cap, true) : null)), capG = capped('squint') ? crabGeometry(0.94, true) : null, peepCapG = capped('peep') ? peepGeometry(true) : null, driftG = has('drifter') ? crabGeometry(1.12) : null, peepG = has('peep') ? peepGeometry() : null, rayG = clear ? rayGeometry() : null;
  const folk = level.spawns.map((s, i): Folk | null => {
    const r = s.kind === 'squint' && s.sharp ? rig(sharpG[s.roams ? 1 : 0]!, cloth, [...crabJoints(), ...(s.roams ? capJoints(CRAB_CAP, HUB[1] - 0.005, HUB[2]) : []), [1, ...HUB]], 1.9) : s.roams && s.kind === 'squint' ? rig(capG!, cloth, [...crabJoints(), ...capJoints(CRAB_CAP, HUB[1] - 0.005, HUB[2])], 1.7) : s.roams && s.kind === 'peep' ? rig(peepCapG!, down, [...PEEP, ...capJoints(PEEP_CAP, 0.82, -0.02)], 1.6) : s.kind === 'squint' ? rig(walkG!, cloth, crabJoints(), 1.3) : s.kind === 'drifter' ? rig(driftG!, cloth, crabJoints(), 1.4) : s.kind === 'peep' ? rig(peepG!, down, PEEP, 1.2) : s.kind === 'skimmer' ? rig(rayG!, clear!, RAY, 2.6, false) : null; if (!r) return null;
    if (s.kind === 'skimmer') { r.m.boundingSphere!.center.set(0, 0, 0); r.m.renderOrder = 6; } if (s.roams) r.b[s.kind === 'peep' ? PEEP_CAP : CRAB_CAP].matrixAutoUpdate = false; group.add(r.m); return { ...r, spike: s.kind === 'squint' && s.sharp ? spikeOf(!!s.roams) : 0, shut: 0, kind: s.kind, x: s.x, y: s.y, dir: -1, yaw: -0.4, phase: i * 1.7, asleep: false, nap: 0, spin: 0, vy: 0, seed: i, cap: !s.roams ? 0 : s.kind === 'peep' ? PEEP_CAP : CRAB_CAP, up: 0, start: 0, tail: -1, lull: false, hit: 9, yawn: 0, off: 0, seat: s.kind === 'peep' ? new THREE.Vector3(0, 0.2, -0.02) : new THREE.Vector3(0, HUB[1] - 0.425, 0) };
  });
  let last: State | null = null, fresh = true;
  const drop = (a: Folk, dashed: boolean) => { if (a.asleep && !a.lull) return; if (!a.asleep) a.nap = 0; a.hit = 0; a.asleep = true; a.lull = false; a.vy = 0; a.spin = dashed ? 1 : 0; };
  /** The rolling night: it yawns while the rim comes over it, drops off once the middle has passed, and comes to again, in its own time, when the night has gone. */
  function lull(a: Folk, s: State, e: Enemy, dt: number) {
    const nap = napping(s, e), ahead = (e.x - wheel.x) / level.roll!.r;
    if (nap && !a.asleep) { a.asleep = a.lull = true; a.nap = a.spin = a.vy = 0; a.hit = 9; }
    else if (!nap && a.lull && (a.nap = Math.min(a.nap, 1.05) - dt * 4.5) <= dt) { a.asleep = a.lull = false; a.nap = a.vy = 0; }
    // One long yawn, at its widest halfway in, that lingers until sleep has it.
    const want = s.blooms[0] && wheel.r > 1 && !a.asleep && ahead > 0 && ahead < 0.92 ? smooth(0.92 - ahead, 0, 0.3) * (0.75 + 0.25 * smooth(ahead, 0, 0.25)) : 0; a.yawn = damp(a.yawn, want, want > a.yawn ? 9 : 5, dt);
  }

  function place(a: Folk, e: Enemy, f: Frame, dt: number, i: number, t: number) {
    const s = level.spawns[i], skims = a.kind === 'skimmer', ox = a.x;
    if (!a.asleep) {
      a.x = Math.abs(e.x - a.x) > 1 ? e.x : skims ? e.x : damp(a.x, e.x, 26, dt); a.y = skims ? e.y : damp(a.y, e.y, 26, dt); if (e.vx) a.dir = e.vx; a.phase += Math.abs(a.x - ox) * (a.kind === 'peep' ? 6.4 : 9);
    } else if (skims) { a.vy -= 26 * dt; a.y += a.vy * dt; const rest = s.y + 0.09 + 0.02 * Math.sin(t * 1.55 + a.seed); if (a.y < rest) { a.y = rest; a.vy = a.vy < -3 ? -a.vy * 0.22 : 0; } a.x = damp(a.x, s.x, 1.5, dt); }
    else if (a.cap) { a.y = damp(a.y, e.y, 26, dt); if (a.lull) a.x = Math.abs(e.x - a.x) > 1 ? e.x : damp(a.x, e.x, 26, dt); }
    if (a.cap) { const k = e.roam / ROAM.start; a.start = k > 0 && k < 1 && !a.asleep ? Math.sin(Math.PI * Math.pow(k, 0.7)) : damp(a.start, 0, 14, dt); a.up = e.roam > 0 ? damp(a.up, 1, 16, dt) : level.roll ? damp(a.up, 0, 7, dt) : 0; a.tail = damp(a.tail, a.dir, 6, dt); }
    // Mirror levels: its own side is upright only while the hero is there.
    const d = level.gates ? (e.side ? -f.day : f.day) : 1, up = Math.abs(d) < 0.02 ? 0.02 : d, m = a.m; let z = 0; m.castShadow = !skims && d > 0;
    const bump = a.asleep && !skims ? Math.exp(-a.hit * 6) * Math.cos(a.hit * 21) * 0.34 : 0; m.scale.set(1 + bump * 0.5, (1 - bump) * up, 1 + bump * 0.5); m.rotation.set(0, 0, 0);
    if (skims) a.yaw = 0;
    else if (a.kind === 'peep') {
      // It really does run in circles: out along the back, home along the front.
      const u = clamp((a.x - s.x) / Math.max(0.5, s.range), -1, 1), way = a.asleep || a.cap ? 0 : -a.dir * Math.sqrt(Math.max(0, 1 - u * u)) * 0.34, face = a.asleep ? 0.15 * a.dir : a.dir * 0.98; a.vy = a.asleep ? damp(a.vy, 0, 4, dt) : damp(a.vy, way, 9, dt); z = a.vy; a.yaw = damp(a.yaw, face, 11, dt);
    } else a.yaw = damp(a.yaw, a.asleep ? a.dir * 0.12 : a.dir * 0.42, 6, dt);
    m.rotation.y = a.yaw + a.spin * 12.566 * (1 - Math.pow(1 - clamp(a.hit / 0.8, 0, 1), 3)); m.position.set(a.x, a.y * up, z);
    if (a.kind === 'drifter') {
      // Swings under its parasol like the clapper of a bell.
      const q = a.asleep ? 0.05 * Math.sin(t * 0.9 + a.seed) : Math.sin(t * 1.1 + a.seed - 0.7) * 0.2; m.rotation.z = q * up; m.position.x += Math.sin(q) * 1.0; m.position.y += (1 - Math.cos(q) + (a.asleep ? 0.06 * Math.sin(t * 1.55 + a.seed) * smooth(a.nap, 0.8, 2) : 0)) * up;
    }
  }
  return {
    group,
    update(s: State, f: Frame) {
      last = s; const dt = Math.min(f.dt, 0.05);
      for (let i = 0; i < folk.length; i++) {
        const a = folk[i]; if (!a) continue; const e = s.enemies[i], t = a.kind === 'peep' || a.kind === 'squint' ? f.time : s.t;
        if (s.roll && e.alive) lull(a, s, e, dt); a.hit += dt;
        if (e.alive && (a.asleep && !a.lull || fresh)) { a.asleep = a.lull = false; a.yawn = 0; a.nap = a.spin = a.vy = 0; a.x = e.x; a.y = e.y; a.dir = e.vx || -1; }
        if (!e.alive && (!a.asleep || a.lull)) { drop(a, false); if (fresh) { a.nap = a.hit = 9; a.x = e.x; a.y = e.y; } }
        if (a.asleep) { a.nap += dt; if (!a.lull) a.yawn = 0; }
        a.m.visible = Math.abs(a.x - f.hx) < 26 && (!!level.gates || Math.abs(a.y - f.hy) < 18); if (!a.m.visible && e.alive) { a.x = e.x; a.y = e.y; continue; }
        if (a.spike) { const to = inPool(s, e.x, e.y) ? 1 : 0; a.shut = fresh ? to : damp(a.shut, to, 9, dt); }
        place(a, e, f, dt, i, t); if (!a.m.visible) continue;
        if (a.kind === 'peep') actPeep(a, t); else if (a.kind === 'skimmer') actRay(a, t, level.spawns[i].range, e.side, level.spawns[i].y, level.spawns[i].x); else actCrab(a, t, a.kind === 'drifter' || e.vy > 1.5);
        if (a.cap) { a.off = a.asleep && !a.lull ? smooth(a.hit, 0.18, 0.62) : damp(a.off, 0, 12, dt); if (a.off < 0.01) a.off = 0; const d = level.gates ? (e.side ? -f.day : f.day) : 1; actCap(a, t, a.asleep ? smooth(a.nap, 0.2, 1) : 0, Math.abs(d) < 0.02 ? 0.02 : d); }
      }
      fresh = false;
    },
    onEvent(e: GameEvent) { const a = e.type === 'stomp' && e.i !== undefined ? folk[e.i] : null; if (a) drop(a, !!last && last.dashT > 0); },
    reset() { fresh = true; last = null; for (const a of folk) if (a) { a.asleep = a.lull = false; a.hit = 9; a.nap = a.spin = a.vy = a.yawn = a.off = 0; } },
  };
}

/** The hero upside down under the waterline, drawn by the same hand. The water lies over him, and he throws no shadow. */
export function createReflection() {
  const group = new THREE.Group(), twin = createHero(); group.name = 'reflection'; group.scale.y = -1; group.add(twin.group); twin.group.traverse(o => { o.castShadow = o.receiveShadow = false; });
  // His dash leaves full copies of him behind; in the water a plain outline is enough.
  const shape = lathe([[0.12, -0.24], [0.26, -0.02], [0.35, 0.26], [0.31, 0.5], [0.18, 0.66], [0.001, 0.78]], 14); twin.group.traverse(o => { const m = o as THREE.Mesh; if ((m.material as THREE.ShaderMaterial | undefined)?.uniforms?.uA) { m.geometry.dispose(); m.geometry = shape; } });
  return { group, update: twin.update, onEvent: twin.onEvent, reset: twin.reset };
}
