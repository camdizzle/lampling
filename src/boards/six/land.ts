/** The island under snow, the frozen lake round it, what falls from the sky and what stands between the places. */
import * as THREE from 'three';
import { rng } from '../../art';
import { sheet as painted } from '../../board/space';
import { card, fixed, inst } from '../../map-kit';
import { B, C, FOOT, HEADER, Kit, LAKE, NOISE, REGIONS, SLOT, SPACE, TAIL, V, X, Z, ball, box, clamp, fbm, land, limb, mat, rim, roadAway, rod, st, whose } from './kit';
import { SIX } from './web';

const n2 = (v: number) => v.toFixed(3), C0 = -4, CW = 25, R0 = -4, RH = 17, TW = 500, TH = 340;
/** Measured once, read by the shaders of the land and of the lake: how far inside the shore, how near a road, how steep, and a noise. */
function measure() {
  const a = new Uint16Array(TW * TH * 4), h = THREE.DataUtils.toHalfFloat; for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) { const c = C0 + ((i + 0.5) / TW) * CW, r = R0 + ((j + 0.5) / TH) * RH, k = (j * TW + i) * 4; a[k] = h(clamp(rim(c, r), -3, 9)); a[k + 1] = h(roadAway(c, r)); a[k + 2] = h(fbm(c * 0.45 + 3, r * 0.45)); a[k + 3] = h(fbm(c * 1.6, r * 1.6)); }
  const t = painted(new THREE.DataTexture(a, TW, TH, THREE.RGBAFormat, THREE.HalfFloatType)); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return { value: t };
}
const LOOKUP = /* glsl */ `uniform sampler2D uMa; vec2 cellOf(vec2 w){ return w + vec2(8.0, 5.0); } vec4 atlas(vec2 c){ return texture2D(uMa, clamp(vec2((c.x - (${n2(C0)})) / ${n2(CW)}, (c.y - (${n2(R0)})) / ${n2(RH)}), 0.003, 0.997)); }`;
/** What lies round each place, by its place in `REGIONS`: ice with skaters' loops, drifting snow, window panes, bricks, a kitchen floor, the stripes of a tent, dug earth, thin ice, sledge tracks, a floor of two colours, shelves, grass, blue water, cracked ice with sparks in it, plates, planks. */
const PAPERS = /* glsl */ `
float cracks(vec2 p){ vec2 k = floor(p), f = fract(p); float d1 = 9.0, d2 = 9.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(float(x), float(y)), s = o + vec2(h21(k + o), h21(k + o + 31.0)) - f; float d = dot(s, s); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; } return sqrt(d2) - sqrt(d1); }
vec3 snowC(vec2 p, vec4 a){ vec3 c = mix(vec3(0.66, 0.77, 0.98), vec3(0.97, 0.98, 1.0), smoothstep(0.24, 0.62, a.a * 0.6 + a.b * 0.5)); float w = sin((p.y + 0.35 * sin(p.x * 0.9) + 0.6 * a.a) * 7.0); c *= 0.965 + 0.045 * w; return c + 0.35 * step(0.985, h21(floor(p * 34.0))) * (0.5 + 0.5 * sin(uTime * 1.7 + 40.0 * h21(floor(p * 34.0) + 5.0))); }
vec3 springC(vec2 p, vec4 a){ vec3 c = mix(vec3(0.20, 0.46, 0.12), vec3(0.58, 0.76, 0.22), smoothstep(0.25, 0.7, a.a)); c *= 0.88 + 0.2 * vn(vec2(p.x * 26.0, p.y * 9.0)); vec2 g = p * 3.4, id = floor(g), f = fract(g) - 0.5; float h = h21(id + 2.0); f -= (vec2(h21(id + 3.0), h21(id + 8.0)) - 0.5) * 0.4; float d = length(f), an = atan(f.y, f.x); vec3 fl = h > 0.86 ? vec3(1.0, 0.98, 0.95) : h > 0.74 ? vec3(0.72, 0.52, 0.95) : vec3(1.0, 0.80, 0.16); return mix(c, mix(fl, vec3(1.0, 0.72, 0.1), smoothstep(0.07, 0.05, d)), step(0.6, h) * smoothstep(0.02, -0.02, d - 0.16 - 0.04 * cos(an * 5.0))); }
vec3 paper(int i, vec2 p, vec2 at, vec4 a){ vec2 q = p - at; float d = length(q);
  if (i == 0) { vec3 c = mix(vec3(0.42, 0.74, 0.92), vec3(0.78, 0.94, 1.0), a.a); for (int k = 0; k < 4; k++) { float f = float(k) * 1.7; c = mix(c, vec3(1.0), 0.75 * smoothstep(0.022, 0.006, abs(length(q - 0.42 * vec2(cos(f), sin(f))) - 0.36))); } return c; }
  if (i == 1) { float an = atan(q.y, q.x), s = sin(an * 2.0 + d * 9.0); return mix(vec3(0.62, 0.66, 0.96), vec3(0.98, 0.95, 1.0), 0.5 + 0.5 * smoothstep(-0.5, 0.5, s)); }
  if (i == 2) { vec2 g = p * 2.1, f = abs(fract(g) - 0.5); float e = max(f.x, f.y), h = h21(floor(g)); vec3 c = mix(vec3(0.22, 0.52, 0.80), vec3(0.62, 0.88, 0.98), h); c = mix(c, vec3(1.0), 0.35 * smoothstep(0.1, 0.0, abs(fract((g.x + g.y) * 0.5) - 0.5) - 0.08)); return mix(c, vec3(1.0, 0.96, 0.88), smoothstep(0.41, 0.43, e)); }
  if (i == 3) { vec2 g = p * vec2(2.4, 4.4); g.x += 0.5 * mod(floor(g.y), 2.0); vec2 f = fract(g); float h = h21(floor(g)), e = min(min(f.x, 1.0 - f.x) * 1.8, min(f.y, 1.0 - f.y)); return mix(vec3(0.66, 0.78, 0.92), mix(vec3(0.20, 0.27, 0.46), vec3(0.38, 0.47, 0.68), h), smoothstep(0.05, 0.12, e)); }
  if (i == 4) { vec2 f = step(0.5, fract(p * 2.4)); return mix(vec3(1.0, 0.92, 0.80), vec3(0.82, 0.20, 0.15), 0.5 * (f.x + f.y)); }
  if (i == 5) { float an = atan(q.y, q.x); vec3 c = sin(an * 9.0) > 0.0 ? vec3(0.86, 0.22, 0.18) : vec3(1.0, 0.94, 0.84); return mix(c, vec3(0.98, 0.74, 0.22), smoothstep(0.03, 0.0, abs(d - 0.95)) + smoothstep(0.22, 0.2, d)); }
  if (i == 6) { float n = vn(p * 3.2); vec3 c = mix(vec3(0.34, 0.24, 0.30), vec3(0.58, 0.42, 0.42), a.a); c = mix(c, vec3(0.95, 0.97, 1.0), smoothstep(0.48, 0.54, n)); return c; }
  if (i == 7) { float k = cracks(p * 1.7); vec3 c = mix(vec3(0.05, 0.28, 0.46), vec3(0.16, 0.55, 0.70), a.a); return mix(c, vec3(0.86, 0.97, 1.0), smoothstep(0.05, 0.015, k)); }
  if (i == 8) { float x = q.x + 0.18 * sin(q.y * 2.6), t = abs(fract(x * 2.2) - 0.5); vec3 c = mix(vec3(0.80, 0.88, 1.0), vec3(1.0), a.a); return mix(c, vec3(0.44, 0.58, 0.88), smoothstep(0.10, 0.05, abs(t - 0.28))); }
  if (i == 9) { vec2 g = floor(p * 2.3); float k = mod(g.x + g.y, 2.0); return mix(vec3(0.20, 0.19, 0.42), vec3(0.74, 0.76, 0.94), k) * (0.92 + 0.1 * vn(p * 12.0)); }
  if (i == 10) { vec2 g = p * 2.6; g.x += 0.5 * mod(floor(g.y), 2.0); vec2 f = fract(g) - 0.5; float r = length(f); vec3 c = vec3(0.22, 0.48, 0.52); c = mix(c, vec3(0.90, 0.97, 1.0), smoothstep(0.36, 0.33, r)); return mix(c, vec3(0.93, 0.70, 0.26), smoothstep(0.14, 0.11, r)); }
  if (i == 11) return mix(springC(p, a), vec3(0.95, 0.97, 1.0), smoothstep(0.60, 0.66, vn(p * 1.9 + 3.0)));
  if (i == 12) { float w = vn(p * vec2(2.0, 4.5) + uTime * 0.12) * 0.6 + vn(p * vec2(4.6, 9.0) - uTime * 0.18) * 0.4; vec3 c = mix(vec3(0.02, 0.34, 0.60), vec3(0.10, 0.70, 0.82), w); return mix(c, vec3(0.80, 1.0, 1.0), smoothstep(0.64, 0.70, w)); }
  if (i == 13) { float k = cracks(p * 1.25 + 9.0); vec3 c = mix(vec3(0.50, 0.68, 0.94), vec3(0.86, 0.93, 1.0), a.a); c = mix(c, vec3(1.0), smoothstep(0.05, 0.015, k)); vec2 g = p * 2.6, f = fract(g) - 0.5; return mix(c, vec3(1.0, 0.74, 0.28), step(0.68, h21(floor(g))) * smoothstep(0.13, 0.09, abs(f.x) + abs(f.y))); }
  if (i == 14) { vec2 g = p * 1.7, f = fract(g), e2 = min(f, 1.0 - f); float e = min(e2.x, e2.y), h = h21(floor(g)); vec3 c = mix(vec3(0.24, 0.40, 0.56), vec3(0.46, 0.64, 0.78), h); c = mix(c, vec3(0.13, 0.20, 0.32), smoothstep(0.035, 0.015, e)); return mix(c, vec3(0.95, 0.76, 0.30), smoothstep(0.05, 0.03, length(e2 - 0.13))); }
  float y = fract(p.y * 3.4), pl = floor(p.y * 3.4); vec3 c = mix(vec3(0.62, 0.30, 0.18), vec3(0.88, 0.56, 0.32), h21(vec2(pl, floor(p.x * 0.8 + pl * 0.4)))); c *= 0.88 + 0.2 * vn(vec2(p.x * 5.0, p.y * 40.0)); return mix(c, vec3(0.32, 0.13, 0.13), smoothstep(0.08, 0.03, min(y, 1.0 - y)));
}`;
function snowMat(map: { value: THREE.Texture }) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.86 }), N = REGIONS.length;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, B, { uMa: map });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMW = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vMW; ${HEADER} ${LOOKUP} ${NOISE} ${PAPERS}
        const vec4 RG[${N}] = vec4[${N}](${REGIONS.map(g => `vec4(${n2(g.c)}, ${n2(g.r)}, ${n2(g.k)}, ${st(g.id)}.0)`).join(', ')}); const vec2 ST[${N}] = vec2[${N}](${REGIONS.map(g => `vec2(${SIX.node(g.id).x}.0, ${SIX.node(g.id).y}.0)`).join(', ')});
        float woken(int i, vec2 p, float n){ float s = uS[int(RG[i].w)], l = 0.42 * min(s, 1.0); if (s > 1.0) l += 0.58 * smoothstep(0.0, 0.5, (s - 1.0) * 7.0 - distance(p, ST[i]) + n * 0.8); return l; }
        float gDay, gFront, gIce;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec2 p = cellOf(vMW.xz); vec4 a = atlas(p); vec2 q = p + (vec2(vn(p * 2.3), vn(p * 2.3 + 19.0)) - 0.5) * 0.55 + (vec2(vn(p * 7.0), vn(p * 7.0 + 19.0)) - 0.5) * 0.10; int i = 0, j = 0; float d1 = 99.0, d2 = 99.0; for (int k = 0; k < ${N}; k++) { float d = distance(q, RG[k].xy) - RG[k].z; if (d < d1) { d2 = d1; j = i; d1 = d; i = k; } else if (d < d2) { d2 = d; j = k; } }
          float day = dawnAt(vMW.xz); vec3 snow = snowC(p, a), left = mix(springC(p, a), snow, smoothstep(0.62, 0.67, a.b * 0.75 + a.a * 0.38)), c = mix(snow, left, day);
          // round each place the snow has been swept away, and lies in a low wall round what is there
          if (d1 < 0.10) c = mix(c * (1.0 - 0.30 * exp(-max(d1, 0.0) * 16.0)), paper(i, p, RG[i].xy, a), smoothstep(0.014, -0.014, d1)); c = mix(c, vec3(1.0), 0.65 * smoothstep(0.05, 0.02, abs(d1 - 0.045)) * (1.0 - day));
          float near = smoothstep(1.7, -0.2, d1), aw = max(0.12, woken(i, p, a.a) * near), hero = 0.62 * smoothstep(uHero.w, uHero.w * 0.55, distance(vMW.xz, uHero.xz) + (a.a - 0.5) * 0.35); if (d2 < 1.7) aw = max(aw, woken(j, p, a.a) * smoothstep(1.7, -0.2, d2)); gFront = day * (1.0 - day); gDay = day; aw = mix(max(aw, hero), 1.0, day);
          // the shore: ice, blue all through
          gIce = smoothstep(0.34, 0.16, a.r); c = mix(c, mix(mix(vec3(0.30, 0.62, 0.86), vec3(0.72, 0.92, 1.0), vn(vec2(p.x * 9.0 + p.y * 9.0, vMW.y * 2.0))), vec3(0.62, 0.50, 0.34), day), gIce); c = mix(asleep(c), c, aw); c *= 1.0 - 0.16 * smoothstep(0.42, 0.16, a.g); diffuseColor.rgb = c * 0.93; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.4, gIce);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec3 wn = inverseTransformDirection(normal, viewMatrix); totalEmissiveRadiance += diffuseColor.rgb * (lampLight(vMW, wn) + 0.05 + gFront * vec3(1.5, 0.95, 0.35) + gDay * vec3(0.05, 0.035, 0.0) + (1.0 - gDay) * (1.0 - max(0.0, wn.y)) * vec3(0.05, 0.12, 0.30)); }`);
  };
  return m;
}
function ground(map: { value: THREE.Texture }) {
  const S = 0.13, nx = Math.ceil(19.8 / S), nz = Math.ceil(13.2 / S), p: number[] = [], ix: number[] = [], on: boolean[] = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const c = -2.3 + i * S, r = -2.3 + j * S; p.push(X(c), land(c, r), Z(r)); on.push(rim(c, r) > -0.16); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; if (on[a] || on[b] || on[c] || on[d]) ix.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const o = new THREE.Mesh(g, snowMat(map)); o.receiveShadow = true; o.castShadow = true; return o;
}
/** The lake: black ice with the northern lights in it, and open water once the winter is let go. */
function lake(map: { value: THREE.Texture }) {
  const g = new THREE.PlaneGeometry(90, 64).rotateX(-Math.PI / 2).translate(0, LAKE, -6), m = new THREE.ShaderMaterial({ uniforms: { ...B, uMa: map }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `varying vec3 vP; ${HEADER} ${LOOKUP} ${NOISE} ${PAPERS}
      void main(){ vec2 p = cellOf(vP.xz); vec4 a = atlas(p); float day = dawnAt(vP.xz), th = uS[${SLOT.thaw}] * smoothstep(0.1, 0.6, day), far = smoothstep(-2.0, -26.0, vP.z), out1 = max(max(${n2(C0)} - p.x, p.x - ${n2(C0 + CW)}), max(${n2(R0)} - p.y, p.y - ${n2(R0 + RH)})), shore = out1 > -0.1 ? 3.0 : -a.r;
        // the ice, and what shines in it: a green band and a violet one, that move like curtains
        float s = vP.x * 0.16 + 0.5 * sin(vP.z * 0.22 + uTime * 0.05), b1 = exp(-pow((vP.z + 3.5 + 2.4 * sin(s * 2.1 + uTime * 0.07)) * 0.42, 2.0)), b2 = exp(-pow((vP.z - 6.5 + 1.8 * sin(s * 1.6 + 2.0 - uTime * 0.06)) * 0.5, 2.0)), ray = 0.55 + 0.45 * vn(vec2(vP.x * 2.2 + sin(vP.z * 0.3), uTime * 0.12));
        vec3 ice = mix(vec3(0.030, 0.075, 0.190), vec3(0.085, 0.150, 0.330), 0.5 * vn(p * 0.5) + 0.5 * far); ice += b1 * ray * vec3(0.03, 0.30, 0.22) * 0.75 + b2 * ray * vec3(0.17, 0.10, 0.34) * 0.75; float k = min(cracks(p * 0.42 + 0.1 * vn(p * 3.0)), 1.3 * cracks(p * 1.1 + 40.0)); ice += vec3(0.24, 0.38, 0.55) * smoothstep(0.035, 0.0, k) * 0.7;
        float star = step(0.985, h21(floor(p * 5.0))) * smoothstep(0.16, 0.05, length(fract(p * 5.0) - 0.5)); ice += star * (0.4 + 0.3 * sin(uTime * 2.0 + p.x * 9.0)); float dust = smoothstep(0.54, 0.72, vn(p * vec2(0.55, 1.2) + 5.0) * 0.7 + vn(p * vec2(2.2, 5.0)) * 0.3); ice = mix(ice, vec3(0.20, 0.29, 0.52), dust * 0.8);
        ice = mix(ice, vec3(0.45, 0.66, 0.92) * 0.62, smoothstep(0.30, 0.02, shore + 0.12 * vn(p * 5.0)));
        // the water: warm sky in it, and floes that go away
        vec2 w = vP.xz + vec2(0.0, uTime * 0.05); float rip = vn(w * vec2(1.1, 2.7) + uTime * 0.10) * 0.6 + vn(w * vec2(2.6, 6.5) - uTime * 0.16) * 0.4; vec3 water = mix(vec3(0.03, 0.26, 0.40), mix(vec3(0.16, 0.52, 0.66), vec3(1.0, 0.72, 0.42), far), 0.25 + 0.6 * smoothstep(0.4, 0.66, rip)); water += vec3(1.0, 0.75, 0.4) * smoothstep(0.70, 0.76, rip) * 0.35; water = mix(water, vec3(0.75, 0.92, 0.95), smoothstep(0.05, 0.0, abs(shore - 0.12 - 0.05 * sin(uTime * 0.9 + p.x))) * 0.6);
        float gap = cracks(p * 0.42 + 0.1 * vn(p * 3.0) + vec2(0.3, -0.1) * th), open = smoothstep(gap - 0.02, gap + 0.02, th * 1.1); vec3 lit1 = mix(ice, vec3(0.72, 0.86, 0.96), 0.75 * day); vec3 c = mix(lit1, water, open);
        c = mix(c, mix(vec3(0.075, 0.115, 0.27), vec3(1.0, 0.80, 0.56), day), smoothstep(-10.0, -34.0, vP.z) * 0.85); gl_FragColor = vec4(c, 1.0); ${TAIL} }` }), o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -90; return o;
}
/** Snow in the air: big slow flakes, until it is Wednesday. */
function falling() {
  const R = rng(66), g = card(), a: number[] = []; for (let i = 0; i < 420; i++) a.push(X(-3 + R() * 23), R() * 5, Z(-3 + R() * 15), R()); inst(g, 'aP', a, 4);
  return fixed(g, new THREE.ShaderMaterial({ uniforms: SPACE.B, transparent: true, depthWrite: false, vertexShader: /* glsl */ `attribute vec4 aP; varying vec2 vU; varying float vA; uniform float uTime, uS[${SPACE.size}]; void main(){ vU = position.xy; vec3 p = aP.xyz; float t = uTime * (0.30 + 0.25 * aP.w) + aP.y; float y = mod(t, 5.0); p.y = 4.6 - y; p.x += 0.45 * sin(t * 1.3 + aP.w * 30.0); p.z += 0.3 * cos(t * 1.1 + aP.w * 17.0); float gone = uS[${SLOT.clear}]; vA = smoothstep(0.0, 0.5, y) * smoothstep(5.0, 4.5, y) * step(gone, 0.02 + 0.98 * fract(aP.w * 7.0)) * (1.0 - step(0.999, gone)); vec4 m = viewMatrix * vec4(p, 1.0); m.xy += position.xy * (0.026 + 0.034 * aP.w); gl_Position = vA < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * m; }`,
    fragmentShader: `varying vec2 vU; varying float vA; void main(){ gl_FragColor = vec4(vec3(0.86, 0.92, 1.0), 0.8 * vA * smoothstep(1.0, 0.3, length(vU))); ${TAIL} }` }), 12);
}
/** A fir as one sees it from up here: four skirts of green, each with its own snow on. */
export function fir(t: Kit, x: number, y: number, z: number, h: number, seed: number, seg = 11) {
  rod(t, 0x5a3e44, V(x, y - 0.03, z), V(x, y + h * 0.2, z), h * 0.045, 5); for (let i = 0; i < 4; i++) { const u = i / 4, R = h * (0.30 - 0.21 * u), H = h * 0.36, Y = y + h * (0.12 + u * 0.70), wave = (g: THREE.BufferGeometry, k: number) => { const p = g.attributes.position; for (let j = 0; j < p.count; j++) { const a = Math.atan2(p.getZ(j), p.getX(j)), f = (0.5 - p.getY(j) / H) * (1 + 0.13 * Math.sin(a * 5 + seed + i * 2)); if (p.getY(j) < H * 0.45) p.setXYZ(j, Math.cos(a) * R * f * k, p.getY(j), Math.sin(a) * R * f * k); } g.computeVertexNormals(); return g; };
    t.add(wave(new THREE.ConeGeometry(R, H, seg, 1, true), 1), (_a, b, _c, o) => { o.set(0x1f5a52).lerp(C(0x4f9a72), clamp((b - Y) / H, 0, 1)); }, mat(x, Y + H / 2, z)); t.add(wave(new THREE.ConeGeometry(R, H, seg, 2, true), 1.0).scale(0.74, 0.74, 0.74).translate(0, H * 0.155, 0), (_a, b, _c, o) => { o.set(0xb9cbf6).lerp(C(0xffffff), clamp((b - Y) / H * 1.6, 0, 1)); }, mat(x, Y + H / 2, z)); }
}
const feet = Object.values(FOOT), free = (c: number, r: number, h: number, w = 0.3) => rim(c, r) > 0.55 && Math.hypot(c - 7, r - 1.9) > 0.7 && roadAway(c, r) > w + 0.16 && [0.3, 0.6, 0.85].every(k => roadAway(c - w * 0.5, r + 0.0 - h * k) > 0.24 && roadAway(c + w * 0.5, r - h * k) > 0.24) && feet.every(p => Math.hypot(p[0] - c, (p[1] - r) * 1.1) > 1.0) && SIX.nodes.every(n => Math.hypot(n.x - c, n.y + 0.5 - r) > 0.75);
/** Firs, a few birches, stones under caps of snow, small people made of snow, and a fence that ends. */
function dress(t: Kit, low: Kit) {
  const R = rng(61), used: [number, number, number][] = [], put = (n: number, gap: number, h: number, w: number, f: (k: number, c: number, r: number) => void, on = t) => { for (let i = 0, k = 0; i < n * 60 && k < n; i++) { const c = -1.5 + R() * 18.2, r = -1.5 + R() * 11.7; if (!free(c, r, h, w) || used.some(u => Math.hypot(u[0] - c, u[1] - r) < gap + u[2])) continue; used.push([c, r, gap * 0.4]); const id = whose(c, r); on.slot = st(id); on.glowSlot = SLOT.lit + SIX.indexOf(id); on.at(c, r); f(k++, c, r); } };
  put(34, 0.42, 1.8, 0.34, k => fir(t, 0, -0.04, 0, 0.72 + 0.42 * R(), k * 1.7, 9)); put(16, 0.36, 0.95, 0.24, k => fir(t, 0, -0.03, 0, 0.42 + 0.2 * R(), k * 2.3 + 1, 8));
  put(9, 0.5, 0.9, 0.2, k => { const h = 0.7 + 0.3 * R(), lean = (R() - 0.5) * 0.2; limb(t, [V(0, -0.05, 0), V(lean * 0.4, h * 0.5, 0), V(lean, h, 0)], 0.034, 0.012, 5, 6, (_x, y, _z, o) => { o.set(Math.sin(y * 42 + k) > 0.72 ? 0x3a3448 : 0xe8e4ec); }, 0.01); for (let i = 0; i < 6; i++) { const y = h * (0.4 + 0.09 * i), a = i * 2.4 + k, l = 0.26 * (1 - i * 0.11); rod(t, 0x6a5a70, V(lean * y / h, y, 0), V(lean * y / h + Math.cos(a) * l, y + l * 0.8, Math.sin(a) * l * 0.7), 0.010, 3); ball(t, 0xf2f7ff, 0.03, lean * y / h + Math.cos(a) * l, y + l * 0.8, Math.sin(a) * l * 0.7, 0.7, 1); } });
  put(16, 0.45, 0.2, 0.18, k => { const s = 0.11 + 0.10 * R(); ball(low, k % 2 ? 0x8a8fb8 : 0x6c719c, s, 0, s * 0.35, 0, 0.8, 1); ball(low, 0xf4f8ff, s * 1.04, 0, s * 0.62, 0, 0.55, 2); }, low);
  put(6, 0.8, 0.5, 0.2, k => { const c = [0xd9483c, 0x3f8f96, 0xf3bd48][k % 3]; for (const [y, r] of [[0.11, 0.145], [0.29, 0.105], [0.43, 0.075]]) ball(t, 0xf6f9ff, r, 0, y, 0, 0.95, 2); t.add(new THREE.TorusGeometry(0.075, 0.024, 6, 14).rotateX(Math.PI / 2), c, mat(0, 0.36, 0)); t.add(new THREE.ConeGeometry(0.016, 0.1, 6).rotateX(Math.PI / 2), 0xf08a34, mat(0, 0.43, 0.11)); for (const e of [-1, 1]) { ball(t, 0x1a1a30, 0.012, e * 0.028, 0.455, 0.068, 1, 1); rod(t, 0x5a3e50, V(e * 0.08, 0.30, 0), V(e * 0.22, 0.38, 0.02), 0.008, 3); } if (k % 2) { t.add(new THREE.CylinderGeometry(0.052, 0.056, 0.09, 12), 0x2a2a4a, mat(0, 0.54, 0)); t.add(new THREE.CylinderGeometry(0.085, 0.085, 0.012, 14), 0x2a2a4a, mat(0, 0.495, 0)); } else { ball(t, c, 0.072, 0, 0.475, 0, 0.75, 2); ball(t, 0xffffff, 0.026, 0, 0.545, 0, 1, 1); } });
  put(7, 0.8, 0.35, 0.3, k => { for (let i = 0; i < 4; i++) { box(t, 0x8a5a4a, 0.05, 0.24, 0.035, -0.27 + i * 0.18, 0.1, 0, 0, 0, (i - 1.5) * 0.03 * (k % 3)); ball(t, 0xf4f8ff, 0.036, -0.27 + i * 0.18, 0.225, 0, 0.6, 1); } for (const y of [0.07, 0.15]) box(t, 0x9a6a58, 0.66, 0.026, 0.02, 0, y, 0.022); });
}
export function buildLand(t: Kit, low: Kit, group: THREE.Group) { const map = measure(); group.add(lake(map), ground(map), falling()); dress(t, low); void C; }
