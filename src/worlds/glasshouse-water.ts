/** The water: front face, surface, depth, lily pads, fish, springs of air, splashes. */
import * as THREE from 'three';
import { merge, paint, rng, tube } from '../art';
import { level, type Box } from '../level';
import type { Frame } from '../contracts';
import type { GameEvent, State } from '../sim';
import { C, clamp, h1 } from '../scenery-kit';
import { CAUSTIC, LIFE_GLSL, NOISE, POOLS, TAIL, base, mat } from './glasshouse-kit';
import { NAVE } from './glasshouse-house';

const ZF = 1.8, ZB = -3.38, RIPS = 6;
export interface Cell { x0: number; x1: number; y0: number; y1: number; s: number }
/** Open water: every pool cut into rectangles that no ground fills, merged along x. */
export function openWater(): Cell[] {
  const out: Cell[] = [], solid = level.solids.filter(o => o.kind === 'ground'), cut = (a: number, e: number, v: number[]) => [...new Set([a, e, ...v.filter(k => k > a + 0.01 && k < e - 0.01)])].sort((p, q) => p - q);
  level.waters.forEach((w: Box) => { const near = solid.filter(o => o.x < w.x + w.w && o.x + o.w > w.x && o.y < w.y + w.h && o.y + o.h > w.y), X = cut(w.x, w.x + w.w, near.flatMap(o => [o.x, o.x + o.w])), Y = cut(w.y, w.y + w.h, near.flatMap(o => [o.y, o.y + o.h]));
    for (let j = 0; j < Y.length - 1; j++) { let run: Cell | null = null; for (let i = 0; i < X.length - 1; i++) { const mx = (X[i] + X[i + 1]) / 2, my = (Y[j] + Y[j + 1]) / 2, full = near.some(o => mx > o.x && mx < o.x + o.w && my > o.y && my < o.y + o.h); if (full) { run = null; continue; } if (run) run.x1 = X[i + 1]; else out.push((run = { x0: X[i], x1: X[i + 1], y0: Y[j], y1: Y[j + 1], s: w.y + w.h })); } } });
  return out;
}
const rips = { value: Array.from({ length: RIPS }, () => new THREE.Vector4(0, -99, 0, 0)) };
const WAVE = /* glsl */ `uniform vec4 uRip[${RIPS}]; uniform float uTime;
  float wave(vec2 p, float s){ float h = 0.030 * sin(p.x * 1.9 + uTime * 1.5 + p.y * 0.7) + 0.020 * sin(p.x * 3.7 - uTime * 2.1 + p.y * 1.9) + 0.012 * sin(p.x * 7.3 + uTime * 3.3);
    for (int i = 0; i < ${RIPS}; i++) { vec4 r = uRip[i]; float a = uTime - r.y; if (a > 3.0 || abs(r.w - s) > 0.2) continue; float d = length(vec2(p.x - r.x, p.y * 0.8)) - a * 3.6; h += r.z * exp(-a * 1.7) * exp(-d * d * 1.3) * cos(d * 4.5); } return h; }`;
