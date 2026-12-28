/** Motes, Old Flames, lamp posts, drum-blossoms, thorns and the dash pedestal. */
import * as THREE from 'three';
import { PAL, halo, lathe, merge, noise, rng, tube } from './art';
import { isNight, type Pt } from './level';
import { METAL, Spring, clamp01, facet, flame, glowMat, glowTexture, gp, mesh, rough, smooth, taper, type Flame, type Mat } from './props-kit';

const C = new THREE.Color(), D = new THREE.Object3D();

export class Motes {
  group = new THREE.Group(); private seeds: THREE.InstancedMesh; private glows: THREE.InstancedMesh; private pop: Float32Array;
  constructor(private pts: Pt[]) {
    const parts = [gp(lathe([[0.001, -0.15], [0.055, -0.11], [0.085, -0.04], [0.075, 0.03], [0.035, 0.1], [0.012, 0.15]], 12), (_x, y, _z, o) => o.set(0xffa53c).lerp(C.set(0xffe9a8), clamp01(0.45 - y * 4)), 1.7)];
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283, s = Math.sin(a), c = Math.cos(a); parts.push(gp(tube([[0, 0.12, 0], [s * 0.05, 0.19, c * 0.05], [s * 0.13, 0.23, c * 0.13]], 0.007, 5, 3), 0xffd890, 0.6)); const b = new THREE.OctahedronGeometry(0.02); b.translate(s * 0.135, 0.235, c * 0.135); parts.push(gp(b, 0xffdf9a, 1.3)); }
    this.seeds = new THREE.InstancedMesh(merge(parts), glowMat({ life: false }), pts.length);
    this.glows = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTexture(), color: 0xffa040, transparent: true, opacity: 0.26, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), pts.length);
    for (const m of [this.seeds, this.glows]) { m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.group.add(m); }
    this.pop = new Float32Array(pts.length);
  }
  /** In world 3 what lies far from him, or is gone, is not drawn. */
  update(got: boolean[], dt: number, t: number, hx = 0) {
    const all = !isNight(); let n = 0; for (let i = 0; i < this.pts.length; i++) {
      this.pop[i] = got[i] ? Math.min(1, this.pop[i] + dt / 0.28) : 0; const p = this.pts[i], k = this.pop[i]; if (!all && (k >= 1 || Math.abs(p.x - hx) > 45)) continue; const s = k === 0 ? 1 : (1 + 1.1 * Math.sin(k * 2.2)) * (1 - k * k);
      D.position.set(p.x, p.y + Math.sin(t * 2.1 + p.x * 0.9) * 0.08 + k * 0.5, 0); D.rotation.set(0, t * 1.4 + i, Math.sin(t * 1.6 + i) * 0.22); D.scale.setScalar(Math.max(0, s) * 1.25); D.updateMatrix(); this.seeds.setMatrixAt(n, D.matrix);
      D.position.z = -0.12; D.rotation.set(0, 0, 0); D.scale.setScalar(k === 0 ? 0.95 + 0.12 * Math.sin(t * 3 + i * 1.7) : k < 1 ? (1 + k * 2.4) * (1 - k) : 0); D.updateMatrix(); this.glows.setMatrixAt(n++, D.matrix);
    }
    if (!all) this.seeds.count = this.glows.count = n; this.seeds.instanceMatrix.needsUpdate = this.glows.instanceMatrix.needsUpdate = true;
  }
}

