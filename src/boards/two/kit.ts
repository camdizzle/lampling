/** World 2's own space: a land of layered paper with a dry gap in it, the round pools of night that each finished place spills, and the paper everything is cut from. */
import * as THREE from 'three';
import { NOISE, TAIL } from '../../map-kit';
import { BoardKit, V, createSpace, fbm, mat, type RGB } from '../../board/space';
import { C, clamp, lerp, limb, smoothstep, type ColFn } from '../../scenery-kit';
import { OWN } from './states';
import { TWO } from './web';

// ------------------------------------------------------------------ where things stand
/** Where each place's model stands (column, row). */
export const FOOT: Record<string, [number, number]> = { start: [11, 8.8], '1': [13.05, 7.25], '2': [13.65, 3.05], N: [11, 0.3], A: [11.7, 3.6], '3': [9.2, 2.85], H: [9.35, 7.85], '4': [7.05, 3.7], '5': [1.18, 3.7], B: [5.0, -0.2], R: [5.08, 3.56], K: [2.855, 3.17], C: [16.5, 6.35] };
/** His other leg stands off the land. The brass peg beside the stair. The stone fellow awake and asleep, and where Number One lies down in the end. */
export const FAR_LEG: [number, number] = [7.2, -2.6], PEG: [number, number] = [10.42, 7.62], STONE: [number, number] = [15.5, 7.55], STONE_ASLEEP: [number, number] = [14.86, 6.58], BED: [number, number] = [14.52, 7.42];
/** The corner is cut along this line; what lies south-east of it curls up. */
export const CORNER = [[17.1, 3.4], [14.42, 8.75]] as const;
/** The way out over that line (columns, rows), and how far out the line lies along it: a place is on the corner where `outside` is above 0. */
export const OUT = (([[a, b], [c, d]]) => { const l = Math.hypot(d - b, a - c), n = [(d - b) / l, (a - c) / l]; return { c: n[0], r: n[1], at: a * n[0] + b * n[1] }; })(CORNER);
export const outside = (c: number, r: number) => c * OUT.c + r * OUT.r - OUT.at;
/** How thick his legs are, and how high they go before they are out of every picture. */
export const LEG = { r: 0.21, tall: 13 };

export interface Pool { id: string; c: number; r: number; w: number; h: number; /** the deep of it, what drifts in it, and its small lights */ deep: number; mist: number; star: number }
export const POOLS: Pool[] = [
  { id: '1', c: 13.6, r: 7.4, w: 1.65, h: 1.4, deep: 0x3a0f5e, mist: 0xe05a5a, star: 0xffc88a }, { id: '2', c: 14.2, r: 3.3, w: 1.75, h: 1.45, deep: 0x0b3a86, mist: 0x4fa6ee, star: 0xf0f6ff },
  { id: 'N', c: 11.0, r: 0.75, w: 1.85, h: 1.25, deep: 0x32148a, mist: 0xa86cf4, star: 0xe8d8ff }, { id: '3', c: 8.6, r: 2.9, w: 1.42, h: 1.42, deep: 0x0c1c78, mist: 0x6f8cf0, star: 0xffdf8c },
  { id: 'H', c: 8.2, r: 7.8, w: 2.0, h: 1.05, deep: 0x04524e, mist: 0x34d8a6, star: 0xd8fff0 }, { id: '4', c: 6.6, r: 3.8, w: 1.32, h: 1.35, deep: 0x1626a8, mist: 0x4a90ff, star: 0xffcf7a },
  { id: '5', c: 0.65, r: 4.0, w: 1.45, h: 1.65, deep: 0x6a0c30, mist: 0xf0588a, star: 0xffe2d0 }, { id: 'R', c: 4.6, r: 3.75, w: 1.38, h: 1.38, deep: 0x04586e, mist: 0x22d4e0, star: 0xffb8d8 },
  { id: 'start', c: 11.0, r: 8.3, w: 1.0, h: 0.72, deep: 0x4a1450, mist: 0xf06a4a, star: 0xffd9a0 },
  { id: 'A', c: 11.35, r: 3.9, w: 0.95, h: 0.78, deep: 0x1c1450, mist: 0x5a4ac0, star: 0xffdca0 }, { id: 'B', c: 4.6, r: -0.1, w: 1.0, h: 0.72, deep: 0x1c1450, mist: 0x5a4ac0, star: 0xffdca0 }, { id: 'C', c: 16.3, r: 6.7, w: 0.9, h: 0.75, deep: 0x1c1450, mist: 0x5a4ac0, star: 0xffdca0 },
];