const uni = () => ({ ...base(), uRip: rips });
const plane = (cells: Cell[], z: number, step: number) => { // vertices on the surface carry aTop = 1
  const p: number[] = [], s: number[] = [], ix: number[] = []; for (const c of cells) { const n = Math.max(1, Math.ceil((c.x1 - c.x0) / step)), top = Math.abs(c.y1 - c.s) < 0.01 ? 1 : 0; for (let i = 0; i <= n; i++) { const x = c.x0 + ((c.x1 - c.x0) * i) / n, k = p.length / 3; p.push(x, c.y0, z, x, c.y1, z); s.push(c.s, 0, c.s, top); if (i < n) ix.push(k, k + 2, k + 3, k, k + 3, k + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(s, 2)); g.setIndex(ix); return g; };
const add = (into: THREE.Group, g: THREE.BufferGeometry, m: THREE.Material, order: number) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = order; into.add(o); return o; };
const VERT = `attribute vec2 aS; varying vec3 vW; varying float vS; ${WAVE} void main(){ vW = position; vS = aS.x + wave(vec2(position.x, position.z), aS.x); vW.y += aS.y * (vS - aS.x); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`;

export function pools(group: THREE.Group, cells: Cell[]) {
  // Depth: behind the hero, so it can be rich without hiding anyone. The lantern lights a pocket of it.
  add(group, plane(cells, ZB, 0.4), new THREE.ShaderMaterial({ uniforms: uni(), transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: VERT,
    fragmentShader: /* glsl */ `varying vec3 vW; varying float vS; uniform float uTime; uniform vec3 uHor, uHero; ${NOISE} ${CAUSTIC} ${LIFE_GLSL}
      void main(){ float d = max(0.0, vS - vW.y), l = lifeAt(vW.xy), k = exp(-d * 0.32); vec3 shallow = mix(vec3(0.10, 0.24, 0.42), vec3(0.045, 0.50, 0.42), l), deep = mix(vec3(0.016, 0.045, 0.115), vec3(0.002, 0.115, 0.150), l);
        vec3 c = mix(deep, shallow, k); float q = vW.x + d * 0.42, rays = smoothstep(0.42, 0.85, vn(vec2(q * 0.9, uTime * 0.10))) * 0.7 + smoothstep(0.5, 0.85, vn(vec2(q * 2.7 + 9.0, uTime * 0.16))) * 0.4;
        c += rays * exp(-d * 0.17) * mix(vec3(0.05, 0.10, 0.17), vec3(0.34, 0.56, 0.22), l) * 0.62; c += caustic(vec2(vW.x, vW.y * 0.8) * 0.11, uTime * 0.45) * exp(-d * 0.3) * mix(vec3(0.05, 0.09, 0.15), vec3(0.30, 0.55, 0.30), l);
        vec2 h = vW.xy - uHero.xy - vec2(0.0, 0.55); c += vec3(0.60, 0.42, 0.14) * exp(-dot(h, h) * 0.30) * 0.55;
        gl_FragColor = vec4(c, mix(0.72, 0.93, 1.0 - k)); ${TAIL} }` }), 2);
  // Front face: thin, with a bright lip, and thinner still round the hero.
  add(group, plane(cells, ZF, 0.16), new THREE.ShaderMaterial({ uniforms: uni(), transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: VERT,
    fragmentShader: /* glsl */ `varying vec3 vW; varying float vS; uniform float uTime; uniform vec3 uHor, uHero; ${NOISE} ${LIFE_GLSL}
      void main(){ float d = vS - vW.y, l = lifeAt(vW.xy); vec2 h = vW.xy - uHero.xy - vec2(0.0, 0.5); float clear = 1.0 - 0.75 * exp(-dot(h, h) * 0.55);
        vec3 c = mix(mix(vec3(0.10, 0.22, 0.40), vec3(0.03, 0.42, 0.38), l), mix(vec3(0.03, 0.09, 0.20), vec3(0.01, 0.24, 0.27), l), smoothstep(0.0, 6.0, d)); float a = mix(0.17, 0.30, smoothstep(0.0, 7.0, d)) * clear;
        float glint = smoothstep(0.62, 0.9, vn(vec2(vW.x * 0.7 + vW.y * 0.9, 2.0 + uTime * 0.05))) * 0.10; a += glint * clear; c += glint * vec3(1.2, 1.6, 1.3);
        float lip = smoothstep(0.075, 0.03, d), band = exp(-d * 5.0); vec3 lc = mix(vec3(0.55, 0.78, 1.0), vec3(0.72, 1.25, 0.90), l); c = mix(c, lc, max(lip, band * 0.55)); a = max(a, max(lip * 0.92, band * 0.42)); gl_FragColor = vec4(c, a); ${TAIL} }` }), 8);
  // Surface sheet.
  const p: number[] = [], s: number[] = [], ix: number[] = [], NZ = 7; for (const c of cells) { if (Math.abs(c.y1 - c.s) > 0.01) continue; const n = Math.ceil((c.x1 - c.x0) / 0.24); for (let i = 0; i <= n; i++) for (let j = 0; j <= NZ; j++) { const k = p.length / 3; p.push(c.x0 + ((c.x1 - c.x0) * i) / n, c.s, ZB + ((ZF - ZB) * j) / NZ); s.push(c.s, 1); if (i < n && j < NZ) ix.push(k, k + 1, k + NZ + 1, k + 1, k + NZ + 2, k + NZ + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(s, 2)); g.setIndex(ix);
  add(group, g, new THREE.ShaderMaterial({ uniforms: uni(), transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `attribute vec2 aS; varying vec3 vW; varying vec2 vG; varying float vHt; ${WAVE} void main(){ vW = position; vec2 q = position.xz; float h = wave(q, aS.x); vHt = h; vG = vec2(wave(q + vec2(0.08, 0.0), aS.x) - h, wave(q + vec2(0.0, 0.08), aS.x) - h) / 0.08; vW.y += h; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec3 vW; varying vec2 vG; varying float vHt; uniform float uTime; uniform vec3 uHor; ${NOISE} ${CAUSTIC} ${LIFE_GLSL}
      void main(){ vec3 v = normalize(cameraPosition - vW); float below = step(cameraPosition.y, vW.y), l = lifeAt(vW.xy); vec2 rip = vec2(vn(vW.xz * vec2(2.2, 3.4) + vec2(uTime * 0.5, 0.0)), vn(vW.xz * vec2(2.2, 3.4) + vec2(5.0, uTime * 0.4))) - 0.5;
        vec3 n = normalize(vec3(-vG.x - rip.x * 0.35, 1.0, -vG.y - rip.y * 0.35)); if (below > 0.5) n = -n; float fr = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.6); vec3 r = reflect(-v, n);
        vec3 sky = mix(mix(uHor * 0.9, vec3(0.05, 0.28, 0.30), smoothstep(0.0, 0.5, r.y)), uHor, uDawn * 0.6); vec3 body = mix(vec3(0.10, 0.22, 0.38), vec3(0.05, 0.52, 0.44), l); vec3 c = mix(body, sky, fr * 0.75);
        float ca = caustic(vW.xz * vec2(0.13, 0.19), uTime * 0.5); float gl = smoothstep(0.80, 1.0, vn(vW.xz * vec2(5.0, 8.0) + n.xz * 9.0 + uTime * 0.7)); c += gl * mix(vec3(0.35, 0.5, 0.65), vec3(1.2, 1.1, 0.6), l) * 0.8 + ca * mix(vec3(0.05, 0.08, 0.12), vec3(0.20, 0.36, 0.20), l) + max(vHt, 0.0) * 1.6 * vec3(0.7, 1.0, 0.9);
        float a = mix(0.42, 0.80, fr); if (below > 0.5) { c = mix(vec3(0.16, 0.30, 0.48), vec3(0.20, 0.80, 0.62), l) * (0.55 + 0.5 * ca + 0.5 * vn(vW.xz * 1.6 + uTime * 0.3)); a = 0.62; } gl_FragColor = vec4(c, a); ${TAIL} }` }), 3);
}

export function lilies(group: THREE.Group, cells: Cell[]) {
  const R = rng(97), spots: [number, number, number, number, number][] = []; // x, y, z, r, turn
  for (const c of cells) if (Math.abs(c.y1 - c.s) < 0.01) for (let x = c.x0 + 0.6; x < c.x1 - 0.5; x += 0.7 + R() * 1.1) { const back = R() < 0.72, r = back ? 0.35 + R() * 0.45 : 0.2 + R() * 0.15; spots.push([x, c.s + 0.035, back ? -1.35 - R() * 1.5 : 1.25 + R() * 0.25, r, R() * 6.28]); }
  for (const n of NAVE) for (let x = n.x0 + 1.5; x < n.x1 - 1; x += 1.3 + R() * 2.4) spots.push([x, n.y + 0.04, -4.8 - R() * 9, 0.6 + R() * 1.0, R() * 6.28]);
  const P: number[] = [], col: number[] = [], ix: number[] = [], N = 22, a0 = 0.16; for (let i = 0; i <= N; i++) { const a = a0 + (i / N) * (6.283 - 2 * a0); for (const [r, y, g] of [[0.05, 0, 0.5], [0.82, 0.0, 1], [1, 0.09, 1.25]]) { P.push(Math.cos(a) * r, y, Math.sin(a) * r); const q = C(0x3f9a5a).lerp(C(0x8fd06a), i % 2 ? 0.45 : 0.1).multiplyScalar(g); if (r === 1) q.lerp(C(0xff9a78), 0.35); col.push(q.r, q.g, q.b); } if (i < N) { const k = i * 3; ix.push(k, k + 4, k + 1, k, k + 3, k + 4, k + 1, k + 5, k + 2, k + 1, k + 4, k + 5); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals();
  const pad = new THREE.InstancedMesh(g, mat({ side: THREE.DoubleSide, roughness: 0.45 }, { rim: 0.35 }), spots.length), o = new THREE.Object3D(), tint = new THREE.Color(); spots.forEach(([x, y, z, r, t], i) => { o.position.set(x, y, z); o.rotation.set(0, t, 0); o.scale.setScalar(r); o.updateMatrix(); pad.setMatrixAt(i, o.matrix); pad.setColorAt(i, tint.setScalar(0.8 + R() * 0.45)); }); pad.receiveShadow = true; pad.frustumCulled = false; group.add(pad);
  const petals: THREE.BufferGeometry[] = []; for (const [n, l, tilt, c] of [[8, 0.3, 1.05, 0xff8a86], [7, 0.26, 0.62, 0xffb7a0], [5, 0.2, 0.25, 0xffe2b8]] as const) for (let i = 0; i < n; i++) { const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0.085, l * 0.55, -0.03, 0, l * 0.5, 0.02, 0, 0, 0, 0, l * 0.5, 0.02, -0.085, l * 0.55, -0.03, 0.085, l * 0.55, -0.03, 0, l, 0, 0, l * 0.5, 0.02, 0, l * 0.5, 0.02, 0, l, 0, -0.085, l * 0.55, -0.03], 3)); e.computeVertexNormals(); e.rotateX(tilt); e.rotateY((i / n) * 6.283 + l * 9); petals.push(paint(e, (_x, y, _z, q) => q.set(c).multiplyScalar(0.75 + y))); } petals.push(paint(new THREE.IcosahedronGeometry(0.06, 0).translate(0, 0.08, 0), 0xffc65a));
  const fl = spots.filter((s, i) => s[3] > 0.3 && h1(i * 3.1) < 0.4), lotus = new THREE.InstancedMesh(merge(petals), mat({ emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.6 }, { glowByLife: true, glowColor: true }), fl.length); fl.forEach(([x, y, z, r, t], i) => { o.position.set(x + r * 0.3, y + 0.02, z); o.rotation.set(0, t, 0); o.scale.setScalar(0.9 + r * 0.7); o.updateMatrix(); lotus.setMatrixAt(i, o.matrix); }); lotus.frustumCulled = false; group.add(lotus);
}

/** Lantern-minnows: small bright fish that keep behind the hero. */
export function shoal(group: THREE.Group, cells: Cell[]) {
  const body = new THREE.SphereGeometry(1, 9, 6), p = body.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setXYZ(i, x * 0.3, p.getY(i) * 0.14 * (1 - 0.35 * Math.max(0, -x)), p.getZ(i) * 0.075); } body.computeVertexNormals();
  const parts = [paint(body, (x, y, _z, o) => o.set(0xff8a4e).lerp(C(0xfff0c8), clamp(0.5 - y * 5, 0, 1)).lerp(C(0xf2607a), clamp(-x * 2, 0, 0.6)))]; const fin = (v: number[], c: number) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); parts.push(paint(g, c)); };
  fin([-0.25, 0, 0, -0.52, 0.2, 0.02, -0.42, 0, 0, -0.25, 0, 0, -0.42, 0, 0, -0.52, -0.2, -0.02], 0xffb27a); fin([0.08, 0.11, 0, -0.16, 0.24, 0, -0.18, 0.09, 0], 0xffa06a); fin([0.05, -0.08, 0.04, -0.12, -0.2, 0.1, -0.1, -0.07, 0.04], 0xffc890); for (const s of [1, -1]) parts.push(paint(new THREE.SphereGeometry(0.024, 4, 3).translate(0.19, 0.03, s * 0.055), 0x10242a));
  const R = rng(5), homes = cells.filter(c => c.x1 - c.x0 > 3 && c.y1 - c.y0 > 1.2), fish = homes.flatMap(c => Array.from({ length: Math.min(9, Math.round((c.x1 - c.x0) * (c.y1 - c.y0) * 0.09) + 1) }, () => ({ c, y: c.y0 + 0.5 + R() * Math.max(0.1, Math.min(c.y1, c.s - 0.3) - c.y0 - 0.9), z: -1.2 - R() * 1.7, v: 0.35 + R() * 0.6, ph: R() * 20, s: 0.65 + R() * 0.6, dir: 1, x: 0 })));
  const m = new THREE.InstancedMesh(merge(parts), mat({ side: THREE.DoubleSide, roughness: 0.4, emissive: 0xffffff, emissiveIntensity: 0.28 }, { glowByLife: true, glowColor: true, rim: 0.4 }), fish.length), o = new THREE.Object3D(), tint = new THREE.Color(); fish.forEach((_f, i) => m.setColorAt(i, tint.set([0xffffff, 0xffe0a0, 0xd8ffe8][i % 3]))); m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(m); let first = true;
  return (f: Frame) => { for (let i = 0; i < fish.length; i++) { const k = fish[i]; if (!first && Math.abs((k.c.x0 + k.c.x1) / 2 - f.hx) > 34) continue; const w = k.c.x1 - k.c.x0 - 1.4, u = ((f.time * k.v + k.ph) / w) % 2, tri = u < 1 ? u : 2 - u, x = k.c.x0 + 0.7 + (0.5 - 0.5 * Math.cos(tri * Math.PI)) * w, d = u < 1 ? 1 : -1, hop = Math.hypot(x - f.hx, k.y - f.hy); k.dir += (d - k.dir) * Math.min(1, f.dt * 5); // turning swings the body through the camera's axis
      o.position.set(x, k.y + Math.sin(f.time * 0.7 + k.ph) * 0.22, k.z - Math.max(0, 1.3 - hop) * 0.6); o.rotation.set(0, Math.acos(clamp(k.dir, -1, 1)) + Math.sin(f.time * 9 * k.v + k.ph) * 0.28, Math.sin(f.time * 0.9 + k.ph) * 0.12); o.scale.setScalar(k.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } first = false; m.instanceMatrix.needsUpdate = true; };
}

