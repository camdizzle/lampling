/** The leaf itself, the pond it floats on, and what grows on both. */
import * as THREE from 'three';
import { rng } from '../../art';
import { sheet as painted } from '../../board/space';
import { sheet } from '../../worlds/tall-kit';
import { B, C, FOOT, HEADER, Kit, MID, NOISE, REGIONS, SLOT, TAIL, V, X, Z, ball, base, clamp, fbm, land, lerp, limb, mat, rib, rim, roadAway, smoothstep, st, tri, turn } from './kit';
import { FOUR } from './web';

const n2 = (v: number) => v.toFixed(3), C0 = -2, CW = 21, R0 = -2, RH = 13.5, TW = 420, TH = 270;
/** The height of the pond. */
export const POND = -0.42;
/** Measured once, read by every shader that paints the leaf or the pond: how far inside the edge, how near a road, how near a rib, and a noise. */
function measure() {
  const a = new Uint16Array(TW * TH * 4), h = THREE.DataUtils.toHalfFloat; for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) { const c = C0 + ((i + 0.5) / TW) * CW, r = R0 + ((j + 0.5) / TH) * RH, k = (j * TW + i) * 4; a[k] = h(clamp(rim(c, r), -3, 9)); a[k + 1] = h(roadAway(c, r)); a[k + 2] = h(rib(c, r)); a[k + 3] = h(fbm(c * 1.6, r * 1.6)); }
  const t = painted(new THREE.DataTexture(a, TW, TH, THREE.RGBAFormat, THREE.HalfFloatType)); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return { value: t };
}
const LOOKUP = /* glsl */ `uniform sampler2D uMa; vec2 cellOf(vec2 w){ return w + vec2(8.0, 4.5); } vec4 atlas(vec2 c){ return texture2D(uMa, vec2((c.x - (${n2(C0)})) / ${n2(CW)}, (c.y - (${n2(R0)})) / ${n2(RH)})); }`;

