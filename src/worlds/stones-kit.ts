/** What the Forgetful Stones are made of: pale dust, round grey stones, and one material that knows them. The land is a very small world: behind the path it bends away in every direction, so there is far more sky than land. */
import * as THREE from 'three';
import { NIGHT_GLSL, U, noise } from '../art';
import { level, type Solid } from '../level';
import { Card, C, TAU, type Dab } from './hours-kit';
import { HORIZON, NOISE } from './noon-kit';

export { C, Card, Cards, TAU, clamp, lerp, smooth, type Dab } from './hours-kit';
export type P3 = [number, number, number];
export const HUE = { pearl: C(0xe4e5ea), dust: C(0xd3d5de), stone: C(0x9a9db0), dark: C(0x6c7192), light: C(0xa3a6b8), cobalt: C(0x3347ae), night: C(0x0a1026), straw: C(0xffd27a), white: C(0xf4f5ff) };
/** The real camera: while shadows are drawn, `cameraPosition` is the sun's. */
export const EYE = { value: new THREE.Vector3() };
/** How far the edge of this small world lies under the level of the eye, as a slope; and how many of its stars the sky has back, 0..1. */
export const EDGE = { value: -0.1 }, BACK = { value: 0 };
/** The window: how high in it (-1..1) the land ends and the sky begins, its shape, and the height of one of its pixels. */
export const VIEW = { low: 0, aspect: 1.78, pixel: 1 / 360 };
const BOW = 460, FLAT = 6;
export const BEND = /* glsl */ `uniform vec3 uEye;
vec3 bend(vec3 w){ float z = max(0.0, -${FLAT.toFixed(1)} - w.z), x = w.x - uEye.x, k = smoothstep(0.0, 40.0, z); w.y -= (z * z + k * x * x) / ${BOW.toFixed(1)}; return w; }`;
/** The slope at which the eye just looks over the edge, from `high` over the plain. */
export function edgeOf(high: number, away: number) { let least = 9; for (let z = 0; z < 130; z += 4) least = Math.min(least, (high + (z * z) / BOW) / (z + FLAT + away)); return -least; }

/** Every star has a socket in the sky. By day they are small dents in the plaster; at night they are dark, until the heaps remember and the stars come back. */
export const SKY = /* glsl */ `uniform float uEdge, uBack;
vec2 socket(vec2 q, float k, out float h){ vec2 g = q * (17.0 + 21.0 * k), i = floor(g), f = fract(g) - 0.5; h = h21(i + k * 17.0); vec2 o = vec2(h21(i + 3.0), h21(i + 9.0)) - 0.5; return f - o * 0.7; }
vec3 stonesNight(float az, float raw, float t){ float e = raw - uEdge, u = max(0.0, e);
  vec3 c = mix(vec3(0.0050, 0.0095, 0.033), vec3(0.0018, 0.0034, 0.013), smoothstep(0.0, 0.45, u)); c += vec3(0.010, 0.018, 0.050) * exp(-u * 9.0) + vec3(0.40, 0.27, 0.07) * exp(-u * 52.0) * 0.55;
  vec2 q = vec2(az * 2.6 + raw * 1.4, raw * 3.6 - az * 0.7); float d = fbm(q * 1.7 + 2.0); c += vec3(0.006, 0.010, 0.030) * smoothstep(0.35, 0.8, d);
  float lane = exp(-pow((q.y - 0.75 - 0.25 * vn(q * 1.3)) * 2.2, 2.0)); c += uBack * lane * (vec3(0.10, 0.12, 0.24) * d + vec3(0.40, 0.31, 0.14) * smoothstep(0.42, 0.85, fbm(q * 4.0)) * 0.6);
  for (int k = 0; k < 3; k++) { float fk = float(k), h; vec2 v = socket(vec2(az, raw), fk, h); float r = length(v), here = step(0.60 - 0.10 * fk, h), had = smoothstep(uBack + 0.04, uBack - 0.04, fract(h * 37.0) * 0.98 + 0.02), w = fwidth(raw) * (17.0 + 21.0 * fk);
    // Gone: a faint ring where one used to hang.
    c += here * (1.0 - had) * vec3(0.03, 0.042, 0.095) * smoothstep(w * 1.2, 0.0, abs(r - 0.05)) * (0.60 - 0.20 * fk);
    float s = smoothstep(0.085, 0.0, r) + 0.35 * smoothstep(0.26, 0.0, abs(v.x) + abs(v.y) * 6.0) * step(fk, 0.5) + 0.35 * smoothstep(0.26, 0.0, abs(v.y) + abs(v.x) * 6.0) * step(fk, 0.5); c += here * had * s * (0.65 + 0.35 * sin(t * (0.8 + h * 2.0) + h * 90.0)) * (2.5 - 0.75 * fk) * mix(vec3(1.0, 0.82, 0.50), vec3(0.86, 0.92, 1.0), step(0.45, h21(vec2(h, fk)))); }
  return c; }`;