export class Relics {
  group = new THREE.Group(); private list: { g: THREE.Group; f: Flame; ring: THREE.Mesh; h: THREE.Sprite; k: number; y: number }[];
  constructor(pts: Pt[]) {
    const parts: THREE.BufferGeometry[] = [], a = new THREE.TorusGeometry(0.46, 0.022, 7, 48); parts.push(gp(a, 0xd9a24a, METAL));
    for (let i = 0; i < 8; i++) { const q = (i / 8) * 6.283, b = new THREE.OctahedronGeometry(i % 2 ? 0.035 : 0.06); b.scale(1, 1.5, 0.7); b.rotateZ(q - Math.PI / 2); b.translate(Math.cos(q) * 0.46, Math.sin(q) * 0.46, 0); parts.push(gp(b, i % 2 ? 0xd9a24a : 0x59f0d8, i % 2 ? METAL : 1.6)); }
    const ringGeo = merge(parts), mat = glowMat({ life: false });
    this.list = pts.map((p, i) => {
      const g = new THREE.Group(), f = flame(0xb8fff0, 0x12b8a6, 1.15, i * 5), ring = mesh(ringGeo, mat, false, false), h = halo(PAL.flameTeal, 2.6, 0.5); f.scale.set(0.95, 0.92, 0.95); f.position.y = -0.4; h.position.z = -0.2; f.renderOrder = 2;
      g.add(h, f, ring); g.position.set(p.x, p.y, 0); this.group.add(g); return { g, f, ring, h, k: 0, y: p.y };
    });
  }
  update(got: boolean[], dt: number, t: number) {
    for (let i = 0; i < this.list.length; i++) {
      const r = this.list[i]; r.k = got[i] ? Math.min(1, r.k + dt / 0.55) : 0; r.g.visible = r.k < 1; if (!r.g.visible) continue;
      const k = r.k; r.g.position.y = r.y + Math.sin(t * 1.5 + i) * 0.09 + k * 0.9; r.g.scale.setScalar((1 + Math.sin(k * 2.4) * 0.8) * (1 - k * k * k)); r.f.material.uniforms.uPow.value = 1.15 + k * 2;
      r.ring.rotation.set(1.15 + Math.sin(t * 0.7 + i) * 0.25, t * (0.8 + k * 9), 0.3); r.h.material.opacity = 0.3 + 0.06 * Math.sin(t * 4.3 + i) + k * 0.5; r.h.scale.setScalar(2.5 + 0.2 * Math.sin(t * 2.2) + k * 3);
    }
  }
}

