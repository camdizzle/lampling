/**
 * World 3's sea of mist, and the First Morning in it.
 * No picture of the scene is taken and nothing is drawn twice: every material of the place learns, in a few lines at its very end (`drench`), how much of the line of sight to it runs through the sea, and two sheets are laid on top, the surface and the front edge where it is cut open for us. main.ts does all of that for every level of World 3; a place only says what its sea looks like (`Scenery.sea`, or its entry in `SEAS`).
 * The same lines give the round pools of First Morning round woken flowers: in them things have the light and the colours of day, and the sea is real, blue-green water. They are balls in space, not holes in the picture, so whoever looks back sees the way he came lying in daylight.
 * three.js's shared shaders are never touched, so Worlds 1 and 2 know nothing of any of this and cost what they did.
 */
import * as THREE from 'three';
import type { Pool } from './night';
import type { Box } from './level';
import { SEA as town } from './worlds/town-look';
import { SEA as beds } from './worlds/beds-look';
import { SEA as ferry } from './worlds/ferry-look';
import { SEA as doors } from './worlds/doors-look';
import { SEA as upstairs } from './worlds/upstairs-look';
import { SEA as pears } from './worlds/pears-look';
import { SEA as letters } from './worlds/letters-look';
import { SEA as market } from './worlds/market-look';
import { SEA as gorge } from './worlds/gorge-look';
import { SEA as cloaks } from './worlds/cloaks-look';
import { SEA as stairs } from './worlds/stairs-look';
import { SEA as fathom } from './worlds/fathom-look';

/** How a sea looks, and the night over it. Colours are hex. */
export interface SeaLook {
  /** the body of it, from just under the surface to far down */ shallow: number; mid: number; deep: number; /** the bright line where it touches things, and its threads */ line: number; /** the two other colours of its mother-of-pearl */ pearl: [number, number];
  /** the glow that lies on it far away, low over the horizon */ haze: number; /** the night: overhead, low down, a band between that and the haze, the stars */ top: number; low: number; band: number; star: number; /** far land fades into this */ fog: number;
  /** how thick it is: the share of the picture lost per unit, about (0.036) */ thick?: number; /** how fast it darkens downwards (0.16) */ dark?: number; /** how strongly it lights things from beneath (0.8) */ shine?: number; /** how solid its surface is from above, 0 to 1 (0.35) */ skin?: number; /** 1, or less where there are hardly any stars */ stars?: number; /** how much of its own strong colour (`mid`) shows between the pearl, 0 to 1 (0.45): more in a pale sea */ milk?: number;
  /** z of the front edge (2.1) */ front?: number;
  /** For the board: its waves are so many times smaller, and it ends at an oval, half as wide and as deep as this round (0, z). */ scale?: number; oval?: [x: number, z: number, at: number];
}
/** One sea for each place, and the one of the sunrise. The colours stand in `worlds/<id>-look.ts`, beside everything else that is painted there: whoever builds a place changes them in his own file, and only there. */
export const SEAS = {
  town, beds, ferry, doors, upstairs, pears, letters, market, gorge, cloaks, stairs, fathom,
  sunrise: { line: 0xfff4d8, star: 0xffd890, shallow: 0x3ad8c0, mid: 0x0a86a8, deep: 0x08306a, pearl: [0xffd080, 0x2ab8d8], haze: 0xffb45a, top: 0x0a5a98, low: 0x5ac8b8, band: 0xffd890, fog: 0xf0c888, stars: 0 },
} satisfies Record<string, SeaLook>;
export const seaOf = (id: string): SeaLook => (SEAS as Record<string, SeaLook>)[id] ?? SEAS.town;