export type Cut = 'top' | 'face' | 'rock' | 'heap';
/** aMark for each cut. top: shade baked in, height for the engraved lines, distance to an edge, 1 where it is the path. rock: shade, how strongly its star shows at night, seed, 0. heap: number of the stone, place on it x and z, 0. */
const PEBBLE = /* glsl */ `
vec4 pebble(vec2 p, float cell, float fill, float seed){ vec2 g = p / cell, i = floor(g); vec4 o = vec4(9.0, 0.0, 0.0, 0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 c = i + vec2(float(x), float(y)); float h = h21(c + seed), k = h21(c + seed + 31.7); if (h > fill) continue; vec2 q = g - c - 0.5 - (vec2(h21(c + seed + 5.1), h21(c + seed + 9.3)) - 0.5) * 0.55; float a = (k - 0.5) * 1.1, s = sin(a), n = cos(a); q = mat2(n, -s, s, n) * q; vec2 r = vec2(0.30 + 0.20 * k, 0.17 + 0.15 * h21(c + seed + 71.0)); q /= r; float w = 1.0 + 0.05 * sin(atan(q.y, q.x) * 3.0 + k * 20.0), e = (length(q) / w - 1.0) * min(r.x, r.y) * cell; if (e < o.x) o = vec4(e, k, q); }
  return o; }
/** A star with rays, 0 at its middle: five long points. */
float rays(vec2 q, float turn){ float a = atan(q.x, q.y) + turn, k = abs(fract(a / 1.25664) - 0.5) * 2.0; return length(q) * (1.0 + 2.6 * (1.0 - k * k * k)); }`;
const TOP = /* glsl */ `
  { float d = length(vWP.xz - uEye.xz), fine = smoothstep(70.0, 22.0, d), w = fwidth(vMark.y), n = vn(vRaw.xz * vec2(1.3, 2.6)), g = vn(vRaw.xz * vec2(9.0, 16.0)), sp = h21(floor(vRaw.xz * vec2(11.0, 19.0)));
    paint = mix(vec3(0.740, 0.560, 0.470), vec3(0.900, 0.760, 0.640), 0.25 + 0.55 * n + 0.20 * g * fine); paint *= 1.0 - 0.16 * fine * step(0.972, sp); gHigh = (0.012 * g + 0.02 * n) * fine;
    // Engraved: a fine line at every quarter of a unit of height.
    float l = abs(fract(vMark.y * 4.0 + 0.5) - 0.5) / 4.0, line = smoothstep(w * 1.5 + 0.004, 0.0, l) * smoothstep(0.14, 0.03, w) * (1.0 - vMark.w) * smoothstep(-0.02, -0.10, abs(vUp.y) - 1.0 + 0.09); gInk = max(line * 0.62, smoothstep(0.42, 0.58, vMark.x + (n - 0.5) * 0.10) * 0.86);
    // Small dents, each with its dark side to the sun.
    vec4 pit = pebble(vRaw.xz * vec2(1.0, 0.8), 1.5, 0.40, 13.0); float r = length(pit.zw), fall = smoothstep(1.0, 0.86, r) * smoothstep(-0.15, 0.55, dot(pit.zw, vec2(-0.75, 0.66))) * smoothstep(0.35, 0.9, r), away = fine * (1.0 - vMark.w) * smoothstep(1.2, 2.2, -vRaw.z); gInk = max(gInk, fall * 0.85 * away); paint *= 1.0 + 0.10 * away * smoothstep(1.35, 1.05, r) * smoothstep(0.95, 1.05, r);
    float lip = smoothstep(0.17, 0.12, vMark.z) * smoothstep(0.02, 0.05, vMark.z); gInk = max(gInk, lip * 0.75 * vMark.w);
    float glint = step(0.9935, sp) * (0.5 + 0.5 * sin(uTime * 1.3 + sp * 9000.0)); gDark = mix(vec3(0.016, 0.024, 0.062), vec3(0.036, 0.050, 0.110), 0.4 * n + 0.6 * smoothstep(0.55, 0.20, vMark.x)); gLum = vec3(0.10, 0.13, 0.26) * line * 0.85 + vec3(1.0, 0.72, 0.30) * glint * fine * 0.9 + vec3(0.85, 0.66, 0.30) * lip * vMark.w * 0.42; }`;
