/** The skin of The Still Flats: salt, ripples and pools on a mirror that never ends, and the two skies it stands between. */
import * as THREE from 'three';
import { NIGHT_GLSL } from '../art';
import { level } from '../level';
import { NIGHT_SKY, NOISE, base } from './noon-kit';

const GATES = 4, RINGS = 12;
/** Shared by everything that belongs to the water. uDay: 1 day is up, -1 night is up. uRings: x, z, age (below 0 is unused), strength. uCross: x and seconds since the last crossing. */
export const WATER = {
  uDay: { value: 1 }, uCalm: { value: 0 }, uCross: { value: new THREE.Vector2(0, 99) },
  uGates: { value: Array.from({ length: GATES }, () => new THREE.Vector2(-999, 1)) }, uRings: { value: Array.from({ length: RINGS }, () => new THREE.Vector4(0, 0, -1, 0)) },
};
const near = new Int32Array(GATES), away = new Float32Array(GATES);
/** Hands the pools nearest the camera to the shaders. */
export function nearGates(x: number) {
  const G = level.gates ?? []; near.fill(-1); away.fill(1e9);
  for (let i = 0; i < G.length; i++) { let d = Math.abs(G[i].x + G[i].w / 2 - x), n = i; for (let k = 0; k < GATES; k++) if (d < away[k]) { const a = away[k], b = near[k]; away[k] = d; near[k] = n; d = a; n = b; if (n < 0) break; } }
  for (let k = 0; k < GATES; k++) { const g = G[near[k]]; if (g) WATER.uGates.value[k].set(g.x + g.w / 2, g.w / 2); else WATER.uGates.value[k].set(-999, 1); }
}
let next = 0;
export function ring(x: number, z: number, strength: number) { const r = WATER.uRings.value[next]; next = (next + 1) % RINGS; r.set(x, z, 0, strength); }
export function ageRings(dt: number) { for (const r of WATER.uRings.value) if (r.z >= 0) { r.z += dt; if (r.z > 2.6) r.z = -1; } WATER.uCross.value.y += dt; }
export function clearRings() { for (const r of WATER.uRings.value) r.z = -1; WATER.uCross.value.y = 99; }

/** poolEdge(p): distance to the rim of the nearest pool on the water, below 0 inside; true to the simulation where z = 0. walkOn(p): 0..1, the pale salt you run on. */
export const POOLS_GLSL = /* glsl */ `
  uniform vec2 uGates[${GATES}]; uniform vec4 uRings[${RINGS}]; uniform vec2 uCross; uniform float uDay, uCalm;
  float poolEdge(vec2 p){ float d = 9.0; for (int i = 0; i < ${GATES}; i++) { vec2 g = uGates[i]; if (abs(p.x - g.x) > g.y + 6.0) continue; vec2 q = abs(p - vec2(g.x, 0.0)) / vec2(g.y, 2.7); float k = pow(pow(q.x, 2.5) + pow(q.y, 2.5), 0.4); d = min(d, (k - 1.0) * (k > 1.0 ? g.y : 2.7)); } return d; }
  float walkOn(vec2 p){ float e = 1.08 + 0.34 * (vn(vec2(p.x * 1.3, step(0.0, p.y) * 7.0)) - 0.5) + 0.12 * (vn(vec2(p.x * 5.0, p.y * 2.0)) - 0.5); return smoothstep(e + 0.05, e - 0.05, abs(p.y + 0.02)); }`;
/** Where air and water meet, far away: the same mist closes both the edge of the water and the foot of the sky. */
const MIST = /* glsl */ `
  vec3 mist(float n, float az){ float w = 0.5 + 0.5 * sin(az * 5.0 + 1.0); return mix(mix(vec3(0.90, 0.58, 0.37), vec3(0.95, 0.68, 0.46), w), mix(vec3(0.020, 0.135, 0.230), vec3(0.075, 0.085, 0.260), w), n); }`;

/* ------------------------------------------------------------------ sky */

