/** The quilt, the clouds, the air between them, and what grows and hangs on both. */
import * as THREE from 'three';
import { rng } from '../../art';
import { sheet as painted } from '../../board/space';
import { sheet } from '../../worlds/tall-kit';
import { B, C, FOOT, HEADER, Kit, NOISE, PUFFS, REGIONS, SLOT, TAIL, V, X, Z, ball, base, box, clamp, cloud, fbm, land, limb, lerp, mat, quilt, rim, roadAway, rod, smoothstep, st, tri, upThere } from './kit';
import { FIVE } from './web';

const n2 = (v: number) => v.toFixed(3), C0 = -2.5, CW = 21, R0 = -2.5, RH = 14, TW = 420, TH = 280;
/** Measured once, read by the shader that paints the land: how far inside the edge, how near a road, up there or down here, and a noise. */
function measure() {
  const a = new Uint16Array(TW * TH * 4), h = THREE.DataUtils.toHalfFloat; for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) { const c = C0 + ((i + 0.5) / TW) * CW, r = R0 + ((j + 0.5) / TH) * RH, k = (j * TW + i) * 4; a[k] = h(clamp(rim(c, r), -3, 9)); a[k + 1] = h(roadAway(c, r)); a[k + 2] = h(cloud(c, r) > quilt(c, r) ? 1 : 0); a[k + 3] = h(fbm(c * 1.6, r * 1.6)); }
  const t = painted(new THREE.DataTexture(a, TW, TH, THREE.RGBAFormat, THREE.HalfFloatType)); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return { value: t };
}
const LOOKUP = /* glsl */ `uniform sampler2D uMa; vec2 cellOf(vec2 w){ return w + vec2(8.0, 5.0); } vec4 atlas(vec2 c){ return texture2D(uMa, vec2((c.x - (${n2(C0)})) / ${n2(CW)}, (c.y - (${n2(R0)})) / ${n2(RH)})); }`;
/** Cloths, by place in `REGIONS`; `quiltC`: the fields between, sewn together from squares; `linen`: a cloud where nobody lives. */
const CLOTH = /* glsl */ `
float weave(vec2 p){ return 0.93 + 0.07 * sin(p.x * 95.0) * sin(p.y * 95.0); }
vec3 gingham(vec2 p, vec3 a, vec3 b, float s){ vec2 f = step(0.5, fract(p * s)); return mix(a, b, 0.5 * (f.x + f.y)); }
vec3 bars(float x, vec3 a, vec3 b, float s, float w){ float f = abs(fract(x * s) - 0.5); return mix(a, b, smoothstep(w + 0.02, w - 0.02, f)); }
vec3 dots(vec2 p, vec3 a, vec3 b, float s, float r){ vec2 q = p * s; q.x += 0.5 * mod(floor(q.y), 2.0); return mix(a, b, smoothstep(r + 0.03, r - 0.03, length(fract(q) - 0.5))); }
vec3 flowers(vec2 p, vec3 a, vec3 b, float s){ vec2 q = p * s; q.x += 0.5 * mod(floor(q.y), 2.0); vec2 f = fract(q) - 0.5; float an = atan(f.y, f.x), d = length(f); vec3 c = mix(a, b, smoothstep(0.02, -0.02, d - 0.24 - 0.07 * cos(an * 5.0))); return mix(c, vec3(1.0, 0.80, 0.22), smoothstep(0.09, 0.06, d)); }
const vec3 CR = vec3(1.0, 0.93, 0.80), RD = vec3(0.84, 0.20, 0.13), BL = vec3(0.16, 0.38, 0.72), YE = vec3(0.98, 0.72, 0.20), GR = vec3(0.30, 0.56, 0.16), LG = vec3(0.60, 0.78, 0.24), TE = vec3(0.24, 0.58, 0.54), PK = vec3(0.96, 0.62, 0.54), LV = vec3(0.66, 0.60, 0.90);
vec3 quiltC(vec2 p, vec4 a, out float seam){ vec2 g = (p + 0.5) * 0.5 * 2.0 / 2.0, id = floor(g), f = fract(g); float h = h21(id + 3.0); vec3 c; if (h < 0.2) c = gingham(p, LG, GR, 3.0); else if (h < 0.4) c = bars(p.x + p.y, GR * 1.1, LG, 2.2, 0.16); else if (h < 0.55) c = flowers(p, GR, CR, 2.4); else if (h < 0.72) c = bars(p.y, LG, vec3(0.78, 0.86, 0.36), 3.0, 0.2); else if (h < 0.86) c = dots(p, vec3(0.46, 0.68, 0.22), CR, 3.0, 0.12); else c = mix(GR, LG, a.a);
  vec2 e2 = min(f, 1.0 - f) * 2.0; seam = min(e2.x, e2.y); c *= 0.80 + 0.32 * a.a; c *= 1.0 - 0.42 * smoothstep(0.07, 0.0, seam); float run = e2.x < e2.y ? p.y : p.x; c = mix(c, CR, smoothstep(0.020, 0.008, abs(seam - 0.13)) * step(0.42, fract(run * 5.0)) * 0.85); return c; }
vec3 linen(vec2 p, vec4 a){ vec3 c = mix(vec3(0.70, 0.76, 0.94), vec3(1.0, 0.96, 0.90), smoothstep(0.05, 0.75, a.r + 0.5 * (a.a - 0.5))); float f = abs(a.r - 0.24); c = mix(c, vec3(0.32, 0.56, 0.84), smoothstep(0.022, 0.010, f) * step(0.45, fract((p.x + p.y * 0.7) * 4.0)) * 0.8); return c * (0.94 + 0.08 * sin(a.r * 26.0)); }
vec3 cut(int i, vec2 p){
  if (i == 0) return bars(p.x, CR, RD, 1.7, 0.24); if (i == 1) return gingham(p, CR, BL, 3.2); if (i == 2) return flowers(p, vec3(0.93, 0.36, 0.26), CR, 2.2); if (i == 3) return bars(p.x - p.y, vec3(0.30, 0.34, 0.46), vec3(0.56, 0.62, 0.74), 2.6, 0.2); if (i == 4) return dots(p, YE, RD, 2.6, 0.17); if (i == 5) return bars(p.y, RD, YE, 2.4, 0.22);
  if (i == 6) return gingham(p, CR, TE, 2.6); if (i == 7) return dots(p, vec3(0.62, 0.78, 0.96), vec3(1.0), 2.0, 0.27); if (i == 8) return bars(p.x + 0.12 * sin(p.y * 6.0), CR, vec3(0.93, 0.58, 0.26), 1.5, 0.14); if (i == 9) return gingham(p, CR, RD, 2.2); if (i == 10) return bars(p.y, vec3(0.80, 0.38, 0.17), vec3(0.98, 0.70, 0.40), 2.4, 0.22); if (i == 11) return dots(p, LV, CR, 2.3, 0.16);
  if (i == 12) return bars(p.x, YE, vec3(0.90, 0.36, 0.20), 2.0, 0.22); if (i == 13) return bars(p.x + p.y, CR, BL, 1.8, 0.2); return gingham(p, vec3(0.42, 0.32, 0.60), vec3(0.70, 0.56, 0.86), 1.9); }`;
