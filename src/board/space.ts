/** What every board is built with: where things lie, the state numbers every part reads, the painted material and small shape helpers. Each world makes one `Space` and builds in it. */
import * as THREE from 'three';
import { U } from '../art';
import { NOISE, TAIL } from '../map-kit';
import { C, Mesher, V, clamp, lerp, limb, smoothstep, type ColFn } from '../scenery-kit';
import type { Web } from './web';

/** Pictures a board paints for itself and reads in its own shaders, where nobody who takes the board down again would find them. Whoever builds a board empties this list and keeps it. */
export const sheets: THREE.Texture[] = [];
export const sheet = <T extends THREE.Texture>(t: T): T => { sheets.push(t); return t; };

/** A number of the world's own that parts of it follow, such as a bridge that turns. */
export interface OwnSlot { /** how many in a row (1) */ n?: number; /** seconds from 0 to 1 at an even pace; without it, it eases to its goal */ takes?: number; /** its value before anything is known (0) */ first?: number }
export interface SpaceSpec<K extends string> {
  own: Record<K, OwnSlot>; /** where each place's model stands (column, row): every stop that is played or a house has one */ foot: Record<string, [number, number]>;
  /** Height of the ground. It has to lie at `base(r)` under every road. */ land(c: number, r: number): number;
  /** The day after the last lamp: the place it comes from, how far its front runs and how wide it is, and the seconds it takes. */ day: { from: [number, number]; far: number; wide: number; takes: number; /** another way for the day to cross the board: the body of `float dawnAt(vec2 w)`, from `uDay` (0 to 1, evenly) and `FROM`, 0 everywhere at 0 and 1 everywhere at 1 */ front?: string };
  /** lamps that light the board besides one for each stop that is played and his own */ lamps?: number;
  /** How the world looks before its lamps burn, as a shader function `vec3 asleep(vec3 c)`; the colours of the day's edge and of the day itself. */ sleep?: string; edge?: string; full?: string;
}
type Slots<K extends string> = { /** each stop, 0 shut, 1 open, 2 finished */ st: number; /** its flame, 0..1 */ lit: number; /** how far a road is joined (0..1) and then walked (1..2), negative from its far end */ road: number; /** always 2 */ awake: number; /** 0..1, after the last lamp */ day: number; /** always 1 */ one: number } & Record<K, number>;

const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (hash(i, j) * (1 - f) + hash(i + 1, j) * f) * (1 - g) + (hash(i, j + 1) * (1 - f) + hash(i + 1, j + 1) * f) * g; };
export const fbm = (x: number, y: number) => vn(x, y) * 0.55 + vn(x * 2.1 + 5, y * 2.1) * 0.28 + vn(x * 4.3, y * 4.3 + 9) * 0.17;

export const LIFE = /* glsl */ `float lifeOf(float s){ return s < 1.0 ? 0.42 * max(s, 0.0) : 0.42 + 0.58 * min(s - 1.0, 1.0); }`;
/** Paint as it looks asleep: mostly grey and blue, but still telling one place from another. */
export const SLEEP = /* glsl */ `vec3 asleep(vec3 c){ float l = dot(c, vec3(0.3, 0.59, 0.11)); return mix(vec3(l), c, 0.30) * vec3(0.52, 0.60, 1.02) * 0.80 + vec3(0.004, 0.006, 0.022); }`;

/** What the parts common to all boards need to know of a world's space. */
export interface Ground { web: Web; SLOT: Slots<never>; size: number; B: Shared; st(id: string): number; lit(id: string): number; X(c: number): number; Z(r: number): number; /** the row at a depth */ row(z: number): number; base(r: number): number; land(c: number, r: number): number; FOOT: Record<string, [number, number]>; takes: Map<number, number>; day: SpaceSpec<never>['day']; roadAway(c: number, r: number): number; HEADER: string; boardMat(p?: THREE.MeshStandardMaterialParameters, o?: { leaf?: boolean; through?: number }): THREE.MeshStandardMaterial }
type Vec4s = { value: THREE.Vector4[] };
/** The numbers that every shader of one board reads. */
export interface Shared { [k: string]: THREE.IUniform; uTime: { value: number }; uS: { value: Float32Array }; uDay: { value: number }; uHero: { value: THREE.Vector4 }; uPx: { value: number }; /** how big the lanterns are drawn */ uSign: { value: number }; /** Old Flames of each stop */ uRelic: { value: Float32Array }; /** how far each stop's lantern has swung out of his way */ uAside: { value: Float32Array }; /** place and power: the played stops in their order, then his own, then the world's */ uLamp: Vec4s; uLampC: { value: THREE.Vector3[] } }

