/** What moves in The Long Legs of Noon: feathers that open with a flower and fold when its night runs out, taut ribbons, the feather that sinks, and the leg that takes a step. */
import * as THREE from 'three';
import type { Extras, Frame } from '../contracts';
import { rng } from '../art';
import { level, type Solid } from '../level';
import { CRUMBLE, isOpen, solidOffset, type GameEvent, type State } from '../sim';
import { Spring } from '../props-kit';
import { eyeMat } from '../vigil-plume';
import { HORIZON } from './noon-kit';
import { Hide, KIND, LIGHT, NOON_SKY, PAPER, STEP, TAU, V, clamp, column, dim, feather, hideMat, lerp, mixed, ribbon, scute, smooth, tube, type Surf } from './legs-kit';
import { nosing, place, porthole, ring, shank } from './legs-land';

const { cream, warm, blue, slate, rose, lilac } = PAPER, { cyan, violet, pink, sky, pearl, honey } = LIGHT;
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, cast = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; return o; };

/** The same mesh in storeys, cut at these heights, so that what is far above the picture is not drawn. */
function storeys(g: THREE.BufferGeometry, cuts: number[]) {
  const p = g.attributes.position, old = g.index!, parts: number[][] = [[], ...cuts.map(() => [])], box = new THREE.Box3(), v = V(0, 0, 0);
  for (let t = 0; t < old.count; t += 3) { const y = (p.getY(old.getX(t)) + p.getY(old.getX(t + 1)) + p.getY(old.getX(t + 2))) / 3; parts[cuts.filter(c => y > c).length].push(old.getX(t), old.getX(t + 1), old.getX(t + 2)); }
  return parts.map(list => { const o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(list); box.makeEmpty(); for (const i of list) box.expandByPoint(v.fromBufferAttribute(p, i)); o.boundingBox = box.clone(); o.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); return o; });
}