/** What lies on the leaf round each place, by its place in `REGIONS`: cut grass, dew, broken pots, honey, a rug, dark earth, seed packets, dandelion lawn, wet slate, petals, moss. */
const PAPERS = /* glsl */ `
vec3 leafy(vec2 p, vec4 a){ float n = a.a, cell = vn(p * 7.0) * 0.6 + vn(p * 15.0 + 4.0) * 0.4; vec3 c = mix(vec3(0.10, 0.36, 0.07), vec3(0.40, 0.66, 0.10), smoothstep(0.25, 0.75, n)); c = mix(c, vec3(0.62, 0.80, 0.18), 0.45 * smoothstep(0.35, 0.0, a.b)); c *= 0.86 + 0.26 * smoothstep(0.35, 0.62, cell);
  float net = abs(vn(p * 3.6 + 9.0) - 0.5); c = mix(c, vec3(0.66, 0.84, 0.28), 0.38 * smoothstep(0.035, 0.012, net)); float side = smoothstep(0.075, 0.045, a.b) * smoothstep(0.05, 0.25, abs(p.y - 5.0)); c = mix(c, vec3(0.80, 0.93, 0.42), side); c *= 1.0 - 0.30 * smoothstep(0.075, 0.14, a.b) * smoothstep(0.26, 0.14, a.b);
  c = mix(c, vec3(0.86, 0.95, 0.52), smoothstep(0.17, 0.13, abs(p.y - 5.0 ) + p.x * 0.004)); return c; }
vec3 paper(int i, vec2 p, vec4 a){
  if (i == 0) { float s = sin((p.x * 0.8 + p.y * 0.5) * 9.0); vec3 c = mix(vec3(0.30, 0.62, 0.10), vec3(0.62, 0.86, 0.20), 0.5 + 0.5 * smoothstep(-0.2, 0.2, s)); return c * (0.85 + 0.3 * vn(vec2(p.x * 30.0, p.y * 9.0))); }
  if (i == 1) { vec2 g = p * 2.1, id = floor(g), f = fract(g) - 0.5; float h = h21(id); f -= (vec2(h21(id + 3.0), h21(id + 8.0)) - 0.5) * 0.4; float r = 0.14 + 0.2 * h, d = length(f); vec3 c = mix(vec3(0.06, 0.44, 0.42), vec3(0.16, 0.66, 0.56), a.a); c = mix(c, vec3(0.45, 0.93, 0.86), smoothstep(r, r - 0.03, d) * 0.7); return mix(c, vec3(1.0), smoothstep(0.05, 0.02, length(f - vec2(-r, r) * -0.35 * vec2(1.0, 1.0))) * step(0.3, h) * 0.8); }
  if (i == 2) { vec2 q = p * 2.4, k = floor(q), f = fract(q); float d1 = 9.0, d2 = 9.0; vec2 w = vec2(0.0); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(float(x), float(y)); vec2 s = o + vec2(h21(k + o), h21(k + o + 31.0)) - f; float d = dot(s, s); if (d < d1) { d2 = d1; d1 = d; w = k + o; } else if (d < d2) d2 = d; } vec3 c = mix(vec3(0.62, 0.21, 0.09), vec3(0.93, 0.46, 0.24), h21(w + 7.0)); return mix(vec3(0.22, 0.13, 0.07), c, smoothstep(0.02, 0.09, sqrt(d2) - sqrt(d1))); }
  if (i == 3) { vec2 q = p * 2.6; q.x += 0.5 * mod(floor(q.y), 2.0); vec2 f = fract(q) - 0.5, id = floor(q); float d = max(abs(f.x) * 1.15, abs(f.y) * 0.75 + abs(f.x) * 0.55), h = h21(id); vec3 c = mix(vec3(0.95, 0.50, 0.05), vec3(1.0, 0.74, 0.16), h); return mix(c, vec3(0.62, 0.28, 0.04), smoothstep(0.38, 0.44, d)); }
  if (i == 4) { float s = fract(p.y * 1.7), z = abs(fract(p.x * 2.2) - 0.5); vec3 c = s < 0.3 ? vec3(0.13, 0.27, 0.66) : s < 0.42 ? vec3(0.95, 0.87, 0.66) : s < 0.8 ? vec3(0.80, 0.18, 0.10) : vec3(0.93, 0.66, 0.18); return c * (0.86 + 0.2 * step(0.25, z)) * (0.9 + 0.2 * vn(p * 40.0)); }
  if (i == 5) { vec3 c = mix(vec3(0.16, 0.075, 0.06), vec3(0.40, 0.21, 0.12), a.a); c = mix(c, vec3(0.62, 0.36, 0.18), 0.6 * smoothstep(0.62, 0.70, vn(p * 5.0))); return mix(c, vec3(0.80, 0.70, 0.58), step(0.90, h21(floor(p * 6.0))) * smoothstep(0.4, 0.3, length(fract(p * 6.0) - 0.5))); }
  if (i == 6) { vec2 q = p * vec2(1.5, 1.1) + p.yx * vec2(0.2, -0.3), id = floor(q), f = fract(q); float h = h21(id), e = min(min(f.x, f.y), min(1.0 - f.x, 1.0 - f.y)); vec3 c = h < 0.33 ? vec3(0.93, 0.82, 0.55) : h < 0.66 ? vec3(0.86, 0.30, 0.18) : vec3(0.18, 0.40, 0.72); c = mix(c, vec3(0.98, 0.94, 0.80), smoothstep(0.62, 0.64, f.y)); return c * (0.6 + 0.4 * smoothstep(0.0, 0.05, e)); }
  if (i == 7) { vec3 c = mix(vec3(0.34, 0.62, 0.14), vec3(0.72, 0.84, 0.24), a.a); vec2 g = p * 3.6, id = floor(g), f = fract(g) - 0.5; float h = h21(id + 2.0); f -= (vec2(h21(id + 3.0), h21(id + 8.0)) - 0.5) * 0.4; return mix(c, vec3(1.0, 0.82, 0.08), step(0.45, h) * smoothstep(0.02, -0.02, length(f) - 0.17 - 0.04 * cos(atan(f.y, f.x) * 9.0))); }
  if (i == 8) { vec2 q = p * vec2(1.9, 2.6); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 f = fract(q); float h = h21(floor(q)), e = min(min(f.x, 1.0 - f.x) * 0.8, min(f.y, 1.0 - f.y)); vec3 c = mix(vec3(0.20, 0.34, 0.48), vec3(0.42, 0.62, 0.72), h); return c * (0.55 + 0.5 * smoothstep(0.0, 0.10, e)); }
  if (i == 9) { vec3 c = mix(vec3(0.62, 0.10, 0.36), vec3(0.93, 0.36, 0.56), a.a); vec2 g = p * 3.2, id = floor(g), f = fract(g) - 0.5; float an = h21(id) * 6.3; f = mat2(cos(an), sin(an), -sin(an), cos(an)) * f; float d = length(f * vec2(1.0, 1.9)); return mix(c, mix(vec3(1.0, 0.70, 0.76), vec3(0.72, 0.36, 0.86), h21(id + 4.0)), smoothstep(0.38, 0.34, d) * 0.85) * (0.9 + 0.15 * f.x); }
  float n = vn(p * 4.0); vec3 c = mix(vec3(0.24, 0.40, 0.10), vec3(0.58, 0.66, 0.18), n); return mix(c, vec3(0.95, 0.90, 0.80), step(0.94, h21(floor(p * 8.0))) * smoothstep(0.35, 0.25, length(fract(p * 8.0) - 0.5)));
}`;