const POOLS = 8, PANES = 4, ROWS = 11;
/** 0: height, front edge, thickness, 1 if there is a sea. 1: hero x, y, warmth, time. 2 to 8: shallow, deep, haze, line, mid and the two pearls, each with a number of the look in `w`. 9: the board's oval, and how lively it is just now. 10: how far the night over it has turned into day. */
const S = new Float32Array(4 * ROWS), col = new THREE.Color();
/** Uniforms shared by everything that lies in the sea. A shader of your own that wants them: `uniforms: { ...SEA }`, and SEA_GLSL in the fragment shader. */
export const SEA = {
  uSea: { value: S }, /** x, y, radius, which one */ uDay: { value: Array.from({ length: POOLS }, () => new THREE.Vector4()) }, uGrain: { value: null as unknown as THREE.DataTexture },
  /** x0, y0, x1, y1 of the waters nearest to the camera, and for each: 1 if it hangs, how full it is */ uPane: { value: Array.from({ length: PANES }, () => new THREE.Vector4()) }, uHang: { value: Array.from({ length: PANES }, () => new THREE.Vector4()) },
};
const put = (i: number, h: number, w: number) => { col.set(h); S.set([col.r, col.g, col.b, w], i * 4); };
export function useSea(l: SeaLook, on = true) {
  SEA.uGrain.value ??= grain(); S.set([0, l.front ?? 2.1, l.thick ?? 0.036, on ? 1 : 0], 0); S[6] = 1;
  put(2, l.shallow, l.scale ?? 1); put(3, l.deep, l.dark ?? 0.16); put(4, l.haze, 0.24); put(5, l.line, 1.5); put(6, l.mid, l.shine ?? 0.8); put(7, l.pearl[0], l.skin ?? 0.35); put(8, l.pearl[1], 0.03); S.set(l.oval ? [l.oval[0], l.oval[1], l.oval[2], 0] : [0, 0, 0, 0], 36); S.fill(0, 40); S[43] = l.milk ?? 0.45;
  SEA.uDay.value.forEach(d => d.set(0, 0, 0, 0)); SEA.uPane.value.forEach(d => d.set(0, -999, 0, -999)); SEA.uHang.value.forEach(d => d.set(0, 0, 0, 0));
}
/** Two cloud patterns and a fine one, which repeat without a seam, eight cells to a side. Once, the first time there is a sea. */
function grain() {
  const N = 256, d = new Uint8Array(N * N * 4), rnd = (() => { const t = new Float32Array(65536); let a = 9; for (let i = 0; i < t.length; i++) { a = (Math.imul(a, 1664525) + 1013904223) | 0; t[i] = (a >>> 8) / 16777216; } return t; })();
  const cell = (x: number, y: number, k: number, p: number) => rnd[(((x % p) + p) % p) * 251 + (((y % p) + p) % p) * 7919 + k * 104729 & 65535];
  const vn = (x: number, y: number, k: number, p: number) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a = cell(i, j, k, p), b = cell(i + 1, j, k, p), c = cell(i, j + 1, k, p), e = cell(i + 1, j + 1, k, p); return a + (b - a) * f + (c - a) * g + (a - b - c + e) * f * g; };
  const fbm = (x: number, y: number, k: number, from: number, n: number) => { let s = 0, a = 0.5, p = from; for (let o = 0; o < n; o++) { s += a * vn((x / N) * p, (y / N) * p, k + o * 3, p); p *= 2; a *= 0.5; } return s; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4; d[i] = fbm(x, y, 1, 8, 4) * 255; d[i + 1] = fbm(x, y, 2, 8, 4) * 255; d[i + 2] = fbm(x, y, 3, 24, 3) * 255; d[i + 3] = 255; }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}