// ------------------------------------------------------------------ shapes of the land
const RIM = { c: 8, r: 3.95, w: 9.1, h: 5.1, k: 1.8 };
/** Signed distance to the cut edge of the land: below 0 is air. */
export function edge(c: number, r: number) { const x = Math.abs(c - RIM.c) - RIM.w + RIM.k, y = Math.abs(r - RIM.r) - RIM.h + RIM.k; return RIM.k - Math.hypot(Math.max(x, 0), Math.max(y, 0)) - Math.min(Math.max(x, y), 0) + (fbm(c * 0.75 + 11, r * 0.75 + 4) - 0.5) * 0.9 - 0.05; }
/** Signed distance to the dry gap: below 0 is in it. The pillar in its middle is not part of it. */
export function gap(c: number, r: number) { const x = Math.abs(c - 11.5 + 0.12 * Math.sin(r * 1.7)) - 0.62, y = Math.abs(r - 4.68) - 1.62; return Math.hypot(Math.max(x, 0), Math.max(y, 0)) + Math.min(Math.max(x, y), 0) - 0.95 + (fbm(c * 1.3 + 7, r * 1.3) - 0.5) * 0.6; }
export const PILLAR = { c: 11.36, r: 3.93, w: 1.0, h: 0.74 };
export const pillar = (c: number, r: number) => (Math.hypot((c - PILLAR.c) / PILLAR.w, (r - PILLAR.r) / PILLAR.h) - 1) * PILLAR.h + (fbm(c * 2 + 3, r * 2) - 0.5) * 0.22;
/** 0..1 how high the paper lies there, sheet upon sheet: low at the rim, highest in soft hills. Drawn as cut edges, and felt as a gentle rise away from the roads. */
export function topo(c: number, r: number) { const e = clamp(edge(c, r) / 2.6, 0, 1), g = clamp(gap(c, r) / 1.5, 0, 1); return clamp(0.52 * (1 - (1 - e) ** 2) * (0.55 + 0.45 * g) + (fbm(c * 0.42 + 2, r * 0.5 + 8) - 0.28) * 0.95 * Math.min(1, e * 2), 0, 1); }

/** How far the front of the night runs from his foot in the end, and how wide it is. */
export const FRONT = { far: 21, wide: 2.6 };
const space = createSpace(TWO, { own: OWN, foot: FOOT, land: (c, r) => land(c, r), day: { from: FOOT.K, ...FRONT, takes: 4.2 }, lamps: 2 });
export const { B, SLOT, st, lit, X, Z, base, roadAway } = space;
/** Height of the ground: flat under every road, and under the hanging road too. */
export function land(c: number, r: number): number { const h = base(r) + topo(c, r) * 0.42 - 0.10, onto = Math.min(roadAway(c, r), Math.abs(c - 11) + Math.max(0, r - 8.6), Math.hypot(c - 15.6, r - 8) * 0.8); return lerp(base(r), h, smoothstep(onto, 0.34, 0.85)); }

// ------------------------------------------------------------------ paper, by day and by night
const f2 = (v: number) => v.toFixed(3), KEY = V(-11, 20, 17).normalize();
/** The part of the world that the pools are measured in, and how finely. */
const AREA = { x: -11, z: -8, w: 22, h: 15 }, FULL = POOLS.map(p => Math.min(p.w, p.h));
/** Six sheets: the distances to twelve pools, four to a sheet; then deep, mist and star, with the dye of the paper in their alphas. */
function measurePools(nx = 264, nz = 180) {
  const a = new Uint16Array(nx * nz * 24), half = THREE.DataUtils.toHalfFloat, one = nx * nz * 4, cols = POOLS.map(p => [C(p.deep), C(p.mist), C(p.star)].flatMap(q => [q.r, q.g, q.b])), px = POOLS.map(p => X(p.c)), pz = POOLS.map(p => Z(p.r)), dye = [0, 0, 0], sum = new Float64Array(9);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = AREA.x + ((i + 0.5) / nx) * AREA.w, z = AREA.z + ((j + 0.5) / nz) * AREA.h, at = (j * nx + i) * 4; let all = 0; sum.fill(0);
    for (let k = 0; k < POOLS.length; k++) {
      const p = POOLS[k], u = x - px[k], v = z - pz[k], q = Math.atan2(v, u), s = k * 2.3, d = (Math.hypot(u / p.w, v / p.h) - 1 - 0.055 * Math.sin(q * 3 + s) - 0.035 * Math.sin(q * 5 - s * 2) - 0.014 * Math.sin(q * 11 + s * 3)) * FULL[k], g = Math.exp(-Math.max(d + 0.25, 0) * 4) + 1e-6, c = cols[k];
      a[(k >> 2) * one + at + (k & 3)] = half(d); all += g; for (let n = 0; n < 9; n++) sum[n] += c[n] * g;
    }
    dyeAt(x + 8, z + 4, dye); for (let n = 0; n < 3; n++) { const o = (3 + n) * one + at; for (let m = 0; m < 3; m++) a[o + m] = half(sum[n * 3 + m] / all); a[o + 3] = half(dye[n]); }
  }
  const t = new THREE.DataArrayTexture(a, nx, nz, 6); t.format = THREE.RGBAFormat; t.type = THREE.HalfFloatType; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