const DAY_SKY = /* glsl */ `
  float disc(vec2 p, float r, float s){ return smoothstep(r + s, r - s, length(p)); }
  vec3 noon(float az, float e){
    vec3 c = mix(vec3(0.90, 0.58, 0.36), vec3(0.66, 0.55, 0.48), smoothstep(0.0, 0.085, e)); c = mix(c, vec3(0.13, 0.25, 0.60), smoothstep(0.02, 0.25, e) * 0.85);
    vec2 s = vec2(az, e) - SUN; float r = length(s);
    c += vec3(1.0, 0.86, 0.62) * (0.34 * exp(-r * r * 110.0) + 0.12 * exp(-r * 9.0));
    // The ring of a sun that has shone too long, and its two false suns.
    c += vec3(0.95, 0.70, 0.48) * 0.16 * exp(-pow((r - 0.118) * 130.0, 2.0)) + vec3(0.55, 0.70, 1.0) * 0.09 * exp(-pow((r - 0.127) * 150.0, 2.0)) + vec3(1.0, 0.80, 0.55) * 0.30 * (exp(-dot((s - vec2(0.121, 0.0)) * vec2(1.0, 1.4), (s - vec2(0.121, 0.0)) * vec2(1.0, 1.4)) * 9000.0) + exp(-dot((s + vec2(0.121, 0.0)) * vec2(1.0, 1.4), (s + vec2(0.121, 0.0)) * vec2(1.0, 1.4)) * 9000.0));
    // Banks of cut paper cloud on a dead level foot, one behind the other.
    for (int k = 0; k < 3; k++) { float f = float(k), x = az * (5.0 - f * 1.1) + f * 7.3 + uTime * 0.0015 * (f + 1.0), foot = 0.012 + 0.017 * (2.0 - f), h = foot - 0.004 + (0.030 + 0.022 * (2.0 - f)) * smoothstep(0.40, 0.85, vn(vec2(x * 0.8, f * 3.0))) * (0.72 + 0.38 * abs(sin(x * 7.0 + 2.0 * vn(vec2(x * 3.0, f)))) + 0.12 * abs(sin(x * 19.0)));
      float in0 = smoothstep(-0.0012, 0.0012, h - e) * smoothstep(-0.0012, 0.0012, e - foot), lit = smoothstep(0.0, 0.030, h - e); c = mix(c, mix(vec3(0.98, 0.88, 0.76), mix(vec3(0.42, 0.50, 0.80), vec3(0.66, 0.62, 0.70), f * 0.4), lit), in0 * (0.95 - 0.14 * f)); }
    for (int k = 0; k < 2; k++) { float f = float(k), y = 0.115 + 0.075 * f + 0.012 * sin(az * 4.0 + f * 2.0), n = vn(vec2(az * (6.0 + 3.0 * f) + uTime * 0.004, e * 70.0 + f * 9.0)); c = mix(c, vec3(1.0, 0.965, 0.90), smoothstep(0.016, 0.0, abs(e - y)) * smoothstep(0.45, 0.8, n) * 0.35); }
    return mix(c, vec3(2.6, 2.35, 1.9), disc(s, 0.030, 0.0012)); }
  vec3 dark(float az, float e){
    vec3 c = nightSky(az, e, uTime); vec2 s = vec2(az, e) - SUN; float r = length(s);
    c += vec3(0.16, 0.36, 0.62) * (0.55 * exp(-r * r * 160.0) + 0.16 * exp(-r * 9.0)); float n = vn(s * 90.0) * 0.6 + vn(s * 210.0 + 4.0) * 0.4, sea = smoothstep(0.42, 0.66, vn(s * 62.0 + 9.0));
    return mix(c, vec3(1.02, 1.10, 1.16) * (0.86 + 0.16 * n - 0.24 * sea) * (0.72 + 0.28 * smoothstep(0.03, -0.012, s.x + s.y)), disc(s, 0.030, 0.0012)); }`;
