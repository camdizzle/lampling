/** Platforms: leaf-pads, balloon ferries, crumbling shelves and bramble walls. Local y = 0 is always the collision top. */
import * as THREE from 'three';
import { PAL, lathe, merge, noise, rng, tube } from './art';
import { CRUMBLE, solidOffset, type State } from './sim';
import type { Solid } from './level';
import { METAL, clamp01, facet, glowMat, gp, mesh, smooth, taper, type Mat } from './props-kit';

const C = new THREE.Color();

function leafGeo(w: number, seed: number) {
  const r = rng(seed), dir = r() < 0.5 ? -1 : 1, NX = 54, NZ = 12, flat = w + 0.42, curl = 1.35, total = flat + curl;
  const pos: number[] = [], col: number[] = [], idx: number[] = [], c = new THREE.Color();
  // Spine: dead flat over the collision span, then a volute that rolls under.
  const sx: number[] = [], sy: number[] = [], sa: number[] = []; let x = -w / 2 - 0.42, y = 0, a = 0;
  for (let i = 0; i <= NX; i++) { const s = (i / NX) * total; if (i) { x += Math.cos(a) * (total / NX); y -= Math.sin(a) * (total / NX); } if (s > flat) a += (total / NX) * (1.5 + 5.2 * ((s - flat) / curl)); sx.push(x); sy.push(y); sa.push(a); }
  const pick = (v: number[], s: number) => { const q = clamp01(s / total) * NX, i = Math.min(NX - 1, Math.floor(q)); return v[i] + (v[i + 1] - v[i]) * (q - i); };
  for (let face = 0; face < 2; face++) for (let i = 0; i <= NX; i++) for (let j = 0; j <= NZ; j++) {
    const s0 = (i / NX) * total, t = (j / NZ) * 2 - 1, s = s0 + Math.abs(t) * 0.42 * smooth(0, 0.7, s0) * smooth(total, total - 1.2, s0), u = s / total, e = Math.max(0, Math.abs(t) - 0.42) / 0.58;
    const m = i % 6, vein = 1 - Math.min(m, 6 - m) / 3; // 1 on a side vein, 0 between
    const half = (0.55 + 0.6 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.08 + u * 0.95)), 0.8)) * smooth(-0.1, 0.62, s) * smooth(1.02, 0.66, u) * (1 - 0.16 * (1 - vein) * e) + 0.02;
    const fat = Math.min(1, half * 1.3), drop = (-(t > 0 ? 0.2 : 0.08) * e * e * (1.25 - 0.4 * vein) - (face ? 0.09 * (1 - t * t) : 0)) * fat;
    const an = pick(sa, s); pos.push(dir * (pick(sx, s) + Math.sin(an) * drop), pick(sy, s) + Math.cos(an) * drop, t * half);
    if (face) c.set(PAL.teal).lerp(C.set(PAL.ink), 0.35); else {
      c.set(PAL.moss).lerp(C.set(PAL.mossLight), 0.1 + 0.35 * noise(s * 2, t * 2, seed) + 0.3 * e);
      c.lerp(C.set(0xd9efa6), Math.max(smooth(0.16, 0.02, Math.abs(t)) * 0.75, smooth(0.7, 1, vein) * 0.6)); c.lerp(C.set(PAL.gold), smooth(0.86, 1, Math.abs(t)) * 0.35 + smooth(0.8, 1, u) * 0.3);
    }
    col.push(c.r, c.g, c.b);
  }
  for (let f = 0; f < 2; f++) for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const o = f * (NX + 1) * (NZ + 1), p = o + i * (NZ + 1) + j, q = p + 1, s = p + NZ + 1, u = s + 1; if ((f === 0) === (dir > 0)) idx.push(p, q, s, q, u, s); else idx.push(p, s, q, q, s, u); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const top = g.toNonIndexed(); top.setAttribute('glow', new THREE.BufferAttribute(new Float32Array(top.attributes.position.count), 1));
  const parts = [top];
  // An air plant: a knuckle, curling roots and seed-pods hang below.
  const wood = (_x: number, yy: number, _z: number, o: THREE.Color) => { o.set(PAL.bark).lerp(C.set(PAL.moss), clamp01(1 + yy * 1.2)); };
  parts.push(gp(taper([[-dir * (w / 2 - 0.1), -0.07, 0], [-dir * w * 0.25, -0.2, -0.05], [0, -0.24, 0], [dir * w * 0.28, -0.13, 0]], u => 0.045 + 0.09 * Math.sin(u * 3.14), 24, 8), wood));
  for (let k = 0; k < 7; k++) {
    const bx = (r() - 0.5) * w * 0.5, bz = (r() - 0.5) * 0.4, l = 0.5 + r() * 0.75, h = r() < 0.5 ? -1 : 1, q = 0.12 + r() * 0.12;
    parts.push(gp(taper([[bx, -0.18, bz], [bx + h * q, -0.18 - l * 0.45, bz], [bx - h * q * 0.4, -0.2 - l * 0.85, bz], [bx + h * q * 0.5, -0.2 - l, bz], [bx + h * q * 0.8, -0.2 - l * 0.86, bz], [bx + h * q * 0.35, -0.2 - l * 0.8, bz]], u => 0.034 * (1 - u * 0.75), 22, 5), wood));
    if (k % 2) { const pod = lathe([[0.001, -0.13], [0.05, -0.1], [0.07, -0.04], [0.045, 0.03], [0.001, 0.07]], 9); pod.translate(bx + h * q * 0.5, -0.27 - l, bz); parts.push(gp(pod, 0xffb050, 1.1)); }
  }
  return merge(parts);
}