export class Posts {
  group = new THREE.Group(); private list: { l: THREE.Group; mat: Mat; f: Flame; h: THREE.Sprite; sp: Spring; on: boolean; k: number; at: THREE.Vector3 }[];
  constructor(pts: Pt[], blooms: Pt[]) {
    const wood = glowMat(), geos = [1, -1].map(s => postGeo(s)), lan = lanternGeo();
    this.list = pts.map((p, i) => {
      // The arm points away from the nearest lamp-flower so the two never tangle.
      let near = 99, dx = 1; for (const b of blooms) if (Math.hypot(b.x - p.x, b.y - p.y) < near) { near = Math.hypot(b.x - p.x, b.y - p.y); dx = b.x - p.x; }
      const s = dx > 0 ? -1 : 1, g = new THREE.Group(), l = new THREE.Group(), mat = glowMat({ life: false }, { roughness: 0.5 }), f = flame(0xfff0c0, 0xff8a30, 0), h = halo(0xffa550, 3, 0);
      g.position.set(p.x, p.y, -1); l.position.set(s * 0.66, 2.3, 0); f.scale.setScalar(0.3); f.position.y = -0.5; h.position.set(0, -0.4, 0.05); l.add(mesh(lan, mat), f, h); g.add(mesh(geos[s > 0 ? 0 : 1], wood), l); this.group.add(g);
      return { l, mat, f, h, sp: new Spring(26, 1.5), on: false, k: 0, at: new THREE.Vector3(p.x + s * 0.66, p.y + 1.85, -0.75) };
    });
  }
  update(post: number, dt: number, t: number) {
    for (let i = 0; i < this.list.length; i++) {
      const p = this.list[i], on = post >= i; if (on !== p.on) { p.on = on; if (on) p.sp.v = 5; } p.k = on ? Math.min(1, p.k + dt * 2.6) : 0;
      p.l.rotation.z = p.sp.tick(dt) * 0.5 + Math.sin(t * 1.4 + i * 1.3) * 0.045; const flash = Math.sin(Math.PI * p.k) * 0.9, fl = p.k * (1 + 0.05 * Math.sin(t * 11 + i) + 0.04 * Math.sin(t * 17.3)) + flash;
      p.mat.glow.value = fl * 0.95; p.mat.color.setRGB(0.2 + 0.8 * p.k, 0.24 + 0.76 * p.k, 0.38 + 0.62 * p.k); p.f.visible = p.h.visible = p.k > 0; p.f.material.uniforms.uPow.value = fl * 1.5; p.h.material.opacity = Math.min(1, 0.24 * fl); p.h.scale.setScalar(2.6 + flash * 1.6);
    }
  }
  lit(i: number) { return this.list[i].k; }
  lampAt(i: number, o: THREE.Vector3) { return o.copy(this.list[i].at); }
  reset() { for (const p of this.list) { p.on = false; p.k = 0; p.sp.set(0); } }
}
function postGeo(s: number) {
  const grain = (x: number, y: number, z: number, o: THREE.Color) => { o.set(PAL.bark).lerp(C.set(0xb98362), noise(x * 14, y * 2.2, z * 14) * 0.75); if (y < 0.35) o.lerp(C.set(PAL.moss), 0.55 * (1 - y / 0.35)); };
  const parts = [gp(rough(taper([[0, -0.1, 0], [s * -0.05, 0.55, 0], [s * 0.07, 1.15, 0.02], [s * -0.07, 1.8, 0], [s * 0.04, 2.35, 0], [s * 0.0, 2.72, 0]], u => 0.125 - 0.05 * u + 0.06 * Math.pow(1 - u, 8), 34, 9), 0.018, 7), grain),
    gp(taper([[s * -0.24, 2.36, 0], [s * 0.02, 2.44, 0], [s * 0.4, 2.55, 0], [s * 0.7, 2.47, 0], [s * 0.82, 2.56, 0], [s * 0.76, 2.65, 0]], u => 0.062 - 0.03 * u, 22, 7), grain),
    gp(taper([[s * -0.03, 1.82, 0.02], [s * 0.2, 2.1, 0.02], [s * 0.42, 2.52, 0.02]], () => 0.034, 12, 6), grain),
    gp(tube([[s * 0.66, 2.48, 0], [s * 0.66, 2.38, 0], [s * 0.66, 2.29, 0]], 0.014, 4, 5), PAL.brass, METAL)];
  for (const y of [2.33, 2.47, 1.86]) { const r = new THREE.TorusGeometry(0.093, 0.022, 6, 16); r.rotateX(1.5 + (y % 0.3)); r.translate(s * (y < 2 ? -0.06 : 0.03), y, 0); parts.push(gp(r, 0xd8b98c)); }
  const cap = lathe([[0.001, 0.2], [0.03, 0.13], [0.13, 0.02], [0.13, 0], [0.001, 0]], 9); cap.translate(0, 2.7, 0); parts.push(gp(facet(cap), PAL.brass, METAL));
  const r = rng(s + 9); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283, k = new THREE.IcosahedronGeometry(0.11 + r() * 0.08, 0); k.scale(1.2, 0.75, 1); k.translate(Math.cos(a) * 0.2, 0.03, Math.sin(a) * 0.2); parts.push(gp(facet(k), i % 3 ? PAL.rock : PAL.moss)); }
  return merge(parts);
}
function lanternGeo() {
  const parts = [gp(lathe([[0.001, 0.02], [0.03, 0], [0.035, -0.05], [0.09, -0.09], [0.24, -0.17], [0.25, -0.2], [0.17, -0.2]], 6), PAL.brass, METAL), gp(lathe([[0.16, -0.58], [0.2, -0.6], [0.18, -0.65], [0.07, -0.68], [0.03, -0.75], [0.001, -0.76]], 6), PAL.brass, METAL),
    gp(lathe([[0.15, -0.6], [0.195, -0.5], [0.2, -0.3], [0.165, -0.19]], 24), (_x, y, _z, o) => o.set(0xffb458).lerp(C.set(0xffe3a4), clamp01((y + 0.62) * 2)).multiplyScalar(0.85), (_x, y) => 1.1 + 1.1 * Math.exp(-Math.pow((y + 0.42) * 8, 2)))];
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283, c = Math.sin(a), d = Math.cos(a); parts.push(gp(tube([[c * 0.16, -0.61, d * 0.16], [c * 0.215, -0.5, d * 0.215], [c * 0.22, -0.3, d * 0.22], [c * 0.18, -0.18, d * 0.18]], 0.015, 8, 4), PAL.brass, METAL)); }
  return merge(parts);
}