/** Both skies in one ball. When the picture folds, the lids of day and night close on the waterline over a band of sunset, and open again the other way up. */
export function flatsSky() {
  const m = new THREE.ShaderMaterial({
    uniforms: { ...base(), ...WATER }, depthWrite: false, side: THREE.BackSide, fog: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; gl_Position.z *= 0.999999; }',
    fragmentShader: /* glsl */ `varying vec3 vD; uniform float uTime, uDawn; uniform vec3 uHor; uniform float uDay, uCalm; const vec2 SUN = vec2(0.235, 0.118); ${NOISE} ${NIGHT_GLSL} ${NIGHT_SKY} ${MIST} ${DAY_SKY}
      void main(){ vec3 d = normalize(vD); float fl = max(0.05, length(d.xz)), az = atan(d.x, -d.z), a2 = az + cameraPosition.x * 0.0009, e = abs(d.y / fl), side = d.y > 0.0 ? 1.0 : -1.0;
        float f = nightField(cameraPosition + d * 900.0), n = night01(f), k = abs(uDay), both = smoothstep(-1.0, 1.0, uDay * side);
        if (uCalm > 0.5) { n = max(n * step(0.99, k), 1.0 - both); f = k < 0.99 ? 60.0 : f; }
        vec3 c = n < 0.999 ? noon(a2, e) : vec3(0.0); if (n > 0.001) c = mix(c, dark(a2, e), n);
        c = mix(c, mist(n, az), smoothstep(0.034, 0.004, e) * 0.94) + rimGlow(f);
        if (k < 0.999 && uCalm < 0.5) { float lid = (side > 0.0 ? 0.085 : 0.17) * k / (1.001 - k) * (1.0 - 0.55 * az * az) + 0.004, g = e - lid;
          vec3 rest = mix(vec3(0.95, 0.42, 0.26), vec3(0.22, 0.09, 0.30), smoothstep(0.0, 0.30, e)); c = mix(c, rest, smoothstep(-0.0015, 0.0015, g)); c += vec3(1.0, 0.55, 0.28) * exp(-abs(g) * 70.0) * 0.6; }
        gl_FragColor = vec4(c, 1.0); }`,
  });
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), m); o.frustumCulled = false; o.renderOrder = 100; return o;
}

/* ------------------------------------------------------------------ water */