function hullGeo(w: number) {
  const NX = 30, N = 12, hw = w / 2, wood = [0x9a5f45, 0x87503f, 0xa86c4c], out: THREE.BufferGeometry[] = [], pos: number[] = [], idx: number[] = [];
  const beam = (u: number) => 0.68 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 3.2)), 0.6) + 0.06, L = hw + 0.16;
  for (let i = 0; i <= NX; i++) { const u = (i / NX) * 2 - 1, b = beam(u), d = 0.58 * (1 - Math.pow(Math.abs(u), 2.6)) + 0.1; for (let j = 0; j <= N; j++) { const a = (j / N) * Math.PI, step = 1 + 0.035 * (j % 2); pos.push(u * L, -0.035 - Math.pow(Math.sin(a), 0.8) * d * step, -Math.cos(a) * b * step); } }
  for (let i = 0; i < NX; i++) for (let j = 0; j < N; j++) { const p = i * (N + 1) + j, q = p + 1, s = p + N + 1, t = s + 1; idx.push(p, q, s, q, t, s); }
  const hull = new THREE.BufferGeometry(); hull.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hull.setIndex(idx); hull.computeVertexNormals();
  out.push(gp(hull, (x, y, z, o) => o.set(wood[Math.abs(Math.floor(y * 9)) % 3]).multiplyScalar(0.8 + 0.35 * noise(x * 7, y * 22, z))));
  // Deck: planks across, tops exactly at 0, following the beam.
  const n = Math.round(w / 0.25);
  for (let i = 0; i < n; i++) { const pw = w / n, x = -hw + (i + 0.5) * pw, b = new THREE.BoxGeometry(pw - 0.018, 0.07, beam((Math.abs(x) + pw / 2) / L) * 2 + 0.05); b.translate(x, -0.035, 0); out.push(gp(b, new THREE.Color(wood[(i * 7) % 3]).offsetHSL(0, 0, 0.05 + ((i * 5) % 4) * 0.018))); }
  // Rub rail along both sides, curling into carved prow and stern.
  for (const z of [-1, 1]) out.push(gp(tube(Array.from({ length: 15 }, (_, i) => { const u = (i / 14) * 2 - 1; return [u * L, -0.07, z * (beam(u) + 0.03)] as [number, number, number]; }), 0.045, 40, 6), PAL.brass, METAL));
  for (const s of [-1, 1]) {
    out.push(gp(taper([[s * (L - 0.12), -0.3, 0], [s * (L + 0.05), -0.08, 0], [s * (L + 0.16), 0.2, 0], [s * (L + 0.13), 0.44, 0], [s * (L - 0.04), 0.5, 0], [s * (L - 0.08), 0.37, 0], [s * (L + 0.02), 0.35, 0]], u => 0.085 * (1 - u * 0.62), 30, 8), 0xa86c4c));
  }
  const cap = lathe([[0.001, 0.13], [0.04, 0.12], [0.085, 0.06], [0.09, 0.05], [0.001, 0.05]], 10), lamp = new THREE.SphereGeometry(0.085, 12, 9); cap.translate(L + 0.3, 0.17, 0); lamp.scale(1, 1.15, 1); lamp.translate(L + 0.3, 0.13, 0);
  out.push(gp(cap, PAL.brass, METAL), gp(lamp, 0xffb45a, 1.7), gp(tube([[L + 0.13, 0.44, 0], [L + 0.27, 0.42, 0], [L + 0.3, 0.29, 0]], 0.013, 8, 4), PAL.brass, METAL));
  return merge(out);
}
function balloonGeo(w: number) {
  const out: THREE.BufferGeometry[] = [], cy = 3.75, R = 1.12, ribs = 14, prof: [number, number][] = [];
  for (let i = 0; i <= 26; i++) { const u = i / 26, a = -Math.PI / 2 + u * Math.PI; prof.push([Math.max(0.24 * (1 - u), Math.cos(a) * R * (0.9 + 0.1 * Math.sin(a))), Math.sin(a) * R * 1.12 + (u < 0.15 ? (0.15 - u) * 0.6 : 0)]); }
  const g = new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), ribs * 5), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + 0.055 * (Math.abs(Math.sin((a * ribs) / 2)) - 0.6); p.setX(i, x * k); p.setZ(i, z * k); }
  g.computeVertexNormals(); g.translate(0, cy, 0);
  const seg = (x: number, z: number) => Math.floor(((Math.atan2(z, x) + Math.PI) / (Math.PI * 2)) * ribs + 0.001);
  out.push(gp(g, (x, y, z, o) => { const h = (y - cy) / R; o.set(seg(x, z) % 2 ? 0xff8f5e : 0xffcf8a); if (h > 0.62) o.lerp(C.set(PAL.rose), 0.65); if (Math.abs(h + 0.02) < 0.1) o.lerp(C.set(PAL.rose), 0.7); if (Math.abs(h - 0.55) < 0.07) o.set(PAL.gold); },
    (_x, y) => { const h = (y - cy) / R; return 0.12 + 0.75 * Math.exp(-Math.pow((h + 0.5) * 1.35, 2)); }));
  const hoop = new THREE.TorusGeometry(0.27, 0.035, 7, 22); hoop.rotateX(Math.PI / 2); hoop.translate(0, cy - R * 1.1, 0); out.push(gp(hoop, PAL.brass, METAL));
  const knob = lathe([[0.001, 0.26], [0.04, 0.2], [0.03, 0.14], [0.1, 0.06], [0.16, 0]], 12); knob.translate(0, cy + R * 1.09, 0); out.push(gp(knob, PAL.brass, METAL));
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283, t = new THREE.ConeGeometry(0.028, 0.2, 5); t.rotateX(Math.PI); t.translate(Math.cos(a) * 0.27, cy - R * 1.1 - 0.14, Math.sin(a) * 0.27); out.push(gp(t, i % 2 ? PAL.rose : PAL.gold, 0.25)); }
  const y0 = cy - R * 1.1, L = w / 2 + 0.16;
  for (const s of [-1, 1]) for (const [ex, ey, ez] of [[L + 0.13, 0.42, 1.2], [w * 0.3, -0.05, 0.62]]) out.push(gp(tube([[s * 0.24, y0, 0.05], [s * (0.24 + (ex - 0.24) * 0.45), y0 + (ey - y0) * 0.53, ez * 0.5], [s * ex, ey, ez]], 0.018, 14, 5), 0xd8b98c));
  return merge(out);
}

