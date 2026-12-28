/** The parlour of the Drowsy House. Its back wall is a face: two round windows with quilted lids, a stovepipe for a nose, and a stove that grins. x runs along the room, the floor is y = 0, he walks at z = 0, and it is cut open at z = 1. */
import * as THREE from 'three';
import { noise, rng } from '../art';
import { CLOTH, GRAIN_X, GRAIN_Y, K, Lamps, PLAIN, Stuff, clamp01, painting, rbox, sheet, skin, taper, type V3 } from './house-two-kit';

export const W = 14, H = 8.7, BACK = -4.6, FRONT = 1, EYES = { x: [4.35, 9.65], y: 5.55, r: 1.3 }, BEAM: V3 = [0.17, -0.74, 0.66];
export const WALL = 20, FLOOR = 21, RUG = 22, QUILT = 23, SIDE = 24;
/** 0 the stove, 1 the lamp, 2 and 3 the windows, 4 the moons, 5 the clock. */
export const lamps = new Lamps(6), /** `uOpen`: how far the eyes are open. `uNight`: how dark it has become. */ ROOM = { uOpen: { value: 1 }, uNight: { value: 0 } };
const f2 = (n: number) => n.toFixed(3), v3 = (v: V3) => `vec3(${v.map(f2).join(', ')})`;
export const roomMat = () => skin(lamps, { key: 'drowsy', uniforms: ROOM, skin: /* glsl */ `
  else if (k == 20.0 || k == 24.0) { if (k > 21.0) q.x = q.z + 0.9; float s = fract(q.x / 1.0 + 0.5), odd = mod(floor(q.x + 0.5), 2.0), e = min(s, 1.0 - s); vec3 a = odd < 0.5 ? vec3(0.84, 0.58, 0.30) : vec3(0.74, 0.30, 0.17); vec2 d = vec2(q.x + q.y * 0.86, q.x - q.y * 0.86), f = abs(fract(d) - 0.5); float seam = min(0.5 - f.x, 0.5 - f.y), puff = smoothstep(0.0, 0.34, seam); a *= 0.70 + 0.34 * puff + 0.10 * (fract(d.y) - 0.5) * (1.0 - puff);
    a = mix(a, vec3(0.30, 0.16, 0.22), smoothstep(0.022, 0.008, seam) * step(0.4, fract((q.y + q.x) * 6.0)) * 0.55); vec2 c = fract(d) - 0.5; vec2 cc = vec2(c.x + c.y, c.x - c.y) * 0.5; float moon = smoothstep(0.105, 0.09, length(cc)) * smoothstep(0.082, 0.097, length(cc - vec2(0.045, 0.03))); a = mix(a, odd < 0.5 ? vec3(0.74, 0.34, 0.24) : vec3(0.98, 0.78, 0.46), moon * 0.8); float line = smoothstep(0.035, 0.02, abs(e - 0.02)); a = mix(a, vec3(0.96, 0.80, 0.55), line * 0.7);
    diffuseColor.rgb = a * vColor.rgb * (0.90 + 0.14 * vn(q.xy * 21.0)); }
  else if (k == 21.0) { float w = 0.56, row = floor(q.z / w), v = fract(q.z / w), len = 3.1, u = q.x / len + h21(vec2(row, 3.0)), id = floor(u), e = min(v, 1.0 - v) * w, eu = min(fract(u), 1.0 - fract(u)) * len, h = h21(vec2(id, row)); diffuseColor.rgb *= (0.78 + 0.34 * h) * (0.78 + 0.3 * vn(vec2(q.x * 0.9 + h * 20.0, q.z * 15.0)) + 0.14 * vn(vec2(q.x * 3.0, q.z * 50.0))) * mix(0.42, 1.0, smoothstep(0.0, 0.026, min(e, eu))); }
  else if (k == 22.0) { vec2 p = (q.xz - vec2(7.0, -1.35)) / vec2(4.3, 1.75); float r = length(p), n = floor(r * 9.0), v = fract(r * 9.0), a = atan(p.y, p.x) * (n + 0.5) * 4.6; float tone = mod(n, 4.0); vec3 c = tone < 0.5 ? vec3(0.13, 0.36, 0.40) : tone < 1.5 ? vec3(0.90, 0.74, 0.48) : tone < 2.5 ? vec3(0.76, 0.27, 0.19) : vec3(0.88, 0.55, 0.20); float br = abs(fract(a * 0.5 + v * 0.5 * (mod(n, 2.0) * 2.0 - 1.0)) - 0.5) * 2.0; diffuseColor.rgb = c * (0.62 + 0.46 * br) * mix(0.5, 1.0, smoothstep(0.0, 0.18, min(v, 1.0 - v))); }
  else if (k == 23.0) { vec2 p = vec2(q.x, q.y * 1.1 + q.z * 0.6) * 1.0, w = p * 1.6, id = floor(w), c = fract(w) - 0.5; float h = h21(id), e = 0.5 - max(abs(c.x), abs(c.y)); vec3 a = h < 0.2 ? vec3(0.16, 0.42, 0.46) : h < 0.4 ? vec3(0.90, 0.72, 0.46) : h < 0.6 ? vec3(0.78, 0.30, 0.24) : h < 0.8 ? vec3(0.32, 0.30, 0.58) : vec3(0.90, 0.56, 0.24); float n = h21(id + 9.0); a = mix(a, a * 1.45 + 0.06, n < 0.35 ? smoothstep(0.5, 0.42, fract((c.x + c.y) * 5.0)) * 0.5 : n < 0.7 ? smoothstep(0.17, 0.13, length(fract(c * 3.0) - 0.5)) * 0.7 : 0.0); diffuseColor.rgb = a * (0.62 + 0.42 * smoothstep(0.0, 0.16, e)) * (0.9 + 0.14 * vn(q.xy * 23.0)); }`,
  light: /* glsl */ `
  // Two suns on the floor, and the lids push them out.
  vec3 bm = ${v3(BEAM)}, day = mix(vec3(1.0, 0.66, 0.26) * 1.25, vec3(0.30, 0.42, 1.0) * 0.9, uNight); float bk = (vW.z - ${f2(BACK)}) / bm.z; if (bk > 0.2) for (int i = 0; i < 2; i++) { vec2 w = vW.xy - bm.xy * bk - vec2(i == 0 ? ${f2(EYES.x[0])} : ${f2(EYES.x[1])}, ${f2(EYES.y)}); float soft = 0.04 + 0.028 * bk, l = length(w), top = sqrt(max(0.0, ${f2(EYES.r * EYES.r)} - w.x * w.x)), lid = top * (2.0 * uOpen - 1.0), pane = smoothstep(${f2(EYES.r)}, ${f2(EYES.r)} - soft * 3.0, l) * smoothstep(lid + soft, lid - soft, w.y); vec3 tone = mix(vec3(1.0), vec3(0.95, 0.50, 0.22), smoothstep(0.62, 0.56, l) * smoothstep(0.26, 0.32, l)) * mix(0.28, 1.0, smoothstep(0.24, 0.30, l)); e += a * day * tone * pane * max(0.0, dot(n, vm * -bm)); }` });