/** What every shader in the sea shares. `throughSea(col, d, solid)`: the colour of something seen from the camera along `d`, after the sea has had its share. `seaDay(p)`: how much it is First Morning at a place, 0 to 1. */
export const SEA_GLSL = /* glsl */ `
uniform vec4 uSea[${ROWS}]; uniform vec4 uDay[${POOLS}]; uniform vec4 uPane[${PANES}]; uniform vec4 uHang[${PANES}];
float seaSwell(vec2 p){ float t = uSea[1].w; p *= uSea[2].w; return (0.055 * sin(p.x * 0.9 + t * 0.8 + p.y * 0.3) + 0.035 * sin(p.x * 2.1 - t * 1.1 + p.y * 0.7)) * (1.0 + 0.7 * abs(uSea[9].w)) / uSea[2].w; }
float seaDay(vec3 p){ float m = 0.0; for (int i = 0; i < ${POOLS}; i++) { vec4 q = uDay[i]; if (i > 0 && q.z <= 0.02) break; if (q.z > 0.02) { vec3 v = p - vec3(q.xy, -0.6); v.z *= v.z < 0.0 ? 0.62 : 0.9; float a = q.w * 2.4; float e = length(v) + 0.35 * sin(v.x * 0.9 + a) * sin(v.y * 0.8 - a); m = max(m, smoothstep(q.z, q.z * 0.66, e)); } } return m; }
const vec3 DAY_TOP = vec3(0.14, 0.66, 0.62), DAY_MID = vec3(0.010, 0.36, 0.46), DAY_DEEP = vec3(0.004, 0.085, 0.26);
/** From, to (0..1) of the part of the line of sight that lies in the sea. */
vec2 seaPart(vec3 c, vec3 d){ float a = 0.0, b = 1.0, H = uSea[0].x;
  float t = (H - c.y) / (abs(d.y) < 1e-4 ? 1e-4 : d.y); if (d.y < 0.0) a = max(a, t); else b = min(b, t); if (abs(d.y) < 1e-4 && c.y > H) b = -1.0;
  t = (uSea[0].y - c.z) / (d.z > -1e-4 ? -1e-4 : d.z); a = max(a, t); return vec2(a, max(a, b)); }
vec3 seaBody(float dep, float day){ float k = 1.0 - exp(-max(0.0, dep) * uSea[3].w); vec3 s = mix(uSea[2].rgb, DAY_TOP, day), m = mix(uSea[6].rgb, DAY_MID, day), e = mix(uSea[3].rgb, DAY_DEEP, day); return k < 0.5 ? mix(s, m, k * 2.0) : mix(m, e, k * 2.0 - 1.0); }
/** 1 just round him while he is near the surface: there the sea is clear, so that he is never lost in it. */
float seaClear(vec3 P){ vec2 v = vec2(P.x - uSea[1].x, max(0.0, -P.z - 0.4) * 1.5); return (1.0 - step(1e-3, uSea[9].x)) * smoothstep(2.6, 1.1, length(v)) * smoothstep(2.4, 1.4, abs(P.y - uSea[1].y)); }
/** 1 on himself and what touches him: he keeps his own colours in the sea. */
float seaHim(vec3 P){ return (1.0 - step(1e-3, uSea[9].x)) * smoothstep(1.25, 0.75, length(P - vec3(uSea[1].xy - vec2(0.0, 0.1), 0.1))); }
/** Bands of light that wander over whatever lies in it. */
float seaWeb(vec3 P){ float s = uSea[2].w, t = uSea[1].w; vec2 q = vec2(P.x + P.z * 0.6, P.y * 0.8 + P.z * 0.5) * s * (uSea[9].x > 0.0 ? 0.5 : 1.0), e = vec2(sin(q.y * 1.3 + t * 0.6), sin(q.x * 1.1 - t * 0.5)); float n = sin(q.x * 2.1 + e.x * 1.6 + t * 0.7) * sin(q.y * 1.7 + e.y * 1.8 - t * 0.5); return pow(1.0 - abs(n), 7.0) * (0.6 + 0.4 * sin(q.x * 0.5 - q.y * 0.7 + t * 0.3)); }
vec3 seaVeil(vec3 col, vec3 c, vec3 u, float from, float len, float dep, float below, vec3 P, float solid, float hx){
  float day = seaDay(c + u * (from + min(len, 7.0) * 0.5)), him = solid > 0.5 ? seaHim(P) : 0.0; below *= 1.0 - 0.8 * him;
  col *= mix(vec3(1.0), mix(uSea[6].rgb, vec3(0.16, 0.62, 0.70), day) * 1.4 + 0.25, (1.0 - exp(-below * 0.22)) * solid); col += solid * seaWeb(P) * exp(-below * 0.3) * uSea[5].rgb * 0.34 * (1.0 + 0.9 * day) * (0.10 + 1.1 * col) * (1.0 - him);
  /* what stands close to the cut takes some of its colour too */ float k = 1.0 - exp(-(len + solid * 5.0 * (1.0 - exp(-below * 1.5))) * uSea[0].z * (1.0 - 0.35 * day) * (1.0 - 0.75 * him)); vec3 body = seaBody(dep, day); float t = uSea[1].w;
  if (uSea[9].x <= 0.0) { float g = sin(hx * 0.9 + sin(hx * 0.37 + t * 0.13) * 2.0 + dep * 0.35 + t * 0.10) * sin(hx * 0.43 - t * 0.07 + 1.7 + dep * 0.2); body += mix(uSea[2].rgb, vec3(0.40, 0.72, 0.60), day) * smoothstep(0.25, 1.0, g) * exp(-max(0.0, dep) * 0.22) * 0.45; }
  // His light in the mist: how near the line of sight passes to him.
  float near = clamp(dot(vec3(uSea[1].xy, 0.0) - c, u), from, from + len), r = length(c + u * near - vec3(uSea[1].xy, 0.0)); body += vec3(1.0, 0.52, 0.18) * uSea[1].z * (1.0 - 0.6 * day) * (0.55 / (1.0 + r * r * 0.9));
  return mix(col, body, k); }
/** solid: 1 on things, 0 on the sky. */
vec3 throughSea(vec3 col, vec3 d, float solid){
  vec3 c = cameraPosition, P = c + d; float L = length(d), H = uSea[0].x; vec3 u = d / L;
  if (uSea[0].w > 0.5) {
    vec2 s = seaPart(c, d); float len = (s.y - s.x) * L, dy = P.y - H - seaSwell(P.xz), in01 = step(P.z, uSea[0].y);
    // Things lit from beneath by the sea, and the bright line where they stand in it.
    col += col * uSea[2].rgb * solid * uSea[6].w * exp(-max(0.0, dy) * 0.42) * step(0.0, dy) * (1.0 - 0.6 * seaHim(P));
    float w = uSea[9].x > 0.0 ? 0.022 : 0.05 + L * 0.0011, line = (exp(-pow(dy / w, 2.0)) + 0.35 * exp(-max(0.0, dy) * 5.0 * uSea[2].w) * step(0.0, dy)) * in01 * solid;
    if (len > 0.0) { float y0 = c.y + d.y * s.x, y1 = c.y + d.y * (s.x + min(s.y - s.x, 9.0 / L)); col = seaVeil(col, c, u, s.x * L, len, H - 0.5 * (y0 + y1), max(0.0, -dy), P, solid, c.x + d.x * s.x); }
    line *= (1.0 - 0.75 * seaClear(P)) * (1.0 - seaHim(P)); col += line * uSea[5].rgb * uSea[5].w * exp(-L * 0.006);
  }
  #ifdef SEA_PANES
  for (int i = 0; i < ${PANES}; i++) { vec4 q = uPane[i]; if (q.w <= q.y + 0.01) continue;
    vec3 lo = vec3(q.xy, uHang[i].z), hi = vec3(q.zw, uSea[0].y), e = 1.0 / (abs(d) + 1e-5) * sign(d + 1e-7), t0 = (lo - c) * e, t1 = (hi - c) * e, a = min(t0, t1), b = max(t0, t1); float from = max(max(a.x, a.y), max(a.z, 0.0)), to = min(min(b.x, b.y), min(b.z, 1.0));
    float hang = uHang[i].x, face = hang > 0.5 ? q.y : q.w, dy = (P.y - face - seaSwell(P.xz)) * (hang > 0.5 ? -1.0 : 1.0), ww = 0.2 * sin(P.z * 1.7 + uSea[1].w * 0.9) + 0.1 * sin(P.z * 3.9 - uSea[1].w * 1.3), in01 = step(P.z, hi.z) * smoothstep(lo.z, lo.z + 0.6, P.z) * smoothstep(q.x + 0.1, q.x + 0.9, P.x + ww) * smoothstep(q.z - 0.1, q.z - 0.9, P.x + ww);
    if (to > from) { float mx = c.x + d.x * 0.5 * (from + to), wob = 0.5 * sin(P.y * 1.1 + uSea[1].w * 0.4 + float(i)), w = min(2.6, (q.z - q.x) * 0.4), len = (to - from) * L * smoothstep(0.0, w, mx - q.x + wob * step(0.8, w) * 0.5) * smoothstep(0.0, w, q.z - mx + wob * 0.5), my = c.y + d.y * (from + min(to - from, 9.0 / L) * 0.5); col = seaVeil(col, c, u, from * L, len * (1.0 + 1.2 * hang), abs(my - face), max(0.0, -dy) * in01, P, solid * in01, c.x + d.x * from); }
    col += (exp(-pow(dy / (0.05 + L * 0.0011), 2.0)) * in01 * solid + 0.0) * uSea[5].rgb * uSea[5].w * exp(-L * 0.006);
    // What lies under a hanging one is lit by it from above, what stands in one from beneath.
    float off = length(max(vec2(max(q.x - P.x, P.x - q.z), 0.0), 0.0)); col += col * uSea[2].rgb * solid * uSea[6].w * 0.8 * exp(-max(0.0, dy) * 0.2 - off * 0.35) * step(0.0, dy) * step(P.z, hi.z + 2.0); }
  #endif
  return col; }`;