const SKIN = /* glsl */ `varying vec3 vW; uniform float uTime; uniform vec3 uHero; ${NOISE} ${NIGHT_GLSL} ${POOLS_GLSL} ${MIST}
  vec4 acc; void over(vec3 c, float a){ acc = vec4(c * a + acc.rgb * (1.0 - a), a + acc.a * (1.0 - a)); }
  // Edges of the many-sided plates salt dries into: distance to the nearest seam, and the plate's own number.
  vec2 plates(vec2 p){ vec2 i = floor(p), f = fract(p), mg = vec2(0.0), mr = vec2(0.0); float md = 8.0, e = 8.0;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), r = g + 0.16 + 0.68 * vec2(h21(i + g), h21(i + g + 31.7)) - f; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = g; } }
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = mg + vec2(float(x), float(y)), r = g + 0.16 + 0.68 * vec2(h21(i + g), h21(i + g + 31.7)) - f; if (dot(mr - r, mr - r) > 0.0001) e = min(e, dot(0.5 * (mr + r), normalize(r - mr))); }
    return vec2(e, h21(i + mg + 3.3)); }
  void main(){ vec2 p = vW.xz; vec3 v = cameraPosition - vW; float dist = length(v), t = uTime, up = v.y / dist, px = dist * 0.0009; acc = vec4(0.0);
    float f = nightField(vec3(p.x, 0.0, p.y)), n = night01(f), d = poolEdge(p), out0 = smoothstep(-0.03, 0.10, d), bright = 1.0 - n;
    vec3 paper = mix(vec3(0.94, 0.90, 0.86), vec3(0.17, 0.21, 0.52), n), shade = mix(vec3(0.20, 0.28, 0.66), vec3(0.030, 0.035, 0.16), n), spark = mix(vec3(1.0, 0.97, 0.90), vec3(0.42, 0.85, 1.15), n);
    // Breath on the mirror, thickest along the walk.
    float zone = exp(-pow(p.y / 6.5, 2.0)); over(mix(vec3(0.62, 0.72, 0.98), vec3(0.060, 0.075, 0.27), n), (mix(0.02, 0.36, n) + mix(0.09, 0.30, n) * zone * (0.7 + 0.5 * vn(p * vec2(0.16, 0.5)))) * out0);
    // By night the water behind the walk is deep and takes no more of the noon than the pools let through. In front of the walk it stays the mirror.
    { float low = step(uDay, 0.0) * smoothstep(0.0, 0.5, abs(uDay)) * n * smoothstep(-1.0, -1.7, p.y) * out0; over(mix(vec3(0.050, 0.045, 0.200), vec3(0.030, 0.090, 0.245), smoothstep(0.3, 0.7, vn(p * vec2(0.05, 0.22) + 3.0))), low * 0.94); }
    // Plates of salt, each with a raised rim. They thin out into open water.
    float raft = smoothstep(0.46, 0.60, fbm(p * vec2(0.085, 0.16) + 5.0) + 0.30 * zone - 0.10) * out0; vec2 pl = plates(p * vec2(0.42, 0.24) + 0.10 * vec2(vn(p * 0.8), vn(p * 0.8 + 9.0)));
    float w = 0.030, aa = fwidth(pl.x) * 1.1 + 0.004, seam = smoothstep(w + aa, w - aa * 0.4, pl.x) * w / (w + aa * 0.6), far1 = smoothstep(70.0, 28.0, dist);
    over(paper, raft * (0.03 + 0.10 * pl.y) * far1); over(shade, raft * smoothstep(w * 2.6 + aa, w, pl.x) * 0.22 * far1); over(spark, raft * seam * (0.75 - 0.25 * n) * mix(0.35, 1.0, far1) * smoothstep(9.0, 3.0, p.y));
    // Thin ripples: long, level, never the same twice.
    { float r = vn(p * vec2(0.13, 2.3) + t * vec2(0.06, 0.12)) * 0.62 + vn(p * vec2(0.34, 5.6) - t * vec2(0.05, 0.19)) * 0.38, fw = fwidth(r) + 0.004, l = smoothstep(0.022 + fw, 0.0, abs(r - 0.52)) * 0.022 / (0.022 + fw * 0.6); over(spark, l * (0.05 + 0.40 * smoothstep(0.35, 0.8, vn(p * vec2(0.17, 0.5) + 3.0))) * out0 * smoothstep(120.0, 20.0, dist) * mix(1.0, 0.45, smoothstep(2.0, 9.0, p.y))); over(shade, smoothstep(0.66, 0.80, r) * 0.13 * out0); }
    // The way through: a clean opening with a soft double ring, and rings that wander inwards.
    { float in0 = 1.0 - out0, deep = smoothstep(0.0, -1.1, d), moon = step(uDay, 0.0); over(vec3(0.012, 0.010, 0.060), in0 * (1.0 - moon) * (0.34 + 0.35 * deep)); over(vec3(0.98, 0.80, 0.58), in0 * moon * (0.62 - 0.30 * deep));
      vec3 glow = mix(mix(vec3(0.44, 0.34, 1.05), vec3(0.40, 0.80, 1.30), n), vec3(1.25, 0.86, 0.46), moon); float wob = 0.03 * sin(p.x * 3.0 + t) + 0.03 * sin(p.y * 4.0 - t * 1.3), r1 = exp(-pow((d + wob - 0.06) / (0.055 + px * 2.0), 2.0)), r2 = exp(-pow((d + wob - 0.42) / (0.035 + px * 2.0), 2.0)), halo = exp(-abs(d) * 1.5) * step(-0.05, d);
      over(mix(mix(vec3(0.16, 0.13, 0.52), vec3(0.42, 0.62, 1.20), n), vec3(1.30, 1.02, 0.66), moon), r1 * 0.95); over(glow, r2 * 0.55); acc.rgb += glow * (halo * 0.16 + in0 * exp(-pow(sin((d + t * 0.35) * 4.2) * 5.0, 2.0)) * smoothstep(-2.4, -0.2, d) * 0.40); }
    // The walk: pale dry salt, level with the waterline, broken only by the pools.
    { float wk = walkOn(p) * smoothstep(0.10, 0.22, d), lipz = smoothstep(0.62, 1.02, p.y), g = fbm(p * vec2(1.6, 3.4)), cr = smoothstep(0.035, 0.0, abs(vn(p * vec2(0.9, 2.2) + 7.0) - 0.5)); vec3 top = mix(mix(vec3(1.06, 0.99, 0.90), vec3(0.80, 0.80, 0.92), smoothstep(0.35, 0.75, g) * 0.6), mix(vec3(0.44, 0.42, 0.86), vec3(0.22, 0.25, 0.62), g), n);
      top = mix(top, shade * 1.4, cr * 0.35); top = mix(top, mix(vec3(0.12, 0.17, 0.46), vec3(0.62, 0.95, 1.3), n), lipz * 0.85 + 0.55 * smoothstep(0.42, 0.20, d) * (1.0 - n) * (1.0 - step(uDay, 0.0))); over(top, wk * 0.93); }
    // Rings from feet and falls.
    for (int i = 0; i < ${RINGS}; i++) { vec4 q = uRings[i]; if (q.z < 0.0) continue; float r = length((p - q.xy) * vec2(1.0, 1.15)), c = 0.25 + q.z * (2.1 + q.w), fade = exp(-q.z * 1.9) * min(1.0, q.w) * smoothstep(c + 0.4, c, r); if (r > c + 0.6) continue;
      float ph = (r - c) * (6.5 - 1.6 * min(2.0, q.w)), wv = cos(ph) * exp(-abs(r - c) * (1.7 / (0.4 + q.w))); over(spark, max(0.0, wv - 0.35) * fade * 1.3); over(shade, max(0.0, -wv - 0.25) * fade * 0.8); }
    acc.rgb += rimGlow(f) * 0.55;
    // Mist far out, the same as the foot of the sky.
    float az = atan(-v.x, v.z), hz = smoothstep(55.0, 230.0, dist); over(mist(n, az), hz * hz * 0.98);
    // While the picture turns over, light runs along the line where it folds.
    float turn = (1.0 - abs(uDay)) * (1.0 - 0.6 * uCalm); over(mix(vec3(1.0, 0.62, 0.40), vec3(1.0, 0.86, 0.66), exp(-abs(p.y) * 0.4)), turn * (0.30 + 0.60 * exp(-abs(p.y) * 0.16)));
    { float r = length((p - vec2(uCross.x, 0.0)) * vec2(1.0, 0.8)), c = uCross.y * 26.0; acc.rgb += mix(vec3(1.0, 0.60, 0.34), vec3(0.45, 0.70, 1.2), n) * exp(-pow((r - c) * 0.55, 2.0)) * exp(-uCross.y * 2.6) * 0.85; }
    gl_FragColor = acc; }`;