const FACE = /* glsl */ `
  { float al = abs(vUp.x) > 0.6 ? vRaw.z + 31.0 : vRaw.x, y = vRaw.y, w = max(fwidth(al), fwidth(y)), fine = smoothstep(0.07, 0.015, w); vec2 p = vec2(al, y);
    // Dust that settled in layers, and in it stones of every size, each cut through like a geode.
    float warp = vn(p * vec2(0.22, 0.5)) * 1.3, l = fract((y + warp * 0.9) * 2.1), bed = vn(vec2(al * 0.10 + 3.0, (y + warp) * 1.4)); float lay = (y + warp) * 0.62, row = floor(lay), kind = h21(vec2(row, 7.0)), soft = smoothstep(0.0, 0.10 + w * 0.6, fract(lay)); vec3 was = h21(vec2(row - 1.0, 7.0)) * vec3(1.0), here = vec3(kind);
    // Each layer fell in another evening: coral, ochre, rose, plum.
    #define DUST(q) mix(mix(vec3(0.800, 0.330, 0.230), vec3(0.930, 0.580, 0.230), smoothstep(0.20, 0.45, q)), mix(vec3(0.860, 0.440, 0.420), vec3(0.460, 0.260, 0.480), smoothstep(0.75, 0.90, q)), smoothstep(0.50, 0.65, q))
    paint = mix(DUST(was.x), DUST(here.x), soft) * mix(0.88, 1.08, bed); gInk = smoothstep(0.10, 0.0, abs(l - 0.5) * 0.48) * 0.26 * smoothstep(0.10, 0.03, w); paint *= 0.96 + 0.06 * vn(p * 17.0) * fine;
    gDark = mix(vec3(0.016, 0.024, 0.066), vec3(0.030, 0.044, 0.105), bed); gLum = vec3(0.05, 0.065, 0.13) * gInk;
    vec4 s = pebble(p, 2.7, 0.42, 3.0); float big = 1.0; if (s.x > 0.0) { s = pebble(p + 7.0, 1.15, 0.50, 40.0); big = 0.0; }
    if (s.x < 0.06) { float r = length(s.zw), in0 = smoothstep(w, -w, s.x), rim = smoothstep(0.055 + w, 0.02, abs(s.x)), id = s.y, ring = 0.5 + 0.5 * sin(r * (13.0 + 12.0 * id) + vn(s.zw * 3.0 + id * 9.0) * 5.0), st = rays(s.zw * vec2(1.0, 0.8), id * 6.0), core = smoothstep(0.62 + 3.0 * w, 0.52, st) * step(0.42, id) * (0.4 + 0.6 * big), halo = smoothstep(1.35, 0.55, st) * step(0.42, id);
      vec3 c = mix(mix(vec3(0.930, 0.780, 0.560), vec3(0.330, 0.560, 0.620), smoothstep(0.30, 0.50, id)), vec3(0.960, 0.870, 0.720), smoothstep(0.72, 0.88, id)) * (0.90 + 0.14 * ring * smoothstep(0.04, 0.012, w)); paint = mix(paint, c, in0); gInk = mix(gInk, max(core * 0.85, 0.12 * ring), in0); gInk = max(gInk, rim * 0.80);
      float live = 0.72 + 0.28 * sin(uTime * (0.4 + id) + id * 50.0); gDark = mix(gDark, vec3(0.030, 0.040, 0.085) * (0.7 + 0.5 * ring), in0); gLum = mix(gLum, vec3(1.0, 0.70, 0.27) * (core * 1.25 + halo * 0.13) * live + vec3(0.10, 0.12, 0.22) * ring * 0.35, in0) + vec3(0.22, 0.27, 0.48) * rim * 0.45; }
    float top = vMark.z; float cap = smoothstep(0.24 + w, 0.22, top); paint = mix(paint, vec3(0.940, 0.820, 0.690), cap); gInk = mix(gInk, 0.0, cap); gInk = max(gInk, smoothstep(0.035 + w, 0.0, abs(top - 0.25)) * 0.9); gLum = mix(gLum, vec3(0.0), cap) + vec3(0.85, 0.64, 0.28) * smoothstep(0.03 + w, 0.0, abs(top - 0.25)) * 0.55; }`;