function leafMat(map: { value: THREE.Texture }) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.62 }), N = REGIONS.length;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, B, { uMa: map });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMW = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vMW; ${HEADER} ${LOOKUP} ${NOISE} ${PAPERS}
        const vec4 RG[${N}] = vec4[${N}](${REGIONS.map(g => `vec4(${n2(g.c)}, ${n2(g.r)}, ${n2(g.k)}, ${st(g.id)}.0)`).join(', ')}); const vec2 ST[${N}] = vec2[${N}](${REGIONS.map(g => `vec2(${FOUR.node(g.id).x}.0, ${FOUR.node(g.id).y}.0)`).join(', ')});
        float woken(int i, vec2 p, float n){ float s = uS[int(RG[i].w)], l = 0.42 * min(s, 1.0); if (s > 1.0) l += 0.58 * smoothstep(0.0, 0.5, (s - 1.0) * 7.0 - distance(p, ST[i]) + n * 0.8); return l; }
        float gDay, gFront, gWet;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec2 p = cellOf(vMW.xz); vec4 a = atlas(p); if (a.r < 0.0) discard; vec2 q = p + (vec2(vn(p * 2.3), vn(p * 2.3 + 19.0)) - 0.5) * 0.9 + (vec2(vn(p * 7.0), vn(p * 7.0 + 19.0)) - 0.5) * 0.14; int i = 0, j = 0; float d1 = 99.0, d2 = 99.0; for (int k = 0; k < ${N}; k++) { float d = distance(q, RG[k].xy) - RG[k].z; if (d < d1) { d2 = d1; j = i; d1 = d; i = k; } else if (d < d2) { d2 = d; j = k; } }
          vec3 leaf = leafy(p, a), c = leaf; if (d1 < 0.06) c = mix(leaf * (1.0 - 0.45 * exp(-max(d1, 0.0) * 14.0)), paper(i, p, a), smoothstep(0.012, -0.012, d1)); else c *= 1.0 - 0.30 * exp(-(d1 - 0.06) * 9.0); c += vec3(0.10, 0.11, 0.05) * smoothstep(-0.07, -0.03, d1) * smoothstep(0.012, -0.012, d1);
          float near = smoothstep(1.6, -0.2, d1), aw = max(0.10, woken(i, p, a.a) * near), hero = 0.62 * smoothstep(uHero.w, uHero.w * 0.55, distance(vMW.xz, uHero.xz) + (a.a - 0.5) * 0.35), day = dawnAt(vMW.xz); if (d2 < 1.6) aw = max(aw, woken(j, p, a.a) * smoothstep(1.6, -0.2, d2)); gFront = day * (1.0 - day); gDay = day; aw = mix(max(aw, hero), 1.0, day); gWet = d1;
          // the edge of the leaf is thin, and the light comes through it
          c = mix(c, vec3(0.88, 0.92, 0.36), 0.55 * smoothstep(0.42, 0.05, a.r)); c = mix(c, vec3(0.74, 0.30, 0.16), 0.75 * smoothstep(0.13, 0.03, a.r));
          c = mix(asleep(c), c, aw); c *= 1.0 - 0.20 * smoothstep(0.42, 0.16, a.g); diffuseColor.rgb = c; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = gWet > 0.0 ? 0.42 : 0.8;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec3 wn = inverseTransformDirection(normal, viewMatrix); totalEmissiveRadiance += diffuseColor.rgb * (lampLight(vMW, wn) + 0.06 + gFront * vec3(1.5, 1.25, 0.35) + gDay * vec3(0.05, 0.045, 0.0)); }`);
  };
  return m;
}
/** The blade of the leaf, cut fine enough for its ribs. */
function blade(map: { value: THREE.Texture }) {
  const S = 0.125, nx = Math.ceil(19 / S), nz = Math.ceil(12.4 / S), p: number[] = [], ix: number[] = [], on: boolean[] = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const c = -1.3 + i * S, r = -1.5 + j * S; p.push(X(c), land(c, r), Z(r)); on.push(rim(c, r) > -0.14); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; if (on[a] || on[b] || on[c] || on[d]) ix.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const o = new THREE.Mesh(g, leafMat(map)); o.receiveShadow = true; return o;
}
/** Points along the edge, west to east along the north and back along the south. */
function edge(n: number) { const out: [number, number][] = [], find = (c: number, s: number) => { let lo = 0, hi = 7; for (let k = 0; k < 16; k++) { const m = (lo + hi) / 2; if (rim(c, MID + s * m) > 0) lo = m; else hi = m; } return lo; }; for (const s of [-1, 1]) for (let i = 0; i <= n; i++) { const u = s < 0 ? i / n : 1 - i / n, c = -0.94 + 18.27 * (0.5 - 0.5 * Math.cos(u * Math.PI)); out.push([c, MID + s * find(c, s)]); } return out; }
/** Its thick, drooping hem, and the stalk it hangs on. */
function hem(t: Kit) {
  const P = edge(110), a = C(0), under = C(0x2f5a2a), red = C(0xb0502c); t.free(); let last = 0; const near = (c: number, r: number) => { let b = 0, d = 99; REGIONS.forEach((g, i) => { const q = Math.hypot(c - g.c, r - g.r) - g.k; if (q < d) { d = q; b = i; } }); return REGIONS[b].id; };
  for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], s = Math.sign(p[1] - MID) || Math.sign(q[1] - MID) || 1; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 2.5) continue; t.slot = st(near(p[0], p[1])); const y = (k: [number, number]) => land(k[0], k[1]), row = (k: [number, number]) => [V(X(k[0]), y(k) + 0.012, Z(k[1])), V(X(k[0]), y(k) - 0.02, Z(k[1] + 0.05 * s)), V(X(k[0]), y(k) - 0.10, Z(k[1] + 0.02 * s)), V(X(lerp(k[0], 8, 0.05)), Math.min(y(k) - 0.3, POND), Z(lerp(k[1], MID, 0.12)))], A = row(p), D = row(q);
    for (let k = 0; k < 3; k++) { a.copy(k === 0 ? red : k === 1 ? C(0x8a5a2c) : under); tri(t, A[k], A[k + 1], D[k], a, [0, 0, 0], 0.2); tri(t, D[k], A[k + 1], D[k + 1], a, [0, 0, 0], 0.2); } last = i; } void last;
  t.slot = st('1'); limb(t, [V(X(3), base(5) - 0.05, Z(5)), V(X(0.6), base(5) - 0.05, Z(5)), V(X(-0.9), base(5) - 0.02, Z(5)), V(X(-2.4), 0.0, Z(5.3)), V(X(-4.2), -0.4, Z(6)), V(X(-6), -0.9, Z(7.3))], 0.12, 0.30, 26, 8, (x, _y, z, o) => { o.set(0xc4dc62).lerp(C(0xb8543a), clamp((-x - 7.6) * 0.3 + 0.2 * Math.sin(z * 9), 0, 0.8)); }, 0);
}

/** The pond: deep and green in the shade of his hat, gold once he has lifted it. */
function pond(map: { value: THREE.Texture }) {
  const g = new THREE.PlaneGeometry(74, 52).rotateX(-Math.PI / 2).translate(0, POND, -4), m = new THREE.ShaderMaterial({ uniforms: { ...B, uMa: map }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `varying vec3 vP; ${HEADER} ${LOOKUP} ${NOISE}
      float drop(vec2 p, float s){ vec2 g = p * s, id = floor(g); float h = h21(id), t = fract(uTime * (0.10 + 0.08 * h) + h * 7.0), d = length(fract(g) - 0.5 - (vec2(h21(id + 3.0), h21(id + 8.0)) - 0.5) * 0.3); return smoothstep(0.035, 0.0, abs(d - t * 0.36)) * (1.0 - t) * step(0.72, h); }
      void main(){ vec2 p = cellOf(vP.xz); vec4 a = atlas(clamp(p, vec2(${n2(C0 + 0.1)}, ${n2(R0 + 0.1)}), vec2(${n2(C0 + CW - 0.1)}, ${n2(R0 + RH - 0.1)}))); vec4 sh = atlas(clamp(p + vec2(0.45, -0.95), vec2(${n2(C0 + 0.1)}, ${n2(R0 + 0.1)}), vec2(${n2(C0 + CW - 0.1)}, ${n2(R0 + RH - 0.1)}))); float day = dawnAt(vP.xz);
        vec2 w = vP.xz + vec2(0.0, uTime * 0.05); float rip = vn(w * vec2(1.1, 2.7) + uTime * 0.10) * 0.6 + vn(w * vec2(2.6, 6.5) - uTime * 0.16) * 0.4, far = clamp((vP.z + 14.0) / 22.0, 0.0, 1.0);
        // the sky in it, and the dark stems of everything that stands round the pond
        vec3 deep = mix(vec3(0.012, 0.105, 0.115), vec3(0.01, 0.22, 0.22), day), sky = mix(mix(vec3(0.16, 0.42, 0.34), vec3(0.07, 0.27, 0.29), far), mix(vec3(0.95, 0.70, 0.20), vec3(0.14, 0.50, 0.42), far), day); float bands = smoothstep(0.40, 0.66, rip + 0.10 * (1.0 - far));
        vec3 c = mix(deep, sky, 0.24 + 0.62 * bands); float x = vP.x + 0.35 * (rip - 0.5) * 3.0, stem = smoothstep(0.30, 0.18, abs(fract(x * 0.36 + 0.13 * sin(floor(x * 0.36) * 7.0)) - 0.5) * 2.0 + 0.55 - 0.3 * h21(vec2(floor(x * 0.36), 3.0))); c = mix(c, deep * 1.1, stem * 0.55 * smoothstep(-2.0, -9.0, vP.z));
        // what the leaf keeps the light from, and the bright line where the water climbs its edge
        c *= 1.0 - 0.62 * smoothstep(-0.35, 0.55, sh.r) * step(-2.9, sh.r); float e = -a.r; c = mix(c, mix(vec3(0.45, 0.80, 0.66), vec3(1.0, 0.97, 0.70), day), 0.5 * smoothstep(0.26, 0.14, e + 0.10 * (rip - 0.5)) * smoothstep(-0.02, 0.10, e)); c *= 1.0 - 0.72 * smoothstep(-0.06, 0.16, a.r); c += sky * 0.35 * smoothstep(0.03, 0.0, abs(e - 0.55 - 0.12 * sin(uTime * 0.5 + p.x)) - 0.01) * step(-2.0, a.r);
        c += sky * (drop(vP.xz, 0.55) + 0.7 * drop(vP.xz + 7.7, 0.83)) * 1.3; vec2 g = vP.xz * vec2(2.2, 5.0), id = floor(g); float gl = step(0.93, h21(id)) * smoothstep(0.42, 0.1, length((fract(g) - 0.5) * vec2(1.0, 1.0))) * pow(0.5 + 0.5 * sin(uTime * 2.0 + h21(id + 4.0) * 40.0), 3.0); c += mix(vec3(0.3, 0.6, 0.5), vec3(1.4, 1.2, 0.6), day) * gl * 0.8;
        c += sky * lampLight(vP, vec3(0.0, 1.0, 0.0)) * 0.7; c = mix(c, mix(vec3(0.20, 0.42, 0.33), vec3(0.95, 0.80, 0.34), day), smoothstep(-8.0, -20.0, vP.z) * 0.85); gl_FragColor = vec4(c, 1.0); ${TAIL} }` }), o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -90; return o;
}

/** Blades of grass, broad and folded, as seen from up here. */
export function tuft(t: Kit, x: number, y: number, z: number, n: number, h: number, w: number, cols: [number, number], R: () => number, spread = 0.3) {
  for (let i = 0; i < n; i++) { const a = R() * 6.283, d = R() * spread, l = h * (0.6 + 0.5 * R()), bx = x + Math.cos(a) * d, bz = z + Math.sin(a) * d * 0.7, lean = l * (0.12 + 0.4 * R()), an = a + (R() - 0.5); sheet(t, 6, 2, (u, v) => { const s = v * 2 - 1, k = w * Math.min(1, 0.55 + u * 2) * Math.pow(1 - u, 0.6), f = Math.abs(s) * k * 0.3; return [bx + Math.cos(an) * lean * u * u + s * k * 0.5, y + l * (u - 0.22 * u * u * u) , bz + Math.sin(an) * lean * u * u + f]; }, (u, v, o) => { o.set(cols[0]).lerp(C(cols[1]), Math.pow(u, 0.7)); if (v === 0.5) o.lerp(C(0xf0f7b0), 0.3); }, u => 0.03 * u * u); }
}
const feet = Object.values(FOOT), free = (c: number, r: number, h: number, w = 0.3, off = 0.9) => rim(c, r) > 0.35 && roadAway(c, r) > w + 0.14 && [0.3, 0.6, 0.85].every(k => roadAway(c - w * 0.5, r - h * k) > 0.24 && roadAway(c + w * 0.5, r - h * k) > 0.24) && feet.every(p => Math.hypot(p[0] - c, (p[1] - r) * 1.1) > off) && FOUR.nodes.every(n => Math.hypot(n.x - c, n.y + 0.5 - r) > 0.7);
const GREEN: [number, number][] = [[0x2e7b2c, 0xb8dd4a], [0x3f8a30, 0xd9ea5a], [0x267048, 0x8fd060]];
function plants(t: Kit, glass: Kit) {
  const R = rng(44), used: number[][] = [], put = (n: number, gap: number, h: number, w: number, f: (c: number, r: number, k: number) => void) => { for (let i = 0, k = 0; i < n * 40 && k < n; i++) { const c = -0.5 + R() * 17.4, r = -0.6 + R() * 10.6; if (!free(c, r, h, w) || used.some(u => Math.hypot(u[0] - c, u[1] - r) < gap)) continue; used.push([c, r]); let b = 0, d = 99; REGIONS.forEach((g, j) => { const q = Math.hypot(c - g.c, r - g.r) - g.k; if (q < d) { d = q; b = j; } }); t.slot = glass.slot = st(REGIONS[b].id); t.glowSlot = SLOT.lit + FOUR.indexOf(REGIONS[b].id); f(c, r, k++); } };
  // Dew that lies on the leaf: round, bright, and big enough to bathe in.
  put(26, 0.5, 0.2, 0.16, (c, r) => { const s = 0.09 + R() * R() * 0.2; glass.at(c, r); glass.add(new THREE.SphereGeometry(s, 14, 9).scale(1, 0.62, 1), 0xd8fff4, mat(0, s * 0.45, 0)); t.at(c, r); t.lit(0.9, () => ball(t, 0xffffff, s * 0.13, -s * 0.38, s * 0.86, s * 0.34, 0.6, 0)); });
  put(30, 0.6, 0.6, 0.2, (c, r, k) => { t.at(c, r); tuft(t, 0, -0.03, 0, 7, 0.5 + 0.35 * R(), 0.11, GREEN[k % 3], R, 0.13); });
  put(20, 0.55, 0.5, 0.18, (c, r, k) => { t.at(c, r, 0.8 + R() * 0.5, R() * 6); daisy(t, 0, 0.34 + R() * 0.2, 0, 0.15, [0xffffff, 0xf0442c, 0x3f64d8, 0xffc93a, 0xffffff][k % 5]); });
}
/** A flower on a stem, its face turned up. */
export function daisy(t: Kit, x: number, y: number, z: number, r: number, c: number, n = 11, heart = 0xffc02a) {
  limb(t, [V(x + 0.02, -0.03, z), V(x - 0.03, y * 0.5, z), V(x, y, z)], 0.018, 0.013, 4, 4, 0x6f9f3c, 0.01); const a = C(c), b = C(c).lerp(C(0xffffff), 0.35);
  for (let i = 0; i < n; i++) { const q = (i / n) * 6.283, ca = Math.cos(q), sa = Math.sin(q), w = r * 2.5 / n, P = (u: number, v: number) => V(x + ca * u - sa * v, y + 0.25 * u + 0.02, z + sa * u + ca * v), m = P(r * 0.6, 0); tri(t, P(r * 0.2, 0), P(r * 0.65, w), m, a, [0, 0.01, 0.01]); tri(t, P(r * 0.2, 0), m, P(r * 0.65, -w), b, [0, 0.01, 0.01]); tri(t, m, P(r * 0.65, w), P(r, 0), b, [0.01, 0.01, 0.01]); tri(t, m, P(r, 0), P(r * 0.65, -w), a, [0.01, 0.01, 0.01]); }
  ball(t, heart, r * 0.27, x, y + 0.045, z, 0.6, 1);
}
/** What floats on the pond and stands round it. */
function water(low: Kit) {
  const R = rng(91); low.free(); low.slot = SLOT.awake; low.glowSlot = SLOT.one; const lily = (c: number, r: number, s: number, bloom: number) => { low.free(); low.slot = st(c < 8 ? (r < 4 ? 'A' : '2') : r < 4 ? 'M' : 'B'); const x = X(c), z = Z(r), y = POND + 0.015; for (let k = 0; k < 26; k++) { const a0 = 0.35 + (k / 26) * 5.75, a1 = 0.35 + ((k + 1) / 26) * 5.75, q = C(k % 2 ? 0x5fa63a : 0x7ec04a), P = (a: number, d: number, h: number) => V(x + Math.cos(a) * d * s, y + h, z + Math.sin(a) * d * s); tri(low, V(x, y, z), P(a0, 0.92, 0.01), P(a1, 0.92, 0.01), q, [0, 0, 0], 1); const e = C(0xc86a3a); tri(low, P(a0, 0.92, 0.01), P(a0, 1, 0.05), P(a1, 0.92, 0.01), e, [0, 0, 0], 1); tri(low, P(a1, 0.92, 0.01), P(a0, 1, 0.05), P(a1, 1, 0.05), e, [0, 0, 0], 1); }
    if (bloom) for (let j = 0; j < 3; j++) for (let k = 0; k < 9; k++) { const a = (k + j * 0.5) * 0.698, d = s * (0.42 - j * 0.11), h = s * (0.16 + j * 0.13), n = V(x + Math.cos(a) * d, y + h, z + Math.sin(a) * d), l = 0.10 * s, q = C(bloom).lerp(C(0xffffff), 0.35 + 0.3 * j); tri(low, V(x, y + 0.03, z), V(x + Math.cos(a) * d * 0.6 - Math.sin(a) * l, y + h * 0.55, z + Math.sin(a) * d * 0.6 + Math.cos(a) * l), n, q); tri(low, V(x, y + 0.03, z), n, V(x + Math.cos(a) * d * 0.6 + Math.sin(a) * l, y + h * 0.55, z + Math.sin(a) * d * 0.6 - Math.cos(a) * l), q.clone().multiplyScalar(0.88)); } if (bloom) low.lit(0.9, () => ball(low, 0xffd24a, 0.09 * s, x, y + 0.2 * s, z, 1, 1)); };
  for (const [c, r, s, b] of [[-1.6, 8.6, 0.9, 0xf07aa8], [0.3, 9.9, 0.7, 0], [1.4, 10.9, 0.95, 0xfff2f6], [15.9, 9.4, 0.95, 0xfff2f6], [17.6, 8.2, 0.7, 0], [17.4, 0.4, 0.8, 0xf07aa8], [-1.4, 1.0, 0.85, 0], [-0.2, -0.1, 0.6, 0xf07aa8], [14.4, 10.7, 0.6, 0], [18.6, 6.4, 0.6, 0]] as const) lily(c, r, s, b);
  // Reeds and rushes behind, on both sides of him.
  for (let i = 0; i < 46; i++) { const e = i % 2 ? 1 : -1, x = e * (6.2 + R() * 7.5), z = -8.2 - R() * 4.5; low.slot = SLOT.awake; tuft(low, x, POND - 0.1, z, 3, 3.6 + R() * 2.4, 0.30, GREEN[i % 3], R, 0.6); if (i % 3 === 0) { const h = 3.2 + R() * 1.6; limb(low, [V(x, POND, z), V(x + 0.1, h * 0.6, z), V(x + 0.2, h, z)], 0.05, 0.035, 5, 5, 0x7f9a3c, 0.02); low.add(new THREE.CapsuleGeometry(0.13, 0.62, 3, 8), 0x7a4222, mat(x + 0.19, h * 0.94, z)); } }
}
export function buildLand(t: Kit, low: Kit, glass: Kit, group: THREE.Group) { const map = measure(); group.add(pond(map), blade(map)); hem(low); plants(t, glass); water(low); void turn; void smoothstep; }