const FLAT_VERT = 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
/** The skin lies still at y = 0 and never turns over; only its colours do. It follows the camera. */
export function skin() {
  const g = new THREE.PlaneGeometry(900, 440, 1, 1); g.rotateX(-Math.PI / 2); g.translate(0, 0, -200);
  const m = new THREE.ShaderMaterial({ uniforms: { ...base(), ...WATER }, vertexShader: FLAT_VERT, fragmentShader: SKIN, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -1; return o;
}
/** Cobalt shadows, lying only where there is salt to catch them. */
export function shadowSkin() {
  const g = new THREE.PlaneGeometry(64, 26); g.rotateX(-Math.PI / 2); g.translate(0, 0.006, -4);
  const m = new THREE.ShadowMaterial({ color: 0x20309a, opacity: 0.62, depthWrite: false }); m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, base(), WATER); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW = (modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; ${NOISE} ${NIGHT_GLSL} ${POOLS_GLSL}`)
      .replace('#include <tonemapping_fragment>', `{ vec2 p = vW.xz; float n = night01(nightField(vec3(p.x, 0.0, p.y))), out0 = smoothstep(0.0, 0.16, poolEdge(p)); gl_FragColor.a *= out0 * mix(1.0, 0.45, n) * max(walkOn(p), 0.42 * exp(-pow(p.y / 6.5, 2.0))) * smoothstep(0.6, 1.0, abs(uDay)); }\n#include <tonemapping_fragment>`);
  };
  const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.frustumCulled = false; o.renderOrder = 0; return o;
}
