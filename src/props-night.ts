/** World 3's own things: tide flowers on their gauges, and the bell. Its other flowers are World 1's, and so are the posts, the motes and the Old Flames. */
import * as THREE from 'three';
import { PAL, U, halo, lathe, merge, rng, tube } from './art';
import { level, type Pt } from './level';
import { Blooms } from './props-bloom';
import { METAL, Spring, clamp01, glowMat, gp, mesh, rough, smooth, taper, type Mat } from './props-kit';
import { isBud, liftOf, type State } from './sim';

const C = new THREE.Color(), D = new THREE.Object3D(), Q = new THREE.Quaternion(), R = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0), TAU = Math.PI * 2;
/** Where a petal is hinged, and how high the flower sits on its gauge. */
const HEAD = 1.62, OUT = 9, INN = 6;

/** Ordinary and tide flowers behind one interface, numbered as in the level. Those in a boat or on a float ride along. */
export class NightBlooms {
  group = new THREE.Group(); private plain: Pt[]; private base: Blooms; private at: number[]; private tides: (TideFlower | null)[];
  constructor(private pts: Pt[]) {
    this.plain = pts.filter(p => !p.tide); this.base = new Blooms(this.plain); let n = 0; this.at = pts.map(p => (p.tide ? -1 : n++)); const kit = tideKit(pts.some(p => p.tide));
    this.tides = pts.map((p, i) => (p.tide ? new TideFlower(p, i, kit!) : null)); this.group.add(this.base.group); for (const t of this.tides) if (t) this.group.add(t.group);
  }
  update(s: State, dt: number, t: number, hx: number) {
    // One that lasts only for a while closes again; all others stay awake for good.
    this.base.update(this.pts.flatMap((p, i) => (p.tide ? [] : [level.fade ? s.glow[i] > 0 : s.blooms[i]])), dt, t, hx, s.t);
    this.pts.forEach((p, i) => { const y = p.y + liftOf(s, p), f = this.tides[i]; if (f) { f.group.position.y = y; f.update(s.glow[i] > 0, isBud(s, i), dt, t, hx); } else this.base.group.children[this.at[i]].position.y = y; });
  }
  reset() { this.base.reset(); for (const t of this.tides) t?.reset(); }
  lit(i: number) { return this.tides[i]?.light ?? this.base.lit(this.at[i]); }
  lampAt(i: number, out: THREE.Vector3) { const t = this.tides[i]; return t ? out.set(t.group.position.x, t.group.position.y + HEAD + 0.3, -0.3) : this.base.lampAt(this.at[i], out); }
}