/** Walls, floor, rug, wainscot: everything that never moves by itself. */
export function shell(s: Stuff) {
  s.add(sheet(1, 1, (u, v) => [W * u, H * v, BACK]), (_x, y, _z, c) => c.setScalar(0.72 + 0.34 * clamp01(y / 6)), WALL);
  for (const x of [0, W]) { s.add(sheet(8, 1, (u, v) => [x, H * v, BACK + (FRONT - BACK) * (x ? 1 - u : u)]), 0xb8b8b8, SIDE); s.add(rbox(x ? W + 0.36 : -0.36, -0.7, (BACK + FRONT) / 2, 0.6, H + 0.9, FRONT - BACK + 0.04, 0.16, 2), 0xe0b47c, CLOTH); }
  s.add(sheet(1, 1, (u, v) => [W * u, H, BACK + (FRONT - BACK) * v]), 0x7c4a34, FLOOR); for (let i = 0; i < 6; i++) s.add(rbox(W / 2, H - 0.2, BACK + 0.4 + i * 0.95, W, 0.24, 0.26, 0.05), 0x9a5c3a, GRAIN_X); s.add(rbox(W / 2, H - 0.42, BACK + 0.1, W, 0.2, 0.2, 0.07), 0xf3d9a8, GRAIN_X);
  // Panels up to the rail; the two sides have them too.
  const teal = 0x3f7f80, rail = 0xf3d9a8; for (let i = 0; i < 28; i++) s.add(rbox(0.25 + i * 0.5, 0, BACK + 0.07, 0.47, 1.62, 0.1, 0.035), new THREE.Color(teal).multiplyScalar(0.86 + 0.24 * noise(i * 3.7, 1)), GRAIN_Y); s.add(rbox(W / 2, 1.6, BACK + 0.13, W, 0.13, 0.24, 0.05), rail, GRAIN_X); s.add(rbox(W / 2, 0, BACK + 0.13, W, 0.24, 0.16, 0.04), rail, GRAIN_X);
  for (const x of [0.06, W - 0.06]) { for (let i = 0; i < 10; i++) s.add(rbox(x, 0, BACK + 0.3 + i * 0.5, 0.1, 1.62, 0.47, 0.035), new THREE.Color(teal).multiplyScalar(0.8 + 0.24 * noise(i * 3.1, 7)), GRAIN_Y); s.add(rbox(x, 1.6, (BACK + 0.6) / 2, 0.2, 0.13, -BACK + 0.4, 0.05), rail, GRAIN_X); }
  s.add(sheet(1, 1, (u, v) => [-0.02 + (W + 0.04) * u, 0, FRONT + (BACK - FRONT) * v]), 0xb9743e, FLOOR); s.add(rbox(W / 2, -0.62, FRONT - 0.03, W + 0.9, 0.6, 0.34, 0.1, 2), 0x9a5a34, GRAIN_X); s.add(rbox(W / 2, -0.1, FRONT + 0.06, W + 0.7, 0.13, 0.3, 0.05), 0xd39a5c, GRAIN_X);
  s.add(sheet(48, 3, (u, v) => { const a = u * Math.PI * 2, r = 1 - v; return [7 + Math.cos(a) * 4.3 * Math.max(1e-3, r), 0.035, -1.35 - Math.sin(a) * 1.75 * Math.max(1e-3, r)]; }), 0xffffff, RUG);
  // The ceiling's edge is a rolled pillow: the hem of the roof.
  s.add(taper([[-1.1, H + 0.22, FRONT - 0.5], [2, H + 0.3, FRONT - 0.35], [7, H + 0.36, FRONT - 0.3], [12, H + 0.3, FRONT - 0.35], [15.1, H + 0.22, FRONT - 0.5]], u => 0.46 + 0.05 * Math.sin(u * 60) + 0.03 * Math.sin(u * 143), 90, 12), 0xfff0d6, CLOTH);
}
/** The window frames, thick and round, with a brow of cloth over each. */
export function frames(s: Stuff) {
  for (const x of EYES.x) { const pts: V3[] = []; for (let i = 0; i <= 36; i++) { const a = (i / 36) * Math.PI * 2; pts.push([x + Math.cos(a) * (EYES.r + 0.1), EYES.y + Math.sin(a) * (EYES.r + 0.1), BACK + 0.1]); } s.add(taper(pts, () => 0.17, 72, 8), 0xf7dfb2, GRAIN_X); s.add(rbox(x, EYES.y - EYES.r - 0.42, BACK + 0.26, 1.9, 0.15, 0.46, 0.06), 0xf3d9a8, GRAIN_X);
    const d = x < 7 ? 1 : -1, brow: V3[] = [[x - d * 1.35, EYES.y + 1.62, BACK + 0.2], [x - d * 0.5, EYES.y + 2.02, BACK + 0.26], [x + d * 0.5, EYES.y + 1.98, BACK + 0.26], [x + d * 1.15, EYES.y + 1.66, BACK + 0.2]]; s.add(taper(brow, u => 0.05 + 0.13 * Math.sin(Math.PI * Math.min(1, u * 1.05)) ** 0.7, 26, 8), 0xa8483a, CLOTH); }
}
/** One window: sky, a ring of coloured glass that turns to look at him, and a quilted lid with lashes. */
export function eye(x: number, mat: THREE.Material) {
  const group = new THREE.Group(), r = EYES.r; group.position.set(x, EYES.y, BACK);
  const glass = new THREE.ShaderMaterial({ uniforms: { uLook: { value: new THREE.Vector2() }, uNight: ROOM.uNight }, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: /* glsl */ `varying vec2 vP; uniform vec2 uLook; uniform float uNight;
    void main(){ float h = vP.y / ${f2(r)}, l0 = length(vP) / ${f2(r)}; vec3 c = mix(vec3(0.98, 0.74, 0.30), vec3(0.86, 0.44, 0.16), smoothstep(0.35, 1.0, l0)); c = mix(c, mix(vec3(0.20, 0.24, 0.62), vec3(0.07, 0.08, 0.32), h * 0.5 + 0.5), uNight); vec2 p = vP - uLook; float l = length(p), a = atan(p.y, p.x), pet = 0.60 + 0.035 * cos(a * 14.0);
      float bars = smoothstep(0.045, 0.03, min(abs(vP.x), abs(vP.y))); c = mix(c, vec3(0.80, 0.44, 0.22) * mix(1.0, 0.4, uNight), bars * 0.55 * step(pet, l));
      vec3 iris = mix(vec3(0.96, 0.50, 0.14), vec3(0.72, 0.22, 0.12), 0.5 + 0.5 * cos(a * 14.0)) * (0.65 + 0.75 * smoothstep(0.62, 0.30, l)); float lead = smoothstep(0.03, 0.012, abs(l - pet)) + smoothstep(0.10, 0.03, abs(sin(a * 7.0))) * step(l, pet) * 0.6; c = mix(c, iris * mix(1.0, 0.42, uNight), smoothstep(pet + 0.01, pet - 0.01, l)); c = mix(c, vec3(0.10, 0.05, 0.12), clamp(lead, 0.0, 1.0) * 0.8 * step(l, pet + 0.04));
      c = mix(c, vec3(0.045, 0.035, 0.16), smoothstep(0.31, 0.29, l)); c += vec3(1.0, 0.95, 0.85) * (smoothstep(0.09, 0.07, length(p - vec2(-0.10, 0.12))) + 0.6 * smoothstep(0.045, 0.03, length(p - vec2(0.11, -0.10)))); c *= mix(0.55, 1.0, smoothstep(1.0, 0.86, l0)); gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }); const pane = new THREE.Mesh(new THREE.CircleGeometry(r, 48), glass); pane.position.z = 0.012; group.add(pane);
  // The lid: folds that let themselves down. Its corners are placed again whenever it moves.
  const nu = 20, nv = 12, lash = 9, s = new Stuff(); s.add(sheet(nu, nv, (u, v) => [u, v, 0]), (_x, y, _z, c) => c.set(0xd98a4a).lerp(K(0xf0c078), Math.floor(y * nv * 0.5) % 2 ? 0.8 : 0), CLOTH); s.add(sheet(nu, 1, (u, v) => [u, 2 + v, 0]), 0xa8483a, CLOTH); for (let i = 0; i < lash; i++) s.add(sheet(3, 1, (u, v) => [i, 4 + v, u]), 0x5a2a3a, PLAIN);
  const lid = s.mesh(mat), at = lid.geometry.attributes.position as THREE.BufferAttribute, src = Float32Array.from(at.array); lid.frustumCulled = false; group.add(lid); let was = -1; const hem = (px: number, k: number) => { const top = Math.sqrt(Math.max(0, r * r - px * px)); return top - 2 * top * k; };
  return { group, pose(open: number, lx: number, ly: number) {
    glass.uniforms.uLook.value.set(lx, ly); const k = clamp01(1 - open); if (Math.abs(k - was) < 5e-4) return; was = k;
    for (let i = 0; i < at.count; i++) {
      const a = src[i * 3], b = src[i * 3 + 1], c = src[i * 3 + 2], span = r + 0.05;
      if (b < 1.5) { const px = (a * 2 - 1) * span, top = Math.sqrt(Math.max(0, span * span - px * px)), y0 = top + 0.02, y1 = hem(px * 0.985, k), y = y0 + (y1 - y0) * b, round = Math.sqrt(Math.max(0, 1 - (px / span) ** 2)); at.setXYZ(i, px, y, 0.06 + 0.3 * round * Math.sin(Math.PI * (0.12 + 0.76 * b)) * (0.35 + 0.65 * k) + 0.05 * Math.sin(b * nv * Math.PI) ** 2 * (1.2 - k)); }
      else if (b < 3.5) { const px = (a * 2 - 1) * span * 0.995, y1 = hem(px * 0.985, k), up = b - 2; at.setXYZ(i, px, y1 + (up - 0.5) * 0.17, 0.15 + 0.13 * Math.sqrt(Math.max(0, 1 - (px / span) ** 2)) + 0.05); }
      else { const n = (a - (lash - 1) / 2) / ((lash - 1) / 2), px = n * span * 0.86 + (c - 0.5) * 0.1 * (1 - (b - 4)), y1 = hem(n * span * 0.86, k), out = b - 4; at.setXYZ(i, px + n * 0.16 * out, y1 - 0.06 - out * (0.3 - 0.08 * n * n), 0.3 + 0.16 * out); }
    }
    at.needsUpdate = true; lid.geometry.computeVertexNormals();
  } };
}
/** What stands about: the chest under the right window, books, a basket, the slippers of somebody large. */
export function clutter(s: Stuff) {
  const wood = 0x9c5a38, r = rng(5);
  s.within(9.75, 0, -4.0, () => {
    s.add(rbox(0, 0.1, 0, 2.1, 1.5, 0.9, 0.08, 2), wood, GRAIN_X); s.add(rbox(0, 1.58, 0, 2.26, 0.1, 1.0, 0.05), 0xc07c4a, GRAIN_X); for (const x of [-0.9, 0.9]) s.add(rbox(x, 0, 0.3, 0.16, 0.14, 0.16, 0.05), 0x6a3a2a);
    for (let i = 0; i < 3; i++) { const out = i === 1 ? 0.24 : 0; s.add(rbox(0, 0.2 + i * 0.45, 0.42 + out, 1.86, 0.38, 0.1 + 0.02, 0.05), 0xb87046, GRAIN_X); if (out) s.add(rbox(0, 0.24 + i * 0.45, 0.42, 1.74, 0.28, 0.4, 0.03), 0x6a3a2a); for (const x of [-0.5, 0.5]) s.add(new THREE.SphereGeometry(0.055, 10, 8).translate(x, 0.39 + i * 0.45, 0.5 + out), 0xf0bd68, PLAIN, -0.8); }
    s.add(taper([[0.35, 0.9, 0.62], [0.42, 1.02, 0.72], [0.5, 0.86, 0.82], [0.52, 0.66, 0.82], [0.62, 0.56, 0.84]], u => 0.07 + 0.03 * u, 14, 8), (_x, y, _z, c) => c.set(Math.floor(y * 14) % 2 ? 0xe5443a : 0xfff0d2), CLOTH);
    // Folded quilts, and a cup that nobody has finished.
    const Q = [0x2f7f86, 0xe0a04a, 0xb8483a, 0x4a4f98]; Q.forEach((c, i) => s.add(rbox(-0.42 + 0.03 * Math.sin(i * 5), 1.68 + i * 0.2, 0, 1.12 - 0.04 * i, 0.21, 0.72, 0.1, 3), c, i % 2 ? CLOTH : QUILT)); s.within(0.62, 1.68, 0.12, () => { s.add(new THREE.LatheGeometry([[0, 0], [0.2, 0.01], [0.22, 0.04], [0.1, 0.05], [0.13, 0.09], [0.17, 0.3], [0.15, 0.3], [0.1, 0.1], [0, 0.09]].map(p => new THREE.Vector2(...p as [number, number])), 24), 0xfff2dc); s.add(new THREE.TorusGeometry(0.075, 0.018, 6, 14).translate(0.2, 0.19, 0), 0xfff2dc); });
  });
  s.within(1.05, 0, -3.9, () => { const B = [[0x2f7f86, 0.9], [0xb8483a, 1.0], [0xe0a04a, 0.8], [0x5a4a8a, 0.94]] as const; let y = 0; B.forEach(([c, w], i) => { const h = 0.17 + 0.05 * r(); s.within(0.04 * Math.sin(i * 4), y, 0, () => { s.add(rbox(0, 0, 0, w, h, 0.66, 0.02), c, CLOTH); s.add(rbox(0.02, 0.025, 0.02, w - 0.03, h - 0.05, 0.655, 0.01), 0xf6e6c4, GRAIN_X); }, 0.12 * Math.sin(i * 3)); y += h; }); s.add(taper([[0, y, 0.05], [0, y + 0.1, 0.05]], () => 0.2, 2, 20), 0xd9a050, PLAIN, -0.7); s.add(taper([[0, y + 0.05, 0.05], [0, y + 0.55, 0.05]], () => 0.08, 3, 12), 0xfff0d2); });
  for (const d of [-1, 1]) s.within(9.0 + d * 0.33, 0.02, -0.95 - d * 0.1, () => {
    s.add(new THREE.CapsuleGeometry(0.21, 0.52, 5, 18).rotateX(Math.PI / 2).scale(1, 0.24, 1), 0xc78a50, CLOTH); s.add(new THREE.SphereGeometry(0.17, 18, 10).scale(1, 0.2, 1.5).translate(0, 0.075, -0.16), 0xf7dfb2, CLOTH);
    s.add(sheet(20, 9, (u, v) => { const a = u * Math.PI, w = 0.235 * Math.cos(v * 1.35) ** 0.55; return [Math.cos(a) * w, 0.03 + Math.sin(a) * (0.3 - 0.06 * v) * Math.cos(v * 1.45) ** 0.5, 0.04 + 0.46 * v]; }), (_x, _y, z, c) => c.set(0x3a4aa8).lerp(K(0x5a6ad0), clamp01(z)), CLOTH); s.add(taper(Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * Math.PI; return [Math.cos(a) * 0.24, 0.03 + Math.sin(a) * 0.3, 0.03] as V3; }), () => 0.035, 24, 7), 0xfff0d6, CLOTH); s.add(new THREE.IcosahedronGeometry(0.075, 2).translate(0, 0.3, 0.22), 0xfff0d6, CLOTH);
  }, -0.75 + d * 0.16);
  s.within(11.15, 0, -2.75, () => { s.add(new THREE.LatheGeometry([[0, 0], [0.4, 0], [0.5, 0.25], [0.52, 0.5], [0.47, 0.5], [0.42, 0.2], [0, 0.15]].map(p => new THREE.Vector2(...p as [number, number])), 26), (_x, y, _z, c) => c.set(Math.floor(y * 16) % 2 ? 0xc89050 : 0xa06c3a), GRAIN_X); for (const [x, y, z, q, c] of [[-0.18, 0.5, 0.08, 0.25, 0xe5443a], [0.2, 0.5, 0.05, 0.23, 0x2f7f86], [0.02, 0.62, -0.16, 0.24, 0xf0b04a]] as const) s.add(new THREE.SphereGeometry(q, 18, 14).translate(x, y, z), (a, b, d, o) => o.set(c).multiplyScalar(0.8 + 0.25 * Math.sin((a * 1.2 + b * 2 + d) * 60)), CLOTH); s.add(taper([[-0.1, 0.5, 0.35], [-0.35, 0.3, 0.62], [-0.5, 0.03, 0.8], [-0.95, 0.03, 0.95], [-1.3, 0.03, 0.7], [-1.6, 0.03, 0.9]], () => 0.022, 30, 5), 0xe5443a); });
}
/** The door in the left wall: a round one, with evening behind it. The Waiting Room has the same. */
export function door(mat: THREE.Material, paint = 0xb8483a) {
  const group = new THREE.Group(), s = new Stuff(), leaf = new Stuff(), w = 1.7, n = 26, arch = (r: number, z: number): V3[] => { const p: V3[] = [[w / 2 - r, 0, z]]; for (let i = 0; i <= n; i++) { const a = Math.PI * (1 - i / n); p.push([w / 2 + Math.cos(a) * r, 1.55 + Math.sin(a) * r, z]); } p.push([w / 2 + r, 0, z]); return p; }; group.position.set(0.12, 0, -2.0); group.rotation.y = 0.95;
  s.add(taper(arch(0.86, 0.06), () => 0.12, 70, 8), 0xf7dfb2, GRAIN_Y); const hole = new THREE.Shape(arch(0.8, 0).map(p => new THREE.Vector2(p[0], p[1])));
  const glow = new THREE.Mesh(new THREE.ShapeGeometry(hole), new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uDone: { value: 0 } }, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 vP; uniform float uDone; void main(){ float h = vP.y / 2.35; vec3 c = mix(vec3(0.80, 0.40, 0.20), vec3(0.20, 0.16, 0.44), smoothstep(0.1, 0.95, h)); c = mix(c, vec3(0.16, 0.09, 0.26), smoothstep(0.02, 0.0, vP.y - 0.45 - 0.12 * sin(vP.x * 3.0))); gl_FragColor = vec4(c * (0.8 + 0.4 * uDone), 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); glow.position.z = -0.03;
  const hinge = new THREE.Group(); hinge.position.set(0.05, 0, 0.03); leaf.within(-0.05, 0, 0, () => { leaf.add(new THREE.ExtrudeGeometry(hole, { depth: 0.07, bevelEnabled: false, curveSegments: 20 }), paint, GRAIN_Y); for (const y of [0.5, 1.5]) leaf.add(rbox(w / 2, y, 0.09, 1.4, 0.13, 0.05, 0.02), 0xf0bd68, PLAIN, -0.7); leaf.add(new THREE.SphereGeometry(0.07, 12, 10).translate(w / 2 + 0.55, 1.05, 0.13), 0xf0bd68, PLAIN, -0.8); leaf.add(new THREE.CircleGeometry(0.2, 24).translate(w / 2, 1.95, 0.076), 0xffd890, PLAIN, 0.9); }); hinge.add(leaf.mesh(mat)); group.add(s.mesh(mat), glow, hinge);
  return { group, update(done: number, push: number) { hinge.rotation.y = -1.5 * done - 0.35 * clamp01(push); (glow.material as THREE.ShaderMaterial).uniforms.uDone.value = done; } };
}
/** The embroidered words over the stove. */
export const sampler = () => painting(512, 128, g => { g.fillStyle = '#f7e6c4'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#b8483a'; g.lineWidth = 5; g.setLineDash([11, 7]); g.strokeRect(13, 13, 486, 102); g.fillStyle = '#2b5f68'; g.font = '46px Kavoon, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('In a minute.', 256, 68); });