/** Interlocking blocks. Corners are shared, so at rest the shelf is whole except for hairline cracks. */
class Shelf {
  mesh: THREE.Mesh; private rest: Float32Array; private pieces: { a: number; b: number; x: number; y: number; z: number; vx: number; vz: number; rx: number; rz: number; d: number }[] = []; private last = 0;
  constructor(w: number, seed: number, mat: THREE.Material) {
    const r = rng(seed), NX = 4, NZ = 2, D = [-0.85, 0.02, 0.78], cor: [number, number][][] = [];
    for (let i = 0; i <= NX; i++) { cor.push([]); for (let j = 0; j <= NZ; j++) cor[i].push([-w / 2 + (w * i) / NX + (i && i < NX ? (r() - 0.5) * 0.26 : 0), D[j] + (r() - 0.5) * 0.2]); }
    const parts: THREE.BufferGeometry[] = []; let at = 0;
    for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
      const q = [cor[i][j], cor[i][j + 1], cor[i + 1][j + 1], cor[i + 1][j]], cx = q.reduce((s, p) => s + p[0], 0) / 4, cz = q.reduce((s, p) => s + p[1], 0) / 4, deep = 0.42 + r() * 0.26;
      // Eight-sided rings: corners plus nudged edge midpoints.
      const ring: [number, number][] = []; for (let k = 0; k < 4; k++) { const p = q[k], n = q[(k + 1) % 4]; ring.push([p[0], p[1]], [(p[0] + n[0]) / 2, (p[1] + n[1]) / 2]); }
      const lv: [number, number][] = [[0, 0.93], [-0.05, 0.985], [-deep * 0.55, 0.93], [-deep, 0.6]], pos: number[] = [], idx: number[] = [];
      for (const [y, k] of lv) for (const [x, z] of ring) { const e = y < -0.1 ? 0.05 : 0; pos.push(cx + (x - cx) * k + (r() - 0.5) * e, y + (r() - 0.5) * e, cz + (z - cz) * k + (r() - 0.5) * e); }
      pos.push(cx, 0, cz, cx, -deep - 0.05, cz);
      for (let k = 0; k < 8; k++) { const n = (k + 1) % 8; idx.push(32, k, n, 33, 24 + n, 24 + k); for (let l = 0; l < 3; l++) idx.push(l * 8 + k, (l + 1) * 8 + k, l * 8 + n, l * 8 + n, (l + 1) * 8 + k, (l + 1) * 8 + n); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const tint = r();
      const n = gp(facet(g), (x, y, z, o) => { o.set(PAL.rock).lerp(C.set(0xb798a4), tint * 0.55); if (y < -0.2) o.lerp(C.set(PAL.rockDark), 0.45); if (y > -0.06) o.lerp(C.set(0xe0c3b4), 0.45).lerp(C.set(PAL.mossLight), noise(x * 3, z * 3, seed) > 0.62 ? 0.7 : 0); });
      const ca = n.attributes.color.array as Float32Array; for (let t = 0; t < ca.length; t += 9) for (let k = 0; k < 3; k++) ca[t + k] = ca[t + 3 + k] = ca[t + 6 + k] = (ca[t + k] + ca[t + 3 + k] + ca[t + 6 + k]) / 3;
      parts.push(n); const c = n.attributes.position.count;
      this.pieces.push({ a: at, b: at + c, x: cx, y: -deep / 2, z: cz, vx: cx * 0.7 + (r() - 0.5), vz: (r() - 0.3) * 1.2, rx: (r() - 0.5) * 7, rz: (r() - 0.5) * 7, d: r() * 0.16 }); at += c;
    }
    const g = merge(parts); this.rest = (g.attributes.position.array as Float32Array).slice(); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, -2, 0), 5); this.mesh = mesh(g, mat);
  }
  update(c: number) {
    if (c === 0 && this.last === 0) return; this.last = c;
    const out = this.mesh.geometry.attributes.position.array as Float32Array, rest = this.rest;
    for (let n = 0; n < this.pieces.length; n++) {
      const p = this.pieces[n]; let dx = 0, dy = 0, dz = 0, ax = 0, az = 0, k = 1;
      if (c > 0 && c <= CRUMBLE.shake) { const f = 0.012 + (0.03 * c) / CRUMBLE.shake; dx = Math.sin(c * 71 + n * 2.4) * f; dz = Math.cos(c * 63 + n * 1.7) * f; dy = -Math.abs(Math.sin(c * 57 + n)) * f; az = Math.sin(c * 66 + n * 3) * f * 0.8; }
      else if (c > CRUMBLE.shake) {
        const back = CRUMBLE.back - 0.75, t = Math.max(0, c - CRUMBLE.shake - p.d);
        if (c < back) { dx = p.vx * t; dz = p.vz * t; dy = -15 * t * t; ax = p.rx * t; az = p.rz * t; k = 1 - smooth(0.7, 1.15, t); }
        else { const u = clamp01((c - back - p.d) / 0.5), e = 1 - Math.pow(1 - u, 3); k = u === 0 ? 0 : e; dy = -(1 - e) * 0.9; az = (1 - e) * p.rz * 0.35; dx = (1 - e) * p.vx * 0.4; }
      }
      const cx = Math.cos(ax), sx = Math.sin(ax), cz = Math.cos(az), sz = Math.sin(az);
      for (let i = p.a; i < p.b; i++) {
        const x = (rest[i * 3] - p.x) * k, y0 = (rest[i * 3 + 1] - p.y) * k, z0 = (rest[i * 3 + 2] - p.z) * k, y = y0 * cx - z0 * sx, z = y0 * sx + z0 * cx;
        out[i * 3] = p.x + dx + x * cz - y * sz; out[i * 3 + 1] = p.y + dy + x * sz + y * cz; out[i * 3 + 2] = p.z + dz + z;
      }
    }
    this.mesh.geometry.attributes.position.needsUpdate = true; this.mesh.visible = !(c > CRUMBLE.shake + 1.35 && c < CRUMBLE.back - 0.75);
  }
}