const ROCK = /* glsl */ `
  { float n = fbm(vRaw.xy * 1.7 + vRaw.z * 1.3 + vMark.z * 19.0), g = vn(vRaw.xy * 9.0 + vRaw.z * 7.0), d = length(vWP - uEye), fine = smoothstep(60.0, 20.0, d); paint = vColor.rgb * (0.84 + 0.30 * n + 0.07 * g * fine); gHigh = (n * 0.10 + g * 0.012) * fine;
    float seam = smoothstep(0.05, 0.0, abs(fract(vRaw.y * 1.35 + n * 0.9 + vMark.z * 7.0) - 0.5) * 0.7) * smoothstep(0.35, 0.7, vn(vRaw.xz * 0.9 + vMark.z * 5.0)); gInk = max(seam * 0.34 * fine, smoothstep(0.42, 0.58, vMark.x) * 0.85); gDark = vColor.rgb * vec3(0.066, 0.086, 0.180) * (0.8 + 0.5 * n); gLum = vec3(1.0, 0.72, 0.30) * seam * vMark.y * 0.55; }`;
/** The stones of the heaps. uStone: x, y how far it is from its bed, z how lit it is, w how it flickers. A lit one is a piece of the night, with a rim of straw gold. */
const HEAP = /* glsl */ `
  { float no = floor(vMark.x + 0.5); vec4 q = uStone[int(no)]; float lit = clamp(q.z + q.w, 0.0, 1.0), n = fbm(vRaw.xy * 1.9 + no * 7.0), g = vn(vRaw.xy * 11.0 + vRaw.z * 8.0), w = max(fwidth(vRaw.x), fwidth(vRaw.y)), deep = vMark.z, id = h21(vec2(no, 3.0));
    vec3 dull = mix(vec3(0.385, 0.398, 0.490), vec3(0.525, 0.535, 0.610), n) * (0.94 + 0.08 * g) * (1.0 + 0.12 * smoothstep(0.10, 0.0, deep)); gHigh = n * 0.05 + g * 0.008;
    // The scar of a star on its brow, and a seam under its lip.
    vec2 s = vec2(vMark.y - (id - 0.5) * 0.9, deep - 0.40); float st = rays(s * vec2(1.0, 1.15), id * 6.0), core = smoothstep(0.34 + 2.0 * w, 0.30, st), lip = smoothstep(0.030 + w, 0.010, abs(deep - 0.16 - 0.03 * sin(vMark.y * 3.0 + id * 9.0)));
    float web = abs(vn(vec2(vMark.y * 1.3 + id * 40.0, deep * 2.6)) - 0.5), crack = smoothstep(0.030 + w, 0.0, web) * smoothstep(0.95, 0.35, deep);
    paint = dull; gInk = max(core * 0.62, lip * 0.62) * (1.0 - lit); gInk = max(gInk, crack * 0.30 * (1.0 - lit));
    vec2 v = vec2(vMark.y, deep) * 5.2 + id * 9.0, i = floor(v), f = fract(v) - 0.5; float h = h21(i); vec2 o = vec2(h21(i + 3.0), h21(i + 9.0)) - 0.5; float dot0 = smoothstep(0.13, 0.03, length(f - o * 0.7)) * step(0.45, h) * (0.6 + 0.4 * sin(uTime * (1.0 + 2.0 * h) + h * 60.0));
    vec3 gold = vec3(1.0, 0.64, 0.18), sky = vec3(0.012, 0.022, 0.085) + vec3(0.02, 0.03, 0.08) * n; float crown = smoothstep(0.10, 0.04, deep); shine = (gold * (core * 1.5 + lip * 1.25 + crack * 0.75 + 0.35 * smoothstep(0.75, 0.0, st)) + vec3(1.0, 0.93, 0.78) * dot0 * 1.1 + vec3(1.0, 0.78, 0.42) * crown * (0.30 + 0.22 * n)) * lit; paint = mix(paint, sky, lit * 0.96); gDark = mix(dull * vec3(0.085, 0.105, 0.200), sky, lit); gLum = gold * (core * 0.30 + lip * 0.12) * (1.0 - lit); }`;