const card = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
const BUBBLE = `float r = length(vU); if (r > 1.0) discard; float ring = smoothstep(0.62, 0.92, r) * smoothstep(1.0, 0.94, r), hi = smoothstep(0.30, 0.08, length(vU - vec2(-0.38, 0.42))) + 0.5 * smoothstep(0.2, 0.05, length(vU - vec2(0.4, -0.45)));`;
/** Springs of air. The thick stream marks exactly where the hero can breathe. */
export function springs(group: THREE.Group) {
  const g = card(), a: number[] = [], b: number[] = [], R = rng(12), cols: number[] = [], brass: THREE.BufferGeometry[] = [], metal = 0xd0a050;
  for (const s of level.bubbles) { const roof = Math.min(...level.waters.filter(w => s.x > w.x && s.x < w.x + w.w && s.y >= w.y - 0.1 && s.y < w.y + w.h).map(w => w.y + w.h), ...level.solids.filter(o => o.kind === 'ground' && s.x > o.x && s.x < o.x + o.w && o.y > s.y + 0.1).map(o => o.y)), H = roof - s.y - 0.1, near = Math.min(3.6, H);
    for (let i = 0; i < 46; i++) { const far = i > 37 && H > 4; a.push(s.x + (R() - 0.5) * (far ? 0.8 : 1.5), s.y + 0.15, -0.8 + R() * 1.5, far ? H : near * (0.75 + R() * 0.25)); b.push(R() * 9, 0.05 + R() * R() * 0.17, 0.75 + R() * 0.8, 1); } cols.push(s.x, s.y, near);
    const ringG = new THREE.TorusGeometry(0.5, 0.08, 7, 22); ringG.rotateX(Math.PI / 2); brass.push(paint(ringG.translate(s.x, s.y + 0.08, 0), metal)); for (let i = 0; i < 7; i++) { const t = (i / 7) * 6.283; brass.push(paint(new THREE.CylinderGeometry(0.05, 0.075, 0.2, 7).translate(s.x + Math.cos(t) * 0.5, s.y + 0.16, Math.sin(t) * 0.5), 0xe2b766)); } brass.push(paint(tube([[s.x + 0.5, s.y + 0.08, -0.2], [s.x + 0.75, s.y + 0.09, -0.9], [s.x + 0.6, s.y + 0.08, -2.2], [s.x + 0.7, s.y + 0.4, -3.4]], 0.07, 14, 7), 0xb58a42)); }
  const inst = (k: string, v: number[], n: number, q = g) => q.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(v), n)); inst('aP', a, 4); inst('aB', b, 4); g.instanceCount = b.length / 4;
  add(group, g, new THREE.ShaderMaterial({ uniforms: base(), transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 aP, aB; varying vec2 vU; varying float vA; uniform float uTime; void main(){ vU = position.xy; float k = fract(uTime * aB.z * 1.35 / aP.w + aB.x), y = k * aP.w; vec3 p = aP.xyz + vec3(sin(uTime * 2.2 + aB.x * 7.0 + y * 1.7) * 0.13 * min(1.0, y), y, 0.0); vA = smoothstep(0.0, 0.08, k) * smoothstep(1.0, 0.93, k); vec4 mv = viewMatrix * vec4(p, 1.0); mv.xy += position.xy * aB.y * (0.7 + 0.5 * k) * (1.0 + 0.6 * smoothstep(0.93, 1.0, k)); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vU; varying float vA; void main(){ ${BUBBLE} gl_FragColor = vec4(vec3(0.80, 1.05, 1.0) * (0.55 + 0.6 * ring + hi), (ring * 0.75 + hi * 0.9 + 0.13) * vA); ${TAIL} }` }), 9);
  const c = card(); inst('aP', cols, 3, c); c.instanceCount = cols.length / 3;
  add(group, c, new THREE.ShaderMaterial({ uniforms: base(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `attribute vec3 aP; varying vec2 vU; void main(){ vU = position.xy; gl_Position = projectionMatrix * viewMatrix * vec4(aP.x + position.x * 1.15, aP.y + (position.y * 0.5 + 0.5) * aP.z, -0.6, 1.0); }`,
    fragmentShader: `varying vec2 vU; uniform float uTime; ${NOISE} void main(){ float a = pow(1.0 - vU.x * vU.x, 2.0) * smoothstep(1.0, 0.2, vU.y) * smoothstep(-1.0, -0.8, vU.y) * (0.6 + 0.5 * vn(vec2(vU.x * 3.0, vU.y * 2.0 - uTime * 1.3))); gl_FragColor = vec4(vec3(0.22, 0.52, 0.48) * a * 0.75, 1.0); ${TAIL} }` }), 4);
  if (brass.length) { const m = new THREE.Mesh(merge(brass), mat({ metalness: 0.55, roughness: 0.35, emissive: 0xffc070, emissiveIntensity: 0.06 }, { rim: 0.5 })); m.frustumCulled = false; group.add(m); }

}

/** Pooled drops, stray bubbles and rings. */
export class Splash {
  private N = 90; private a = new Float32Array(90 * 4); private k = new Float32Array(90 * 2); private v = new Float32Array(90 * 3); private life = new Float32Array(90); private next = 0; private geo = card(); private at = 0;
  private M = 30; private ra = new Float32Array(30 * 4); private rl = new Float32Array(30 * 2); private rg = card(); private rn = 0; private rip = 0; private time = 0;
  constructor(group: THREE.Group) {
    const dyn = (g: THREE.InstancedBufferGeometry, n: string, arr: Float32Array, s: number) => { const b = new THREE.InstancedBufferAttribute(arr, s); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); }; dyn(this.geo, 'aP', this.a, 4); dyn(this.geo, 'aK', this.k, 2); this.geo.instanceCount = this.N; dyn(this.rg, 'aP', this.ra, 4); dyn(this.rg, 'aK', this.rl, 2); this.rg.instanceCount = this.M;
    add(group, this.geo, new THREE.ShaderMaterial({ uniforms: base(), transparent: true, depthWrite: false, vertexShader: `attribute vec4 aP; attribute vec2 aK; varying vec2 vU, vK; void main(){ vU = position.xy; vK = aK; vec4 mv = viewMatrix * vec4(aP.xyz, 1.0); mv.xy += position.xy * aP.w * step(0.001, aK.x); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying vec2 vU, vK; void main(){ ${BUBBLE} float a = vK.y > 0.5 ? ring * 0.75 + hi * 0.9 + 0.12 : smoothstep(1.0, 0.3, r) * 0.75 + hi * 0.4; gl_FragColor = vec4(vec3(0.72, 1.05, 0.98) * (0.65 + hi + 0.5 * ring), a * min(1.0, vK.x * 3.0)); ${TAIL} }` }), 10);
    add(group, this.rg, new THREE.ShaderMaterial({ uniforms: { ...base(), uPools: POOLS }, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: `attribute vec4 aP; attribute vec2 aK; varying vec2 vU; varying float vA; varying vec3 vW; void main(){ vU = position.xy; vA = aK.x; vW = vec3(aP.x + position.x * aP.w, aP.y, aP.z + position.y * aP.w * 0.8); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
      fragmentShader: `varying vec2 vU; varying float vA; varying vec3 vW; uniform vec4 uPools[8]; void main(){ float ok = 0.0; for (int i = 0; i < 8; i++) { vec4 w = uPools[i]; if (abs(w.y + w.w - vW.y) < 0.3 && vW.x > w.x && vW.x < w.x + w.z) ok = 1.0; } if (ok < 0.5 || vW.z > 1.8) discard; float r = length(vU), a = smoothstep(0.80, 0.93, r) * smoothstep(1.0, 0.95, r) + 0.45 * smoothstep(0.52, 0.62, r) * smoothstep(0.72, 0.64, r); gl_FragColor = vec4(vec3(0.75, 1.1, 1.0), a * vA); ${TAIL} }` }), 9);
  }
  drop(x: number, y: number, z: number, vx: number, vy: number, vz: number, size: number, life: number, bubble: boolean) { const i = this.next; this.next = (i + 1) % this.N; this.a.set([x, y, z, size], i * 4); this.v.set([vx, vy, vz], i * 3); this.life[i] = life; this.k[i * 2 + 1] = bubble ? 1 : 0; }
  ring(x: number, y: number, z: number, r: number, a: number) { const i = this.rn; this.rn = (i + 1) % this.M; this.ra.set([x, y + 0.05, z, r], i * 4); this.rl[i * 2] = a; }
  ripple(x: number, s: number, power: number) { rips.value[this.rip].set(x, this.time, power, s); this.rip = (this.rip + 1) % RIPS; }
  private surface(x: number, y: number) { for (const w of level.waters) if (x > w.x - 0.2 && x < w.x + w.w + 0.2 && y > w.y - 0.5 && y < w.y + w.h + 1.4) return w.y + w.h; return null; }
  onEvent(e: GameEvent) {
    const R = Math.random, s = this.surface(e.x, e.y); if (s === null) return;
    if (e.type === 'splash') { this.ripple(e.x, s, 0.22); this.ring(e.x, s, 0, 0.35, 1); this.ring(e.x, s, 0, 0.1, 0.8); for (let i = 0; i < 20; i++) this.drop(e.x + (R() - 0.5) * 0.6, s + 0.05, (R() - 0.3) * 0.8, (R() - 0.5) * 5, 2.5 + R() * 4.5, (R() - 0.3) * 2, 0.05 + R() * 0.07, 0.9, false); for (let i = 0; i < 8; i++) this.drop(e.x + (R() - 0.5) * 0.7, s - 0.4 - R(), (R() - 0.4) * 0.6, (R() - 0.5) * 1.5, 0.5, 0, 0.05 + R() * 0.08, 1.2, true); }
    if (e.type === 'stroke') { for (let i = 0; i < 7; i++) this.drop(e.x + (R() - 0.5) * 0.6, e.y + R() * 0.3, (R() - 0.4) * 0.6, (R() - 0.5) * 2, -1.5 * R(), 0, 0.04 + R() * 0.08, 1.1, true); if (e.y > s - 2.2) { this.ripple(e.x, s, 0.07); this.ring(e.x, s, 0, 0.2, 0.55); } }
    if ((e.type === 'jump' || e.type === 'drum') && Math.abs(e.y - s) < 1.4) { this.ripple(e.x, s, 0.14); this.ring(e.x, s, 0, 0.25, 0.9); for (let i = 0; i < 10; i++) this.drop(e.x + (R() - 0.5) * 0.5, s, (R() - 0.3) * 0.5, (R() - 0.5) * 3, 1.5 + R() * 3, 0, 0.04 + R() * 0.05, 0.7, false); }
  }
  update(s: State, f: Frame) {
    this.time = f.time; const dt = Math.min(f.dt, 0.05); this.at += dt; if (s.wet && this.at > 0.55) { this.at = 0; this.drop(f.hx + s.face * 0.25, f.hy + 0.85, 0.35, 0, 0.6, 0, 0.05 + Math.random() * 0.05, 1.4, true); }
    for (let i = 0; i < this.N; i++) { if (this.life[i] <= 0) { this.k[i * 2] = 0; continue; } this.life[i] -= dt; const j = i * 3, q = i * 4, b = this.k[i * 2 + 1] > 0.5; if (b) { const d = Math.exp(-3 * dt); this.v[j] *= d; this.v[j + 1] += (2.2 - this.v[j + 1]) * (1 - d); } else this.v[j + 1] -= 15 * dt; this.a[q] += this.v[j] * dt; this.a[q + 1] += this.v[j + 1] * dt; this.a[q + 2] += this.v[j + 2] * dt; this.k[i * 2] = Math.max(0, this.life[i]); }
    for (let i = 0; i < this.M; i++) { if (this.rl[i * 2] <= 0) { this.ra[i * 4 + 3] = 0; continue; } this.rl[i * 2] = Math.max(0, this.rl[i * 2] - dt * 0.95); this.ra[i * 4 + 3] += dt * 2.3; }
    for (const g of [this.geo, this.rg]) { g.attributes.aP.needsUpdate = true; g.attributes.aK.needsUpdate = true; }
  }
  clear() { this.life.fill(0); this.rl.fill(0); for (const r of rips.value) r.set(0, -99, 0, 0); }
}