function brambleGeo(h: number, seed: number) {
  const r = rng(seed), out: THREE.BufferGeometry[] = [];
  const add = (g: THREE.BufferGeometry, mx: number, my: number, mz: number, f: [number, number, number]) => { const n = g.attributes.position.count, m = new Float32Array(n * 3), v = new Float32Array(n * 3); for (let i = 0; i < n; i++) { m.set([mx, my, mz], i * 3); v.set(f, i * 3); } g.setAttribute('mid', new THREE.BufferAttribute(m, 3)); g.setAttribute('fly', new THREE.BufferAttribute(v, 3)); out.push(g); };
  const fling = (): [number, number, number] => [(r() - 0.35) * 5, r() * 2.6, (r() - 0.3) * 3.2];
  const up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), d = new THREE.Vector3(), P = new THREE.Vector3(), T = new THREE.Vector3();
  for (let v = 0; v < 9; v++) {
    const ph = (v / 9) * 6.283, tw = (r() < 0.5 ? -1 : 1) * (0.7 + r() * 0.8), thick = v < 5 ? 0.12 + r() * 0.035 : 0.055 + r() * 0.03, inn = v < 5 ? 0.3 : 0.38, pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 14; i++) { const u = i / 14, a = ph + u * h * tw + Math.sin(u * h * 2.1 + v * 1.9) * 1.1; pts.push(new THREE.Vector3(Math.cos(a) * inn * (0.6 + 0.5 * r()), -h + thick * 0.6 + u * (h - thick * 1.7), Math.sin(a) * (inn + 0.12))); }
    const curve = new THREE.CatmullRomCurve3(pts), CH = 11;
    for (let k = 0; k < CH; k++) {
      const sub: [number, number, number][] = []; for (let i = 0; i <= 5; i++) { curve.getPointAt(clamp01((k + i / 5) / CH), P); sub.push([P.x, P.y, P.z]); }
      const m = sub[2], g = gp(taper(sub, u => thick * (1 - 0.35 * ((k + u) / CH)) * Math.min(1, 0.12 + (CH - k - u) * 1.1), 6, 7), (x, y, z, o) => o.set(0x5c3a78).lerp(C.set(0x8c4474), noise(x * 6, y * 5, z * 6) * 0.8 + (v > 4 ? 0.2 : 0)));
      add(g, m[0], m[1], m[2], fling());
    }
    for (let k = 0; k < Math.round(h * 4); k++) {
      const u = (k + r() * 0.8) / (h * 4); if (u > 0.98) continue; curve.getPointAt(u, P); curve.getTangentAt(u, T); d.set(P.x + (r() - 0.5) * 0.5, 0.15, P.z + 0.15 + (r() - 0.5) * 0.7).addScaledVector(T, -d.dot(T)).normalize(); q.setFromUnitVectors(up, d);
      const l = 0.17 + r() * 0.12, s = new THREE.ConeGeometry(thick * 0.42, l, 5), gl = gp(s, (_x, y, _z, o) => o.set(0x6a3570).lerp(C.set(0xff4f86), clamp01(y / l + 0.6)), (_x, y) => (y > 0 ? 2.2 : 0));
      gl.applyQuaternion(q); gl.translate(P.x + d.x * (thick * 0.7 + l * 0.4), Math.min(-0.06, P.y + d.y * (thick * 0.7 + l * 0.4)), P.z + d.z * (thick * 0.7 + l * 0.4)); add(gl, P.x, P.y, P.z, fling());
    }
  }
  return merge(out);
}