/** A petal like a small shell, hinged at the origin, growing along +y and cupped towards +z. */
function petal(len: number, wide: number) {
  const g = new THREE.PlaneGeometry(2, 1, 8, 12), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = p.getX(i), u = p.getY(i) + 0.5, w = wide * Math.pow(Math.sin(Math.PI * Math.min(0.985, 0.1 + 0.88 * Math.pow(u, 0.8))), 0.7); p.setXYZ(i, v * w, u * len, -0.10 * Math.sin(u * 2.6) + 0.55 * v * v * w - 0.12 * u * u + 0.012 * Math.cos(v * 14) * u); }
  g.computeVertexNormals();
  // Mother-of-pearl: rose at the foot, cream, and a green hem; the ribs of a shell shine a little.
  return gp(g, (x, y, _z, o) => { const u = y / len; o.set(0xff8f9c).lerp(C.set(0xfff0dc), smooth(0.1, 0.62, u)).lerp(C.set(0xa8ecd0), smooth(0.7, 1, u + Math.abs(x) * 0.5)); }, (x, y) => 0.22 + 0.5 * smooth(0.55, 1, y / len) + 0.16 * Math.max(0, Math.cos(x * 60)));
}
interface Kit { gauge: THREE.BufferGeometry; outer: THREE.BufferGeometry; inner: THREE.BufferGeometry; heart: THREE.BufferGeometry }
function tideKit(any: boolean): Kit | null {
  if (!any) return null;
  const brass = (_x: number, y: number, _z: number, o: THREE.Color) => { o.set(0xc98a34).lerp(C.set(0xffd98a), 0.35 + 0.3 * Math.sin(y * 21)); }, parts: THREE.BufferGeometry[] = [];
  parts.push(gp(lathe([[0.42, 0], [0.42, 0.05], [0.36, 0.09], [0.26, 0.12], [0.13, 0.2], [0.075, 0.3], [0.066, 0.4], [0.066, 1.3], [0.09, 1.34], [0.09, 1.39], [0.06, 1.42], [0.1, 1.5], [0.19, 1.6], [0.21, 1.66], [0.001, 1.62]], 28), brass, METAL));
  // The band of pearl, and the marks of the gauge.
  parts.push(gp(lathe([[0.27, 0.13], [0.33, 0.15], [0.345, 0.19], [0.33, 0.23], [0.27, 0.25]], 32), (x, _y, z, o) => { const a = Math.atan2(x, z); o.set(0xfff0dc).lerp(C.set(0xffa0a8), 0.5 + 0.5 * Math.sin(a * 3)).lerp(C.set(0xa8ecd0), 0.35 + 0.35 * Math.sin(a * 5 + 1)); }, 1.1));
  for (let i = 0; i < 9; i++) { const long = i % 4 === 0, g = new THREE.BoxGeometry(long ? 0.34 : 0.2, long ? 0.035 : 0.022, 0.03); g.translate(long ? 0.1 : 0.06, 0.42 + i * 0.105, 0.055); parts.push(gp(g, long ? 0xfff0dc : 0xe0a850, long ? 0.5 : METAL)); }
  for (const s of [-1, 1]) parts.push(gp(taper([[s * 0.05, 1.12, 0], [s * 0.26, 1.2, 0.02], [s * 0.34, 1.38, 0.02], [s * 0.24, 1.48, 0.02], [s * 0.18, 1.4, 0.02]], u => 0.026 - 0.012 * u, 22, 6), brass, METAL));
  return { gauge: merge(parts), outer: petal(0.78, 0.23), inner: petal(0.5, 0.16), heart: gp(new THREE.SphereGeometry(0.155, 20, 14), (x, y, _z, o) => o.set(0xfff8ec).lerp(C.set(0xffb0a8), clamp01(0.4 - y * 3 + x)), 1.5) };
}
/** Asleep it is half shut and shimmers, because it waits to be asked. Awake it lies wide open. As a bud it is shut tight. */
class TideFlower {
  group = new THREE.Group(); light = 0; private head = new THREE.Group(); private open = new Spring(48, 5.2, 0.3); private rings: THREE.InstancedMesh[]; private mat: Mat; private heart: THREE.Mesh; private glow = halo(0xffb8a8, 3, 0); private k = 0; private drawn = -9; private since = 9; private on = false; private spin: number;
  constructor(p: Pt, i: number, kit: Kit) {
    this.spin = rng(i * 31 + 7)() * TAU; this.group.position.set(p.x, p.y, -0.7); this.mat = glowMat({ life: false }, { side: THREE.DoubleSide, roughness: 0.34 });
    this.rings = [[kit.outer, OUT], [kit.inner, INN]].map(([g, n]) => { const m = new THREE.InstancedMesh(g as THREE.BufferGeometry, this.mat, n as number); m.castShadow = true; /* it opens and shuts within this */ m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.2, 0), 1.5); return m; });
    this.heart = mesh(kit.heart, this.mat, false, false); this.heart.position.y = 0.2; this.head.position.y = HEAD; this.head.rotation.x = 0.5; this.glow.position.set(0, HEAD + 0.25, -0.2);
    this.head.add(...this.rings, this.heart); this.group.add(mesh(kit.gauge, glowMat({ min: 1 }, { roughness: 0.4 })), this.head, this.glow); this.reset();
  }
  reset() { this.on = false; this.k = this.light = 0; this.since = 9; this.open.set(0.3); this.pose(0); }
  update(on: boolean, bud: boolean, dt: number, t: number, hx: number) {
    if (on !== this.on) { this.on = on; this.since = 0; if (on) this.open.v = -2.4; } this.since += dt; this.k += ((on ? 1 : 0) - this.k) * (1 - Math.exp(-(on ? 5 : 2.4) * dt));
    this.open.to = on ? 1 : bud ? 0.02 : 0.32 + 0.05 * Math.sin(t * 1.7 + this.spin); this.open.tick(dt); this.group.visible = Math.abs(hx - this.group.position.x) < 40; if (Math.abs(hx - this.group.position.x) > 34 && this.since > 3) return;
    const flash = on ? Math.exp(-this.since * 2.2) : 0, breath = 0.5 + 0.5 * Math.sin(t * 1.7 + this.spin); this.light = this.k * (0.9 + 1.2 * flash);
    this.mat.glow.value = bud ? 0.1 : 0.34 + 0.16 * breath + this.k * (0.5 + 0.9 * flash); this.glow.material.opacity = bud ? 0 : 0.10 + 0.05 * breath + this.k * (0.16 + 0.3 * flash); this.glow.scale.setScalar(2.4 + this.k * 1.2 + flash * 2.4);
    this.heart.scale.setScalar(0.55 + 0.5 * clamp01(this.open.x)); this.pose(t);
  }
  private pose(t: number) {
    const o = this.open.x; if (Math.abs(o - this.drawn) < 0.0006) return; this.drawn = o;
    this.rings.forEach((m, k) => { const n = k ? INN : OUT; for (let i = 0; i < n; i++) { Q.setFromAxisAngle(Y, this.spin + ((i + k * 0.5) / n) * TAU); R.setFromAxisAngle(X, (k ? -0.1 + 0.95 * o : 0.02 + 1.42 * o) + 0.05 * Math.sin(i * 2.4 + t)); D.quaternion.copy(Q).multiply(R); D.position.set(0, 0, 0.055).applyQuaternion(Q); D.scale.set(0.62 + 0.38 * clamp01(o * 1.6), 1, 1); D.updateMatrix(); m.setMatrixAt(i, D.matrix); } m.instanceMatrix.needsUpdate = true; });
  }
}