interface Opts { cut: Cut; side?: THREE.Side; /** the heaps' own numbers; for a rock: how far it has crept, x and y, about which x it turns, and which way it faces */ stones?: { value: THREE.Vector4[] }; bent?: boolean }
/** Dust and stone that know noon and night. */
export function stoneMat(o: Opts) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, side: o.side ?? THREE.FrontSide, shadowSide: THREE.DoubleSide, envMapIntensity: 0.3 }), many = o.stones?.value.length ?? 0;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, { uHor: HORIZON, uEye: EYE, uEdge: EDGE, uBack: BACK, ...(o.stones && { uStone: o.stones }) });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aMark; varying vec4 vMark; varying vec3 vRaw, vUp, vWP; ${BEND} ${many ? `uniform vec4 uStone[${many}];` : ''}`)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvUp = objectNormal;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvRaw = position; vMark = aMark; ${many ? (o.cut === 'heap' ? 'transformed.xy += uStone[int(aMark.x + 0.5)].xy;' : '{ vec4 q = uStone[int(aMark.x + 0.5)]; transformed.x = q.z + (transformed.x - q.z) * q.w + q.x; transformed.y += q.y; vMark.x = 0.0; }') : ''} ${o.bent ? 'transformed = bend(transformed);' : ''}\nvWP = transformed;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vMark; varying vec3 vRaw, vUp, vWP; uniform float uTime, uDawn; uniform vec3 uHor, uHero, uEye; ${many ? `uniform vec4 uStone[${many}];` : ''} float gInk, gHigh, gN, gE; vec3 gLum, gDark, shine; ${NOISE} ${NIGHT_GLSL} ${SKY} ${PEBBLE}`)
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
        gE = nightField(vWP); gN = night01(gE); gInk = gHigh = 0.0; gLum = shine = vec3(0.0); gDark = vec3(0.02, 0.03, 0.08); vec3 paint = vec3(0.8); ${{ top: TOP, face: FACE, rock: ROCK, heap: HEAP }[o.cut]}
        diffuseColor.rgb = mix(mix(paint, paint * vec3(0.17, 0.25, 0.62) + vec3(0.012, 0.022, 0.11), clamp(gInk, 0.0, 1.0)), gDark, gN);`)
      .replace('#include <normal_fragment_maps>', /* glsl */ `#include <normal_fragment_maps>
        { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), a = cross(sy, normal), b = cross(normal, sx); float det = dot(sx, a); vec3 g = sign(det) * (dFdx(gHigh) * a + dFdy(gHigh) * b); normal = normalize(abs(det) * normal - g); }`)
      .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
        { vec3 N = normalize(normal); float side = pow(1.0 - abs(dot(N, normalize(vViewPosition))), 3.0); totalEmissiveRadiance += gLum * gN * smoothstep(0.0, -0.9, gE) + shine + rimGlow(gE) * 0.8 + ${o.cut === 'top' ? 'vec3(0.0)' : `vec3(0.10, 0.14, 0.34) * side * gN * ${o.cut === 'face' ? '0.10' : '1.0'}`};
          // His own lantern warms whatever he stands beside in the dark.
          vec3 L = uHero + vec3(0.0, 0.7, 0.5) - vWP; float q = dot(L, L); totalEmissiveRadiance += (gDark * 2.4 + 0.03) * vec3(1.0, 0.44, 0.14) * gN * 1.6 * (0.25 + 0.75 * max(0.0, dot(N, mat3(viewMatrix) * (L / sqrt(q + 0.01))))) / (1.0 + q * 0.42); }`)
      // Hard cobalt wherever the sun does not reach.
      .replace('#include <opaque_fragment>', /* glsl */ `{ const vec3 Y = vec3(0.3, 0.59, 0.11); float sun = dot(reflectedLight.directDiffuse, Y) / max(0.02, dot(diffuseColor.rgb, Y)), lit = smoothstep(0.04, 0.40, sun); vec3 day = reflectedLight.directDiffuse * vec3(0.90, 0.92, 0.95) + reflectedLight.indirectDiffuse * mix(vec3(0.46, 0.66, 1.62), vec3(0.96, 0.98, 1.04), lit) + totalEmissiveRadiance; day = min(day, max(vec3(1.12, 1.12, 1.14), shine)); outgoingLight = mix(day, outgoingLight - totalSpecular * 0.9, gN); outgoingLight = clamp(outgoingLight, vec3(0.0), vec3(5.0)); }
        #include <opaque_fragment>`)
      .replace('#include <fog_fragment>', /* glsl */ `{ vec3 fv = vWP - cameraPosition; float deep = -vWP.z, k = smoothstep(16.0, 105.0, deep) * 0.86, raw = fv.y / max(0.05, length(fv.xz)); vec3 dayFog = ${o.cut === 'face' ? 'vec3(0.300, 0.150, 0.340)' : 'vec3(0.930, 0.560, 0.440)'}, nightFog = vec3(0.0); float gone = ${o.cut === 'face' ? 'mix(0.45, 0.9, gN) * smoothstep(-3.0, -13.0, vRaw.y)' : '0.0'}; if (gN > 0.01) { vec3 c = vec3(0.036, 0.052, 0.125); nightFog = mix(c * 0.7, c, smoothstep(20.0, 90.0, deep)); nightFog = mix(nightFog, vec3(0.006, 0.010, 0.032), step(0.01, gone)); } gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(dayFog, nightFog, gN), max(k * mix(1.0, 0.8, gN), gone)); }`);
  };
  const key = `stones${o.cut}${!!o.bent}${many}`; m.customProgramCacheKey = () => key; return m;
}
/** Shadows of the stones that move. */
export function heapDepth(stones: { value: THREE.Vector4[] }) {
  const m = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); m.onBeforeCompile = sh => { sh.uniforms.uStone = stones; sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aMark; uniform vec4 uStone[${stones.value.length}];`).replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.xy += uStone[int(aMark.x + 0.5)].xy;'); }; m.customProgramCacheKey = () => 'stonesdepth'; return m;
}

// ---------------------------------------------------------------- round things
/** A round stone. `flat`: how much of its height is worn off, top and bottom. */
export function boulder(h: Card, x: number, y: number, z: number, rx: number, ry: number, rz: number, seed: number, dab: (p: THREE.Vector3, d: Dab, up: number) => void, cols = 14, rows = 8, turn = 0, tilt = 0) {
  const co = Math.cos(turn), si = Math.sin(turn), ct = Math.cos(tilt), st = Math.sin(tilt);
  h.sheet(cols, rows, (u, v, p) => {
    const a = u * TAU, b = (v - 0.5) * Math.PI, c = Math.pow(Math.max(0, Math.cos(b)), 0.82), s = Math.sign(b) * Math.pow(Math.abs(Math.sin(b)), 0.9), k = 1 + 0.17 * (noise(Math.sin(a) * c * 1.3 + seed * 7, s * 1.3 + seed * 3, Math.cos(a) * c * 1.3 + seed) - 0.5) * 2;
    const px = Math.sin(a) * c * rx * k, py = s * ry * (0.9 + 0.1 * k), pz = Math.cos(a) * c * rz * k, qx = px * ct - py * st, qy = px * st + py * ct; p.set(x + qx * co + pz * si, y + qy, z - qx * si + pz * co);
  }, (_u, v, p, d) => dab(p, d, v));
}
export const grounds = () => level.solids.filter(o => o.kind === 'ground').sort((a, b) => a.x - b.x);
export const topOf = (o: Solid) => o.y + o.h;