export class Drums {
  group = new THREE.Group(); private list: { g: THREE.Group; skin: THREE.Mesh; mat: Mat; sp: Spring; flash: number }[];
  constructor(pts: Pt[]) {
    const body: THREE.BufferGeometry[] = [], H = 0.55, R = 0.72;
    const pot = new THREE.LatheGeometry([[0.3, 0], [0.5, 0.03], [0.68, 0.14], [0.74, 0.28], [0.7, 0.42], [R, H - 0.045], [R - 0.05, H - 0.02], [0.6, H - 0.05]].map(([x, y]) => new THREE.Vector2(x, y)), 60), p = pot.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.05 * Math.cos(Math.atan2(z, x) * 12) * smooth(0.52, 0.3, y); p.setX(i, x * k); p.setZ(i, z * k); }
    pot.computeVertexNormals(); body.push(gp(pot, (x, y, z, o) => { o.set(0x7a3a86).lerp(C.set(PAL.rose), smooth(0.05, 0.5, y)); if (Math.cos(Math.atan2(z, x) * 12) < -0.6) o.lerp(C.set(PAL.plum), 0.5); }));
    // A collar of petals folds outwards below the rim; none stands above the skin.
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.283, g = new THREE.PlaneGeometry(1, 1, 6, 8), q = g.attributes.position;
      for (let k = 0; k < q.count; k++) { const v = q.getX(k) * 2, u = q.getY(k) + 0.5, w = 0.2 * Math.pow(Math.sin(Math.PI * (0.18 + 0.8 * u)), 0.7), r = R - 0.03 + 0.3 * Math.sin(u * 1.9) - 0.05 * v * v, y = H - 0.05 + 0.03 * Math.sin(u * 4) - 0.36 * u * u - 0.03 * v * v; q.setXYZ(k, Math.sin(a) * r + Math.cos(a) * v * w, y, Math.cos(a) * r - Math.sin(a) * v * w); }
      g.computeVertexNormals(); body.push(gp(g, (x, _y, z, o) => o.set(0xffa24e).lerp(C.set(0xf2496f), clamp01((Math.hypot(x, z) - R) * 3.6)), 0.12));
    }
    const rope = new THREE.TorusGeometry(R - 0.02, 0.035, 7, 48); rope.rotateX(Math.PI / 2); rope.translate(0, H - 0.04, 0); body.push(gp(rope, PAL.gold, METAL));
    for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.4, x = Math.sin(a), z = Math.cos(a); body.push(gp(taper([[x * 0.4, 0.06, z * 0.4], [x * 0.75, 0.13, z * 0.75], [x * 1.02, 0.03, z * 1.02], [x * 1.12, 0.07, z * 1.12]], u => 0.07 * (1 - u * 0.8), 14, 6), PAL.moss)); }
    const skin = new THREE.CircleGeometry(R - 0.04, 48, 0, Math.PI * 2), rings = new THREE.RingGeometry(0.001, R - 0.04, 48, 12); skin.dispose(); rings.rotateX(-Math.PI / 2);
    const skinGeo = gp(rings, (x, _y, z, o) => { const r = Math.hypot(x, z) / R; o.set(0xffd9a0).lerp(C.set(0xff8f72), smooth(0.3, 1, r)); if (Math.abs(r - 0.55) < 0.05 || r < 0.13) o.set(0xf2496f); }, (x, _y, z) => 0.55 - 0.3 * Math.hypot(x, z));
    const bg = merge(body), bm = glowMat({ min: 0.8, rim: 0.5 }, { side: THREE.DoubleSide, roughness: 0.55 });
    this.list = pts.map(d => { const g = new THREE.Group(), mat = glowMat({ life: false }, { roughness: 0.4 }), s = mesh(skinGeo, mat, false); s.position.y = H; g.add(mesh(bg, bm), s); g.position.set(d.x, d.y, 0); this.group.add(g); return { g, skin: s, mat, sp: new Spring(420, 11), flash: 0 }; });
  }
  hit(i: number) { const d = this.list[i]; if (d) { d.sp.x = -0.42; d.sp.v = -2; d.flash = 1; } }
  update(dt: number, t: number) { for (const d of this.list) { const k = d.sp.tick(dt); d.flash = Math.max(0, d.flash - dt * 2.4); const idle = Math.abs(k) < 0.002 ? 0 : k; d.g.scale.set(1 - idle * 0.42, 1 + idle, 1 - idle * 0.42); d.mat.glow.value = 0.55 + 0.12 * Math.sin(t * 2.4) + d.flash * 2.2; } }
  reset() { for (const d of this.list) { d.sp.set(0); d.flash = 0; } }
}