export class Solids {
  group = new THREE.Group();
  private ferries: { i: number; o: Solid; g: THREE.Group; b: THREE.Group }[] = []; private shelves: { i: number; s: Shelf }[] = []; private walls: { i: number; m: THREE.Mesh; mat: Mat; t: number }[] = [];
  constructor(solids: Solid[]) {
    const leafMat = glowMat({ min: 0.12 }, { roughness: 0.55 }), wood = glowMat({ min: 0.55 }), paper = glowMat({ min: 0.5, rim: 0.25 }, { roughness: 0.85, side: THREE.DoubleSide }), stone = glowMat({}, { flatShading: true, roughness: 0.9 });
    solids.forEach((o, i) => {
      const x = o.x + o.w / 2, top = o.y + o.h; let ob: THREE.Object3D | null = null;
      if (o.kind === 'leaf') ob = mesh(leafGeo(o.w, i * 31 + 3), leafMat);
      else if (o.kind === 'ferry') { const g = new THREE.Group(), b = new THREE.Group(); b.position.z = -1.2; b.add(mesh(balloonGeo(o.w), paper)); g.add(mesh(hullGeo(o.w), wood), b); this.ferries.push({ i, o, g, b }); ob = g; }
      else if (o.kind === 'crumble') { const s = new Shelf(o.w, i * 17 + 1, stone); this.shelves.push({ i, s }); ob = s.mesh; }
      else if (o.kind === 'bramble') { const mat = glowMat({ min: 0.9, rim: 0.7, burst: true }), m = mesh(brambleGeo(o.h, i * 13 + 7), mat); m.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, -o.h / 2, 0), o.h + 3); this.walls.push({ i, m, mat, t: 0 }); ob = m; }
      if (ob) { ob.position.set(x, top, 0); this.group.add(ob); }
    });
  }
  update(s: State, dt: number, t: number, hy: number) {
    for (const f of this.ferries) {
      const [x, y] = solidOffset(f.o, s.t), top = f.o.y + f.o.h; f.g.position.set(f.o.x + f.o.w / 2 + x, s.ride === f.i ? hy : top + y, 0);
      // The balloon trails the boat's motion a little; the deck itself stays level.
      const w = (2 * Math.PI) / f.o.period!, acc = Math.cos(w * s.t) * f.o.mx! * w * w * 0.5; f.b.rotation.set(Math.sin(t * 0.9 + 1) * 0.012, 0, Math.sin(t * 1.15 + f.i) * 0.016 - acc * 0.006);
    }
    for (const c of this.shelves) c.s.update(s.crumble[c.i]);
    for (const w of this.walls) {
      w.t = s.brambles[w.i] ? Math.min(1, w.t + dt / 0.75) : 0; w.mat.burst.value = w.t; w.m.visible = w.t < 1; w.m.castShadow = w.t === 0;
      w.mat.glow.value = 0.85 + 0.25 * Math.sin(t * 2.2) + (w.t > 0 ? 2.5 * (1 - w.t) : 0);
    }
  }
  reset() { for (const c of this.shelves) c.s.update(0); for (const w of this.walls) { w.t = 0; w.mat.burst.value = 0; w.m.visible = true; } }
}