/** What things look like in First Morning: their own colours, a warm low sun with its shadows, a blue sky from above. Written once more from the material's own colour, whatever the light of the night is. */
const DAYLIGHT = /* glsl */ `
#if defined(STANDARD) || defined(LAMBERT) || defined(PHONG)
  float mDay = max(seaDay(cameraPosition + dW), smoothstep(0.35, 0.95, uSea[10].x)); if (mDay > 0.002) { float sh = 1.0;
    #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
      if (receiveShadow) { DirectionalLightShadow dl = directionalLightShadows[0]; sh = getShadow(directionalShadowMap[0], dl.shadowMapSize, dl.shadowIntensity, dl.shadowBias, dl.shadowRadius, vDirectionalShadowCoord[0]); }
    #endif
    vec3 wn = transpose(mat3(viewMatrix)) * normal; vec3 a = diffuseColor.rgb, day = a * (mix(vec3(0.34, 0.30, 0.22), vec3(0.42, 0.62, 0.78), wn.y * 0.5 + 0.5) * 0.85 + vec3(1.12, 0.92, 0.62) * max(0.0, dot(wn, normalize(vec3(-11.0, 20.0, 17.0)))) * sh);
    #ifdef STANDARD
      day = day * (1.0 - 0.55 * metalnessFactor) + min(totalSpecular, vec3(0.5)) * 0.7 + min(totalEmissiveRadiance, vec3(1.6)) * 0.55;
    #else
      day += totalEmissiveRadiance * 0.6;
    #endif
    // Pale things keep their colour: what is brighter than paper in the sun is held back.
    day /= 1.0 + 0.55 * max(0.0, dot(day, vec3(0.3, 0.5, 0.2)) - 0.45);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, day * (gl_FragColor.a > 0.0 ? 1.0 : 0.0), mDay); }
#endif`;
/** Shaders that already know. */
const wet = new WeakSet<THREE.Material>();
/** Lets a material know of the sea and of First Morning. main.ts does it to everything a place has when it is built; whoever makes a material later does it himself. A ShaderMaterial is left alone unless it includes three.js's fog; without fog (`fog: false`) nothing knows of the sea. Call it before the material is drawn for the first time. */
export function drench<T extends THREE.Material>(m: T, panes = false): T {
  const s = m as unknown as THREE.ShaderMaterial, own = s.isShaderMaterial === true;
  if (wet.has(m) || (m as unknown as { fog?: boolean }).fog !== true || own && !s.fragmentShader.includes('#include <fog_fragment>')) return m; wet.add(m);
  // Light that is laid over the picture is dimmed by the sea, not covered with it.
  const light = m.blending === THREE.AdditiveBlending, first = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => {
    first.call(m, sh, r); Object.assign(sh.uniforms, SEA); const end = (t: string, more: string) => { const i = t.lastIndexOf('}'); return `${t.slice(0, i)}\n${more}\n${t.slice(i)}`; };
    const vary = 'vSeaV = mvPosition.xyz;'; let v = sh.vertexShader, f = sh.fragmentShader;
    v = v.includes('#include <fog_vertex>') ? v.replace('#include <fog_vertex>', `#include <fog_vertex>\n${vary}`) : end(v, vary); sh.vertexShader = `varying vec3 vSeaV;\n${v}`;
    // The night's own fog: over the sea a glow lies low, higher up things fade into the colour of the far land.
    const haze = /* glsl */ `{ float hi = max(0.0, cameraPosition.y + dW.y - uSea[0].x), ff = smoothstep(fogNear, fogFar, length(dW)); gl_FragColor.rgb = ${light ? 'gl_FragColor.rgb * (1.0 - ff)' : 'mix(gl_FragColor.rgb, uSea[0].w > 0.5 ? mix(uSea[4].rgb, fogColor, 1.0 - exp(-hi * uSea[4].w)) : fogColor, ff * (uSea[0].w > 0.5 ? step(0.0, cameraPosition.y + dW.y - uSea[0].x) : 1.0))'}; }`;
    const sea = light ? 'gl_FragColor.rgb *= exp(-max(0.0, (seaPart(cameraPosition, dW).y - seaPart(cameraPosition, dW).x) * length(dW)) * uSea[0].z * uSea[0].w);' : 'gl_FragColor.rgb = throughSea(gl_FragColor.rgb, dW, 1.0);';
    const mine = (fog: boolean) => `{ vec3 dW = transpose(mat3(viewMatrix)) * vSeaV;\n${light ? '' : DAYLIGHT}\n${fog ? haze : ''}\n${sea} }`;
    f = f.includes('#include <fog_fragment>') ? f.replace('#include <fog_fragment>', mine(true)) : end(f, mine(false)); const at = f.indexOf('void main'); sh.fragmentShader = `${f.slice(0, at)}\nvarying vec3 vSeaV;\n${panes ? '#define SEA_PANES' : ''}\n${SEA_GLSL}\n${f.slice(at)}`;
  };
  m.customProgramCacheKey = () => `${key}|sea${+light}${+panes}`; return m;
}
export const drenchAll = (o: THREE.Object3D, panes = false) => o.traverse(q => { const m = (q as THREE.Mesh).material; if (m) for (const k of Array.isArray(m) ? m : [m]) drench(k, panes); });