export function thornsGroup(list: { x: number; y: number; w: number; h: number }[]) {
  const mat = glowMat({ life: false }, { roughness: 0.4 }), out = new THREE.Group(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();
  list.forEach((b, n) => {
    const r = rng(n * 9 + 2), parts: THREE.BufferGeometry[] = [], cols = Math.round(b.w / 0.23);
    for (const z of [-0.42, -0.14, 0.14, 0.4]) for (let i = 0; i < cols; i++) {
      const x = -b.w / 2 + ((i + 0.5 + (r() - 0.5) * 0.5) / cols) * b.w, edge = Math.abs(x) / (b.w / 2), h = b.h * (0.72 + r() * 0.28) * (1 - 0.18 * edge * edge), lean = clamp01(edge) * Math.sign(x) * 0.12 + (r() - 0.5) * 0.35, R = 0.075 + r() * 0.035;
      const g = new THREE.CylinderGeometry(0.002, R, h, 7, 6), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const u = p.getY(k) / h + 0.5; p.setX(k, clampAbs(p.getX(k) + x + lean * u * u, b.w / 2)); p.setY(k, u * h); p.setZ(k, p.getZ(k) + z + (r() * 0 + 0.1 * Math.sin(i * 2.1)) * u * u); }
      g.computeVertexNormals(); parts.push(gp(g, (_x, y, _z, o) => o.set(0x5e1238).lerp(C.set(0xe3204a), smooth(0, 0.6, y / b.h)).lerp(C.set(0xff9a86), smooth(0.7, 1, y / b.h)), (_x, y) => 0.12 + 1.5 * smooth(0.55, 1, y / b.h)));
    }
    for (let i = 0; i < 4; i++) { const z = -0.45 + i * 0.3; parts.push(gp(taper([[-b.w / 2 + 0.03, 0.02, z], [-b.w / 4, 0.08, z + 0.12], [0, 0.03, z - 0.08], [b.w / 4, 0.09, z + 0.08], [b.w / 2 - 0.03, 0.02, z]], u => 0.03 + 0.035 * Math.sin(u * 3.14), 26, 6), 0x571339)); }
    // Short barbs lie outwards along the front.
    for (let i = 0; i < cols; i++) { const x = -b.w / 2 + ((i + 0.5) / cols) * b.w; d.set((r() - 0.5) * 0.7, 0.55, 1).normalize(); q.setFromUnitVectors(up, d); const g = gp(new THREE.ConeGeometry(0.045, 0.26, 6), (_x, y, _z, o) => o.set(0x8a1740).lerp(C.set(0xff5a68), clamp01(y * 4 + 0.4)), (_x, y) => (y > 0 ? 0.9 : 0)); g.applyQuaternion(q); g.translate(clampAbs(x, b.w / 2 - 0.12), 0.13, 0.5); parts.push(g); }
    const m = mesh(merge(parts), mat); m.position.set(b.x + b.w / 2, b.y, 0); out.add(m);
  });
  return out;
}
const clampAbs = (v: number, m: number) => Math.max(-m, Math.min(m, v));

