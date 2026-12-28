/** Lamp-flowers. Stem, leaves and petals are bent on the CPU so shadows and springs follow exactly. */
import * as THREE from 'three';
import { PAL, halo, lathe, merge, rng, tube } from './art';
import type { Pt } from './level';
import { aloft } from './sim';
import { Spring, clamp01, glowMat, gp, mesh, smooth, type Mat } from './props-kit';

const ROWS = 11, COLS = 7;
/** Petal hues: [middle, tip]. */
const HUES: [number, number][] = [[0xff7a4c, 0xdc2f55], [0xfb6484, 0xb02a78], [0xffa23c, 0xec4a2c], [0xf07aa0, 0x8638a8]];
const C = new THREE.Color(), C2 = new THREE.Color(), GREY = new THREE.Color(0x6f7896);

/** One curved strip growing from a ring around +y. phi = angle from the axis, running from p0 to p1 along the length. */
function strip(pos: Float32Array, at: number, az: number, len: number, wid: number, p0: number, p1: number, r0: number, y0: number, cup: number, round: number, wave: number) {
  let r = r0, y = y0; const cr = Math.sin(az), cz = Math.cos(az), ds = len / (ROWS - 1);
  for (let i = 0; i < ROWS; i++) {
    const u = i / (ROWS - 1), phi = p0 + (p1 - p0) * u * u * (2 - u), w = wid * Math.pow(Math.sin(Math.PI * Math.min(0.999, 0.08 + 0.92 * Math.pow(u, round))), 0.75);
    if (i) { r += Math.sin(phi) * ds; y += Math.cos(phi) * ds; }
    for (let j = 0; j < COLS; j++) {
      const v = (j / (COLS - 1)) * 2 - 1, lift = cup * v * v * w + wave * Math.sin(u * 9 + az * 3) * v * w * u;
      // Cupping leans the edges towards the axis, at right angles to the strip.
      const rr = r - Math.cos(phi) * lift, yy = y + Math.sin(phi) * lift, side = v * w, k = (at + i * COLS + j) * 3;
      pos[k] = cr * rr + cz * side; pos[k + 1] = yy; pos[k + 2] = cz * rr - cr * side;
    }
  }
}
function stripIndex(out: number[], at: number) {
  for (let i = 0; i < ROWS - 1; i++) for (let j = 0; j < COLS - 1; j++) { const a = at + i * COLS + j, b = a + 1, c = a + COLS, d = c + 1; out.push(a, b, c, b, d, c); }
}
const V = ROWS * COLS, OUT = 7, INN = 6, SEP = 5, PETALS = OUT + INN + SEP;
const SEG = 18, RAD = 8, STEM = (SEG + 1) * RAD, LEAVES = 4;

function coreGeo() {
  const parts = [gp(lathe([[0.001, 0], [0.09, 0.02], [0.155, 0.1], [0.185, 0.21], [0.165, 0.33], [0.1, 0.42], [0.035, 0.48], [0.001, 0.51]], 16), (_x, y, _z, o) => o.set(0xffd98a).lerp(C.set(0xff9a3c), clamp01(1 - y * 2.6)), (_x, y) => 1.5 + y * 1.4)];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.283 + 0.3, s = Math.sin(a), c = Math.cos(a), h = 0.3 + (i % 3) * 0.05, r = 0.27 + (i % 2) * 0.06;
    parts.push(gp(tube([[s * 0.08, 0.02, c * 0.08], [s * r * 0.75, h * 0.5, c * r * 0.75], [s * r, h, c * r]], 0.01, 6, 4), 0xffb070, 0.5));
    const tip = new THREE.IcosahedronGeometry(0.03, 0); tip.translate(s * r, h + 0.02, c * r); parts.push(gp(tip, 0xffcf80, 2));
  }
  return merge(parts);
}

export class Blooms {
  group = new THREE.Group();
  private list: Bloom[];
  constructor(private pts: Pt[]) {
    const stemMat = glowMat({ min: 0.1 }, { side: THREE.DoubleSide }), petalMat = glowMat({ min: 0.55, rim: 0.5 }, { side: THREE.DoubleSide, roughness: 0.6 }), core = coreGeo();
    this.list = pts.map((p, i) => new Bloom(p.x, p.y, i, stemMat, petalMat, core)); this.list.forEach(b => this.group.add(b.group));
  }
  /** `st` is State.t: a flower on a breathing hill rides along. */
  update(on: boolean[], dt: number, t: number, hx: number, st: number) { for (let i = 0; i < this.list.length; i++) { this.list[i].group.position.y = this.pts[i].y + aloft(this.pts[i], st); this.list[i].update(on[i], dt, t, hx); } }
  reset() { for (const b of this.list) b.reset(); }
  /** 0..1 how brightly flower i burns, and where. */
  lit(i: number) { return this.list[i].light; }
  lampAt(i: number, out: THREE.Vector3) { const b = this.list[i]; return out.copy(b.head.position).add(b.group.position); }
}

