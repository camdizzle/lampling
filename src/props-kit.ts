/** Shared pieces for the props: one do-everything material, flames, springs and geometry helpers. */
import * as THREE from 'three';
import { U, enliven, halo, noise, paint } from './art';

export type Mat = THREE.MeshStandardMaterial & { glow: { value: number }; climb: { value: number }; burst: { value: number } };
interface Opts {
  /** Follow the life map (grey when the land sleeps). Default true. */
  life?: boolean;
  /** Share of the glow kept where the land sleeps. */
  min?: number;
  rim?: number;
  /** Glow only below the height `climb.value` (object space). */
  climb?: boolean;
  /** Pieces fly apart with `burst.value` 0..1 (needs the attributes `mid` and `fly`). */
  burst?: boolean;
}
/**
 * Vertex-coloured material. The attribute `glow` does two jobs: above 0 the vertex shines in its own colour,
 * below 0 it is polished metal (-1 = full). So wood, brass and lamplight share one mesh and one draw call.
 */
export function glowMat(o: Opts = {}, p: THREE.MeshStandardMaterialParameters = {}): Mat {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, ...p }) as Mat, life = o.life !== false;
  m.glow = { value: 1 }; m.climb = { value: 0 }; m.burst = { value: 0 };
  if (life) enliven(m, { rim: o.rim ?? 0.35 });
  const base = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    if (life) base.call(m, sh, r);
    sh.uniforms.uGlow = m.glow; sh.uniforms.uClimb = m.climb; sh.uniforms.uBurst = m.burst;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute float glow; varying float vGlow; varying float vObjY;
      ${o.burst ? 'uniform float uBurst; attribute vec3 mid; attribute vec3 fly;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vGlow = glow; vObjY = position.y;
      ${o.burst ? `if (uBurst > 0.0) {
        float b = uBurst, a = b * (6.0 + fly.y * 2.0), k = 1.0 - b * b; vec3 q = (transformed - mid) * k;
        q.xy = mat2(cos(a), sin(a), -sin(a), cos(a)) * q.xy; q.yz = mat2(cos(a), sin(a), -sin(a), cos(a)) * q.yz;
        transformed = mid + q + fly * (1.0 - (1.0 - b) * (1.0 - b)) - vec3(0.0, 3.2 * b * b, 0.0); }` : ''}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying float vGlow; varying float vObjY; uniform float uGlow; uniform float uClimb;`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
      { float mt = clamp(-vGlow, 0.0, 1.0); metalnessFactor = mix(metalnessFactor, 0.92, mt); roughnessFactor = mix(roughnessFactor, 0.3, mt); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float g = max(vGlow, 0.0) * uGlow; ${o.climb ? 'g *= (1.0 - smoothstep(uClimb - 0.35, uClimb, vObjY));' : ''}
        ${life ? `g *= mix(${(o.min ?? 0.05).toFixed(3)}, 1.0, gLife);` : ''} totalEmissiveRadiance += vColor.rgb * mix(vec3(1.0), vColor.rgb, 0.85) * g; }`);
  };
  const key = 'props' + JSON.stringify([life, o]);
  m.customProgramCacheKey = () => key;
  return m;
}

type Fn<T> = T | ((x: number, y: number, z: number) => T);
type Paint = THREE.ColorRepresentation | ((x: number, y: number, z: number, out: THREE.Color) => void);
/** paint() plus the glow attribute. Every geometry given to glowMat goes through here. */
export function gp(g: THREE.BufferGeometry, c: Paint, glow: Fn<number> = 0) {
  const n = paint(g, c), p = n.attributes.position, a = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) a[i] = typeof glow === 'function' ? glow(p.getX(i), p.getY(i), p.getZ(i)) : glow;
  n.setAttribute('glow', new THREE.BufferAttribute(a, 1)); return n;
}
export const METAL = -1;
/** Crisp facets. */
export function facet(g: THREE.BufferGeometry) { const n = g.index ? g.toNonIndexed() : g; n.deleteAttribute('normal'); n.computeVertexNormals(); return n; }
/** Push points about with noise so nothing looks machine-made. Shared corners stay together. */
export function rough(g: THREE.BufferGeometry, amt: number, f = 2, seed = 0) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = (o: number) => (noise(x * f + o + seed, y * f + o, z * f - o) - 0.5) * 2 * amt;
    p.setXYZ(i, x + n(3.1), y + n(17.7), z + n(41.3));
  }
  g.computeVertexNormals(); return g;
}
/** A tube whose radius changes along its length. */
export function taper(pts: [number, number, number][], r: (u: number) => number, seg = 24, rad = 7) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(curve, seg, 1, rad), p = g.attributes.position, c = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) { curve.getPointAt(i / seg, c); const k = r(i / seg); for (let j = 0; j <= rad; j++) { const n = i * (rad + 1) + j; p.setXYZ(n, c.x + (p.getX(n) - c.x) * k, c.y + (p.getY(n) - c.y) * k, c.z + (p.getZ(n) - c.z) * k); } }
  return g;
}