// ---------------------------------------------------------------- steps of feather
/** A feather to stand on, its quill at x = 0 and its tip at x = w, the shaft's crown at y = 0. */
function stepGeometry(w: number, glow: THREE.Color, seed: number, old = false) {
  const h = new Hide(), R = rng(seed * 17 + 3), shape = (v: number) => (0.45 + 0.55 * smooth(v, 0, 0.25)) * Math.pow(Math.max(0.02, 1 - Math.pow(Math.max(0, (v - 0.62) / 0.38), 2.2)), 0.6), notch = (v: number) => 1 - 0.13 * Math.pow(Math.abs(Math.sin(v * 11 + seed)), 7), tone = old ? mixed(warm, rose, 0.35) : mixed(cream, blue, 0.10), end = old ? rose : lilac, X = (v: number) => -0.04 + v * (w + 0.08);
  // Banked towards us like the great quills: level along the shaft, the far vane rising a little, the near one falling.
  const Q: [number, number][] = [[-1.05, 0.40], [-0.62, 0.17], [-0.24, 0.0], [0.24, 0.0], [0.52, -0.10], [0.80, -0.34], [0.98, -0.72]], M = [-1, -0.6, -0.12, 0.12, 0.4, 0.72, 1];
  h.patch(6, 22, (u, v, p) => { const j = Math.round(u * 6), [z, y] = Q[j], k = Math.abs(M[j]) > 0.2 ? shape(v) * notch(v) : 1; p.set(X(v) + (j > 3 ? 0.22 : 0.1) * Math.abs(y) * shape(v) * (v < 0.9 ? 1 : 0), y * k, z * (Math.abs(z) > 0.3 ? 0.35 + 0.65 * k : 1)); }, { kind: KIND.feather, color: tone, lum: glow, seed: R() }, { mark: (u, v) => [M[Math.round(u * 6)], v * 0.94 + 0.05], tint: (u, v, _p, q) => { const a = Math.abs(M[Math.round(u * 6)]); q.color.lerp(end, 0.7 * smooth(v, 0.3, 1)); q.lum.lerp(pearl, 0.6 * (1 - a)); q.ink = old ? 0.14 : 0.05 + 0.42 * smooth(a, 0.35, 1) + (u > 0.7 ? 0.22 : 0); } });
  // The shaft: a pale ridge with a cobalt line under it, exactly as long as the footing.
  h.patch(14, 3, (u, v, p) => { const j = Math.round(v * 3); p.set(X(u), [0.004, 0.0, -0.09, -0.12][j], [0.20, 0.31, 0.35, 0.24][j]); }, { kind: KIND.horn, color: warm, lum: pearl }, { tint: (_u, v, _p, q) => { q.ink = v > 0.5 ? 1 : 0.1; } });
  tube(h, [V(-0.05, -0.12, 0), V(w * 0.5, -0.15, 0), V(w * 0.98, -0.12, 0)], v => 0.12 * (1 - 0.7 * v) + 0.01, { kind: KIND.horn, color: slate, ink: 0.5, lum: dim(pearl, 0.4) }, 8, 7);
  // The knot of down it grows from.
  for (let i = 0; i < 16; i++) { const a = R() * TAU, y = R() * 1.6 - 0.8; feather(h, V(-0.02, -0.18, -0.25), V(-0.35 + R() * 0.5, y, Math.sin(a) - 0.3), V(Math.cos(a), 0.4, 0.3), 0.42 + R() * 0.24, 0.17, { droop: 0.2, seg: 3, across: 2, color: cream, lum: dim(mixed(glow, pearl, 0.6), 0.9), sway: 0.03, seed: R() }); }
  return h.build();
}
/** Folded, a feather hangs behind the path like a closed fan; open, it lies level. The tilt is a spring, so it bounces when it opens. */
class Step {
  group = new THREE.Group(); private arm = new THREE.Group(); private sp = new Spring(210, 15); private dip = new Spring(260, 11); private side: 1 | -1; private x: number; private y: number; private open = false; private seen = 0;
  constructor(public i: number, private o: Solid, mat: THREE.Material, n: number) {
    // Those in the leg grow from the leg's own side, the others from the side one comes from.
    this.side = o.x + o.w / 2 > 49.4 && o.x < 60 ? -1 : 1; if (o.x < 40 && o.x > 30) this.side = -1; this.x = this.side > 0 ? o.x : o.x + o.w; this.y = o.y + o.h;
    const m = mesh(stepGeometry(o.w, [cyan, violet, sky, pink][n % 4], n + 1), mat); this.arm.add(m); this.group.add(this.arm); this.group.position.set(this.x, this.y, 0); this.arm.scale.x = this.side; this.pose(0, 0, 0);
  }
  private pose(k: number, shake: number, t: number) {
    const f = 1 - k, a = this.arm; a.rotation.z = this.side * (-1.38 * f + shake * 0.05 * Math.sin(t * 47)) ; a.rotation.y = this.side * 0.30 * Math.max(0, f); a.position.set(this.side * 0.05 * f, -0.10 * Math.max(0, f) + shake * 0.025 * Math.sin(t * 61 + 1), -1.5 * clamp(f, 0, 1)); a.scale.set(this.side * lerp(0.82, 1, clamp(k, 0, 1)), 1, lerp(0.20, 1, clamp(k, 0, 1.1)));
  }
  update(s: State, dt: number, t: number) {
    const { o } = this, open = isOpen(s, o.wake, o.after), g = s.glow[o.wake!]; if (open !== this.open) { this.open = open; this.seen = 0; if (open) this.sp.v = Math.max(this.sp.v, 9); } this.seen += dt;
    this.sp.k = open ? 210 : 60; this.sp.c = open ? 15 : 13; this.sp.to = open ? 1 : 0; let k = this.sp.tick(dt); if (open && this.seen > 0.12) k = 1 + (k - 1) * Math.exp(-(this.seen - 0.12) * 9);
    const on = open && s.grounded && s.vy === 0 && Math.abs(s.y - this.y) < 0.02 && s.x > o.x - 0.35 && s.x < o.x + o.w + 0.35; this.dip.to = on ? 1 : 0; const d = this.dip.tick(dt);
    // Its last second and a half: it trembles, more and more.
    this.pose(k, open && level.fade && g < 1.5 ? 0.35 + 0.65 * (1 - g / 1.5) : 0, t); this.arm.rotation.x = 0.05 * d;
  }
  reset() { this.sp.set(0); this.dip.set(0); this.open = false; this.pose(0, 0, 0); }
}