export type Space<K extends string = string> = Omit<Ground, 'SLOT'> & { SLOT: Slots<K> };
export function createSpace<K extends string>(web: Web, spec: SpaceSpec<K>): Space<K> {
  const { nodes, roads, played, rows, cols, indexOf } = web, N = nodes.length, R = roads.length, LAMPS = played.length + 1 + (spec.lamps ?? 0), takes = new Map<number, number>(), own: Record<string, number> = {};
  let size = N * 2 + R; for (const k of Object.keys(spec.own) as K[]) { const o = spec.own[k]; own[k] = size; for (let i = 0; i < (o.n ?? 1); i++) { if (o.takes) takes.set(size, o.takes); size++; } }
  const SLOT = { st: 0, lit: N, road: N * 2, ...own, awake: size, day: size + 1, one: size + 2 } as Slots<K>; size += 3; takes.set(SLOT.day, spec.day.takes);
  const B: Shared = {
    uTime: U.uTime, uS: { value: new Float32Array(size) }, uDay: { value: 0 }, uHero: { value: new THREE.Vector4(0, 0, 0, 1.45) }, uPx: { value: 1 }, uSign: { value: 1 }, uRelic: { value: new Float32Array(N) }, uAside: { value: new Float32Array(N) },
    uLamp: { value: Array.from({ length: LAMPS }, () => new THREE.Vector4()) }, uLampC: { value: Array.from({ length: LAMPS }, () => new THREE.Vector3(1, 0.56, 0.24)) },
  };
  B.uS.value[SLOT.awake] = 2; B.uS.value[SLOT.one] = 1; for (const k of Object.keys(spec.own) as K[]) B.uS.value[SLOT[k]] = spec.own[k].first ?? 0;
  const st = (id: string) => SLOT.st + indexOf(id), lit = (id: string) => SLOT.lit + indexOf(id), X = (c: number) => c - (cols - 1) / 2, Z = (r: number) => r - (rows - 1) / 2, row = (z: number) => z + (rows - 1) / 2, base = (r: number) => 0.055 * (rows - 1 - r) + 0.05;
  const segs = roads.filter(r => !r.bare).flatMap(r => { const c = web.cells(r); return c.slice(1).map((q, i) => [c[i][0], c[i][1], q[0], q[1]]); });
  /** Distance to the nearest road. */
  const roadAway = (c: number, r: number) => { let m = 9; for (const [a, b, x, y] of segs) { const dx = x - a, dy = y - b, t = clamp(((c - a) * dx + (r - b) * dy) / (dx * dx + dy * dy), 0, 1); m = Math.min(m, Math.hypot(c - a - dx * t, r - b - dy * t)); } return m; };

  // ------------------------------------------------------------------ material
  const LAMPLIGHT = /* glsl */ `uniform vec4 uLamp[${LAMPS}]; uniform vec3 uLampC[${LAMPS}];
  vec3 lampLight(vec3 p, vec3 n){ vec3 s = vec3(0.0); for (int i = 0; i < ${LAMPS}; i++) { vec3 d = uLamp[i].xyz - p; float q = dot(d, d); if (uLamp[i].w > 0.01 && q < 14.0) s += uLampC[i] * uLamp[i].w * max(0.0, dot(n, d * inversesqrt(q + 0.01)) * 0.7 + 0.3) * (1.0 - q / 14.0) / (0.5 + q * 1.1); } return s / (1.0 + 0.45 * s.r); }`;
  /** `dawnAt`: how far it is day at a place on the board, for the day comes from the last lamp and crosses the land. `scrap`: how far a lamp he passed by keeps its land in the night all the same. */
  const FROM = `vec2(${X(spec.day.from[0]).toFixed(2)}, ${Z(spec.day.from[1]).toFixed(2)})`, NIGHT = /* glsl */ `float scrap(int i, float s){ return ${played.filter(k => k !== web.last).map(k => `i == ${st(k)}`).join(' || ')} ? clamp(2.0 - s, 0.0, 1.0) : 0.0; }`;
  const DAWN = spec.day.front ? `float dawnAt(vec2 w){ ${spec.day.front.replaceAll('FROM', FROM)} }` : /* glsl */ `float dawnAt(vec2 w){ float d = clamp((uDay * ${spec.day.far.toFixed(2)} - distance(w, ${FROM})) / ${spec.day.wide.toFixed(2)}, 0.0, 1.0); return d * d * (3.0 - 2.0 * d); }`;
  const HEADER = /* glsl */ `uniform float uS[${size}], uTime, uDay; uniform vec4 uHero; ${LIFE} ${spec.sleep ?? SLEEP} ${LAMPLIGHT} ${NIGHT} ${DAWN}`;
  /** Painted wood, card and leaves: slate while the place sleeps, warm once it is awake. */
  function boardMat(p: THREE.MeshStandardMaterialParameters = {}, o: { leaf?: boolean; through?: number } = {}) {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: THREE.DoubleSide, ...p });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, B);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aT; attribute float aSway; uniform float uS[${size}], uTime; varying vec4 vT; varying vec3 vMW; ${LIFE} ${NIGHT}`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          { float ph = aT.w > 0.0 ? aT.w * 7.3 : position.x * 1.7 + position.z * 1.3; transformed += aSway * vec3(sin(uTime * 1.15 + ph) + 0.45 * sin(uTime * 2.6 + ph * 2.1), 0.45 * sin(uTime * 1.5 + ph * 1.7), 0.5 * cos(uTime * 0.95 + ph)); }
          vT = vec4(lifeOf(uS[int(aT.x + 0.5)]), max(0.0, aT.y) * uS[int(aT.z + 0.5)], aT.y < 0.0 ? 1.0 : 0.0, scrap(int(aT.x + 0.5), uS[int(aT.x + 0.5)]));`)
        .replace('#include <project_vertex>', '#include <project_vertex>\nvMW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vT; varying vec3 vMW; ${HEADER}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          vec3 paintC = diffuseColor.rgb; float awake = max(vT.x, 0.75 * smoothstep(uHero.w, uHero.w * 0.35, distance(vMW.xz, uHero.xz))); float dawn = dawnAt(vMW.xz), day = dawn * (1.0 - vT.w); awake = mix(awake, 1.0, day); diffuseColor.rgb = mix(asleep(paintC), paintC, smoothstep(0.0, 1.0, awake));`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.34, vT.z);')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 0.72, vT.z);')
        .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>\n${o.leaf ? 'normal = normalize(vNormal);' : ''}`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          { vec3 wn = inverseTransformDirection(normal, viewMatrix); float f = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 3.0);
            totalEmissiveRadiance += diffuseColor.rgb * (lampLight(vMW, wn) + f * mix(vec3(0.35, 0.5, 1.0), vec3(1.0, 0.72, 0.5), awake) * 0.45 + dawn * (1.0 - dawn) * ${spec.edge ?? 'vec3(2.8, 1.35, 0.4)'} + day * ${spec.full ?? 'vec3(0.12, 0.06, 0.02)'} * (0.6 + 0.6 * max(0.0, wn.x * 0.35 + wn.y * 0.6 + wn.z * 0.3)) + ${(o.through ?? 0).toFixed(2)} * mix(0.5, 1.0, awake));
            totalEmissiveRadiance += paintC * vT.y; }`);
    };
    const key = `board ${web.id} ${JSON.stringify(o)}`; m.customProgramCacheKey = () => key; return m;
  }
  return { web, SLOT, size, B, st, lit, X, Z, row, base, land: spec.land, FOOT: spec.foot, takes, day: spec.day, roadAway, HEADER, boardMat };
}