/** Critically simple damped spring. */
export class Spring {
  v = 0; to = 0;
  constructor(public k: number, public c: number, public x = 0) { this.to = x; }
  tick(dt: number) { const n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n; for (let i = 0; i < n; i++) { this.v += ((this.to - this.x) * this.k - this.v * this.c) * h; this.x += this.v * h; } return this.x; }
  get still() { return Math.abs(this.v) < 0.002 && Math.abs(this.to - this.x) < 0.0008; }
  set(x: number) { this.x = this.to = x; this.v = 0; }
}
export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const smooth = (a: number, b: number, v: number) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const glowTexture = () => (halo(0xffffff, 1).material as THREE.SpriteMaterial).map!;

let flameGeo: THREE.BufferGeometry | null = null;
export type Flame = THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
/** A living flame, 1 tall with its foot at the origin. uniforms.uPow = brightness. */
export function flame(core: THREE.ColorRepresentation, edge: THREE.ColorRepresentation, pow = 1, seed = 0): Flame {
  if (!flameGeo) {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 26; i++) { const u = i / 26; pts.push(new THREE.Vector2(0.33 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.55)), 0.9) * (1 - u * 0.25) + 0.0001, u)); }
    flameGeo = new THREE.LatheGeometry(pts, 22);
  }
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTime: U.uTime, uCore: { value: new THREE.Color(core) }, uEdge: { value: new THREE.Color(edge) }, uPow: { value: pow }, uSeed: { value: seed } },
    vertexShader: /* glsl */ `uniform float uTime, uSeed; varying vec3 vN, vV; varying float vY;
      void main(){ vec3 p = position; float t = uTime * 1.25 + uSeed, y = p.y; vY = y;
        p.xz *= 1.0 + 0.13 * sin(t * 7.0 - y * 9.0) * y + 0.05 * sin(t * 3.1);
        float tw = y * 1.6 + t * 1.3; float lick = 0.09 * sin(atan(p.z, p.x) * 3.0 + tw * 2.0) * y; p.xz *= 1.0 + lick;
        p.x += (sin(t * 5.3 - y * 5.0) * 0.10 + sin(t * 9.1 - y * 8.0) * 0.045) * y * y; p.z += cos(t * 4.4 - y * 5.0) * 0.07 * y * y;
        p.y *= 1.0 + 0.07 * sin(t * 6.1) * y;
        vec4 mv = modelViewMatrix * vec4(p, 1.0); vN = normalMatrix * normal; vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `uniform vec3 uCore, uEdge; uniform float uPow; varying vec3 vN, vV; varying float vY;
      void main(){ float f = abs(dot(normalize(vN), normalize(vV))); float heart = smoothstep(0.5, 1.0, f) * (1.0 - smoothstep(0.12, 0.8, vY));
        vec3 c = mix(uEdge, uCore, heart) * (0.8 + heart * 0.75) * uPow;
        gl_FragColor = vec4(c, smoothstep(0.02, 0.5, f) * (1.0 - smoothstep(0.8, 1.0, vY)) * min(1.0, uPow * 2.0));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  return new THREE.Mesh(flameGeo, m);
}
export function mesh(g: THREE.BufferGeometry, m: THREE.Material, cast = true, receive = true) { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = receive; return o; }