class Bloom {
  group = new THREE.Group(); head = new THREE.Group(); light = 0;
  private up = new Spring(120, 8.5); private open = new Spring(85, 6.4);
  private awake = false; private since = 99; private drawn = -9;
  private stem: THREE.BufferGeometry; private petals: THREE.BufferGeometry; private core: THREE.Mesh; private mat: Mat; private halo: THREE.Sprite; private wide: THREE.Sprite;
  private side: number; private hue: [number, number]; private size: number; private spin: number;

  constructor(x: number, y: number, private i: number, stemMat: Mat, petalMat: Mat, core: THREE.BufferGeometry) {
    const r = rng(i * 77 + 5); this.side = r() < 0.5 ? -1 : 1; this.hue = HUES[i % HUES.length]; this.size = 0.95 + r() * 0.12; this.spin = r() * 6;
    this.group.position.set(x, y, -0.8); this.group.scale.setScalar(this.size);
    const g = (n: number, idx: number[]) => { const b = new THREE.BufferGeometry(); for (const [k, s] of [['position', 3], ['color', 3], ['glow', 1]] as const) b.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * s), s)); b.setIndex(idx); return b; };
    let idx: number[] = [];
    for (let a = 0; a < SEG; a++) for (let b = 0; b < RAD; b++) { const c = (b + 1) % RAD; idx.push(a * RAD + b, (a + 1) * RAD + b, a * RAD + c, a * RAD + c, (a + 1) * RAD + b, (a + 1) * RAD + c); }
    for (let k = 0; k < LEAVES; k++) stripIndex(idx, STEM + k * V);
    this.stem = g(STEM + LEAVES * V, idx); idx = [];
    for (let k = 0; k < PETALS; k++) stripIndex(idx, k * V);
    this.petals = g(PETALS * V, idx);
    // Stem and leaf colours never change.
    const col = this.stem.attributes.color.array as Float32Array, put = (n: number) => { col[n * 3] = C.r; col[n * 3 + 1] = C.g; col[n * 3 + 2] = C.b; };
    for (let n = 0; n < STEM; n++) { C.set(PAL.teal).lerp(C2.set(PAL.mossLight), Math.floor(n / RAD) / SEG); put(n); }
    for (let k = 0; k < LEAVES; k++) for (let n = 0; n < V; n++) { const u = Math.floor(n / COLS) / (ROWS - 1), v = Math.abs((n % COLS) / (COLS - 1) * 2 - 1); C.set(PAL.teal).lerp(C2.set(PAL.mossLight), u * 0.55 + (v < 0.1 ? 0.4 : 0) + v * 0.12); put(STEM + k * V + n); }
    const ball = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 1.7); this.stem.boundingSphere = ball; this.petals.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.3);
    this.mat = glowMat({ life: false }, { roughness: 0.35 }); this.core = mesh(core, this.mat, false, false);
    this.halo = halo(0xffa850, 2.1, 0); this.halo.position.y = 0.25; this.wide = halo(0xff7a4a, 5, 0); this.wide.position.set(0, 0.1, -0.35);
    this.head.add(mesh(this.petals, petalMat), this.core, this.halo, this.wide);
    this.group.add(mesh(this.stem, stemMat), this.head); this.head.rotation.order = 'ZYX';
    this.reset();
  }
  reset() { this.awake = false; this.since = 99; this.light = 0; this.up.set(0); this.open.set(0); this.drawn = -9; this.shapePetals(); this.shapeStem(0); this.lamp(); }

  update(on: boolean, dt: number, t: number, hx: number) {
    if (on !== this.awake) { this.awake = on; this.since = 0; if (on) { this.up.v = -4.5; this.open.v = -2; } }
    this.since += dt;
    this.up.to = on ? 1 : 0; this.open.to = on ? (this.since > 0.2 ? 1 : 0) : 0;
    const near = Math.abs(hx - this.group.position.x) < 34, busy = !this.up.still || !this.open.still || this.since < 3;
    if (!near && !busy) return;
    this.up.tick(dt); this.open.tick(dt);
    if (Math.abs(this.open.x - this.drawn) > 0.0015) this.shapePetals();
    this.shapeStem(t); this.lamp();
  }
  private lamp() {
    const s = this.since, o = clamp01(this.open.x);
    this.light = this.awake ? smooth(0.24, 0.5, s) * (1 + 1.1 * Math.exp(-Math.max(0, s - 0.4) * 3)) : Math.max(0, this.light - 0.03);
    const l = this.light; this.mat.glow.value = l * 0.72; this.core.scale.setScalar(0.35 + 0.75 * Math.max(0, this.open.x));
    this.core.visible = o > 0.02; this.halo.visible = this.wide.visible = l > 0.01;
    this.halo.material.opacity = Math.min(0.6, 0.2 * l); this.wide.material.opacity = Math.min(0.3, 0.085 * l); this.halo.scale.setScalar(1.7 + 0.5 * l); this.wide.scale.setScalar(4 + 1.2 * l);
  }
  private shapePetals() {
    const o = this.drawn = this.open.x, a = clamp01(o), pos = this.petals.attributes.position.array as Float32Array, col = this.petals.attributes.color.array as Float32Array, gl = this.petals.attributes.glow.array as Float32Array;
    const L = THREE.MathUtils.lerp;
    for (let k = 0; k < PETALS; k++) {
      const inner = k >= OUT && k < OUT + INN, sepal = k >= OUT + INN, n = sepal ? k - OUT - INN : inner ? k - OUT : k, count = sepal ? SEP : inner ? INN : OUT;
      const az = this.spin + ((n + (inner ? 0.5 : 0)) / count) * Math.PI * 2, odd = Math.sin(n * 12.9 + this.i) * 0.07;
      if (sepal) strip(pos, k * V, az, 0.3, 0.085, L(1.1, 1.5, o), L(-0.1, 2.5, o), 0.03, -0.03, L(0.5, 0.1, a), 0.7, 0);
      else if (inner) strip(pos, k * V, az, L(0.44, 0.56, a), L(0.15, 0.215, a), L(1.0, 0.72, o), L(-0.62, 0.98 + odd, o), 0.03, 0.02, L(0.75, 0.42, a), 0.85, 0.05 * a);
      else strip(pos, k * V, az, L(0.52, 0.76, a), L(0.2, 0.265, a), L(1.25, 1.05, o), L(-0.68, 1.95 + odd, o), 0.04, 0, L(0.8, 0.3, a), 0.95, 0.12 * a);
      for (let m = 0; m < V; m++) {
        const u = Math.floor(m / COLS) / (ROWS - 1), v = Math.abs((m % COLS) / (COLS - 1) * 2 - 1), q = k * V + m;
        if (sepal) C.set(PAL.moss).lerp(C2.set(PAL.mossLight), u);
        else { C.set(0xffd489).lerp(C2.set(this.hue[0]), smooth(0.05, 0.5, u)).lerp(C2.set(this.hue[1]), smooth(0.5, 1.05, u + v * 0.12)); if (inner) C.lerp(C2.set(0xffe0a8), 0.28); if (v < 0.1) C.lerp(C2.set(0xffe9c4), 0.25 * (1 - u)); }
        if (!sepal) C.multiplyScalar(1 - 0.16 * v * v * u); C.lerp(GREY, (1 - a) * 0.72); col[q * 3] = C.r; col[q * 3 + 1] = C.g; col[q * 3 + 2] = C.b;
        gl[q] = sepal ? 0 : a * a * ((1 - u) * (1 - u) * 0.55 + (inner ? 0.24 : 0.1));
      }
    }
    for (const n of ['position', 'color', 'glow']) this.petals.attributes[n].needsUpdate = true; this.petals.computeVertexNormals();
  }
  private shapeStem(t: number) {
    const p = this.stem.attributes.position.array as Float32Array, up = this.up.x, a = clamp01(up), s0 = this.side, breeze = Math.sin(t * 1.3 + this.i * 2.1) * (0.035 + 0.02 * a) + Math.sin(t * 2.9 + this.i) * 0.012;
    let x = 0, y = -0.04, th = 0; const ds = 1.36 / SEG;
    for (let i = 0; i <= SEG; i++) {
      const u = i / SEG, sleep = s0 * (0.12 + 2.75 * smooth(0.42, 1, u)), wake = s0 * (0.3 * Math.sin(u * 5.2 + 0.4) - 0.12 * u);
      th = sleep + (wake - sleep) * up + breeze * u * 2; if (i) { x += Math.sin(th) * ds; y += Math.cos(th) * ds; }
      const r = 0.062 - 0.026 * u + 0.03 * Math.pow(1 - u, 6);
      for (let j = 0; j < RAD; j++) { const q = (j / RAD) * Math.PI * 2, c = Math.cos(q) * r, k = (i * RAD + j) * 3; p[k] = x + Math.cos(th) * c; p[k + 1] = y - Math.sin(th) * c; p[k + 2] = Math.sin(q) * r; }
    }
    for (let k = 0; k < LEAVES; k++) strip(p, STEM + k * V, this.spin + k * 1.75, 0.62 + 0.16 * (k % 2), 0.13, 0.5 - 0.15 * up + breeze, 2.5 - 0.75 * up - breeze * 3, 0.03, 0, 0.45, 0.75, 0.15);
    this.stem.attributes.position.needsUpdate = true; this.stem.computeVertexNormals();
    this.head.position.set(x, y, 0); this.head.rotation.set(0.78 * a + (up - a) * 0.5, 0, -th);
    this.head.scale.setScalar(1 + (this.open.x - clamp01(this.open.x)) * 0.35);
  }
}