// ------------------------------------------------------------------ shapes
export type RGB = THREE.ColorRepresentation;
const MX = new THREE.Matrix4(), QX = new THREE.Quaternion(), EX = new THREE.Euler();
export const mat = (x: number, y: number, z: number, ry = 0, rx = 0, rz = 0, sx = 1, sy = sx, sz = sx) => MX.compose(V(x, y, z), QX.setFromEuler(EX.set(rx, ry, rz, 'YXZ')), V(sx, sy, sz));
/** A triangle collector that can work in a place's own small space, and tags each vertex with its state. A world makes its own `Kit` of it, in its own space. */
export class BoardKit extends Mesher {
  a: number[] = []; slot: number; glowSlot: number; glow = 0; phase = 0; private xf = new THREE.Matrix4(); private nf = new THREE.Matrix3(); private p0 = V(0, 0, 0); private n0 = V(0, 0, 0);
  constructor(readonly ground: Ground, uv = false) { super(uv); this.slot = ground.SLOT.awake; this.glowSlot = ground.SLOT.one; }
  /** From now on, in the space of a model standing at (column, row). */
  at(c: number, r: number, s = 1, ry = 0, y = Math.max(this.ground.land(c, r), this.ground.base(r) - 0.02)) { this.xf.compose(V(this.ground.X(c), y, this.ground.Z(r)), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(s, s, s)); this.nf.getNormalMatrix(this.xf); this.glow = this.phase = 0; return this; }
  /** Back to the board's space, or to the space of a moving part. */
  free() { this.xf.identity(); this.nf.identity(); this.glow = this.phase = 0; return this; }
  place(id: string, s = 1, ry = 0) { const [c, r] = this.ground.FOOT[id]; this.slot = this.ground.st(id); this.glowSlot = this.ground.lit(id); return this.at(c, r, s, ry); }
  /** A point of the current space, on the board. */
  world(x: number, y: number, z: number) { return V(x, y, z).applyMatrix4(this.xf); }
  /** Light given off by what `f` adds; -1 is metal. */
  lit(glow: number, f: () => void) { const g = this.glow; this.glow = glow; f(); this.glow = g; }
  override vert(x: number, y: number, z: number, nx: number, ny: number, nz: number, c: THREE.Color, sway = 0, u = 0, v = 0) {
    const p = this.p0.set(x, y, z).applyMatrix4(this.xf), n = this.n0.set(nx, ny, nz).applyMatrix3(this.nf).normalize(); super.vert(p.x, p.y, p.z, n.x, n.y, n.z, c, sway, u, v); this.a.push(this.slot, this.glow, this.glowSlot, this.phase);
  }
  override build() { const g = super.build(); g.setAttribute('aT', new THREE.BufferAttribute(new Float32Array(this.a), 4)); this.a = []; return g; }
  get tris() { return this.p.length / 9; }
}
export const box = (t: BoardKit, c: RGB | ColFn, w: number, h: number, d: number, x: number, y: number, z: number, ry = 0, rx = 0, rz = 0) => t.add(new THREE.BoxGeometry(w, h, d), c, mat(x, y, z, ry, rx, rz));
export const rod = (t: BoardKit, c: RGB, a: THREE.Vector3, b: THREE.Vector3, r: number, seg = 5, r2 = r) => { const d = b.clone().sub(a), l = d.length(); MX.compose(a.clone().add(b).multiplyScalar(0.5), QX.setFromUnitVectors(V(0, 1, 0), d.divideScalar(l)), V(1, 1, 1)); t.add(new THREE.CylinderGeometry(r2, r, l, seg, 1), c, MX); };
export const ball = (t: BoardKit, c: RGB | ColFn, r: number, x: number, y: number, z: number, sy = 1, d = 1) => t.add(new THREE.IcosahedronGeometry(r, d), c, mat(x, y, z, 0, 0, 0, 1, sy, 1));
export const turn = (t: BoardKit, c: RGB | ColFn, pts: [number, number][], x: number, y: number, z: number, seg = 16, s = 1, rz = 0) => t.add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), c, mat(x, y, z, 0, 0, rz, s));
/** Flat facets, for stone and cut wood. */
export const flat = (g: THREE.BufferGeometry) => { const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute('normal'); return n; };
export const tri = (t: BoardKit, a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, q: THREE.Color, sway: [number, number, number] = [0, 0, 0], up = 0.4) => { const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize(); if (n.z + n.y < 0) n.negate(); n.y += up; n.normalize(); for (const [p, s] of [[a, sway[0]], [b, sway[1]], [c, sway[2]]] as const) t.vert(p.x, p.y, p.z, n.x, n.y, n.z, q, s); };
export { C, V, clamp, lerp, limb, smoothstep, type ColFn };
export { NOISE, TAIL };