/** Cloth pulled tight between two bands: always there, never folds. */
function tautRibbon(h: Hide, o: Solid) {
  const top = o.y + o.h, x0 = o.x, x1 = o.x + o.w, n = Math.ceil(o.w / 0.4), Y = [-0.02, 0, 0, -0.02], /** out over the clouds there is nothing behind it, so by day it is inked darker */ lone = x0 > 60;
  h.patch(6, n, (u, v, p) => { const a = Math.abs(u * 2 - 1); p.set(lerp(x0, x1, v), top - 0.05 * Math.pow(a, 6) + Y[0] * 0, lerp(0.95, -1.0, u)); }, { kind: KIND.cloth, color: rose, ink: lone ? 0.45 : 0, lum: pink }, { mark: (u, v) => [u * 2 - 1, lerp(x0, x1, v)] });
  // A deep hem hangs down in front, scalloped, with a tassel at every point.
  const drop = (x: number) => 0.34 + 0.16 * Math.abs(Math.sin((x - x0) * Math.PI / 0.92)); h.patch(n * 3, 2, (u, v, p) => { const x = lerp(x0, x1, u); p.set(x, top - 0.03 - drop(x) * v, 0.96 + 0.06 * v); }, { kind: KIND.cloth, color: mixed(rose, slate, 0.25), ink: lone ? 0.85 : 0.42, lum: pink, sway: 0 }, { flip: true, mark: (u, v) => [0.35 + 0.6 * v, lerp(x0, x1, u)] });
  for (let x = x0 + 0.92; x < x1 - 0.2; x += 0.92) h.solid(new THREE.ConeGeometry(0.07, 0.26, 6), { color: slate, ink: 0.6, lum: pearl }, place(x, top - 0.50, 1.02));
  // One loose end flutters; two cords go up into the glare.
  const free = x0 < 45.5 ? x1 : x0; ribbon(h, [V(free, top - 0.04, -0.1), V(free + (free === x0 ? -0.35 : 0.35), top - 0.5, -0.45), V(free + (free === x0 ? -0.2 : 0.2), top - 1.7, -0.75), V(free + (free === x0 ? -0.55 : 0.55), top - 3.1, -0.6)], () => V(0, 0, 1), () => 1.15, { color: rose, lum: pink }, 16, v => 0.22 * v * v);
  for (const x of [x0 + 0.25, x1 - 0.25]) { tube(h, [V(x, top, -0.98), V(x - 0.15, top + 9, -1.9), V(x + 0.2, top + 26, -2.6)], () => 0.035, { color: slate, ink: 0.7, lum: dim(pink, 0.5) }, 6, 5); h.solid(new THREE.TorusGeometry(0.13, 0.045, 6, 12), { color: slate, ink: 0.7, lum: pink }, place(x, top + 0.05, -0.98)); }
}

/** The feather that gives way: heavy, dry and curled up at the rim. It sinks, then drifts back into its place. */
class Sinker {
  group = new THREE.Group(); private body: THREE.Mesh; private x: number; private y: number;
  constructor(private i: number, o: Solid, mat: THREE.Material) { this.x = o.x; this.y = o.y + o.h; this.body = mesh(stepGeometry(o.w, pink, 90, true), mat); this.group.add(this.body); this.group.position.set(this.x, this.y, 0); }
  update(s: State, t: number) {
    const c = s.crumble[this.i], b = this.body, w = 1.2; let y = 0, r = 0, k = 1;
    if (c > 0 && c <= CRUMBLE.shake) { const u = c / CRUMBLE.shake; y = -0.05 * u; r = 0.05 * u * Math.sin(t * 50); }
    else if (c > CRUMBLE.shake) { const u = c - CRUMBLE.shake, left = CRUMBLE.back - c; if (left > 0.7) { y = -2.2 * u * u - 0.3 * u; r = 0.6 * Math.sin(u * 3.2) * Math.min(1, u); k = 1 - smooth(u, 0.7, 1.3); } else { const q = 1 - left / 0.7; k = smooth(q, 0, 0.8); y = 1.1 * (1 - smooth(q, 0, 1)); } }
    b.position.set(w - w * Math.cos(r), y - w * Math.sin(r), 0); b.rotation.z = r; b.scale.setScalar(Math.max(0.001, k)); b.visible = k > 0.01;
  }
}

