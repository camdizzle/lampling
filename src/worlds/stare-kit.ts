/** What The Staring Field is made of: sunflowers that turn in the shader, by day to the sun and in a pool of night to the lantern, and one material for them and for the earth they grow in. */
import * as THREE from 'three';
import { U, enliven, noise } from '../art';
import { level } from '../level';
import { NOISE } from './noon-kit';
import { C, Heap, TAU, clamp, curve, lerp, smooth, type P3 } from './reef-kit';
export { C, Heap, TAU, clamp, curve as curve3, lerp, smooth, type P3 };

/** Day: ivory, palest green, violet ink. Night: violet black and cream; apricot only where his light falls. */
export const PAPER = { petal: C(0xfff6dc), back: C(0xe9e6c4), stalk: C(0x8cc254), leaf: C(0x5a9e4a), seed: C(0x322c80), rim: C(0x7a6cba), ground: C(0xf8dfa6), loam: C(0xdf9f62), root: C(0xfaf3e2), ink: C(0x3b3a86) };
export const NIGHT = { low: 'vec3(0.050, 0.022, 0.105)', high: 'vec3(0.012, 0.005, 0.034)' };

// ---------------------------------------------------------------- the lie of the land
export const VALLEY = -15, FRONT = 1.25, BACK = -1.9;
const STEP = 0.25, X0 = -70, N = 1400; let sums = new Float32Array(N + 1);
/** What he walks on and what never goes away. */
export const floors = () => level.solids.filter(o => o.kind === 'ground' && o.wake === undefined);
/** The height of the path at x, or the valley. The walls that close the world do not count. */
export const pathAt = (x: number, all = floors()) => all.reduce((a, o) => (x >= o.x && x <= o.x + o.w && o.w > 2.5 ? Math.max(a, o.y + o.h) : a), VALLEY);
/** Read from the level when it is built. */
export function survey() { const all = floors().filter(o => o.w > 1.1), first = all.find(o => o.w > 3)!, last = all[all.length - 1]; sums = new Float32Array(N + 1);
  for (let i = 0; i < N; i++) { const x = X0 + i * STEP, wall = all.filter(o => o.w <= 2.5 && o.h > 20); let y = VALLEY; for (const o of all) if (!wall.includes(o) && x >= o.x && x <= o.x + o.w) y = Math.max(y, o.y + o.h); if (x < first.x + 1) y = first.y + first.h; if (x > last.x - 1) y = 12; sums[i + 1] = sums[i] + y; } }
/** The path's height, averaged over `w` to each side. */
const mean = (x: number, w: number) => { const a = clamp((x - w - X0) / STEP, 0, N - 1), b = clamp((x + w - X0) / STEP, a + 1, N), q = (v: number) => { const i = Math.min(N - 1, Math.floor(v)); return lerp(sums[i], sums[i + 1], v - i); }; return (q(b) - q(a)) / (b - a); };
/** The field behind the path and the slope in front of it. */
export function fieldAt(x: number, z: number) {
  if (z > 0) { const d = Math.max(0, z - FRONT); return mean(x, 1.5 + d * 1.3) - 2.1 - d * 0.50 + 0.5 * (noise(x * 0.22, z * 0.3) - 0.5); }
  const d = Math.max(0, BACK - z), far = smooth(d, 14, 90), near = mean(x, 0.7 + d * 0.8), wide = mean(x, 46);
  return lerp(near, wide - 1, smooth(d, 10, 70)) - 0.12 - 0.45 * smooth(d, 0, 2.5) + smooth(d, 2, 16) * 1.1 * (noise(x * 0.09, z * 0.09, 3) - 0.35) + far * (19 * Math.pow(noise(x * 0.016 + 3.7, z * 0.018, 9), 1.8) - 3.6);
}