export class Pedestal {
  group = new THREE.Group(); private em = new THREE.Group(); private f = flame(0xffd98a, 0xff4a14, 1.3, 3); private swirl: THREE.Mesh; private mat: Mat; private h = halo(0xff8a3c, 3, 0.55); private k = 0;
  constructor(p: Pt) {
    const parts: THREE.BufferGeometry[] = [], stone = (x: number, y: number, z: number, o: THREE.Color) => { o.set(PAL.rock).lerp(C.set(0xb99aa6), noise(x * 4, y * 4, z * 4) * 0.7); };
    for (const [y, r0, r1, h] of [[0.1, 0.62, 0.56, 0.24], [0.42, 0.36, 0.42, 0.46], [0.76, 0.55, 0.42, 0.22]]) { const g = new THREE.CylinderGeometry(r0, r1, h, 8, 2); g.translate(0, y, 0); parts.push(gp(facet(rough(g, 0.045, 3, y)), stone)); }
    const r = rng(4); for (let i = 0; i < 13; i++) { const a = r() * 6.283, low = i < 6, g = new THREE.IcosahedronGeometry(0.1 + r() * 0.09, 1); g.scale(1.25, 0.55, 1.1); const d = low ? 0.52 : 0.44; g.translate(Math.cos(a) * d, low ? 0.22 : 0.86, Math.sin(a) * d); parts.push(gp(rough(g, 0.02, 8), i % 2 ? PAL.moss : PAL.mossLight)); }
    for (let i = 0; i < 4; i++) { const a = [0.3, 1.02, 2.12, 2.8][i], x = Math.cos(a) * 0.5, z = Math.sin(a) * 0.5; parts.push(gp(taper([[x, 0.86, z], [x * 1.18, 0.74, z * 1.18], [x * 1.1, 0.52, z * 1.1], [x * 1.2, 0.36 - (i % 2) * 0.1, z * 1.2]], u => 0.026 * (1 - u * 0.6), 10, 5), PAL.moss)); }
    // An inlaid ember rune on the front face.
    const rune = new THREE.TorusGeometry(0.11, 0.018, 5, 4); rune.scale(0.8, 1.2, 1); rune.translate(0, 0.44, 0.41); parts.push(gp(rune, 0xff8a3c, 1.8));
    const g0 = new THREE.Group(); g0.position.set(p.x, p.y, -0.75); g0.add(mesh(merge(parts), glowMat({ min: 0.8 }))); this.group.add(g0);
    const tails: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 3; i++) { const pts: [number, number, number][] = []; for (let k = 0; k <= 16; k++) { const u = k / 16, a = i * 2.094 + u * 4.4, rr = 0.52 * Math.sin(0.35 + u * 2.6); pts.push([Math.cos(a) * rr, -0.42 + u * 1.05, Math.sin(a) * rr]); } tails.push(gp(taper(pts, u => 0.036 * Math.sin(Math.PI * clamp01(u * 0.96 + 0.02)), 40, 6), (_x, y, _z, o) => o.set(0xff4a1e).lerp(C.set(0xffd070), clamp01(y + 0.4)), 2)); }
    this.mat = glowMat({ life: false }); this.swirl = mesh(merge(tails), this.mat, false, false); this.f.position.y = -0.36; this.f.scale.set(0.85, 0.85, 0.85); this.f.renderOrder = 2; this.h.position.z = -0.25;
    this.em.add(this.h, this.swirl, this.f); this.em.position.set(p.x, p.y + 1.5, -0.5); this.group.add(this.em); this.em.userData.y = p.y + 1.5;
  }
  update(has: boolean, dt: number, t: number) {
    this.k = has ? Math.min(1, this.k + dt / 0.6) : 0; const k = this.k; this.em.visible = k < 1; if (!this.em.visible) return;
    this.em.position.y = this.em.userData.y + Math.sin(t * 1.7) * 0.07 - k * 0.6; this.em.scale.setScalar((1 + Math.sin(k * 2.6)) * (1 - k * k)); this.swirl.rotation.y = -t * (2.4 + k * 14); this.mat.glow.value = 0.85 + 0.2 * Math.sin(t * 5) + k * 2; this.h.material.opacity = 0.32 + 0.05 * Math.sin(t * 6.3) + k * 0.4;
  }
}