/** The paper of each part of the land by day: butter, powder blue, lilac, pearl, mint, water, blush, shell; cream at the foot and an evening at the stair. */
export const SHEETS: [string, number, number, number, number][] = [
  ['1', 13.9, 6.6, 1.05, 0xffcf6c], ['2', 14.6, 2.9, 1.25, 0x9cc6fa], ['N', 11.0, 0.3, 1.0, 0xc6a8f2], ['3', 8.6, 3.4, 0.95, 0xbcc8ec], ['H', 8.2, 7.8, 1.1, 0x92e0bc], ['4', 6.2, 4.6, 0.95, 0x86d6ec],
  ['5', 0.9, 4.2, 1.25, 0xffa3a4], ['R', 4.6, 3.2, 0.85, 0xffb98c], ['K', 2.6, 3.6, 0.8, 0xffe7b4], ['Y', 3.6, 0.6, 1.0, 0xd2bcf0], ['X', 3.4, 7.2, 1.1, 0xffd592], ['start', 11.4, 8.3, 0.7, 0xffb070], ['C', 16.6, 7.4, 0.8, 0xffe2a8],
];
const SC = SHEETS.map(s => C(s[4])), fr = (v: number) => v - Math.floor(v), h21 = (x: number, y: number) => { x = fr(x * 123.34); y = fr(y * 456.21); const d = x * (x + 45.32) + y * (y + 45.32); return fr((x + d) * (y + d)); };
/** The same soft noise as in the shaders. */
const vnoise = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f *= f * (3 - 2 * f); g *= g * (3 - 2 * g); return lerp(lerp(h21(i, j), h21(i + 1, j), f), lerp(h21(i, j + 1), h21(i + 1, j + 1), f), g); };
function dyeAt(c: number, r: number, out: number[]) { const x = c + (vnoise(c * 1.3, r * 1.3) - 0.5) * 0.9, y = r + (vnoise(c * 1.3 + 9, r * 1.3 + 9) - 0.5) * 0.9; let all = 0, a = 0, b = 0, d = 0; for (let i = 0; i < SHEETS.length; i++) { const s = SHEETS[i], k = Math.exp((-Math.hypot(x - s[1], y - s[2]) / s[3]) * 1.9), q = SC[i]; a += q.r * k; b += q.g * k; d += q.b * k; all += k; } out[0] = a / all; out[1] = b / all; out[2] = d / all; }
const three = () => ({ value: Array.from({ length: 3 }, () => new THREE.Vector4(40, 40, 40, 40)) }), ON = three(), DAYS = three();
/** `uFine`: 0 where the machine is slow, and the finest grain of the paper is left out. */
const FINE = { value: 1 };
Object.assign(B, { uPoolOn: ON, uPoolDay: DAYS, uFine: FINE, uPools: { value: null } });
export function openPools() { B.uPools.value ??= measurePools(); }
/** How far every pool of night has grown, once a picture. */
export function nightfall() {
  const S = B.uS.value; POOLS.forEach((p, i) => { const k = clamp(S[st(p.id)] - 1, 0, 1), house = TWO.node(p.id).kind === 'house'; ON.value[i >> 2].setComponent(i & 3, k > 0 ? (1 - k) ** 2.2 * FULL[i] * 1.12 - 0.07 * Math.sin(k * Math.PI) : 40); DAYS.value[i >> 2].setComponent(i & 3, k > 0 || house ? 40 : 0.12); });
}
/** What every piece of paper on this board can ask: is it night here, and what kind of night. */
export const NIGHT = /* glsl */ `
${NOISE}
uniform float uFine; uniform highp sampler2DArray uPools; uniform vec4 uPoolOn[3], uPoolDay[3];
/** Distance to the edge of every pool of full size, and what the paper is dyed with: filled by nightAt. */
vec4 PV[3]; vec3 DYE; float poolOf(int i){ return PV[i / 4][i % 4]; }
struct Night { float d; vec3 deep, mist, star; };
/** Distance to the nearest edge of night, below 0 inside it, and the colours of the nights round here. All that never changes was measured once (measurePools); how far each pool has grown comes from \`nightfall\`. */
Night nightAt(vec2 w){ Night n; vec2 u = (w - vec2(${f2(AREA.x)}, ${f2(AREA.z)})) / vec2(${f2(AREA.w)}, ${f2(AREA.h)}); for (int k = 0; k < 3; k++) PV[k] = textureLod(uPools, vec3(u, float(k)), 0.0);
  vec4 a = textureLod(uPools, vec3(u, 3.0), 0.0), b = textureLod(uPools, vec3(u, 4.0), 0.0), c = textureLod(uPools, vec3(u, 5.0), 0.0); n.deep = a.rgb; n.mist = b.rgb; n.star = c.rgb; DYE = vec3(a.a, b.a, c.a);
  vec4 m = min(min(PV[0] + uPoolOn[0], PV[1] + uPoolOn[1]), PV[2] + uPoolOn[2]); n.d = min(min(min(m.x, m.y), min(m.z, m.w)), 40.0);
  if (uDay > 0.0) { m = min(min(PV[0] * 0.9 + uPoolDay[0], PV[1] * 0.9 + uPoolDay[1]), PV[2] * 0.9 + uPoolDay[2]); float noon = min(min(min(m.x, m.y), min(m.z, m.w)), 40.0), a = distance(w, ${`vec2(${f2(X(FOOT.K[0]))}, ${f2(Z(FOOT.K[1]))})`}), run = a - uDay * ${f2(FRONT.far)} + (vn(w * 1.6) - 0.5) * 1.5 + 0.35 * sin(w.x * 1.3 + w.y); n.d = min(n.d, max(run, -noon)); }
  return n; }
float ink01(float d){ return smoothstep(0.025, -0.025, d); }
/** Pin-pricks in the night, each with its own slow breath. */
vec3 pinsAt(vec2 p, vec3 warm, float dense, float fw){ vec3 s = vec3(0.0);
  for (int k = 0; k < 3; k++) { float fk = float(k), z = k == 0 ? 1.5 : k == 1 ? 3.1 : 6.0; vec2 g = p * z, i = floor(g), o = vec2(h21(i + 3.0 + fk), h21(i + 9.0 - fk)) - 0.5; float h = h21(i + fk * 17.0 + 0.5), r = (k == 0 ? 0.034 : k == 1 ? 0.019 : 0.011) * (0.7 + 0.6 * h21(i + 21.0)); vec2 q = (fract(g) - 0.5 - o * 0.7) / z; float d = length(q), a = fw * 0.75, on = step(1.0 - dense * (0.46 - 0.12 * fk), h);
    float cross_ = k == 0 ? exp(-abs(q.x) * 46.0 - abs(q.y) * 200.0) + exp(-abs(q.y) * 46.0 - abs(q.x) * 200.0) : 0.0; s += on * (smoothstep(r + a, r - a, d) * min(1.0, r / a) * 2.3 + 0.16 * exp(-d * d / (r * r * 7.0)) + 0.5 * cross_) * (0.68 + 0.32 * sin(uTime * (0.6 + h * 1.6) + h * 90.0)) * mix(vec3(0.75, 0.90, 1.15), warm, step(0.45, h21(i + 5.0))); }
  return s; }
vec3 pins(vec2 p, vec3 warm, float dense){ return pinsAt(p, warm, dense, max(length(fwidth(p)), 0.0005)); }
const vec3 COBALT = vec3(0.075, 0.115, 0.46);
/** Light on blank paper: warm where the sun falls, cobalt where it does not. */
vec3 noonLight(float sun, vec3 wn){ float l = smoothstep(0.03, 0.62, sun); vec3 shade = mix(vec3(0.085, 0.135, 0.56), vec3(0.24, 0.33, 0.86), 0.5 + 0.5 * wn.y); return shade * (1.0 - l) + vec3(1.14, 0.985, 0.74) * l * mix(0.80, 1.12, min(1.0, sun)); }
/** The thin sunset between the day and a night. */
vec3 meet(vec3 day, vec3 night, float d){ float n = ink01(d), o = max(d, 0.0), i = max(-d, 0.0); day *= mix(vec3(1.0), vec3(1.05, 0.62, 0.50), exp(-o * 4.2) * 0.85); night += (vec3(0.70, 0.12, 0.24) * exp(-i * 3.4) + vec3(1.0, 0.36, 0.12) * exp(-i * 11.0)) * 0.42; float rim = smoothstep(0.056, 0.030, abs(d)); return mix(mix(day, night, n), mix(vec3(1.30, 0.34, 0.10), vec3(1.55, 0.80, 0.32), smoothstep(-0.03, 0.03, d)), rim); }`;