// ---------------------------------------------------------------- the flower, as the vertex shader builds it
/** Head space: the disc lies in x, y with its rim at 1; z is out of the face. `aPart`: 0 head, 1 stalk, 2 leaf; then how far along, across, and how much of it is seed. */
const HEAD = /* glsl */ `
attribute vec4 aPart; varying vec4 vPart; varying vec2 vDisc; varying float vSeed;
float fR, fCurl, fTall, fThick; vec3 fRoot, fHead, fN, fA, fB;
/** How far inside the night the line of sight to w is; below 0 outside. The hero's own bubble does not count. */
float darkAt(vec3 w){ vec3 c = cameraPosition; vec2 p = c.xy + (w.xy - c.xy) * (c.z / max(1.0, c.z - w.z)); float d = -9.0; for (int i = 1; i < 8; i++) { vec4 q = uNights[i]; if (q.z > 0.02) d = max(d, q.z - length(p - q.xy)); } return d; }
vec3 stemAt(float t, out vec3 dir){ vec3 p3 = fHead - fN * 0.13 * fR, p2 = p3 - fN * fR * 1.05 - vec3(0.0, 0.12 * fR, 0.0), p0 = fRoot, p1 = fRoot + vec3((fHead.x - fRoot.x) * -0.10, max(0.2, p2.y - fRoot.y) * 0.62, 0.0); float s = 1.0 - t;
  dir = normalize(3.0 * s * s * (p1 - p0) + 6.0 * s * t * (p2 - p1) + 3.0 * t * t * (p3 - p2) + vec3(0.0, 1e-4, 0.0)); return s * s * s * p0 + 3.0 * s * s * t * p1 + 3.0 * s * t * t * p2 + t * t * t * p3; }
void shape(inout vec3 p, inout vec3 n){ vPart = aPart; vDisc = p.xy; vec3 q = p, m = n;
  if (aPart.x < 0.5 || aPart.x > 2.5) { float r = length(q.xy), k = max(0.0, r - 0.44); q.z += fCurl * k * k * 1.9; m.xy -= normalize(q.xy + 1e-5) * fCurl * k * 2.4; q.xy *= 1.0 - fCurl * k * 0.35;
    p = fHead + (fA * q.x + fB * q.y + fN * q.z) * fR; n = normalize(fA * m.x + fB * m.y + fN * m.z); }
  else { vec3 dir, c = stemAt(aPart.x < 1.5 ? aPart.y : q.z, dir), a = normalize(cross(dir, vec3(0.02, 0.0, 1.0))), b = cross(a, dir);
    if (aPart.x < 1.5) { float w = fThick * (0.052 + 0.07 * pow(1.0 - aPart.y, 6.0) + 0.03 * smoothstep(0.86, 1.0, aPart.y)); p = c + (a * q.x + b * q.y) * w * fR; n = normalize(a * q.x + b * q.y); }
    // Leaves: q.x along, q.y across, q.z where on the stalk; the normal's z tells which way round.
    else { float yaw = vSeed * 40.0 + n.x * 6.2832, e = q.x, y = e * 0.55 - e * e * 0.95; vec3 o = vec3(cos(yaw), 0.0, sin(yaw)), s = vec3(-o.z, 0.0, o.x); float L = fR * 1.15 * (1.0 - 0.35 * q.z); p = c + (o * e + s * q.y + vec3(0.0, y + abs(q.y) * 0.35, 0.0)) * L; n = normalize(vec3(0.0, 1.0, 0.0) - o * (0.55 - 1.9 * e) + s * sign(q.y) * -0.35); } } }`;