function clothMat(map: { value: THREE.Texture }) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.88 }), N = REGIONS.length;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, B, { uMa: map });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vMW; uniform float uS[${B.uS.value.length}];`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvMW = position; if (position.z < ${n2(Z(4.9))}) transformed.y -= (1.0 - uS[${SLOT.puff}]) * 0.55 * smoothstep(${n2(X(7.9))}, ${n2(X(9.0))}, position.x) * smoothstep(${n2(Z(2.0))}, ${n2(Z(1.2))}, position.z) * max(0.0, position.y - ${n2(base(1) + 0.02)});`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vMW; ${HEADER} ${LOOKUP} ${NOISE} ${CLOTH}
        const vec4 RG[${N}] = vec4[${N}](${REGIONS.map(g => `vec4(${n2(g.c)}, ${n2(g.r)}, ${n2(g.k)}, ${st(g.id)}.0)`).join(', ')}); const vec2 ST[${N}] = vec2[${N}](${REGIONS.map(g => `vec2(${FIVE.node(g.id).x}.0, ${FIVE.node(g.id).y}.0)`).join(', ')});
        float woken(int i, vec2 p, float n){ float s = uS[int(RG[i].w)], l = 0.42 * min(s, 1.0); if (s > 1.0) l += 0.58 * smoothstep(0.0, 0.5, (s - 1.0) * 7.0 - distance(p, ST[i]) + n * 0.8); return l; }
        float gDay, gFront, gUp;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec2 p = cellOf(vMW.xz); vec4 a = atlas(p); if (a.r < 0.0) discard; gUp = step(0.5, a.b); vec2 q = p + (vec2(vn(p * 2.3), vn(p * 2.3 + 19.0)) - 0.5) * 0.5; int i = 0, j = 0; float d1 = 99.0, d2 = 99.0;
          for (int k = 0; k < ${N}; k++) { vec2 v = abs(q - RG[k].xy); float d = (k < 6 ? pow(pow(v.x, 4.0) + pow(v.y, 4.0), 0.25) : length(v)) - RG[k].z; if (d < d1) { d2 = d1; j = i; d1 = d; i = k; } else if (d < d2) { d2 = d; j = k; } }
          float seam = 1.0; vec3 g = gUp > 0.5 ? linen(p, a) : quiltC(p, a, seam), c = g, own = cut(i, p); if (gUp > 0.5) own = mix(own, vec3(1.0, 0.97, 0.92), 0.30) * (0.86 + 0.16 * smoothstep(0.1, 0.7, a.r));
          // each place is a patch of its own, sewn on all round
          c = mix(g * (1.0 - 0.38 * exp(-max(d1, 0.0) * 12.0)), own, smoothstep(0.012, -0.012, d1)); float an = atan(q.y - RG[i].y, q.x - RG[i].x) * 9.0; c = mix(c, i < 6 ? vec3(1.0, 0.95, 0.82) : vec3(0.26, 0.46, 0.78), smoothstep(0.024, 0.010, abs(d1 + 0.09)) * step(0.45, fract(an))); c *= weave(p);
          float near = smoothstep(1.6, -0.2, d1), aw = max(0.10, woken(i, p, a.a) * near), hero = 0.62 * smoothstep(uHero.w, uHero.w * 0.55, distance(vMW.xz, uHero.xz) + (a.a - 0.5) * 0.35), day = dawnAt(vMW.xz); if (d2 < 1.6) aw = max(aw, woken(j, p, a.a) * smoothstep(1.6, -0.2, d2)); gFront = day * (1.0 - day); gDay = day; aw = mix(max(aw, hero), 1.0, day);
          if (gUp < 0.5) { c = mix(c, vec3(0.86, 0.24, 0.16), smoothstep(0.20, 0.17, a.r)); c = mix(c, vec3(1.0, 0.94, 0.82), smoothstep(0.022, 0.010, abs(a.r - 0.24)) * step(0.4, fract((p.x + p.y) * 4.0))); }
          c = mix(asleep(c), c, aw); c *= 1.0 - 0.20 * smoothstep(0.42, 0.16, a.g); diffuseColor.rgb = c * (gUp > 0.5 ? 0.86 : 0.95); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec3 wn = inverseTransformDirection(normal, viewMatrix); totalEmissiveRadiance += diffuseColor.rgb * (lampLight(vMW, wn) + 0.05 + gFront * vec3(1.6, 1.1, 0.4) + gDay * vec3(0.05, 0.03, 0.0) + gUp * (1.0 - max(0.0, wn.y)) * vec3(0.10, 0.12, 0.26)); }`);
  };
  return m;
}
/** All land that bears anything, cut fine enough for its roundness. */
function ground(map: { value: THREE.Texture }) {
  const S = 0.125, nx = Math.ceil(19.4 / S), nz = Math.ceil(12.8 / S), p: number[] = [], ix: number[] = [], on: boolean[] = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const c = -1.9 + i * S, r = -1.9 + j * S; p.push(X(c), land(c, r), Z(r)); on.push(rim(c, r) > -0.16); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; if (on[a] && on[b] && on[c] && on[d]) ix.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const o = new THREE.Mesh(g, clothMat(map)); o.receiveShadow = true; o.castShadow = true; return o;
}
/** Whose land it is. */
export const whose = (c: number, r: number) => { let b = 0, d = 99; REGIONS.forEach((g, j) => { if (upThere(r) !== upThere(g.r)) return; const q = Math.hypot(c - g.c, r - g.r) - g.k; if (q < d) { d = q; b = j; } }); return REGIONS[b].id; };
/** Under the clouds: round bellies. Under the quilt: a deep fringe with tassels, to the north and to the south. */
function below(low: Kit) {
  low.free(); const R = rng(17), belly = (_x: number, y: number, _z: number, o: THREE.Color) => { o.set(0x7f8cd0).lerp(C(0xf4eef4), smoothstep(y, -1.1, 0.35)); };
  for (const [c, r, q] of PUFFS) { low.slot = st(whose(c, r)); for (let k = 0; k < 5; k++) { const a = 0.15 + k * 0.72 + R() * 0.3, d = q * 0.66, s = q * (0.34 + 0.16 * R()); low.add(new THREE.SphereGeometry(s, 14, 10).scale(1.15, 0.8, 1), belly, mat(X(c) + Math.cos(a) * d, base(r) - 0.1 - s * 0.8 - 0.14 * R(), Z(r) + Math.sin(a) * d)); } low.add(new THREE.SphereGeometry(q * 0.72, 16, 10).scale(1.2, 0.62, 0.9), belly, mat(X(c), base(r) - 0.12 - q * 0.45, Z(r) + 0.1)); }
  for (const south of [true, false]) for (let c = -1.45; c < 16.8; c += 0.23) { let r = south ? 10.6 : 4.9; while (quilt(c, r) < 0.02) r += south ? -0.02 : 0.02; low.slot = st(whose(c, r)); const x = X(c), z = Z(r), y = land(c, r) - 0.02, l = 0.34 + 0.05 * Math.sin(c * 9); rod(low, 0xf7dda0, V(x, y, z), V(x + 0.02, y - l, z + (south ? 0.05 : -0.05)), 0.03, 4, 0.05); }
}
/** The air under it all: blue, deep, with far fields in it and clouds that go by; gold once the sky is up again. */
function air() {
  const g = new THREE.PlaneGeometry(90, 70).rotateX(-Math.PI / 2).translate(0, -3.4, -6), m = new THREE.ShaderMaterial({ uniforms: B, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `varying vec3 vP; ${HEADER} ${NOISE}
      float heap(vec2 p){ return vn(p) * 0.6 + vn(p * 2.3 + 7.0) * 0.27 + vn(p * 5.1 + 3.0) * 0.13; }
      void main(){ float day = dawnAt(vP.xz), far = smoothstep(4.0, -26.0, vP.z); vec2 p = vP.xz; vec3 c = mix(mix(vec3(0.075, 0.17, 0.40), vec3(0.20, 0.36, 0.66), far), mix(vec3(0.16, 0.46, 0.78), vec3(0.96, 0.72, 0.42), far * far), 0.12 + 0.88 * day);
        // far down: fields, no bigger than handkerchiefs
        vec2 g = p * 0.62 + 0.25 * vec2(vn(p * 0.4), vn(p * 0.4 + 9.0)), id = floor(g), f = fract(g); float h = h21(id), e = min(min(f.x, f.y), min(1.0 - f.x, 1.0 - f.y)); vec3 field = mix(vec3(0.30, 0.52, 0.30), h < 0.3 ? vec3(0.80, 0.70, 0.36) : h < 0.55 ? vec3(0.48, 0.64, 0.32) : vec3(0.24, 0.46, 0.36), 0.8) * (0.86 + 0.16 * step(0.5, fract((h < 0.5 ? g.x : g.y) * 5.0))) * (0.7 + 0.3 * smoothstep(0.0, 0.05, e)); float lay = smoothstep(-1.0, 6.0, vP.z) * 0.5; c = mix(c, field * mix(vec3(0.30, 0.42, 0.80), vec3(0.95), day), lay);
        for (int k = 0; k < 2; k++) { float s = 0.20 + 0.13 * float(k); vec2 q = p * vec2(s, s * 1.7) + vec2(uTime * (0.010 + 0.008 * float(k)) + float(k) * 7.0, 0.0); float n = heap(q), l = heap(q + vec2(-0.10, -0.16)); float in1 = smoothstep(0.55, 0.61, n); vec3 w = mix(mix(vec3(0.24, 0.32, 0.62), vec3(0.42, 0.50, 0.80), clamp((n - l) * 5.0 + 0.5, 0.0, 1.0)), mix(vec3(0.72, 0.68, 0.88), vec3(1.0, 0.92, 0.80), clamp((n - l) * 5.0 + 0.5, 0.0, 1.0)), 0.08 + 0.92 * day); c = mix(c, w, in1 * 0.8); c = mix(c, w * 1.12, smoothstep(0.02, 0.0, abs(n - 0.60)) * step(0.45, fract((q.x + q.y) * 16.0)) * 0.5); }
        c = mix(c, mix(vec3(0.24, 0.34, 0.62), vec3(1.0, 0.80, 0.52), day), smoothstep(-12.0, -30.0, vP.z) * 0.8); gl_FragColor = vec4(c, 1.0); ${TAIL} }` }), o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -90; return o;
}
/** Blades of grass, as seen from up here. */
export function tuft(t: Kit, x: number, y: number, z: number, n: number, h: number, w: number, cols: [number, number], R: () => number, spread = 0.3) {
  for (let i = 0; i < n; i++) { const a = R() * 6.283, d = R() * spread, l = h * (0.6 + 0.5 * R()), bx = x + Math.cos(a) * d, bz = z + Math.sin(a) * d * 0.7, lean = l * (0.12 + 0.4 * R()); sheet(t, 4, 2, (u, v) => { const s = v * 2 - 1, k = w * Math.min(1, 0.55 + u * 2) * Math.pow(1 - u, 0.6); return [bx + Math.cos(a) * lean * u * u + s * k * 0.5, y + l * (u - 0.22 * u * u * u), bz + Math.sin(a) * lean * u * u + Math.abs(s) * k * 0.3]; }, (u, _v, o) => { o.set(cols[0]).lerp(C(cols[1]), Math.pow(u, 0.7)); }, u => 0.03 * u * u); }
}
const PAIRS: [number, number][] = [[0xfff4e2, 0xd9523c], [0xfff4e2, 0x4f82bd], [0xf3bd48, 0xfff4e2], [0x6aa79a, 0xfff4e2], [0xf0a48c, 0xfff4e2], [0xfff4e2, 0xf4e6d2]];
/** Something small on a line: a sheet, a shirt or a sock; it hangs from (x, y, z), across. */
export function hang(t: Kit, x: number, y: number, z: number, what: 0 | 1 | 2, s: number, k: number, ry = 0) {
  const [a, b] = PAIRS[k % PAIRS.length], cx = Math.cos(ry), sx = Math.sin(ry), n = 8, col = (u: number, o: THREE.Color) => o.set(Math.floor(u * n + 0.001) % 2 ? b : a), put = (dx: number, dy: number, dz: number): [number, number, number] => [x + dx * cx + dz * sx, y + dy, z - dx * sx + dz * cx], sway = (u: number) => 0.045 * s * u * u;
  if (what === 2) { sheet(t, 6, 6, (u, v) => { const q = u > 0.65 ? (u - 0.65) / 0.35 : 0, w = 0.09 * s; return put((v - 0.5) * 2 * w + q * 0.16 * s, -Math.min(u, 0.75) * 0.5 * s - (v < 0.5 ? 0.02 : 0) * q, 0.03 * Math.sin(v * 3.1) * s); }, (u, _v, o) => o.set(Math.floor(u * 6) % 2 ? b : a), sway); return; }
  const w = what ? 0.30 * s : 0.62 * s, h = what ? 0.42 * s : 0.62 * s; sheet(t, 5, n, (u, v) => put((v - 0.5) * w * (1 + 0.06 * u), -u * h, 0.035 * s * Math.sin(v * 13 + k) * (0.4 + u)), (_u, v, o) => col(Math.min(v, 0.99), o), sway); if (what) for (const e of [-1, 1]) sheet(t, 4, 2, (u, v) => put(e * (w * 0.5 + u * 0.13 * s) , -u * 0.32 * s - v * 0.09 * s, 0), (_u, v, o) => col(v * 0.2, o), sway); void lerp;
}
/** A line between two posts, with washing on it. */
export function line(t: Kit, x0: number, x1: number, y: number, z0: number, z1: number, n: number, s: number, seed: number, posts = true) {
  const R = rng(seed), at = (u: number) => V(x0 + (x1 - x0) * u, y - 0.16 * s * 4 * u * (1 - u), z0 + (z1 - z0) * u); if (posts) for (const u of [0, 1]) { const p = at(u); rod(t, 0x8a5a38, V(p.x, -0.05, p.z), V(p.x, y + 0.08, p.z), 0.028, 6); ball(t, 0xd9523c, 0.045, p.x, y + 0.1, p.z); } for (let i = 0; i < 8; i++) rod(t, 0xf6e4bc, at(i / 8), at((i + 1) / 8), 0.008, 3);
  const ry = -Math.atan2(z1 - z0, x1 - x0); for (let i = 0; i < n; i++) { const u = (i + 0.6) / (n + 0.2), p = at(u), k = Math.floor(R() * 60); hang(t, p.x, p.y, p.z, (k % 4 === 3 ? 0 : k % 3) as 0 | 1 | 2, s * (0.9 + 0.2 * R()), k, ry); for (const e of [-0.1, 0.1]) box(t, 0xc08a50, 0.022, 0.07, 0.03, p.x + e * s, p.y + 0.012, p.z); }
}
const feet = Object.values(FOOT), free = (c: number, r: number, h: number, w = 0.3) => rim(c, r) > 0.4 && roadAway(c, r) > w + 0.14 && [0.3, 0.6, 0.85].every(k => roadAway(c - w * 0.5, r - h * k) > 0.24 && roadAway(c + w * 0.5, r - h * k) > 0.24) && feet.every(p => Math.hypot(p[0] - c, (p[1] - r) * 1.1) > 0.9) && FIVE.nodes.every(n => Math.hypot(n.x - c, n.y + 0.5 - r) > 0.7);
function dress(t: Kit) {
  const R = rng(58), used: number[][] = [], put = (n: number, gap: number, h: number, w: number, up: boolean, f: (c: number, r: number, k: number) => void) => { for (let i = 0, k = 0; i < n * 60 && k < n; i++) { const c = -1.2 + R() * 18, r = -0.8 + R() * 11.2; if (upThere(r) !== up || !free(c, r, h, w) || used.some(u => Math.hypot(u[0] - c, u[1] - r) < gap)) continue; used.push([c, r]); const id = whose(c, r); t.slot = st(id); t.glowSlot = SLOT.lit + FIVE.indexOf(id); t.at(c, r); f(c, r, k++); } }, G: [number, number][] = [[0x3f8a30, 0xd2e65a], [0x2e7b2c, 0xb4dc4a], [0x4a8a3a, 0xe2ee82]];
  put(24, 0.6, 0.5, 0.2, false, (_c, _r, k) => { tuft(t, 0, -0.03, 0, 6, 0.42 + 0.3 * R(), 0.1, G[k % 3], R, 0.14); if (k % 3 === 0) { limb(t, [V(0.05, 0, 0.05), V(0.08, 0.3, 0.06)], 0.014, 0.012, 3, 4, 0x6f9f3c, 0.01); ball(t, [0xffffff, 0xd9523c, 0xffc93a][(k / 3) % 3], 0.075, 0.08, 0.34, 0.06, 0.5, 1); } });
  // Buttons and pins that were dropped.
  put(12, 0.6, 0.15, 0.14, false, (_c, _r, k) => { const c = [0xf3bd48, 0x4f82bd, 0xd9523c, 0xfff4e2][k % 4]; t.add(new THREE.CylinderGeometry(0.11, 0.12, 0.05, 16), c, mat(0, 0.05, 0, 0, 0.3)); for (const [x, z] of [[0.03, 0.03], [-0.03, 0.03], [0.03, -0.03], [-0.03, -0.03]]) t.add(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 5), 0x4a2a30, mat(x, 0.075 - z * 0.3, z, 0, 0.3)); });
  put(20, 0.55, 0.3, 0.16, true, (_c, _r, k) => { if (k % 3 === 0) { for (const e of [-1, 1]) box(t, 0xc99656, 0.05, 0.3, 0.07, e * 0.035, 0.13, 0, 0.3, 0, -e * 0.1); t.lit(-1, () => t.add(new THREE.TorusGeometry(0.04, 0.012, 4, 9), 0xc0cad0, mat(0, 0.15, 0.04))); } else { const s = 0.13 + 0.12 * R(); ball(t, 0xfffaf2, s, 0, s * 0.4, 0, 0.75, 2); ball(t, 0xf0eaf4, s * 0.7, s * 0.9, s * 0.25, 0.04, 0.75, 2); } });
}
export function buildLand(t: Kit, low: Kit, group: THREE.Group) { const map = measure(); group.add(air(), ground(map)); below(low); dress(t); void tri; }