/** The colour far things fade into, which turns into the morning's: `Scenery.horizon`. */
export function nightAir(l: SeaLook) { const color = new THREE.Color(l.fog), a = new THREE.Color(l.fog), b = new THREE.Color(SEAS.sunrise.fog); return { color, update(dawn: number) { color.copy(a).lerp(b, dawn); } }; }

const PASS = 'varying vec3 vP; varying vec2 vU; void main(){ vU = uv; vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }';
/** Its skin: mother-of-pearl, combed by a slow stream and folded over itself. `H`: where it lies. Seen exactly from the side, a point of it may come out in front of its front edge: `edge` must not grow there, or the whole picture turns white for a moment. */
const SKIN = /* glsl */ `
vec4 seaSkin(vec3 P, float H, float under){ vec3 d = P - cameraPosition; float L = length(d), t = uSea[1].w, graze = abs(d.y) / L, board = step(1e-3, uSea[9].x); vec2 p = P.xz * mix(vec2(0.045, 0.11), vec2(0.16, 0.2), board);
  vec2 w = texture2D(uGrain, (p + vec2(t * 0.02, 0.0)) * 0.125).rg; w.y = texture2D(uGrain, (p * 1.3 + vec2(5.2, t * 0.015)) * 0.125).g; float n = texture2D(uGrain, (p * 0.8 + w * 2.6 + vec2(-t * 0.03, 0.0)) * 0.125).r;
  float far = smoothstep(18.0, 120.0, L), f = n * 6.0 + w.x * 2.0, thread = pow(0.5 + 0.5 * sin(f * 3.4557), 6.0), fine = pow(0.5 + 0.5 * sin(f * 10.367 + 1.0), 14.0) * (1.0 - far), day = max(seaDay(P), smoothstep(0.35, 0.95, uSea[10].x));
  vec3 pearl = mix(uSea[2].rgb, uSea[7].rgb, smoothstep(0.32, 0.62, n)); pearl = mix(pearl, uSea[8].rgb, smoothstep(0.52, 0.78, w.y + n * 0.2));
  vec3 c = pearl * (0.50 + 0.42 * smoothstep(0.2, 0.7, n)) + uSea[5].rgb * (thread * 0.26 + fine * 0.16); c = mix(c, uSea[6].rgb, (1.0 - smoothstep(0.24, 0.44 + 0.3 * max(0.0, uSea[10].w - 0.45), n)) * uSea[10].w);
  if (board > 0.5) c = mix(c * 0.86, uSea[6].rgb * 0.8, smoothstep(0.6, 0.36, n) * 0.6);
  // In First Morning it is water: blue, with small quick lights on it.
  { float g = texture2D(uGrain, P.xz * vec2(0.09, 0.16) + vec2(t * 0.012, t * 0.02)).b * texture2D(uGrain, P.xz * vec2(0.13, 0.11) - vec2(t * 0.017, 0.0)).b; vec3 blue = mix(vec3(0.02, 0.30, 0.42), vec3(0.20, 0.78, 0.74), smoothstep(0.25, 0.62, n)) + vec3(1.0, 0.97, 0.82) * (smoothstep(0.30, 0.40, g) * 0.9 * (1.0 - far) + thread * 0.10); c = mix(c, blue, day); }
  vec2 h = P.xz - vec2(uSea[1].x, 0.0); c += vec3(1.0, 0.45, 0.14) * uSea[1].z * 0.8 / (1.0 + dot(h, h) * 0.35 + pow(uSea[1].y - H, 2.0) * 0.5);
  c = mix(c, mix(uSea[4].rgb, vec3(0.80, 0.92, 0.86), uSea[10].x), smoothstep(60.0, 260.0, L) * 0.85);
  float a = mix(uSea[7].w, 1.0, 1.0 - exp(-L * uSea[8].w)); a = clamp(mix(a, 1.0, far) + thread * 0.25, 0.0, 1.0);
  if (under > 0.5) { c = mix(mix(uSea[2].rgb, vec3(0.45, 0.95, 0.85), day), uSea[5].rgb, 0.35 + 0.5 * thread) * (0.7 + 0.6 * smoothstep(0.02, 0.35, graze)); a = 0.9; c = mix(c, uSea[2].rgb, 1.0 - exp(-L * 0.02)); if (under > 1.5) { c = mix(mix(uSea[6].rgb, vec3(0.05, 0.42, 0.52), day), mix(pearl, vec3(0.2, 0.8, 0.75), day) * 0.85, smoothstep(0.30, 0.68, n)) * (0.55 + 0.45 * smoothstep(0.0, 0.3, graze)) + uSea[5].rgb * (thread * 0.45 + fine * 0.22); a = 0.94; } }
  float edge = exp(-max(0.0, uSea[0].y - P.z) * 3.2) * (1.0 - board); c = mix(c, uSea[5].rgb * 1.25, edge * 0.8); a = max(a, edge * 0.95); return vec4(c, a * (1.0 - 0.86 * seaClear(P) * smoothstep(0.0, 0.5, uSea[0].y - P.z))); }`;