/** Where he lays his head down in the end: what grows there draws itself in. */
export const PILLOW = { x: -6.95, z: -3.85, w: 2.25, d: 1.45 };
/** How far out on the corner a place on the ground is, as a shader function. */
export const OUTSIDE = /* glsl */ `float outAt(vec2 w){ return dot(w, vec2(${f2(OUT.c)}, ${f2(OUT.r)})) - ${(OUT.at - 8 * OUT.c - 4 * OUT.r).toFixed(4)}; }`;

/** Her highest window, on the board. */
export const SHUTTER = V(0.13, 1.63, 0.30), SHUTTER_AT = () => [X(FOOT.N[0]) + SHUTTER.x, Math.max(land(...FOOT.N), base(FOOT.N[1]) - 0.02) + SHUTTER.y, Z(FOOT.N[1]) + SHUTTER.z];

/** Lays a flat shape on the ground: `to` says where a point of it goes. Always seen from above. */
export function lay(t: BoardKit, pts: [number, number][], to: (x: number, y: number) => THREE.Vector3, col: RGB) { const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])))), P = g.attributes.position, ix = g.index!; QC.set(col); for (let k = 0; k < ix.count; k += 3) { const q = [0, 1, 2].map(i => to(P.getX(ix.getX(k + i)), P.getY(ix.getX(k + i)))); if ((q[1].z - q[0].z) * (q[2].x - q[0].x) - (q[1].x - q[0].x) * (q[2].z - q[0].z) < 0) q.reverse(); for (const v of q) t.vert(v.x, v.y, v.z, 0, 1, 0, QC); } g.dispose(); }
/** Cut paper. `aD.x`: how much of its paint a piece shows by day; at night, in a pool, it shows all of it. A place that is shut is a blank model of itself at 85%. */
function paper(p: THREE.MeshStandardMaterialParameters = {}, o: { leaf?: boolean; through?: number } = {}) {
  const N = TWO.nodes.length, m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide, envMapIntensity: 0, fog: false, ...p });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, B);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aT; attribute float aSway; attribute vec2 aD; uniform float uS[${space.size}], uTime; varying vec4 vT; varying vec2 vD; varying vec3 vMW; ${SHRINK}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { float ph = aT.w > 0.0 ? aT.w * 7.3 : position.x * 1.7 + position.z * 1.3; transformed += aSway * vec3(sin(uTime * 1.15 + ph) + 0.45 * sin(uTime * 2.6 + ph * 2.1), 0.45 * sin(uTime * 1.5 + ph * 1.7), 0.5 * cos(uTime * 0.95 + ph));
          int own = int(aT.x + 0.5); float s = own < ${N} ? uS[own] : -1.0; transformed = shrunk(transformed, own, s, aD.y); vT = vec4(s, max(0.0, aT.y) * uS[int(aT.z + 0.5)], aT.y < 0.0 ? 1.0 : 0.0, transformed.y); vD = aD; }`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 w = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          w = instanceMatrix * w;
        #endif
        vMW = (modelMatrix * w).xyz; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vT; varying vec2 vD; varying vec3 vMW; vec3 paintC; ${space.HEADER} ${NIGHT}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\npaintC = diffuseColor.rgb; diffuseColor.rgb = vec3(1.0);')
      .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>\n${o.leaf ? 'normal = normalize(vNormal);' : ''}`)
      .replace('#include <opaque_fragment>', /* glsl */ `
        { vec3 wn = inverseTransformDirection(normal, viewMatrix), v = normalize(vViewPosition); float sun = min(1.1, reflectedLight.directDiffuse.g * 0.93), grain = uFine > 0.5 ? 0.965 + 0.07 * vn(vMW.xz * 23.0 + vMW.y * 19.0) : 1.0, f = 1.0 - abs(dot(normal, v)); Night N = nightAt(vMW.xz);
          float s = vT.x, open = s < 0.0 ? 1.0 : clamp(s, 0.0, 1.0), won = s < 0.0 ? 0.0 : clamp(s - 1.0, 0.0, 1.0), d = N.d; if (s >= 0.0) d = won > 0.0 && won < 1.0 ? max(d, vMW.y - won * 4.0) : d; float hero = smoothstep(0.80, 0.55, distance(vMW.xz, uHero.xz)); float n = max(ink01(d), hero * 0.9);
          float mixD = vD.x * mix(0.84, 1.0, open); vec3 blank = vec3(0.95, 0.885, 0.78), flatC = mix(blank, paintC, mixD), metal = vec3(vT.z), glow = lampLight(vMW, wn), day = vec3(0.0), night = vec3(0.0);
          if (n < 0.999) { day = flatC * grain * noonLight(sun, wn) + flatC * glow * 0.10; day *= 1.0 - 0.28 * smoothstep(0.62, 0.96, f); day += metal * vec3(1.5, 1.05, 0.45) * pow(max(0.0, dot(reflect(-v, normal), normalize((viewMatrix * vec4(${f2(KEY.x)}, ${f2(KEY.y)}, ${f2(KEY.z)}, 0.0)).xyz))), 14.0); day += paintC * vT.y * 0.35; ${o.through ? `day += flatC * ${o.through.toFixed(2)};` : ''} }
          if (n > 0.001) { night = paintC * (mix(vec3(0.13, 0.15, 0.42), N.mist * 0.5 + 0.06, 0.35) * (0.8 + 0.5 * wn.y) + vec3(0.62, 0.66, 1.10) * sun * 0.62 + glow * 1.25) + pow(f, 3.0) * N.mist * 0.7 + paintC * vT.y + metal * vec3(1.3, 0.75, 0.3) * pow(1.0 - f, 6.0) * 0.6; ${o.through ? `night += paintC * ${o.through.toFixed(2)};` : ''} }
          outgoingLight = s >= 0.0 && won > 0.0 ? mix(day, night, n) + vec3(1.6, 0.55, 0.2) * smoothstep(0.10, 0.0, abs(vMW.y - won * 4.0)) * step(won, 0.99) : mix(day, night, n); }
        #include <opaque_fragment>`);
  };
  const key = `paper two ${JSON.stringify(o)}`; m.customProgramCacheKey = () => key; return m;
}
/** A shut place is small and stands up to its full size when its road reaches it; the house under the corner has no size at all until the corner curls. */
const SHRINK = /* glsl */ `${OUTSIDE} float pillow(vec2 w){ return length((w - vec2(${f2(PILLOW.x)}, ${f2(PILLOW.z)})) / vec2(${f2(PILLOW.w)}, ${f2(PILLOW.d)})); }
  const vec3 FT[${TWO.nodes.length}] = vec3[${TWO.nodes.length}](${TWO.nodes.map(n => { const [c, r] = FOOT[n.id] ?? [n.x, n.y]; return `vec3(${f2(X(c))}, ${f2(Math.max(land(c, r), base(r) - 0.02))}, ${f2(Z(r))})`; }).join(', ')});
  vec3 shrunk(vec3 p, int own, float s, float rise){ if (own == ${SLOT.awake}) { if (uS[${SLOT.curl}] > 0.0 && outAt(p.xz) > -0.12) p.y -= 1.2 * smoothstep(0.0, 0.3, uS[${SLOT.curl}]); if (uS[${SLOT.bird}] > 0.0 && pillow(p.xz) < 1.0) p.y -= 1.2 * smoothstep(0.0, 0.5, uS[${SLOT.bird}]); } if (s < 0.0) return p; float k = clamp(s, 0.0, 1.0), w = clamp(s - 1.0, 0.0, 1.0); if (rise > 0.5) { float u = 1.0 - pow(1.0 - w, 3.0); p.y = FT[own].y + (p.y - FT[own].y) * u * (1.0 + 0.12 * sin(u * 3.1416)); } if (own == ${TWO.indexOf('C')}) k *= uS[${SLOT.curl}]; return FT[own] + (p - FT[own]) * (own == ${TWO.indexOf('C')} ? k : 1.0) * (mix(0.85, 1.0, k) + 0.10 * sin(k * 3.1416) * k + 0.07 * sin(w * 3.1416)); }`;