// ---------------------------------------------------------------- the step
/** Centre of the walking leg behind the ledge, and how far down his sole is from it. */
const Z = -6.4, SOLE = 8.4;
const thick = (y: number) => 3.75 + 0.55 * Math.exp(-(((y - 10) / 2.6) ** 2)) + 0.75 * Math.exp(-(((y + SOLE - 1.6) / 1.8) ** 2)) - 0.012 * Math.max(0, y);
class Walker {
  group = new THREE.Group(); private shank = new THREE.Group(); private toes: THREE.Group[] = []; private was = 0; private thump = 0; private base: [number, number];
  constructor(private i: number, private o: Solid, skin: THREE.Material, tall: THREE.Material) {
    const R = rng(404), w = o.w; this.base = [o.x + w / 2, o.y + o.h];
    // The ledge he is ridden on: a band's clasp, its edges exactly the simulation's.
    const h = new Hide(), x0 = -w / 2, x1 = w / 2, top: Surf = (a, b, p, n) => { p.set(b, -0.03, a); n.set(0, 1, 0); };
    for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) { const b = x1 - q * 1.4 + (r % 2 ? 0 : 0) - 0.01; scute(h, top, 0.55 - r * 1.25, b, 1.22, Math.min(1.55, b - x0) / 1.14, 0.03, { color: mixed(cream, blue, 0.1 + 0.4 * R()), lum: dim(cyan, 0.3), seed: R() }, 6, 0.14); }
    nosing(h, x0, x1, 0, 1.15, 0.2, 1); h.patch(1, 1, (u, v, p) => p.set(lerp(x0, x1, u), -0.045, lerp(1.1, -3.6, v)), { color: blue, ink: 0.6 });
    const YS = [0.10, 0.18, 0.26, 0.98, 1.08, 1.16, 1.5], ZS = [1.16, 1.30, 1.25, 1.25, 1.30, 1.10, -1.8], MS = [0.98, 0.92, 0.84, 0.16, 0.08, 0.02, 0];
    h.patch(10, 6, (u, v, p) => { const j = Math.round(v * 6); p.set(lerp(x0, x1, u) * (j > 5 ? 0.8 : 1), -YS[j], ZS[j]); }, { kind: KIND.band, color: mixed(cream, warm, 0.3), lum: pink }, { flip: true, mark: (u, v) => [lerp(x0, x1, u) / 1.0, MS[Math.round(v * 6)]] });
    for (const e of [-1, 1]) h.patch(5, 6, (u, v, p) => { const j = Math.round(v * 6); p.set(e * x1 * (j > 5 ? 0.8 : 1), -(j === 0 ? 0 : YS[j]), lerp(ZS[j], -3.8, u)); }, { kind: KIND.band, color: cream, lum: pink, ink: 0.1 }, { flip: e > 0, mark: (u, v) => [u * 4, MS[Math.round(v * 6)]] });
    for (let i = 0; i < 5; i++) { const x = lerp(x0 + 0.4, x1 - 0.4, i / 4), l = 2.2 + R() * 2.6; ribbon(h, [V(x, -1.05, 1.15), V(x + 0.1, -1.1 - l * 0.35, 1.3), V(x - 0.15, -1.1 - l * 0.75, 1.1), V(x + 0.1, -1.1 - l, 1.2)], () => V(1, 0, 0.12), v => 0.46 * (1 - 0.25 * v), { color: [rose, blue, lilac][i % 3], lum: [pink, cyan, violet][i % 3], seed: R() }, 12, v => 0.16 * v * v); }
    this.group.add(mesh(h.build(), skin));
    // The leg: sole to glare, one piece.
    const l = new Hide(), s = column(0, Z, thick), half = 5.9; shank(l, s, 33, -SOLE + 1.4, half, 1.9, R, 0.45); l.patch(20, 30, (u, v, p) => { s(lerp(-half * 1.05, half * 1.05, u), lerp(-SOLE, 34, v), p, N); p.addScaledVector(N, -0.10); }, { color: slate, ink: 0.7 });
    for (const [y, t, g] of [[0.0, 1.16, pink], [9.0, 1.3, cyan], [10.5, 0.55, cyan], [19.5, 1.1, violet]] as const) ring(l, s, y, t, 0.42, 5.8, mixed(cream, warm, 0.2), g);
    for (const [i, [a, b, r]] of ([[-1.6, 4.4, 0.5], [1.9, 6.6, 0.4], [0.9, 13.6, 0.52], [-2.0, 16.6, 0.42], [1.4, -3.4, 0.42]] as const).entries()) porthole(l, s, a, b, r, 0.2 + i * 0.31, i % 2 ? pink : honey);
    for (let i = 0; i < 62; i++) { const a = ((i * 0.40 + 2) % 11.6) - 5.8, y = -4.6 + i * 0.36; if (y > -1.5 && y < 0.6) continue; s(a, y, P, N); l.solid(new THREE.BoxGeometry(0.30, 0.06, 0.52), { color: warm, ink: 0.42, lum: dim(honey, 0.12) }, place(P.x + N.x * 0.5, P.y, P.z + N.z * 0.5, 0, Math.atan2(N.x, N.z))); }
    { const pts: THREE.Vector3[] = []; for (let i = 0; i <= 24; i++) { const a = lerp(-5.6, 5.6, i / 24); s(a, 7.6 - (i / 24) * 4.6 - Math.sin((i / 24) * Math.PI) * 1.0, P, N); pts.push(P.clone().addScaledVector(N, 0.5)); } ribbon(l, pts, () => V(0, 1, 0), () => 0.8, { color: rose, lum: pink }, 40, () => 0.03); }
    // Long loose plumes at the ankle.
    for (let i = 0; i < 34; i++) { const a = lerp(-5.6, 5.6, (i + 0.5) / 34); s(a, 10.4 - (i % 3) * 0.5, P, N); feather(l, P, V(N.x * 0.35, -1, N.z * 0.35), V(N.x, 0.2, N.z), 2.4 + R() * 1.2, 0.95, { droop: 0.04, cup: 0.35, seg: 6, across: 2, color: mixed(cream, blue, R() * 0.6), lum: dim(i % 3 ? violet : cyan, 0.8), sway: 0.09, seed: R() }); }
    // The hollow of his sole.
    l.patch(24, 6, (u, v, p) => { const t = u * TAU, q = Math.sin(v * Math.PI / 2), r = (thick(-SOLE + 0.4) + 0.05) * q; p.set(Math.sin(t) * r, -SOLE + 0.4 - 1.1 * Math.cos(v * Math.PI / 2), Z + Math.cos(t) * r); }, { color: mixed(cream, lilac, 0.4), ink: 0.35, lum: dim(violet, 0.4) });
    for (const g of storeys(l.build(), [1, 6, 16])) this.shank.add(mesh(g, tall)); this.group.add(this.shank);
    // He walks to the right, so his toes point that way. They hang when they leave the ground, and always stay behind the path.
    for (const [a, len] of [[1.22, 6.6], [1.84, 7.4], [-1.34, 3.6], [-2.1, 3.0]] as const) {
      const t = new Hide(), g = new THREE.Group(), r = (v: number) => 1.50 - 0.60 * v + 0.16 * Math.max(0, Math.sin(v * 15 - 1)), toe: Surf = (q, b, p, n) => { const v = clamp(b / len, 0, 1), R0 = r(v), an = q / R0; n.set(Math.sin(an), Math.cos(an), 0); p.set(n.x * R0, n.y * R0 - 0.7 * v * v + 0.5 * Math.sin(v * 3.1), b); };
      t.patch(14, 18, (u, v, p) => { toe((u * 2 - 1) * Math.PI * r(v), v * len, p, N); p.addScaledVector(N, -0.08); }, { color: mixed(cream, blue, 0.5), ink: 0.45, lum: dim(violet, 0.2) });
      const back: Surf = (q, b, p, n) => toe(q, len - b, p, n); for (let b = len, i = 0; b > 0.5; b -= 0.95, i++) { const q = r((len - b) / len); scute(t, back, 0, b, q * 1.9, 1.35, 0.26, { color: mixed(cream, blue, 0.1 + 0.4 * R()), lum: dim(cyan, 0.45), seed: R() }, 8, 0.24); for (const e of [-1, 1]) scute(t, back, e * q * 1.45, b, 1.0, 1.25, 0.18, { color: mixed(cream, blue, 0.2 + 0.4 * R()), lum: dim(violet, 0.4), seed: R() }, 4); }
      tube(t, [V(0, 0.2, len - 0.4), V(0, 0.60, len + 0.8), V(0, -0.2, len + 1.9), V(0, -1.7, len + 2.4)], v => 0.86 * Math.pow(1 - 0.98 * v, 0.6) + 0.02, { kind: KIND.horn, color: warm, lum: dim(violet, 0.8) }, 14, 10, undefined, (v, q) => { q.ink = 0.35 * smooth(v, 0.5, 1); });
      g.add(mesh(t.build(), skin)); g.position.set(Math.sin(a) * 2.2, -SOLE + 1.5, Z + Math.cos(a) * 2.2); g.rotation.order = 'YXZ'; g.rotation.y = a; this.toes.push(g); this.group.add(g);
    }
    STEP.value.set(this.base[0], this.base[1] - SOLE, 0, 0);
  }
  update(s: State, f: Frame, dt: number) {
    const { o } = this, [x, y] = solidOffset(o, s.t), k = x / o.mx!, v = (x - this.was) / Math.max(1e-4, dt); this.was = x; this.group.position.set(this.base[0] + x, s.ride === this.i ? f.hy : this.base[1] + y, 0);
    // The hip is far above: the leg swings from it, and the toes trail and curl on the way.
    this.shank.rotation.z = -0.075 * (0.5 - k) * 2 * -1; this.thump = Math.max(0, this.thump - dt); const air = smooth(k, 0.02, 0.35), go = clamp(v / 6, -1, 1);
    for (let i = 0; i < this.toes.length; i++) { const g = this.toes[i]; g.rotation.x = 0.12 + 0.80 * air + 0.16 * go * air + 0.03 * Math.sin(f.time * 1.3 + i); }
    STEP.value.set(this.base[0] + x, this.base[1] + y - SOLE + 2, Math.max(0.35, air), go);
  }
}
const P = V(0, 0, 0), N = V(0, 0, 0);