const FRAME = /* glsl */ `fA = normalize(cross(vec3(0.0, 1.0, 0.03), fN)); fB = cross(fN, fA);`;
/** The crowd: each decides for itself where to look. */
const CROWD = /* glsl */ `attribute vec4 aRoot, aBody; ${HEAD}
void pose(){ fRoot = aRoot.xyz; fTall = aRoot.w; fR = aBody.x; vSeed = aBody.y; fThick = 1.0; vec3 top = fRoot + vec3(0.0, fTall, 0.0); float j = vSeed * 6.2832, w = smoothstep(0.15 + vSeed * 0.5, 2.0 + vSeed, darkAt(top));
  vec3 sun = normalize(vec3(-0.40 + 0.16 * sin(j * 3.0), 0.88, 0.46 + 0.14 * cos(j * 5.0))), to = uHero + vec3(0.0, 0.55, 0.5) - top; vec3 look = normalize(to); fN = normalize(mix(sun, look, w) + vec3(0.0, 0.30 * w * (1.0 - w), 0.0));
  fCurl = mix(0.55, 0.12, w) + 0.10 * sin(j * 7.0); fHead = top + vec3(fN.x, 0.0, fN.z) * fR * (0.22 + 0.50 * w) - vec3(0.0, 0.32 * fR * w, 0.0);
  float g = sin(uTime * 0.9 + fRoot.x * 0.35 + fRoot.z * 0.21) + 0.5 * sin(uTime * 2.0 + j); fHead.x += g * 0.020 * fTall * (1.0 - 0.6 * w); ${FRAME} }`;
/** Those that carry him, and a few others, are told where to look. aHead: place and curl. aFace: normal and thickness of the stalk. */
const LED = /* glsl */ `attribute vec4 aRoot, aBody, aHead, aFace; ${HEAD}
void pose(){ fRoot = aRoot.xyz; fTall = aRoot.w; fR = aBody.x; vSeed = aBody.y; fHead = aHead.xyz; fCurl = aHead.w; fN = normalize(aFace.xyz); fThick = aFace.w; ${FRAME} }`;
const POSE = { crowd: CROWD, led: LED };

export interface FieldOpts { /** what the vertex shader makes of it */ pose?: 'crowd' | 'led'; /** strength of his light on it */ warm?: number; /** its own light at night */ glow?: number; /** ink on edges by day */ edge?: number; /** more fog with depth */ far?: boolean; /** the cut earth, full of seeds */ earth?: boolean; /** flat cards for the far crowd: petals are cut in the pixel shader */ card?: boolean; wind?: number }
const SEEDS = /* glsl */ `
// Striped seeds, buried every which way. x: how high the skin is here, y: stripe, z: how sure we are to be on a seed.
vec3 seedsAt(vec2 p, float size, float many){ p /= size; vec2 i = floor(p); vec3 best = vec3(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 c = i + vec2(float(x), float(y)); float h = h21(c + 3.1); float k = min(1.0, (many - h) * 7.0); if (k < 0.3) continue; vec2 o = vec2(h21(c + 7.7), h21(c + 11.3)); float a = h21(c + 19.9) * 6.2832, s = k * (0.62 + 0.38 * h21(c + 23.0)); vec2 q = p - c - 0.25 - 0.5 * o; q = mat2(cos(a), sin(a), -sin(a), cos(a)) * q / s;
    float t = clamp(q.x / 0.56 * 0.5 + 0.5, 0.0, 1.0), w = 0.27 * pow(max(0.0, sin(3.14159 * pow(t, 0.72))), 0.8), d = abs(q.y) / max(w, 1e-3), on = (1.0 - smoothstep(0.90, 1.02, d)) * step(0.0, t) * step(t, 0.999); if (abs(q.x) > 0.56) on = 0.0;
    if (on > best.z) best = vec3(sqrt(max(0.0, 1.0 - d * d)), smoothstep(0.35, 0.75, 0.5 + 0.5 * cos(d * sign(q.y) * 8.6)), on); }
  return best; }`;
/** Below this the slope melts into the haze. */
const SINK = /* glsl */ `float sinkAt(vec3 w){ return smoothstep(uSink.x, uSink.y, w.y); }`;
export const SINKING = { value: new THREE.Vector2(-9, -19) };

