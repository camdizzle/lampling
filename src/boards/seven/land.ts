/** The islands under their crimson turf, the evening sea round them, and what stands between the places. */
import * as THREE from 'three';
import { rng } from '../../art';
import { sheet as painted } from '../../board/space';
import { B, C, FOOT, HEADER, Kit, LAKE, NOISE, ORGAN, REGIONS, SLOT, TAIL, V, X, Z, ball, box, clamp, fbm, land, limb, mat, rim, roadAway, rod, st, turn, whose } from './kit';
import { metal } from './pipes';
import { SEVEN } from './web';

const n2 = (v: number) => v.toFixed(3), C0 = -4, CW = 25, R0 = -4, RH = 17, TW = 500, TH = 340;
/** Measured once, read by the shaders of the land and of the sea: how far inside the shore, how near a road, and two noises. */
function measure() {
  const a = new Uint16Array(TW * TH * 4), h = THREE.DataUtils.toHalfFloat; for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) { const c = C0 + ((i + 0.5) / TW) * CW, r = R0 + ((j + 0.5) / TH) * RH, k = (j * TW + i) * 4; a[k] = h(clamp(rim(c, r), -3, 9)); a[k + 1] = h(roadAway(c, r)); a[k + 2] = h(fbm(c * 0.45 + 3, r * 0.45)); a[k + 3] = h(fbm(c * 1.6, r * 1.6)); }
  const t = painted(new THREE.DataTexture(a, TW, TH, THREE.RGBAFormat, THREE.HalfFloatType)); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return { value: t };
}
const LOOKUP = /* glsl */ `uniform sampler2D uMa; vec2 cellOf(vec2 w){ return w + vec2(8.0, 5.0); } vec4 atlas(vec2 c){ return texture2D(uMa, clamp(vec2((c.x - (${n2(C0)})) / ${n2(CW)}, (c.y - (${n2(R0)})) / ${n2(RH)}), 0.003, 0.997)); }`;
/** What lies round each place, by its place in `REGIONS`: rings of copper, two halves of a lozenge, a carpet of tangled threads, rays, blue tiles, turned quarter circles, a marsh, bricks, arrows, wood blocks, dark leaves, a chessboard, keys, embers, reeds and planks. */
const PAPERS = /* glsl */ `
vec3 turf(vec2 p, vec4 a){ vec3 c = mix(vec3(0.40, 0.08, 0.22), vec3(0.86, 0.26, 0.30), smoothstep(0.22, 0.68, a.a * 0.7 + a.b * 0.35)); c *= 0.86 + 0.24 * vn(vec2(p.x * 24.0, p.y * 9.0)); vec2 g = p * 3.1, id = floor(g), f = fract(g) - 0.5; float h = h21(id + 2.0); f -= (vec2(h21(id + 3.0), h21(id + 8.0)) - 0.5) * 0.4; float d = length(f), an = atan(f.y, f.x); vec3 fl = h > 0.88 ? vec3(1.0, 0.92, 0.72) : vec3(1.0, 0.62, 0.20); return mix(c, mix(fl, vec3(0.5, 0.12, 0.2), smoothstep(0.05, 0.03, d)), step(0.74, h) * smoothstep(0.02, -0.02, d - 0.12 - 0.035 * cos(an * 5.0))); }
vec3 paper(int i, vec2 p, vec2 at, vec4 a){ vec2 q = p - at; float d = length(q);
  if (i == 0) { vec2 g = p * 1.9; g.x += 0.5 * mod(floor(g.y), 2.0); float r = length(fract(g) - 0.5); vec3 c = mix(vec3(0.86, 0.46, 0.26), vec3(1.0, 0.74, 0.46), a.a); c = mix(c, vec3(0.42, 0.16, 0.20), smoothstep(0.44, 0.42, r)); c = mix(c, vec3(1.0, 0.80, 0.44), smoothstep(0.035, 0.015, abs(r - 0.31))); return mix(c, vec3(0.20, 0.08, 0.18), smoothstep(0.22, 0.20, r)); }
  if (i == 1) { vec2 g = p * 1.8, f = abs(fract(g) - 0.5); float e = f.x + f.y; vec3 c = fract(g.y) > 0.5 ? vec3(0.98, 0.76, 0.42) : vec3(0.30, 0.52, 0.62); return mix(c, vec3(0.46, 0.14, 0.26), smoothstep(0.40, 0.42, e)); }
  if (i == 2) { vec3 c = vec3(0.20, 0.42, 0.44); for (int k = 0; k < 3; k++) { float f = float(k), w = q.y - 0.30 * (f - 1.0) - 0.26 * sin(q.x * (2.6 + 0.5 * f) + f * 2.1); c = mix(c, k == 0 ? vec3(0.98, 0.72, 0.32) : k == 1 ? vec3(0.92, 0.36, 0.30) : vec3(0.98, 0.90, 0.78), smoothstep(0.085, 0.065, abs(w))); } return c; }
  if (i == 3) { float an = atan(q.y, q.x), s = sin(an * 11.0); vec3 c = mix(vec3(0.98, 0.70, 0.26), vec3(1.0, 0.92, 0.66), smoothstep(-0.12, 0.12, s)); return mix(c, vec3(0.90, 0.36, 0.26), smoothstep(0.03, 0.01, abs(d - 0.86))); }
  if (i == 4) { vec2 g = p * 2.4, f = abs(fract(g) - 0.5); float h = h21(floor(g)), w = vn(p * vec2(3.0, 6.0) + uTime * 0.2); vec3 c = mix(vec3(0.10, 0.44, 0.56), vec3(0.32, 0.76, 0.78), h); c = mix(c, vec3(0.86, 0.98, 0.94), 0.6 * smoothstep(0.66, 0.72, w)); return mix(c, vec3(0.94, 0.80, 0.62), smoothstep(0.43, 0.46, max(f.x, f.y))); }
  if (i == 5) { vec2 g = p * 1.7, id = floor(g), f = fract(g); if (h21(id + 4.0) > 0.5) f.x = 1.0 - f.x; float r = min(abs(length(f) - 0.5), abs(length(f - 1.0) - 0.5)); vec3 c = mix(vec3(0.42, 0.20, 0.42), vec3(0.54, 0.28, 0.48), a.a); return mix(c, vec3(0.99, 0.80, 0.50), smoothstep(0.13, 0.105, r) * (1.0 - 0.6 * smoothstep(0.05, 0.03, r))); }
  if (i == 6) { float n = vn(p * vec2(9.0, 2.2)); vec3 c = mix(vec3(0.24, 0.34, 0.22), vec3(0.72, 0.68, 0.32), smoothstep(0.3, 0.7, n)); return mix(c, vec3(0.20, 0.46, 0.54), smoothstep(0.60, 0.64, vn(p * 2.3 + 7.0))); }
  if (i == 7) { vec2 g = p * vec2(2.4, 4.4); g.x += 0.5 * mod(floor(g.y), 2.0); vec2 f = fract(g); float h = h21(floor(g)), e = min(min(f.x, 1.0 - f.x) * 1.8, min(f.y, 1.0 - f.y)); return mix(vec3(0.90, 0.66, 0.50), mix(vec3(0.56, 0.20, 0.22), vec3(0.78, 0.34, 0.28), h), smoothstep(0.05, 0.12, e)); }
  if (i == 8) { vec2 g = p * vec2(2.2, 2.4), id = floor(g), f = fract(g) - 0.5; if (mod(id.x + id.y, 2.0) > 0.5) f.y = -f.y; float t = max(abs(f.x) * 1.7 + f.y * 0.95 - 0.26, -f.y - 0.30); vec3 c = mod(id.x + id.y, 2.0) > 0.5 ? vec3(0.22, 0.50, 0.50) : vec3(0.32, 0.60, 0.56); return mix(c, vec3(1.0, 0.88, 0.62), smoothstep(0.02, -0.02, t)); }
  if (i == 9) { vec2 g = p * 2.2, id = floor(g), f = fract(g); float s = mod(id.x + id.y, 2.0), v = s > 0.5 ? f.x : f.y, l = abs(fract(v * 4.0) - 0.5); vec3 c = mix(vec3(0.62, 0.34, 0.20), vec3(0.86, 0.58, 0.34), h21(id * 7.0 + floor(v * 4.0))); return mix(vec3(0.34, 0.15, 0.14), c, smoothstep(0.49, 0.44, l)); }
  if (i == 10) { float n = vn(p * 6.0); vec3 c = mix(vec3(0.10, 0.24, 0.22), vec3(0.24, 0.46, 0.32), n); vec2 g = p * 3.0, f = fract(g) - 0.5; float r = length(f), an = atan(f.y, f.x); return mix(c, vec3(0.78, 0.44, 0.86), smoothstep(0.02, -0.02, r - 0.20 - 0.07 * cos(an * 9.0)) * step(0.35, h21(floor(g)))); }
  if (i == 11) { vec2 g = floor(p * 2.1); return mod(g.x + g.y, 2.0) > 0.5 ? vec3(0.98, 0.90, 0.76) : vec3(0.50, 0.18, 0.30); }
  if (i == 12) { float x = p.x * 2.6, k = mod(floor(x), 7.0), f = fract(x), y = fract(p.y * 0.62); vec3 c = mix(vec3(0.30, 0.20, 0.32), vec3(1.0, 0.95, 0.86), smoothstep(0.0, 0.06, min(f, 1.0 - f))); float b = abs(fract(x + 0.5) - 0.5), kb = mod(floor(x + 0.5), 7.0); if (kb != 0.0 && kb != 3.0 && y < 0.55) c = mix(c, vec3(0.16, 0.08, 0.18), smoothstep(0.28, 0.25, b)); return mix(vec3(0.76, 0.24, 0.26), c, smoothstep(0.02, 0.05, y) * smoothstep(1.0, 0.97, y)); }
  if (i == 13) { float n = vn(p * 3.4) * 0.6 + vn(p * 8.0) * 0.4, k = abs(n - 0.5); vec3 c = mix(vec3(0.16, 0.09, 0.16), vec3(0.32, 0.18, 0.24), a.a); return mix(c, vec3(1.3, 0.52, 0.16), smoothstep(0.045, 0.01, k)); }
  if (i == 14) { float an = atan(q.y, q.x), s = abs(fract(p.x * 2.4 + 0.22 * sin(p.y * 4.0)) - 0.5); vec3 c = mix(vec3(0.14, 0.40, 0.38), vec3(0.24, 0.56, 0.48), a.a); return mix(c, vec3(0.92, 0.78, 0.42), smoothstep(0.14, 0.09, s) * smoothstep(0.2, 0.5, fract(p.y * 0.9 + h21(vec2(floor(p.x * 2.4 + 0.5), 1.0))))); }
  float y = fract(p.y * 3.4), pl = floor(p.y * 3.4); vec3 c = mix(vec3(0.62, 0.30, 0.18), vec3(0.88, 0.56, 0.32), h21(vec2(pl, floor(p.x * 0.8 + pl * 0.4)))); c *= 0.88 + 0.2 * vn(vec2(p.x * 5.0, p.y * 40.0)); return mix(c, vec3(0.32, 0.13, 0.13), smoothstep(0.08, 0.03, min(y, 1.0 - y)));
}`;
function turfMat(map: { value: THREE.Texture }) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.88 }), N = REGIONS.length;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, B, { uMa: map });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMW = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vMW; ${HEADER} ${LOOKUP} ${NOISE} ${PAPERS}
        const vec4 RG[${N}] = vec4[${N}](${REGIONS.map(g => `vec4(${n2(g.c)}, ${n2(g.r)}, ${n2(g.k)}, ${st(g.id)}.0)`).join(', ')}); const vec2 ST[${N}] = vec2[${N}](${REGIONS.map(g => `vec2(${SEVEN.node(g.id).x}.0, ${SEVEN.node(g.id).y}.0)`).join(', ')});
        float woken(int i, vec2 p, float n){ float s = uS[int(RG[i].w)], l = 0.42 * min(s, 1.0); if (s > 1.0) l += 0.58 * smoothstep(0.0, 0.5, (s - 1.0) * 7.0 - distance(p, ST[i]) + n * 0.8); return l; }
        float gDay, gFront, gRock;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec2 p = cellOf(vMW.xz); vec4 a = atlas(p); vec2 q = p + (vec2(vn(p * 2.3), vn(p * 2.3 + 19.0)) - 0.5) * 0.5; int i = 0, j = 0; float d1 = 99.0, d2 = 99.0; for (int k = 0; k < ${N}; k++) { float d = distance(q, RG[k].xy) - RG[k].z; if (d < d1) { d2 = d1; j = i; d1 = d; i = k; } else if (d < d2) { d2 = d; j = k; } }
          float day = dawnAt(vMW.xz); vec3 c = turf(p, a); c = mix(c, c * vec3(1.06, 1.12, 0.92) + vec3(0.02, 0.05, 0.0), day);
          // round each place a floor of its own, with a hem of clipped turf
          if (d1 < 0.10) c = mix(c * (1.0 - 0.34 * exp(-max(d1, 0.0) * 14.0)), paper(i, p, RG[i].xy, a), smoothstep(0.014, -0.014, d1)); c = mix(c, vec3(1.0, 0.76, 0.46), 0.75 * smoothstep(0.034, 0.016, abs(d1 - 0.03)));
          float near = smoothstep(1.7, -0.2, d1), aw = max(0.12, woken(i, p, a.a) * near), hero = 0.62 * smoothstep(uHero.w, uHero.w * 0.55, distance(vMW.xz, uHero.xz) + (a.a - 0.5) * 0.35); if (d2 < 1.7) aw = max(aw, woken(j, p, a.a) * smoothstep(1.7, -0.2, d2)); gFront = day * (1.0 - day); gDay = day; aw = mix(max(aw, hero), 1.0, day);
          // the shore: a lip of turf, and plum-coloured rock under it, in layers
          gRock = smoothstep(0.24, 0.13, a.r); float layer = vn(vec2(p.x * 1.5 + p.y * 1.5, vMW.y * 13.0)); c = mix(c, mix(vec3(0.24, 0.12, 0.26), vec3(0.58, 0.34, 0.44), layer) * (0.75 + 0.5 * a.a), gRock); c = mix(c, vec3(0.98, 0.52, 0.36), 0.6 * smoothstep(0.03, 0.01, abs(a.r - 0.27))); c = mix(asleep(c), c, aw); c *= 1.0 - 0.18 * smoothstep(0.42, 0.16, a.g); diffuseColor.rgb = c * 0.95; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.55, gRock);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec3 wn = inverseTransformDirection(normal, viewMatrix); totalEmissiveRadiance += diffuseColor.rgb * (lampLight(vMW, wn) + 0.05 + gFront * vec3(1.6, 0.95, 0.30) + gDay * vec3(0.06, 0.04, 0.0) + (1.0 - max(0.0, wn.y)) * vec3(0.16, 0.08, 0.14)); }`);
  };
  return m;
}
function ground(map: { value: THREE.Texture }) {
  const S = 0.105, nx = Math.ceil(19.6 / S), nz = Math.ceil(13 / S), p: number[] = [], ix: number[] = [], on: boolean[] = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const c = -2.2 + i * S, r = -2.2 + j * S; p.push(X(c), land(c, r), Z(r)); on.push(rim(c, r) > -0.2); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; if (on[a] || on[b] || on[c] || on[d]) ix.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const o = new THREE.Mesh(g, turfMat(map)); o.receiveShadow = true; o.castShadow = true; return o;
}
/** The sea after rain: turquoise near by, coral where the sky lies in it. When the last note sounds, rings go out from the great organ over all of it. */
function sea(map: { value: THREE.Texture }) {
  const g = new THREE.PlaneGeometry(90, 64).rotateX(-Math.PI / 2).translate(0, LAKE, -6), m = new THREE.ShaderMaterial({ uniforms: { ...B, uMa: map }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `varying vec3 vP; ${HEADER} ${LOOKUP} ${NOISE}
      void main(){ vec2 p = cellOf(vP.xz); vec4 a = atlas(p); float day = dawnAt(vP.xz), far = smoothstep(4.0, -22.0, vP.z), out1 = max(max(${n2(C0)} - p.x, p.x - ${n2(C0 + CW)}), max(${n2(R0)} - p.y, p.y - ${n2(R0 + RH)})), shore = out1 > -0.1 ? 3.0 : -a.r;
        vec2 w = vP.xz + vec2(uTime * 0.03, uTime * 0.04); float rip = vn(w * vec2(1.0, 2.9) + uTime * 0.10) * 0.55 + vn(w * vec2(2.4, 7.0) - uTime * 0.15) * 0.45, slow = vn(vP.xz * vec2(0.16, 0.34) + 3.0);
        vec3 deep = mix(vec3(0.020, 0.115, 0.210), vec3(0.050, 0.230, 0.310), 0.35 + 0.5 * slow), sky = mix(vec3(0.34, 0.24, 0.42), vec3(0.92, 0.46, 0.38), far); vec3 c = mix(deep, sky, smoothstep(0.46, 0.74, rip + 0.16 * far + 0.10 * slow) * (0.42 + 0.4 * far));
        vec3 warm = mix(vec3(0.05, 0.36, 0.46), vec3(0.18, 0.60, 0.62), 0.35 + 0.5 * slow); warm = mix(warm, mix(vec3(1.0, 0.70, 0.42), vec3(1.0, 0.82, 0.56), far), smoothstep(0.46, 0.74, rip + 0.14 * far) * 0.62); c = mix(c, warm, day);
        // shallow water, and a line of foam that comes and goes
        c = mix(c, mix(vec3(0.14, 0.36, 0.44), vec3(0.32, 0.72, 0.70), day), smoothstep(0.55, 0.0, shore + 0.2 * a.a) * 0.6); float foam = smoothstep(0.045, 0.012, abs(shore - 0.12 - 0.05 * sin(uTime * 0.8 + p.x * 1.3) - 0.07 * vn(p * 5.0))); c = mix(c, mix(vec3(0.42, 0.46, 0.66), vec3(0.96, 0.94, 0.86), day), foam * 0.75);
        // the last note
        float n = uS[${SLOT.last}], dO = distance(p, vec2(${n2(ORGAN[0])}, ${n2(ORGAN[1])})), ring = 0.0; if (n > 0.0) { float sp = dO * 1.15 - uTime * 0.9; ring = smoothstep(0.86, 1.0, sin(sp * 3.14)) * exp(-dO * 0.16) * smoothstep(0.0, 1.0, n * 20.0 - dO); } c += ring * vec3(0.95, 0.66, 0.30) * 0.5;
        c = mix(c, mix(vec3(0.30, 0.16, 0.32), vec3(1.0, 0.76, 0.52), day), smoothstep(-9.0, -34.0, vP.z) * 0.85); gl_FragColor = vec4(c, 1.0); ${TAIL} }` }), o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -90; return o;
}
const feet = Object.values(FOOT), free = (c: number, r: number, h: number, w = 0.3, deep = 0.42) => rim(c, r) > deep && roadAway(c, r) > w + 0.16 && [0.2, 0.4, 0.6, 0.8, 0.95].every(k => roadAway(c - w * 0.6, r - h * k) > 0.3 && roadAway(c + w * 0.6, r - h * k) > 0.3) && feet.every(p => Math.hypot((p[0] - c) * 0.95, (p[1] - r) * 1.15) > 0.98) && SEVEN.nodes.every(n => Math.hypot(n.x - c, n.y + 0.5 - r) > 0.72) && Math.hypot((c - ORGAN[0]) * 0.6, r - ORGAN[1]) > 0.85;
/** Small ranks of copper pipes that nobody planted, clipped bushes, cat's-tails along the water, stones and music stands. */
function dress(t: Kit, low: Kit) {
  const R = rng(71), used: [number, number, number][] = [], put = (n: number, gap: number, h: number, w: number, f: (k: number, c: number, r: number) => void, on = t, deep = 0.42, most = 99) => { for (let i = 0, k = 0; i < n * 80 && k < n; i++) { const c = -1.5 + R() * 18.2, r = -1.5 + R() * 11.7; if (rim(c, r) > most || !free(c, r, h, w, deep) || used.some(u => Math.hypot(u[0] - c, u[1] - r) < gap + u[2])) continue; used.push([c, r, gap * 0.4]); const id = whose(c, r); on.slot = st(id); on.glowSlot = SLOT.lit + SEVEN.indexOf(id); on.at(c, r); f(k++, c, r); } };
  put(26, 0.34, 0.75, 0.2, k => { const m = 2 + (k % 3), kind = k % 3 ? [0xc8693c, 0xf0a468] : [0xc88a34, 0xf6ca70]; for (let i = 0; i < m; i++) { const h = 0.26 + 0.4 * R(), x = (i - (m - 1) / 2) * 0.135, z = (i % 2) * 0.09; t.lit(-1, () => turn(t, metal(kind, k * 1.3 + i, 0.5), [[0.055, -0.05], [0.055, h], [0.075, h + 0.01], [0.075, h + 0.045], [0.045, h + 0.045], [0.045, h - 0.05]], x, 0, z, 11)); t.add(new THREE.SphereGeometry(0.036, 8, 5).scale(1, 0.7, 0.4), 0x2c1430, mat(x, h * 0.42 + 0.03, z + 0.05)); } });
  put(34, 0.30, 0.45, 0.2, k => { const s = 0.13 + 0.10 * R(), c = [0xa82a48, 0xd9504a, 0x7a2a5c, 0xe8894a][k % 4]; const leafy = (_x: number, y: number, _z: number, o: THREE.Color) => { o.set(c).multiplyScalar(0.62).lerp(C(c).lerp(C(0xffc88a), 0.35), clamp(y / (s * 1.7), 0, 1)); }; ball(low, leafy, s, 0, s * 0.7, 0, 0.95, 2); ball(low, leafy, s * 0.7, s * 0.75, s * 0.5, 0.03, 0.95, 2); if (k % 3 === 0) ball(low, leafy, s * 0.62, -s * 0.7, s * 0.45, 0.06, 0.95, 2); }, low);
  put(30, 0.20, 0.5, 0.12, k => { for (let i = 0; i < 4; i++) { const h = 0.26 + 0.24 * R(), x = (R() - 0.5) * 0.2, z = (R() - 0.5) * 0.14, l = (R() - 0.5) * 0.12; limb(low, [V(x, -0.06, z), V(x + l * 0.4, h * 0.6, z), V(x + l, h, z)], 0.009, 0.007, 4, 4, k % 2 ? 0x7a9a5a : 0x5f8a6a, 0.02); if (i % 4 !== 3) low.add(new THREE.CapsuleGeometry(0.022, 0.09, 3, 7), 0x7a3426, mat(x + l * 1.05, h + 0.02, z, 0, 0, -l)); } }, low, 0.20, 0.42);
  put(12, 0.36, 0.2, 0.16, k => { const s = 0.09 + 0.08 * R(); ball(low, k % 2 ? 0x7a5a78 : 0x94708a, s, 0, s * 0.35, 0, 0.75, 1); }, low, 0.3);
  put(6, 0.6, 0.55, 0.2, k => { rod(t, 0xc88a34, V(0, 0, 0), V(0, 0.34, 0), 0.012, 5); for (let i = 0; i < 3; i++) rod(t, 0xc88a34, V(0, 0.08, 0), V(Math.cos(i * 2.1) * 0.12, -0.02, Math.sin(i * 2.1) * 0.12), 0.01, 4); box(t, 0xfff2dc, 0.27, 0.19, 0.012, 0, 0.42, 0, 0, -0.35); for (let j = 0; j < 3; j++) { box(t, 0x6a3a5a, 0.22, 0.006, 0.01, 0, 0.375 + j * 0.045, 0.022 - j * 0.016, 0, -0.35); ball(t, 0x6a3a5a, 0.014, -0.07 + ((j * 5 + k) % 4) * 0.045, 0.385 + j * 0.045, 0.024 - j * 0.016, 1, 0); } });
}
export function buildLand(t: Kit, low: Kit, group: THREE.Group) { const map = measure(); group.add(sea(map), ground(map)); dress(t, low); }