/** The front edge: a bright line along the cut, mist that rolls off it, light that hangs from it. `y`: how far above it, `lively`: how much it smokes. */
const EDGE = /* glsl */ `
vec4 seaEdge(float x, float y, float lively){ float t = uSea[1].w, n = texture2D(uGrain, vec2(x * 0.5 - t * 0.12, y * 0.9 - t * 0.05) * 0.125).r, m = texture2D(uGrain, vec2(x * 1.4 + t * 0.1 + n * 2.0, y * 2.2 - t * 0.12) * 0.125).g;
  float line = exp(-pow(y / 0.045, 2.0)), up = y > 0.0 ? exp(-y * (3.2 - 2.2 * n) / (1.0 + 0.8 * lively)) * smoothstep(0.38, 0.8, m + 0.08 * lively) * 0.75 : 0.0, down = y < 0.0 ? exp(y * 2.4) * 0.35 * (0.5 + m) : 0.0, a = clamp(line + up + down, 0.0, 1.0) * (1.0 - 0.8 * seaClear(vP));
  return vec4(mix(mix(uSea[2].rgb, vec3(0.55, 0.95, 0.85), seaDay(vec3(x, uSea[0].x, uSea[0].y))), uSea[5].rgb * 1.3, clamp(line + 0.35, 0.0, 1.0)), a); }`;
/** A piece of sea in the air, seen from the side. `hangs`: its surface is below, and above it frays into cloud. Otherwise it is a pillar that stands: light falls through it, its two sides are seams of light. `q`: from its left end and its surface, both in units; `w`: its width. */
const BODY = /* glsl */ `
vec4 seaBodySide(vec2 q, float w, float h, float hangs, float day){ float t = uSea[1].w, side = min(q.x, w - q.x);
  if (hangs > 0.5) { float n = texture2D(uGrain, vec2(vP.x * 0.035 + t * 0.004, q.y * 0.10 - t * 0.006)).r, m = texture2D(uGrain, vec2(vP.x * 0.05 - t * 0.006 + n * 0.3, q.y * 0.22 + n * 0.2)).g, fil = pow(0.5 + 0.5 * sin((n * 5.0 + m * 2.0) * 3.4557), 7.0);
    float a = smoothstep(0.0, 1.0, (side - 0.3) / min(5.0, w * 0.4) * 1.7 - 1.1 * n + 0.35) * (1.0 - smoothstep(0.15, 1.0, q.y / h + (n - 0.5) * 0.9)) * step(0.0, q.y);
    vec3 c = mix(uSea[2].rgb * 0.7, seaBody(q.y * 0.9 + 3.0 + (n - 0.5) * 5.0, day), smoothstep(0.0, 1.1, q.y + n * 0.5)); c = mix(c, uSea[7].rgb * 0.75, smoothstep(0.5, 0.75, m) * 0.28) + uSea[5].rgb * fil * 0.15 * exp(-q.y * 0.18); return vec4(c, a * 0.93 * smoothstep(0.0, 0.10, side)); }
  float wob = 0.22 * sin(vP.y * 0.8 + t * 1.3) + 0.12 * sin(vP.y * 2.1 - t * 1.9), s = side + wob - 0.35, n = texture2D(uGrain, vec2(vP.x * 0.16, vP.y * 0.018 + t * 0.05)).r, m = texture2D(uGrain, vec2(vP.x * 0.4 + 0.3, vP.y * 0.03 + t * 0.09)).g;
  float seam = exp(-pow(s / 0.055, 2.0)) * (0.35 + 0.65 * smoothstep(0.35, 0.65, texture2D(uGrain, vec2(q.x * 0.01, vP.y * 0.05 + t * 0.06)).r)) + 0.4 * exp(-max(0.0, s) * 2.2) * step(0.0, s), rays = smoothstep(0.52, 0.78, n) * 0.55 + pow(smoothstep(0.55, 0.8, m), 2.0) * 0.6, a = smoothstep(-0.05, 0.5, s) * (0.30 + 0.45 * rays) + seam * 0.7;
  vec3 c = mix(mix(uSea[6].rgb, uSea[2].rgb, 0.35 + 0.65 * rays), uSea[5].rgb, clamp(seam * 0.75 + rays * 0.2, 0.0, 1.0)); return vec4(c, clamp(a, 0.0, 0.92)); }`;