/** The same piece of paper as the sun sees it, so that a small shut model throws a small shadow. */
export function shadeOf() {
  const m = new THREE.MeshDepthMaterial(); m.onBeforeCompile = sh => { sh.uniforms.uS = B.uS; sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aT; attribute vec2 aD; uniform float uS[${space.size}]; ${SHRINK}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n{ int own = int(aT.x + 0.5); transformed = shrunk(transformed, own, own < ${TWO.nodes.length} ? uS[own] : -1.0, aD.y); }`); };
  m.customProgramCacheKey = () => 'shade two'; return m;
}
/** One pixel of the window, for lines that are as wide everywhere. */
export const INK = { value: new THREE.Vector2(2 / 1280, 2 / 720) };
/** The ink line round a model that is open or lit: its own shape once more from behind, a hair fatter. */
export function inkLine(width = 1.25) {
  return new THREE.ShaderMaterial({ uniforms: { ...B, uInk: INK }, side: THREE.BackSide, vertexShader: /* glsl */ `attribute vec4 aT; attribute vec2 aD; attribute float aSway; uniform float uS[${space.size}], uTime; uniform vec2 uInk; varying float vN; ${SHRINK}
    #include <skinning_pars_vertex>
    void main(){ int own = int(aT.x + 0.5); float s = own < ${TWO.nodes.length} ? uS[own] : -1.0, ph = aT.w > 0.0 ? aT.w * 7.3 : position.x * 1.7 + position.z * 1.3; vec3 p = shrunk(position + aSway * vec3(sin(uTime * 1.15 + ph) + 0.45 * sin(uTime * 2.6 + ph * 2.1), 0.45 * sin(uTime * 1.5 + ph * 1.7), 0.5 * cos(uTime * 0.95 + ph)), own, s, aD.y), transformed = p, objectNormal = normal;
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      #include <skinning_vertex>
      vec4 q = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0); vec2 n = (projectionMatrix * modelViewMatrix * vec4(objectNormal, 0.0)).xy; float l = length(n);
      vN = clamp(s - 1.0, 0.0, 1.0); if (l > 1e-4) q.xy += n / l * uInk * ${width.toFixed(2)} * mix(0.75, 1.0, clamp(s, 0.0, 1.0)) * q.w; q.z += 0.0006 * q.w; gl_Position = q; }`,
    fragmentShader: `varying float vN; void main(){ gl_FragColor = vec4(mix(vec3(0.045, 0.070, 0.30), vec3(0.012, 0.012, 0.055), vN), 1.0); ${TAIL} }` });
}
export const SPACE = { ...space, boardMat: paper }, HEADER = space.HEADER;

// ------------------------------------------------------------------ cutting
/** Shapes that stand on this board. `day` is how much of its paint a piece shows in daylight: 0 is blank paper. */
export class Kit extends BoardKit {
  day = 0.3; /** 1: lies flat until its place is lit, and then stands up */ rise = 0; /** the middle of what is being folded: every fold turns its face away from it, so that the ink runs round the outside */ heart: THREE.Vector3 | null = null; private d: number[] = [];
  constructor(uv = false) { super(SPACE, uv); }
  /** What `f` adds shows so much of its paint by day. */
  tint(day: number, f: () => void) { const k = this.day; this.day = day; f(); this.day = k; }
  /** Ground things: night or day as it is where they stand. */
  loose() { this.slot = SLOT.awake; this.glowSlot = SLOT.one; return this; }
  override vert(x: number, y: number, z: number, nx: number, ny: number, nz: number, c: THREE.Color, sway = 0, u = 0, v = 0) { super.vert(x, y, z, nx, ny, nz, c, sway, u, v); this.d.push(this.day, this.rise); }
  override build() { const g = super.build(); g.setAttribute('aD', new THREE.BufferAttribute(new Float32Array(this.d), 2)); this.d = []; return g; }
}
const E1 = V(0, 0, 0), E2 = V(0, 0, 0), QC = new THREE.Color();
/** One flat fold of paper, facing whichever way it lies. */
export function fold(t: BoardKit, a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, col: RGB, sway: [number, number, number] = [0, 0, 0]) { const n = E1.subVectors(b, a).cross(E2.subVectors(c, a)).normalize(), h = (t as Kit).heart; if (h && n.dot(E2.subVectors(a, h)) < 0) { n.negate(); [b, c] = [c, b]; sway = [sway[0], sway[2], sway[1]]; } QC.set(col); t.vert(a.x, a.y, a.z, n.x, n.y, n.z, QC, sway[0]); t.vert(b.x, b.y, b.z, n.x, n.y, n.z, QC, sway[1]); t.vert(c.x, c.y, c.z, n.x, n.y, n.z, QC, sway[2]); }
export function quad(t: BoardKit, a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, col: RGB, sway: [number, number, number, number] = [0, 0, 0, 0]) { fold(t, a, b, c, col, [sway[0], sway[1], sway[2]]); fold(t, a, c, d, col, [sway[0], sway[2], sway[3]]); }
/** A blade or a petal: a fold that always shows its lit side upwards, leaning to the light by `up`. */
export function tri(t: BoardKit, a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, col: THREE.Color, sway: [number, number, number] = [0, 0, 0], up = 0.4) { const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize(); let q: [THREE.Vector3, number][] = [[a, sway[0]], [b, sway[1]], [c, sway[2]]]; if (n.z + n.y < 0) { n.negate(); q = [q[0], q[2], q[1]]; } n.y += up; n.normalize(); for (const [p, s] of q) t.vert(p.x, p.y, p.z, n.x, n.y, n.z, col, s); }
/** A shape cut from thick card. Its points are in its own plane; `m` puts it where it stands. */
export function cut(t: BoardKit, pts: [number, number][] | THREE.Shape, thick: number, c: RGB | ColFn, m: THREE.Matrix4, round = 8) { const s = pts instanceof THREE.Shape ? pts : new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))), g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: round }); g.translate(0, 0, -thick / 2); g.deleteAttribute('uv'); return t.add(g, c, m); }
/** A strip of ribbon along `path`, `w` wide along `side`. */
export function ribbon(t: BoardKit, path: THREE.Vector3[], side: THREE.Vector3, w: number, col: RGB, sway = 0) { const n = path.length - 1, k = (i: number) => sway * (i / n) ** 1.5; for (let i = 0; i < n; i++) { const a = path[i], b = path[i + 1], h = side.clone().multiplyScalar(w / 2), q = C(col).multiplyScalar(0.92 + 0.12 * (i % 2)); quad(t, a.clone().sub(h), b.clone().sub(h), b.clone().add(h), a.clone().add(h), q, [k(i), k(i + 1), k(i + 1), k(i)]); } }
/** A feather, folded down its middle, from `root` along `dir`, lying in the plane that faces `nrm`. */
export function feather(t: BoardKit, root: THREE.Vector3, dir: THREE.Vector3, nrm: THREE.Vector3, len: number, wide: number, curl: number, a: RGB, b: RGB, segs = 4) {
  const S = nrm.clone().cross(dir).normalize(), K = dir.clone().cross(S).normalize(), qa = C(a), qb = C(b), rows: THREE.Vector3[][] = []; for (let i = 0; i <= segs; i++) { const v = i / segs, h = wide * 0.5 * Math.pow(Math.sin(Math.PI * (0.10 + 0.90 * Math.pow(v, 0.82))), 0.72) * (i === segs ? 0.05 : 1), p = root.clone().addScaledVector(dir, len * v).addScaledVector(K, -curl * v * v * len); rows.push([p.clone().addScaledVector(S, -h), p.clone().addScaledVector(K, 0.14 * h), p.addScaledVector(S, h)]); }
  for (let i = 0; i < segs; i++) { const q = qa.clone().lerp(qb, (i + 0.5) / segs), [A, M, D] = rows[i], [E, F, G] = rows[i + 1]; quad(t, A, E, F, M, q); quad(t, M, F, G, D, q); }
}
export { ball, box, flat, rod, turn } from '../../board/space';
export { NOISE, TAIL } from '../../map-kit';
export { C, V, clamp, fbm, lerp, limb, mat, smoothstep, type ColFn, type RGB };