const BY = 3.35;
/** Seconds after the first pull at which the clapper strikes. */
const STRIKES = [0.42, 1.27, 2.12, 2.97, 3.82];
/** The bell of every place: it hangs in the open, in a bent wooden frame, and the morning begins under it. The same shape as the Great Lamp: `won` rings it. */
export class MorningBell {
  group = new THREE.Group(); light = 0; readonly at = new THREE.Vector3(); private swing = new THREE.Group(); private clapper: THREE.Mesh; private bell: THREE.Mesh; private h = halo(0xffd890, 5, 0); private rays: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>; private t = -1; private mat = glowMat({ life: false }, { side: THREE.DoubleSide, roughness: 0.4 });
  constructor(p: Pt) {
    const wood = (x: number, y: number, z: number, o: THREE.Color) => { o.set(0x8a4a34).lerp(C.set(0xd89a68), 0.5 + 0.5 * Math.sin(y * 9 + x * 5 + z * 7)); if (y < 0.5) o.lerp(C.set(0xfff0dc), 0.6 * (1 - y / 0.5)); }, beam = (a: [number, number, number][], r0: number, r1: number) => gp(rough(taper(a, u => r0 + (r1 - r0) * u, 26, 8), 0.02, 4), wood);
    const frame = [beam([[-1.35, -0.1, 0], [-1.52, 1.1, 0], [-1.38, 2.5, 0], [-0.98, 3.5, 0], [-0.3, 4.02, 0], [0.5, 4.16, 0], [1.1, 4.0, 0]], 0.17, 0.09), beam([[1.45, -0.1, 0], [1.55, 1.2, 0], [1.3, 2.6, 0], [0.9, 3.6, 0], [0.2, 4.1, 0], [-0.6, 4.2, 0], [-1.2, 4.02, 0]], 0.17, 0.09), beam([[-1.5, 0.5, -0.05], [0, 0.32, -0.1], [1.55, 0.5, -0.05]], 0.08, 0.08)];
    for (const [x, y, r] of [[-0.12, 4.1, 0.17], [0.12, 4.12, 0.17], [-1.46, 1.6, 0.17], [1.46, 1.6, 0.17]]) for (let i = 0; i < 4; i++) { const g = new THREE.TorusGeometry(r, 0.026, 5, 14); g.rotateX(Math.PI / 2 + 0.1 * (i % 2 ? 1 : -1)); if (y > 3) g.rotateZ(Math.PI / 2 - 0.1); g.translate(x + (y > 3 ? (i - 2) * 0.05 : 0), y + (y > 3 ? 0 : (i - 2) * 0.055), 0); frame.push(gp(g, i % 2 ? 0xf0d8b0 : 0xd8b888)); }
    const brass = (_x: number, y: number, _z: number, o: THREE.Color) => { o.set(0xb87428).lerp(C.set(0xffd070), clamp01(0.5 + 0.5 * Math.sin(y * 6 + 2))); if ((y < -1.02 && y > -1.1) || (y < -0.36 && y > -0.42)) o.set(0xffe8b0); };
    const bell = [gp(lathe([[0.001, -0.14], [0.12, -0.14], [0.2, -0.17], [0.34, -0.24], [0.41, -0.35], [0.44, -0.42], [0.46, -0.66], [0.5, -0.88], [0.56, -1.01], [0.6, -1.08], [0.7, -1.27], [0.8, -1.365], [0.8, -1.42], [0.76, -1.44], [0.7, -1.4], [0.6, -1.24], [0.5, -0.95], [0.4, -0.5], [0.001, -0.3]], 44), brass, METAL)];
    // Round its waist a band of pearl, and small waves on it.
    bell.push(gp(lathe([[0.472, -0.68], [0.5, -0.7], [0.515, -0.79], [0.505, -0.86]], 44), (x, _y, z, o) => { const a = Math.atan2(x, z); o.set(0xfff0dc).lerp(C.set(0xffa0a8), 0.5 + 0.5 * Math.sin(a * 5)).lerp(C.set(0xa8ecd0), 0.3 + 0.3 * Math.sin(a * 7 + 1)); }, 0.8)); const loop = new THREE.TorusGeometry(0.1, 0.035, 7, 16); loop.translate(0, -0.07, 0); bell.push(gp(loop, 0xffd98a, METAL));
    const tongue = [gp(tube([[0, -0.3, 0], [0, -0.8, 0], [0, -1.35, 0]], 0.028, 6, 6), 0x6a3a1a, METAL), gp(new THREE.SphereGeometry(0.14, 16, 12).translate(0, -1.44, 0), 0xffd98a, METAL), gp(tube([[0, -1.55, 0], [0.012, -1.8, 0], [-0.01, -2.1, 0]], 0.02, 8, 5), 0xfff0dc), gp(new THREE.SphereGeometry(0.07, 10, 8).translate(0, -2.14, 0), PAL.coral, 0.6)];
    this.group.position.set(p.x, p.y, -0.75); this.at.set(p.x, p.y + BY - 0.8, 0.1); this.swing.position.y = BY + 0.62; this.bell = mesh(merge(bell), this.mat); this.clapper = mesh(merge(tongue), this.mat); this.swing.add(this.bell, this.clapper); this.h.position.set(0, BY - 0.4, 0.2);
    this.rays = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uT: { value: -1 }, uAt: { value: STRIKES } }, vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 p; uniform float uTime, uT; uniform float uAt[${STRIKES.length}]; void main(){ float r = length(p), a = atan(p.y, p.x), v = (0.5 + 0.5 * sin(a * 9.0 + uTime * 0.2)) * (0.5 + 0.5 * sin(a * 14.0 - uTime * 0.3)) * exp(-r * 0.35) * 0.5 * smoothstep(0.3, 1.5, uT);
        for (int i = 0; i < ${STRIKES.length}; i++) { float g = uT - uAt[i]; if (g > 0.0) { float d = r - 0.8 - 7.0 * g; v += exp(-d * d * 14.0) * exp(-g * 1.7) * 0.8; } } gl_FragColor = vec4(vec3(1.0, 0.78, 0.42) * v * smoothstep(13.0, 9.0, r), 1.0); }` })); this.rays.position.set(0, BY - 0.5, -0.4); this.rays.renderOrder = 1;
    this.group.add(mesh(merge(frame), glowMat({ min: 1 })), this.swing, this.h, this.rays); this.reset();
  }
  update(won: boolean, dt: number, time: number) {
    if (!won) { if (this.t >= 0) this.reset(); this.swing.rotation.z = Math.sin(time * 0.8) * 0.025; this.clapper.rotation.z = Math.sin(time * 0.8 - 0.7) * 0.04; return; }
    if (this.t < 0) this.t = 0; this.t += dt; const t = this.t, W = Math.PI / 0.85, amp = 0.62 * smooth(0, 0.5, t) * Math.exp(-t * 0.11); this.swing.rotation.z = -Math.sin(t * W) * amp; this.clapper.rotation.z = Math.sin(t * W - 0.75) * amp * 0.62;
    let hit = 0; for (const s of STRIKES) if (t > s) hit = Math.max(hit, Math.exp(-(t - s) * 3.2)); this.light = smooth(0.3, 0.7, t) * (0.7 + 0.9 * hit); this.mat.glow.value = 0.9 + hit; this.h.visible = this.rays.visible = t > 0.3; this.h.material.opacity = 0.14 + 0.3 * hit; this.h.scale.setScalar(4 + 2.5 * hit); this.rays.material.uniforms.uT.value = t;
  }
  reset() { this.t = -1; this.light = 0; this.mat.glow.value = 0.9; this.swing.rotation.z = this.clapper.rotation.z = 0; this.h.visible = this.rays.visible = false; }
}