const sheet = (frag: string, more: Record<string, THREE.IUniform> = {}, side: THREE.Side = THREE.FrontSide) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side, uniforms: { ...SEA, ...more }, vertexShader: PASS, fragmentShader: `varying vec3 vP; varying vec2 vU; uniform sampler2D uGrain; uniform vec4 uBox; uniform float uUp; ${SEA_GLSL}${SKIN}${EDGE}${BODY}\nvoid main(){ ${frag} }` });
const flat = (g: THREE.BufferGeometry, m: THREE.Material, order: number) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = order; return o; };
/** The night over it: a sphere that goes along with the camera. It is the sky of any place that wants it (`skyOf`), and turns into the morning when the bell is rung. */
export function skyOf(l: SeaLook) {
  const c = (h: number) => ({ value: new THREE.Color(h) });
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...SEA, uTop: c(l.top), uLow: c(l.low), uBand: c(l.band), uStar: c(l.star), uFog: c(l.fog), uStars: { value: l.stars ?? 1 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * viewMatrix * vec4(cameraPosition + position, 1.0); }',
    fragmentShader: `varying vec3 vD; uniform vec3 uTop, uLow, uBand, uStar, uFog; uniform float uStars; uniform sampler2D uGrain; ${SEA_GLSL} float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main(){ vec3 d = normalize(vD); float h = d.y, dawn = uSea[10].x; vec3 c = mix(uLow, uTop, smoothstep(0.02, 0.40, h)); c = mix(mix(uBand, uLow, 0.35), c, smoothstep(0.0, 0.16, h)); c = mix(uSea[0].w > 0.5 ? uSea[4].rgb : uFog, c, smoothstep(-0.02, 0.055, h));
        vec2 a = vec2(atan(d.x, -d.z), d.y) * 60.0, i = floor(a), f = fract(a) - 0.5; float v = h21(i); vec2 o = vec2(h21(i + 7.0), h21(i + 13.0)) - 0.5; float st = step(0.86, v) * smoothstep(0.10 * v, 0.0, length(f - o * 0.7)); c += uStar * st * uStars * (1.0 - dawn) * (0.7 + 0.6 * sin(uSea[1].w * (1.0 + v * 2.0) + v * 60.0)) * smoothstep(0.03, 0.2, h) * 1.6;
        // Long slow rivers of the other colour in the night.
        float w = texture2D(uGrain, a * vec2(0.0065, 0.0075)).g, r = texture2D(uGrain, vec2(a.x * 0.05 + a.y * 0.12, a.y * 0.09 - a.x * 0.02) * 0.125 + w * 0.175).r; c += mix(uLow, uStar, 0.25) * smoothstep(0.5, 0.75, r) * 0.38 * smoothstep(0.02, 0.3, h) * (1.0 - 0.6 * dawn);
        vec3 day = mix(vec3(0.98, 0.72, 0.40), mix(vec3(0.42, 0.80, 0.74), vec3(0.07, 0.34, 0.62), smoothstep(0.06, 0.45, h)), smoothstep(-0.01, 0.14, h)) + vec3(0.5, 0.4, 0.2) * smoothstep(0.55, 0.75, r) * smoothstep(0.02, 0.3, h) * 0.5; c = mix(c, day, dawn);
        gl_FragColor = vec4(throughSea(c, d * 380.0, 0.0), 1.0); }` });
  return flat(new THREE.SphereGeometry(400, 32, 24), m, -10);
}