// ---------------------------------------------------------------- somebody up there
/** One enormous tired eye that finds the lantern through a gap in the glare while he rides. */
class Watcher {
  group = new THREE.Group(); private ball: THREE.Group; private lids: THREE.Mesh[]; private u = { uLook: { value: new THREE.Vector2() }, uPupil: { value: 0.46 }, uWet: { value: 0.4 }, uCross: { value: 0 } }; private k = 0; private blink = 3; private veil: { value: number }[] = [];
  constructor(skin: () => THREE.MeshStandardMaterial) {
    const R = rng(9), g = this.group; g.position.set(85.5, 37.5, -46); g.scale.setScalar(4.6); g.rotation.y = -0.32;
    const seen = <T extends THREE.Material>(m: T) => { const v = { value: 0 }, first = m.onBeforeCompile, key = m.customProgramCacheKey(); this.veil.push(v); m.onBeforeCompile = (sh, r) => { first.call(m, sh, r); sh.uniforms.uVeil = v; sh.uniforms.uHor = HORIZON; const own = sh.fragmentShader.includes('noonDay'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uVeil; ${own ? '' : `uniform vec3 uHor; ${NOON_SKY}`}`).replace('#include <dithering_fragment>', '#include <dithering_fragment>\n// By day the glare takes it; at night it comes apart into the stars, its edges alight.\n{ float h = dot(sin(vWP.xy * vec2(1.31, 1.13) + sin(vWP.yx * 0.9)), vec2(0.25)) + 0.5, q = fract(sin(dot(floor(vWP.xy * 5.0), vec2(12.99, 78.23))) * 43758.5), left = uVeil * 1.32 - 0.16 - mix(h, q, 0.35); if (gLife > 0.5 && left < 0.12 && length(fract(vWP.xy * 5.0) - 0.5) > 0.52 * smoothstep(-0.16, 0.10, left)) discard; gl_FragColor.rgb = mix(mix(noonDay(normalize(vWP - cameraPosition)), gl_FragColor.rgb, 0.86 * uVeil), gl_FragColor.rgb + vec3(0.16, 0.62, 0.95) * smoothstep(0.18, 0.02, left) * smoothstep(1.0, 0.8, uVeil), gLife); }'); }; m.customProgramCacheKey = () => key + 'veil'; return m; };
    const eye = new THREE.SphereGeometry(1, 32, 24); eye.setAttribute('aSide', new THREE.Float32BufferAttribute(new Float32Array(eye.attributes.position.count).fill(1), 1)); this.ball = new THREE.Group(); const e = new THREE.Mesh(eye, seen(eyeMat(this.u))); this.ball.add(e); g.add(this.ball);
    const lid = (up: boolean) => { const h = new Hide(); h.patch(22, 20, (u, v, p) => { const a = lerp(-1.62, 1.62, u), b = lerp(0, 1.6, v); p.set(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)).multiplyScalar(1.07); if (!up) p.y *= -1; }, { color: mixed(rose, lilac, 0.35), ink: 0.12, lum: dim(violet, 0.5) }, { flip: !up, tint: (_u, v, _p, q) => { const fold = Math.abs(v - (up ? 0.36 : 0.30)) < 0.07 || Math.abs(v - 0.62) < 0.06; q.ink = v < 0.06 ? 1 : fold ? 0.62 : 0.12; } }); return h.build(); };
    const face = new Hide(); for (let q = 3; q >= -1; q--) { const n = 26 + q * 6; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + q * 0.1, r = 1.06 + q * (q < 0 ? 0.16 : 0.42); if (q > 1 && Math.sin(a) < -0.5) continue; feather(face, V(Math.cos(a) * r * 1.12, Math.sin(a) * r * 0.95, q < 0 ? 0.52 : 0.10 - q * 0.22), V(Math.cos(a), Math.sin(a) + 0.12, -0.30), V(0, 0, 1), 0.72 + q * (q < 0 ? 0.1 : 0.16), 0.34 + q * 0.06, { cup: 0.4, seg: 4, across: 2, color: mixed(cream, blue, 0.15 + 0.4 * R()), lum: dim(q % 2 ? cyan : violet, 0.6), seed: R() }); } }
    // A long drooping brow.
    for (let i = 0; i < 26; i++) { const a = lerp(2.9, 0.1, i / 25); feather(face, V(Math.cos(a) * 1.22, 0.72 + Math.sin(a) * 0.55, 0.42), V(1.1, 0.42 - (i / 25) * 1.0, 0.1), V(0, 0.2, 1), 1.0 + (i / 25) * 0.9, 0.24, { droop: 0.3, cup: 0.4, seg: 5, across: 2, color: mixed(blue, slate, R() * 0.6), ink: 0.3, lum: dim(pink, 0.4), seed: R() }); }
    const m = seen(skin()), f = new THREE.Mesh(face.build(), m); this.lids = [new THREE.Mesh(lid(true), m), new THREE.Mesh(lid(false), m)]; g.add(f, ...this.lids); g.visible = false;
  }
  update(f: Frame, dt: number) {
    const want = f.hy > 23 ? smooth(f.hx, 59, 65) * (1 - smooth(f.hx, 77, 81.5)) : 0; this.k += (want - this.k) * (1 - Math.exp(-1.1 * dt)); if (want < this.k) this.k = Math.max(want, this.k - 0.12 * dt); this.group.visible = this.k > 0.01; if (!this.group.visible) return;
    for (const v of this.veil) v.value = smooth(this.k, 0, 0.92); this.u.uLook.value.set(clamp((f.hx - 85) / 24, -0.8, 0.5), -0.62); this.blink -= dt; if (this.blink < -0.5) this.blink = 3.4;
    const shut = this.blink < 0 ? Math.sin((-this.blink / 0.5) * Math.PI) : 0; this.lids[0].rotation.x = lerp(-0.22, 0.30, 1 - this.k) + 0.10 * Math.sin(f.time * 0.7) + shut * 0.62; this.lids[1].rotation.x = lerp(0.62, 0.0, 1 - this.k) - shut * 0.28; this.group.position.y = 37.5 + 0.25 * Math.sin(f.time * 0.5);
  }
  reset() { this.k = 0; this.group.visible = false; }
}

export function createExtras(): Extras {
  const group = new THREE.Group(), skin = hideMat(), tall = hideMat({ glare: [38, 60] }), steps: Step[] = [], sinkers: Sinker[] = [], cloth = new Hide(); let walker: Walker | null = null;
  level.solids.forEach((o, i) => {
    if (o.kind === 'leaf' && o.wake !== undefined) { const s = new Step(i, o, skin, steps.length); steps.push(s); group.add(s.group); }
    else if (o.kind === 'leaf') tautRibbon(cloth, o);
    else if (o.kind === 'crumble') { const s = new Sinker(i, o, skin); sinkers.push(s); group.add(s.group); }
    else if (o.kind === 'ferry') { walker = new Walker(i, o, skin, tall); group.add(walker.group); }
  });
  group.add(mesh(cloth.build(), skin)); const eye = new Watcher(() => hideMat({ rim: 0.2 })); group.add(eye.group);
  return {
    group,
    update(s, f) { const dt = Math.min(f.dt, 0.05); for (const p of steps) { p.group.visible = Math.abs(level.solids[p.i].x - f.hx) < 34; if (p.group.visible) p.update(s, dt, f.time); } for (const p of sinkers) p.update(s, f.time); walker?.update(s, f, dt); eye.update(f, dt); },
    onEvent(_e: GameEvent) {},
    reset() { for (const p of steps) p.reset(); eye.reset(); },
  };
}