export function fieldMat(o: FieldOpts = {}, p: THREE.MeshStandardMaterialParameters = {}) {
  const m = enliven(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide, ...p }), { rim: 0.0, wind: o.wind }), prev = m.onBeforeCompile, flower = !!o.pose, card = !!o.card;
  m.onBeforeCompile = (sh, r) => {
    prev.call(m, sh, r); sh.uniforms.uSink = SINKING;
    if (flower) sh.vertexShader = sh.vertexShader.replace('uniform vec3 uHero;', `uniform vec3 uHero; uniform vec4 uNights[8];\n${POSE[o.pose!]}\nvec3 fP, fM;`)
      .replace('#include <beginnormal_vertex>', 'pose(); fP = position; fM = normal; shape(fP, fM); vec3 objectNormal = fM;').replace('#include <begin_vertex>', 'vec3 transformed = fP;');
    else sh.vertexShader = sh.vertexShader.replace('uniform vec3 uHero;', 'uniform vec3 uHero; attribute vec3 aLit; varying vec3 vLit; varying vec3 vN0;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLit = aLit; vN0 = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', /* glsl */ `#include <common>
      ${flower ? 'varying vec4 vPart; varying vec2 vDisc; varying float vSeed;' : 'varying vec3 vLit; varying vec3 vN0;'} uniform float uTime; uniform vec3 uHero; uniform vec2 uSink; float gHigh, gShine; ${card ? 'float disc = 0.0;' : ''} ${NOISE} ${SINK} ${o.earth ? SEEDS : ''}`)
      .replace('gLife = lifeAt(vWP.xy);', /* glsl */ `gLife = 0.0; gHigh = 0.0; gShine = 0.0;
        ${flower ? /* glsl */ `if (vPart.x < 0.5) { float r = length(vDisc), a = atan(vDisc.y, vDisc.x), wide = fwidth(r);
            ${card ? /* glsl */ `float pet = 0.80 + 0.20 * pow(abs(cos(a * 6.5 + vSeed * 9.0)), 0.7); float edge = (pet - r) / max(wide * 1.4, 1e-4) + 0.5; if (edge < 0.02) discard; diffuseColor.a = clamp(edge, 0.0, 1.0); disc = smoothstep(0.47 + wide, 0.47 - wide, r); if (gl_FrontFacing) { diffuseColor.rgb = mix(${vec(PAPER.petal)}, ${vec(PAPER.seed)}, disc); diffuseColor.rgb *= 1.0 - 0.22 * smoothstep(0.7, 0.47, r) * (1.0 - disc); } else diffuseColor.rgb = mix(${vec(PAPER.back)}, ${vec(PAPER.leaf)}, disc);`
            : /* glsl */ `if (vPart.w > 0.5) { // The seeds, in two families of spirals.
              float lr = log(max(r, 0.02)), s1 = 21.0 * a + 25.0 * lr, s2 = 34.0 * a - 17.0 * lr, fine = smoothstep(1.7, 0.5, fwidth(s2 * 0.5 + s1 * 0.2)); if (fwidth(a) > 1.0) fine = 0.0; float cell = sin(s1 * 0.5) * sin(s2 * 0.5); cell = cell * cell; gHigh = cell * 0.030 * fine; float ring = smoothstep(0.30, 0.44, r);
              diffuseColor.rgb *= mix(0.80, 0.42 + 1.05 * cell, fine); diffuseColor.rgb = mix(diffuseColor.rgb, ${vec(PAPER.rim)} * (0.6 + 0.7 * cell), ring * 0.55); gShine = cell * fine; }
            else { float vein = vn(vec2(vPart.z * 9.0 + vSeed * 7.0, vPart.y * 1.7)); diffuseColor.rgb *= 0.90 + 0.16 * vein - 0.20 * smoothstep(0.32, 0.0, vPart.y); gHigh = 0.012 * vein; }`} }
          else if (vPart.x > 2.5) { float b = vn(vec2(vPart.z * 30.0, vPart.y * 5.0)), l0 = abs(fract(vPart.y * 9.0) - 0.5); diffuseColor.rgb = mix(diffuseColor.rgb, ${vec(PAPER.ground)}, 0.55) * (0.86 + 0.2 * b); gHigh = 0.10 * b + 0.10 * smoothstep(0.0, 0.3, l0); }
          else if (vPart.x < 1.5) { diffuseColor.rgb *= (0.92 + 0.12 * vn(vec2(vPart.y * 40.0, vPart.z * 12.0))) * ${o.pose === 'crowd' ? 'mix(vec3(0.40, 0.46, 0.62), vec3(1.0), smoothstep(0.05, 0.85, vPart.y))' : '1.0'}; } else { float rib = smoothstep(0.05, 0.0, abs(vPart.z)) + 0.6 * smoothstep(0.75, 1.0, sin((vPart.y * 26.0 - abs(vPart.z) * 22.0))); diffuseColor.rgb *= 1.0 + 0.10 * rib - 0.10 * abs(vPart.z); }`
        : o.earth ? /* glsl */ `{ vec2 q = abs(vN0.x) > 0.6 ? vec2(vWP.z + vWP.x * 3.0, vWP.y) : vec2(vWP.x, vWP.y); float wide = max(length(dFdx(q)), length(dFdy(q))), top = vLit.y, up = smoothstep(0.5, 0.8, vN0.y); q.y += 0.18 * sin(q.x * 0.31) ;
            float band = 0.5 + 0.5 * sin(top * 2.1 + 0.8 * vn(vec2(q.x * 0.16, 2.0)) * 3.0 - 1.1), dens = mix(0.16, 0.80, smoothstep(0.35, 0.8, band)) * smoothstep(0.45, 1.0, top);
            vec3 a = seedsAt(q, 0.62, dens), b = seedsAt(q * mat2(0.8, 0.6, -0.6, 0.8) + 9.0, 0.30, dens * 0.8); if (a.z < 0.5) { a = b; a.x *= 0.5; } a *= 1.0 - up; float near = smoothstep(0.10, 0.025, wide), grit = fbm(q * 2.6), fineg = vn(q * 17.0);
            vec3 loam = diffuseColor.rgb * (0.80 + 0.26 * grit + 0.06 * fineg) * mix(1.0, 0.93, smoothstep(0.35, 0.8, band)); vec3 husk = mix(${vec(PAPER.root)}, ${vec(PAPER.ink)}, a.y * 0.86); loam *= 1.0 - 0.0 * a.z; diffuseColor.rgb = mix(loam, husk, a.z); gHigh = (a.x * 0.075 * a.z + grit * 0.028 + fineg * 0.006) * near * (1.0 - up * 0.8); gShine = a.z * (0.35 + 0.65 * (1.0 - a.y)); }` : ''}
        ${!flower && !o.earth ? `if (vLit.z > 0.5) { float a = vLit.y * 6.2832, rib = 0.5 + 0.5 * sin(a * 13.0 + 0.8 * vn(vec2(vLit.x * 30.0, a))), spot = vn(vec2(vLit.x * 160.0, a * 5.0)); diffuseColor.rgb *= 0.80 + 0.20 * rib + 0.12 * spot; gHigh = 0.035 * rib + 0.02 * spot; }` : ''}
        vec3 own = diffuseColor.rgb;`)
      .replace(/vec3 day = [\s\S]*?gLife\); \}/, /* glsl */ `vec3 day = max(vec3(0.0), mix(vec3(l), diffuseColor.rgb, 1.12)); ${flower ? (card ? 'day *= mix(vec3(1.0, 0.73, 0.15), vec3(0.42), disc);' : 'if (vPart.x < 0.5) { if (vPart.w > 0.5) day *= 0.40; else { float z = abs(vPart.z), near = smoothstep(0.5, 0.12, fwidth(vPart.z)); day *= mix(vec3(0.94, 0.48, 0.07), vec3(0.93, 0.68, 0.15), smoothstep(0.0, 0.60, vPart.y)) * (1.0 - near * (0.20 * smoothstep(0.22, 0.0, z) + 0.16 * smoothstep(0.6, 1.0, z) + 0.10 * (0.5 + 0.5 * sin(z * 24.0)))); } }') : ''} diffuseColor.rgb = mix(day, diffuseColor.rgb * ${flower ? 'vec3(0.150, 0.092, 0.285)' : 'vec3(0.105, 0.062, 0.200)'} + vec3(0.005, 0.002, 0.012), gLife); }`)
      .replace('#include <normal_fragment_maps>', /* glsl */ `#include <normal_fragment_maps>
        { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), a = cross(sy, normal), b = cross(normal, sx); float det = dot(sx, a); vec3 g = sign(det) * (dFdx(gHigh) * a + dFdy(gHigh) * b); normal = normalize(abs(det) * normal - g + 1e-9); }`)
      .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
        { vec3 V = normalize(vViewPosition); float side = pow(1.0 - abs(dot(normal, V)), 2.4); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.17, 0.16, 0.44), side * (1.0 - gLife) * ${(o.edge ?? 0.3).toFixed(3)});
          // His light: warm, and only on what faces him.
          vec3 to = uHero + vec3(0.0, 0.62, 0.55) - vWP; float d2 = dot(to, to), nl = dot(normal, normalize((viewMatrix * vec4(to, 0.0)).xyz)), lamp = clamp((nl + 0.18) / 1.18, 0.0, 1.0) / (1.0 + d2 * 0.036 + d2 * d2 * 0.0007) * smoothstep(260.0, 60.0, d2) * ${(o.warm ?? 1).toFixed(3)};
          totalEmissiveRadiance += gLife * own * vec3(1.45, 0.62, 0.20) * lamp * ${o.earth || !flower ? '0.80' : '1.50'}; ${flower ? /* glsl */ `if (vPart.x < 0.5 && vPart.w < 0.5) totalEmissiveRadiance += gLife * own * (vec3(0.080, 0.056, 0.122) * ${(o.glow ?? 1).toFixed(2)} * (0.55 + 0.60 / (1.0 + d2 * 0.004)) + vec3(0.55, 0.36, 0.40) * side * 0.26) ; else totalEmissiveRadiance += gLife * vec3(0.20, 0.15, 0.42) * side * 0.55; totalEmissiveRadiance += gLife * vec3(1.0, 0.55, 0.22) * gShine * pow(max(0.0, nl), 3.0) * 0.55 / (1.0 + d2 * 0.02);`
          : `totalEmissiveRadiance += gLife * (vColor.rgb * (vLit.z > 0.5 ? 0.04 : vLit.x) * ${(o.glow ?? 1).toFixed(2)} + vec3(0.20, 0.13, 0.44) * gShine * 0.75 + vec3(0.20, 0.15, 0.42) * side * 0.35);`} }`)
      // Noon shade is cobalt, and hard.
      .replace('#include <opaque_fragment>', /* glsl */ `{ float sun = dot(reflectedLight.directDiffuse, vec3(0.3333)) / max(0.02, dot(diffuseColor.rgb, vec3(0.3333))), shade = (1.0 - smoothstep(0.02, 0.62, sun)) * (1.0 - gLife); outgoingLight = mix(outgoingLight, outgoingLight * vec3(0.66, 0.74, 1.20) + vec3(0.004, 0.006, 0.040), shade * 0.85); }
        #include <opaque_fragment>`)
      .replace('mix(fogColor, uInk, gLife)', `mix(fogColor, mix(${NIGHT.low}, ${NIGHT.high}, smoothstep(0.0, 0.4, (vWP.y - cameraPosition.y) / max(1.0, length(vWP.xz - cameraPosition.xz)))), gLife)`)
      .replace('float fogFactor = smoothstep(fogNear, fogFar, vFogDepth);', `float fogFactor = smoothstep(fogNear, fogFar, vFogDepth); fogFactor = min(1.0, max(fogFactor * mix(1.0, 0.92, gLife), sinkAt(vWP) * 0.96));${card ? ' fogFactor = max(fogFactor, 0.30 * smoothstep(26.0, 80.0, vFogDepth));' : ''}`);
  };
  const key = `field${JSON.stringify(o)}`; m.customProgramCacheKey = () => key; return m;
}
const vec = (c: THREE.Color) => `vec3(${[c.r, c.g, c.b].map(v => v.toFixed(4)).join(', ')})`;
/** Shadows of flowers. */
export function fieldDepth(pose: 'crowd' | 'led') {
  const m = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); m.onBeforeCompile = sh => { Object.assign(sh.uniforms, { uTime: U.uTime, uHero: U.uHero, uNights: U.uNights }); sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nuniform float uTime; uniform vec3 uHero; uniform vec4 uNights[8];\n${POSE[pose].replaceAll('cameraPosition', 'uEye')}`).replace('float fR,', 'uniform vec3 uEye; float fR,').replace('#include <begin_vertex>', 'pose(); vec3 fP = position, fM = normal; shape(fP, fM); vec3 transformed = fP;'); sh.uniforms.uEye = EYE; }; m.customProgramCacheKey = () => 'fielddepth' + pose; return m;
}
/** Where the picture is seen from: while shadows are drawn the shader's own camera is the sun. */
export const EYE = { value: new THREE.Vector3(0, 4, 20) };

// ---------------------------------------------------------------- its geometry
/** Triangles of one flower. */
export class Bud {
  p: number[] = []; n: number[] = []; c: number[] = []; k: number[] = []; i: number[] = [];
  private v(p: P3, n: P3, c: THREE.Color, part: number, along: number, across: number, seed: number) { this.p.push(...p); this.n.push(...n); this.c.push(c.r, c.g, c.b); this.k.push(part, along, across, seed); return this.p.length / 3 - 1; }
  /** `n` petals between r0 and r1, each `rows` cells long; `turn` shifts the ring, `z` lifts it out of the face. */
  petals(n: number, r0: number, r1: number, wide: number, rows: number, turn: number, z: number, cols = 2, wild = 0.06) {
    for (let k = 0; k < n; k++) { const h = Math.abs(Math.sin(k * 12.9898 + turn * 78.2)) * 43.7 % 1, a = ((k + turn) / n) * TAU + (h - 0.5) * 0.12, len = r1 - (h * 0.9 % 1) * wild, ca = Math.cos(a), sa = Math.sin(a), at = this.p.length / 3;
      for (let j = 0; j <= rows; j++) { const v = j / rows, r = lerp(r0, len, v), w = wide * Math.pow(Math.sin(Math.PI * clamp(0.16 + 0.80 * Math.pow(v, 0.85), 0, 0.985)), 0.75) * (j === rows ? 0.12 : 1);
        for (let q = 0; q <= cols; q++) { const s = (q / cols) * 2 - 1, y = s * w, fold = cols > 1 ? (1 - Math.abs(s)) * -0.045 * Math.sin(Math.PI * v) : 0; this.v([ca * r - sa * y, sa * r + ca * y, z + fold], [sa * s * -0.35 - ca * 0.1, ca * s * 0.35 - sa * 0.1, 0.9], PAPER.petal, 0, v, s, 0); } }
      for (let j = 0; j < rows; j++) for (let q = 0; q < cols; q++) { const b = at + j * (cols + 1) + q, d = b + cols + 1; this.i.push(b, d, d + 1, b, d + 1, b + 1); } }
    return this; }
  /** The dome of seeds. */
  disc(r: number, seg: number, rings: number, high: number) { const at = this.v([0, 0, high * 0.55], [0, 0, 1], PAPER.seed, 0, 0, 0, 1); for (let j = 1; j <= rings; j++) { const u = j / rings, z = high * (0.55 + 0.75 * u * u - 1.3 * Math.pow(u, 6)); for (let q = 0; q < seg; q++) { const a = (q / seg) * TAU, t = u > 0.8 ? 0.9 : -0.25 * u; this.v([Math.cos(a) * r * u, Math.sin(a) * r * u, z], [Math.cos(a) * t, Math.sin(a) * t, 1], PAPER.seed, 0, u, 0, 1); } } for (let q = 0; q < seg; q++) { const e = (q + 1) % seg; this.i.push(at, at + 1 + q, at + 1 + e); for (let j = 0; j < rings - 1; j++) { const a = at + 1 + j * seg, b = a + seg; this.i.push(a + q, b + q, b + e, a + q, b + e, a + e); } } return this; }
  /** The back: green, with pointed bracts that show between the petals. */
  cup(n: number, r: number, deep: number) { const at = this.v([0, 0, -deep], [0, 0, -1], PAPER.leaf, 0, 0, 0, 0); for (let j = 1; j <= 2; j++) for (let q = 0; q < n * 2; q++) { const a = (q / (n * 2)) * TAU, tip = q % 2, R = j === 1 ? r * 0.62 : r * (tip ? 1.28 : 0.98); this.v([Math.cos(a) * R, Math.sin(a) * R, j === 1 ? -deep * 0.86 : -0.075], [Math.cos(a) * 0.6, Math.sin(a) * 0.6, -0.8], PAPER.leaf, 0, 0.4 + 0.3 * j, 0, 0); } for (let q = 0; q < n * 2; q++) { const e = (q + 1) % (n * 2), a = at + 1, b = a + n * 2; this.i.push(at, a + e, a + q, a + q, b + e, b + q, a + q, a + e, b + e); } return this; }
  /** The back of a very large one: a round hill of overlapping bracts. */
  hill(n: number, r: number, deep: number, rings: number) { const at = this.p.length / 3; for (let j = 0; j <= rings; j++) for (let q = 0; q <= n * 4; q++) { const a = (q / (n * 4)) * TAU, f = (j / rings) * Math.PI / 2, scale = 0.5 + 0.5 * Math.cos(a * n + (j % 2) * Math.PI), R = r * Math.sin(f) * (1 + (j === rings ? 0.16 * scale : 0.012 * scale)), z = -deep * Math.cos(f) * (1 + 0.025 * scale) - 0.07 * smooth(j / rings, 0.7, 1); this.v([Math.cos(a) * R, Math.sin(a) * R, z], [Math.cos(a) * Math.sin(f), Math.sin(a) * Math.sin(f), -Math.cos(f) - 0.02], PAPER.leaf, 3, j / rings, a, 0); } const w = n * 4 + 1; for (let j = 0; j < rings; j++) for (let q = 0; q < n * 4; q++) { const a = at + j * w + q, b = a + w; this.i.push(a, a + 1, b + 1, a, b + 1, b); } return this; }
  stalk(seg: number, rad: number) { const at = this.p.length / 3; for (let j = 0; j <= seg; j++) for (let q = 0; q < rad; q++) { const a = (q / rad) * TAU; this.v([Math.cos(a), Math.sin(a), 0], [Math.cos(a), Math.sin(a), 0], PAPER.stalk, 1, j / seg, q / rad, 0); } for (let j = 0; j < seg; j++) for (let q = 0; q < rad; q++) { const e = (q + 1) % rad, a = at + j * rad, b = a + rad; this.i.push(a + q, a + e, b + e, a + q, b + e, b + q); } return this; }
  /** A heart-shaped leaf at `t` of the stalk, `yaw` of a turn round it. */
  leaf(t: number, yaw: number, rows: number, size = 1) { const at = this.p.length / 3; for (let j = 0; j <= rows; j++) { const v = j / rows, w = 0.34 * Math.pow(Math.sin(Math.PI * clamp(0.04 + 0.95 * Math.pow(v, 0.6), 0, 0.99)), 0.9); for (const s of [-1, 0, 1]) this.v([v * size, s * w * size, t], [yaw, 1, 0], PAPER.leaf, 2, v, s, 0); } for (let j = 0; j < rows; j++) for (let q = 0; q < 2; q++) { const b = at + j * 3 + q, d = b + 3; this.i.push(b, d, d + 1, b, d + 1, b + 1); } return this; }
  /** One flat square: petals and seeds are drawn on it. */
  card() { const at = this.p.length / 3; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) this.v([x * 1.02, y * 1.02, 0], [0, 0, 1], PAPER.petal, 0, 0, 0, 0); this.i.push(at, at + 1, at + 2, at, at + 2, at + 3); return this; }
  get triangles() { return this.i.length / 3; }
  geometry() { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('aPart', new THREE.Float32BufferAttribute(this.k, 4)); g.setIndex(this.i); return g; }
}