/** A sea as main.ts lays it over a place. `update`: `h` where its surface is now, `v` how fast it moves, `pools` the mornings, `dawn` how far the bell has turned the night into day. */
export interface Sea { group: THREE.Group; update(o: { h: number; v: number; hx: number; hy: number; time: number; dt: number; dawn: number; camera: THREE.Vector3; /** width by height of the picture */ aspect: number; pools: Pool[]; goal: { x: number; y: number } }): void; /** small waters (`LevelData.waters`): how full each is, 0 to 1 */ fill(i: number, k: number): void; reset(): void }
export function createSea(l: SeaLook, on = true, waters: (Box & { hangs?: boolean; back?: number; wake?: number })[] = []): Sea {
  useSea(l, on); const group = new THREE.Group(); group.name = 'sea';
  const top = flat(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), sheet('gl_FragColor = seaSkin(vP, uSea[0].x, step(cameraPosition.y, uSea[0].x));', {}, THREE.DoubleSide), 3), edge = flat(new THREE.PlaneGeometry(1, 1), sheet('gl_FragColor = seaEdge(vP.x, vP.y - uSea[0].x - seaSwell(vP.xz), abs(uSea[9].w));'), 4); if (on) group.add(top, edge);
  const panes = waters.map((q, i) => {
    const uBox = { value: new THREE.Vector4(q.x, q.y, q.x + q.w, q.y + q.h) }, uUp = { value: 1 }, y = q.hangs ? q.y : q.y + q.h, back = q.back ?? (q.hangs ? -16 : -4), /* it comes down out of a sea that hangs over it */ falls = !q.hangs && waters.some(o => o.hangs && q.x >= o.x && q.x + q.w <= o.x + o.w && o.y < y && o.y + o.h > y);
    // Its two open sides fade, so that it lies in the air like a cloud and not like a box.
    const soft = 'float w = min(3.4, (uBox.z - uBox.x) * 0.4), s0 = min(vP.x - uBox.x, uBox.z - vP.x) / w, s = smoothstep(0.0, 1.0, s0 * 1.5 - 0.8 * texture2D(uGrain, vP.xz * vec2(0.05, 0.09) + vec2(uSea[1].w * 0.004, vP.y * 0.06)).r + 0.15) * smoothstep(0.0, 0.15, s0);', skin = flat(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), sheet(`${soft} gl_FragColor = seaSkin(vP, vP.y, ${q.hangs ? '2.0 * step(cameraPosition.y, vP.y)' : 'step(cameraPosition.y, vP.y)'}); gl_FragColor.a *= s * uUp;`, { uBox, uUp }, THREE.DoubleSide), 3), rim = flat(new THREE.PlaneGeometry(1, 1), sheet(`${soft} gl_FragColor = seaEdge(vP.x, (vP.y - ${y.toFixed(3)} - seaSwell(vP.xz))${q.hangs ? ' * -1.0' : ''}, 0.3); gl_FragColor.a *= s * uUp;`, { uBox, uUp }), 4);
    const z = l.front ?? 2.1, side = flat(new THREE.PlaneGeometry(1, 1), sheet(`float w = uBox.z - uBox.x, h = uBox.w - uBox.y; gl_FragColor = seaBodySide(vec2(vP.x - uBox.x, ${q.hangs ? 'vP.y - uBox.y - seaSwell(vP.xz)' : 'uBox.w - vP.y'}), w, h, ${q.hangs ? '1.0' : '0.0'}, seaDay(vP));${falls ? ' gl_FragColor.a *= smoothstep(uBox.w - h * uUp - 0.6, uBox.w - h * uUp + 1.2, vP.y);' : q.hangs ? '' : ' gl_FragColor.a *= uUp;'}`, { uBox, uUp }), 3.5);
    side.scale.set(q.w, q.h, 1); side.position.set(q.x + q.w / 2, q.y + q.h / 2, q.hangs ? z : back); group.add(side); skin.visible = !falls;
    skin.scale.set(q.w, 1, z - back); skin.position.set(q.x + q.w / 2, y, (z + back) / 2); rim.scale.set(q.w, 6, 1); rim.position.set(q.x + q.w / 2, y, z + 0.01 + i * 0.002); group.add(skin, rim); side.frustumCulled = skin.frustumCulled = rim.frustumCulled = true; return { q, skin, rim, side, falls, uUp, back, k: 1 };
  });
  const pools = [...panes.keys()]; let live = 0, dawnR = 0;
  return {
    group,
    fill(i, k) { const p = panes[i]; if (p) p.k = k; },
    reset() { live = dawnR = 0; S[39] = 0; S[40] = 0; },
    update(o) {
      S[0] = o.h; S[4] = o.hx; S[5] = o.hy + 0.6; S[7] = o.time; live += (o.v / 3.2 - live) * (1 - Math.exp(-2.2 * o.dt)); S[39] = live; S[40] = o.dawn;
      const z = S[1]; top.scale.set(700, 1, 420); top.position.set(o.camera.x, o.h, z - 210); edge.scale.set(120, 6, 1); edge.position.set(o.camera.x, o.h, z + 0.01);
      // The nearest mornings. The first place is for the one that comes with the bell and does not stop.
      dawnR = o.dawn * o.dawn * 260; SEA.uDay.value[0].set(o.goal.x, o.goal.y + 1.5, dawnR, 0); /* those out of the picture cost nothing: `seaDay` stops at the first empty one */ const half = (o.camera.z + 16) * 0.2868 * o.aspect; const near = o.pools.filter(p => p.r > 0.02 && (o.dawn > 0 || Math.abs(p.x - o.camera.x) < half + p.r * 1.7)).sort((a, b) => Math.abs(a.x - o.camera.x) - Math.abs(b.x - o.camera.x)); for (let i = 1; i < POOLS; i++) { const p = near[i - 1]; if (p) SEA.uDay.value[i].set(p.x, p.y, p.r, o.pools.indexOf(p) * 1.7); else SEA.uDay.value[i].z = 0; }
      if (panes.length) { const off = (i: number) => Math.max(0, panes[i].q.x - o.camera.x, o.camera.x - panes[i].q.x - panes[i].q.w); pools.sort((a, b) => off(a) - off(b)); for (let j = 0; j < PANES; j++) { const p = panes[pools[j]], a = SEA.uPane.value[j]; if (!p || p.k <= 0.001) { a.set(0, -999, 0, -999); continue; } const { q, k } = p; a.set(q.x, q.hangs || p.falls ? q.y + q.h * (1 - k) : q.y, q.x + q.w, q.hangs || p.falls ? q.y + q.h : q.y + q.h * k); SEA.uHang.value[j].set(q.hangs ? 1 : 0, k, p.back, 0); } }
      for (const p of panes) { const on = p.k > 0.02; p.side.visible = on && (p.falls || !!p.q.hangs || p.q.h > p.q.w * 1.2); p.skin.visible = p.rim.visible = on && !p.falls; p.uUp.value = p.k; }
    },
  };
}
/** How much it is First Morning at a place in the plane he walks in, 0 to 1: for whoever opens windows or turns over in bed. */
export function morningAt(x: number, y: number) {
  let m = S[40]; for (const q of SEA.uDay.value) if (q.z > 0.02) m = Math.max(m, THREE.MathUtils.smoothstep(q.z - Math.hypot(x - q.x, y - q.y), 0, q.z * 0.34)); return m;
}
/** The surface as it is drawn, with its swell: for whatever bobs on it. */
export const seaTop = (x: number, z = 0) => { const t = S[7], s = S[10] || 1; x *= s; z *= s; return S[0] + ((0.055 * Math.sin(x * 0.9 + t * 0.8 + z * 0.3) + 0.035 * Math.sin(x * 2.1 - t * 1.1 + z * 0.7)) * (1 + 0.7 * Math.abs(S[39]))) / s; };
