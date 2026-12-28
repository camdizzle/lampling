/** Old Vigil's surface: paper feathers laid like scales, each with its shaft, barbs and inked edge, that turn to moonlit ink inside a pool of night. */
import * as THREE from 'three';
import { enliven } from './art';
import { SUN } from './vigil-light';

export type V3 = [number, number, number];
export const C = (h: number) => new THREE.Color(h);
const V = (p: V3) => new THREE.Vector3(...p);
/** Rows of a blade: how far along, and how wide there. */
const ALONG = [0, 0.3, 0.62, 0.84, 0.95, 1], WIDE = [0.42, 0.9, 1, 0.8, 0.46, 0.05];
/** `skin` marks: a feather, a smooth thing that bleaches by day, or one that keeps its own ink. */
export const PAPER = -1, INKED = -2;

export interface Blade { color: THREE.Color; /** colour of its light at night */ lum?: THREE.Color; /** how far the tip stands off */ lift?: number; /** how far the tip hangs */ droop?: number; /** height of the shaft over the edges */ cup?: number; /** sideways curl */ bend?: number }
/** Collects feathers and smooth pieces into one mesh. */
export class Plumes {
  private p: number[] = []; private n: number[] = []; private c: number[] = []; private b: number[] = []; private l: number[] = []; private i: number[] = []; private k = 0;
  private d = new THREE.Vector3(); private s = new THREE.Vector3(); private a = new THREE.Vector3();
  feather(o: THREE.Vector3, dir: THREE.Vector3, nor: THREE.Vector3, len: number, wide: number, f: Blade) {
    const { d, s, a } = this, at = this.p.length / 3, seed = (this.k++ * 0.618) % 1, lift = f.lift ?? 0.12, droop = f.droop ?? 0, cup = f.cup ?? 0.3, bend = f.bend ?? 0, lum = f.lum;
    a.copy(nor).normalize(); d.copy(dir).addScaledVector(a, -dir.dot(a)).normalize(); s.crossVectors(d, a).normalize();
    for (let r = 0; r < 6; r++) for (let j = -1; j <= 1; j++) {
      const u = ALONG[r], w = WIDE[r] * wide * 0.5 * j + bend * u * u * len, h = (j ? 0 : cup * wide * 0.5 * WIDE[r]) + lift * len * u * u + 0.01 * len;
      this.p.push(o.x + d.x * len * u + s.x * w + a.x * h, o.y + d.y * len * u + s.y * w + a.y * h - droop * len * u * u, o.z + d.z * len * u + s.z * w + a.z * h);
      const nx = a.x + s.x * j * cup * 1.3 - d.x * lift * u, ny = a.y + s.y * j * cup * 1.3 - d.y * lift * u, nz = a.z + s.z * j * cup * 1.3 - d.z * lift * u, q = 1 / (Math.hypot(nx, ny, nz) || 1);
      this.n.push(nx * q, ny * q, nz * q); this.c.push(f.color.r, f.color.g, f.color.b); this.b.push(j, u, seed); if (lum) this.l.push(lum.r, lum.g, lum.b); else this.l.push(0, 0, 0);
    }
    for (let r = 0; r < 5; r++) for (let j = 0; j < 2; j++) { const v = at + r * 3 + j; this.i.push(v, v + 1, v + 3, v + 1, v + 4, v + 3); }
  }
  solid(g: THREE.BufferGeometry, color: THREE.Color | ((x: number, y: number, z: number, out: THREE.Color) => void), skin = PAPER, lum?: THREE.Color) {
    const at = this.p.length / 3, p = g.attributes.position, n = g.attributes.normal, c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (typeof color === 'function') color(x, y, z, c); else c.copy(color);
      this.p.push(x, y, z); this.n.push(n.getX(i), n.getY(i), n.getZ(i)); this.c.push(c.r, c.g, c.b); this.b.push(0, 1, skin); if (lum) this.l.push(lum.r, lum.g, lum.b); else this.l.push(0, 0, 0);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.i.push(at + g.index.getX(i)); else for (let i = 0; i < p.count; i++) this.i.push(at + i);
    return this;
  }
  /** With `seg`, every vertex follows a chain of bones standing `seg` apart along y. */
  build(chain?: { seg: number; bones: number }) {
    const g = new THREE.BufferGeometry(), f = (n: string, a: number[], s: number) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, s));
    f('position', this.p, 3); f('normal', this.n, 3); f('color', this.c, 3); f('barb', this.b, 3); f('lum', this.l, 3); g.setIndex(this.i);
    if (chain) {
      const n = this.p.length / 3, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) { const y = Math.max(0, Math.min(chain.bones - 1.001, this.p[i * 3 + 1] / chain.seg)), k = Math.floor(y); si[i * 4] = k; si[i * 4 + 1] = k + 1; sw[i * 4] = 1 - y + k; sw[i * 4 + 1] = y - k; }
      g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    }
    return g;
  }
}
/** Tube of changing width and height along a curve: bills, toes and the like. */
export function loft(pts: V3[], size: (u: number) => [number, number], seg = 18, rad = 14) {
  const cv = new THREE.CatmullRomCurve3(pts.map(V)), p: number[] = [], idx: number[] = [], c = new THREE.Vector3(), t = new THREE.Vector3(), up = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0);
  for (let i = 0; i <= seg; i++) { cv.getPointAt(i / seg, c); cv.getTangentAt(i / seg, t); up.crossVectors(t, X).normalize(); const [w, h] = size(i / seg);
    for (let j = 0; j < rad; j++) { const a = (j / rad) * Math.PI * 2, x = Math.cos(a) * w, y = Math.sin(a) * h; p.push(c.x + x, c.y + up.y * y, c.z + up.z * y); if (i < seg) { const q = i * rad + j, r = i * rad + (j + 1) % rad; idx.push(q, r, q + rad, r, r + rad, q + rad); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/** Paper by day with cobalt roots and an inked edge; by night its tips hold a little light. `sun` is the light of his own tail behind him. */
export function plumeMat(o: { rim?: number; side?: THREE.Side } = {}) {
  const m = enliven(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: o.side ?? THREE.DoubleSide }), { rim: o.rim ?? 0.3 }), base = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    base.call(m, sh, r); sh.uniforms.uSunRim = SUN.uRim; sh.uniforms.uMoon = SUN.uMoon; sh.uniforms.uShade = SUN.uShade; sh.uniforms.uLamp = SUN.uLamp;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 barb, lum; varying vec3 vBarb, vLum;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBarb = barb; vLum = lum;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vBarb, vLum; uniform vec3 uSunRim, uShade; uniform vec4 uLamp; uniform float uMoon; float gTip, gDim; vec3 gInk;')
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
        gTip = 0.0; gDim = 0.0; gInk = diffuseColor.rgb;
        if (vBarb.z >= 0.0) { float v = abs(vBarb.x), u = vBarb.y, q = (u * 24.0 - v * 5.0) + vBarb.z * 9.0, fine = 1.0 - smoothstep(0.12, 0.42, fwidth(q));
          float barbs = (0.5 + 0.5 * sin(q * 6.2832)) * fine, shaft = smoothstep(0.10, 0.03, v) * smoothstep(1.0, 0.7, u), edge = max(smoothstep(0.74, 0.97, v) * smoothstep(0.1, 0.5, u), smoothstep(0.93, 0.995, u));
          diffuseColor.rgb = mix(diffuseColor.rgb * vec3(0.20, 0.25, 0.52), diffuseColor.rgb, smoothstep(0.08, 0.72, u)) * (1.0 - 0.17 * barbs - 0.25 * shaft) * (0.93 + 0.14 * vBarb.z);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.19, 0.42), edge * 0.62); gTip = smoothstep(0.35, 1.0, u) * (0.45 + 0.55 * barbs) + edge * 0.6; gDim = clamp((1.0 - smoothstep(0.05, 0.66, u)) * 0.85 + edge * 0.62 + barbs * 0.10 + shaft * 0.22, 0.0, 1.0); }
        else gTip = 0.6;`)
      .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
        { float g = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.0); totalEmissiveRadiance += vLum * gTip * gLife + uSunRim * (1.0 - gLife) * diffuseColor.rgb * (0.12 + g);
          totalEmissiveRadiance += vec3(0.10, 0.14, 0.30) * uMoon * gLife * (0.15 + 0.6 * gTip) * (0.35 + 0.65 * max(0.0, normal.y));
          vec3 L = uLamp.xyz - vWP; float q = dot(L, L); totalEmissiveRadiance += gInk * vec3(1.0, 0.44, 0.14) * uLamp.w * gLife * (0.25 + 0.75 * max(0.0, dot(normalize(normal), mat3(viewMatrix) * (L / sqrt(q + 0.01))))) / (1.0 + q * 0.10); }`)
      // By day he stands against his own light, so he is all soft cobalt shade; bills, lids and bands keep their ink.
      .replace('#include <roughnessmap_fragment>', 'if (vBarb.z < -1.5) diffuseColor.rgb = mix(gInk * 0.9, diffuseColor.rgb * 1.7 + gInk * 0.12, gLife);\n else diffuseColor.rgb = mix(diffuseColor.rgb * uShade * mix(vec3(1.0), vec3(0.30, 0.38, 0.78), gDim), diffuseColor.rgb, gLife);\n#include <roughnessmap_fragment>');
  };
  m.customProgramCacheKey = () => `vigilplume${o.rim ?? 0.3}`; return m;
}

/** An eye: `eye` is the place on a unit ball. A gold ring round a deep pupil with the sky in it. */
export interface EyeU { uLook: { value: THREE.Vector2 }; uPupil: { value: number }; uWet: { value: number }; /** 1: both eyes turned in to the bill. Each ball carries its side in `aSide`. */ uCross: { value: number } }
export function eyeMat(u: EyeU) {
  const m = enliven(new THREE.MeshStandardMaterial({ roughness: 0.16 }), { rim: 0 }), base = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    base.call(m, sh, r); Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vEye; attribute float aSide; varying float vSide;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvEye = position; vSide = aSide;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vEye; varying float vSide; uniform vec2 uLook; uniform float uPupil, uWet, uCross; vec3 gEye;')
      .replace('#include <roughnessmap_fragment>', /* glsl */ `#include <roughnessmap_fragment>
        { vec3 e = normalize(vEye); vec2 l = uLook * 0.55; l.x = mix(l.x, -vSide * 0.42, uCross); vec3 f = normalize(vec3(l, 1.0)), rx = normalize(cross(vec3(0.0, 1.0, 0.0), f)), ry = cross(f, rx); vec2 q = vec2(dot(e, rx), dot(e, ry)); float r = e.z < -0.2 ? 9.0 : length(q), a = atan(q.y, q.x);
          float iris = smoothstep(0.80, 0.76, r), pup = smoothstep(uPupil, uPupil - 0.05, r), ring = smoothstep(0.07, 0.0, abs(r - 0.77));
          vec3 white = mix(vec3(0.93, 0.87, 0.78), vec3(0.50, 0.58, 0.95), gLife), gold = mix(vec3(0.95, 0.55, 0.12), vec3(1.0, 0.86, 0.45), smoothstep(0.35, 0.8, r)) * (0.82 + 0.18 * sin(a * 24.0 + r * 9.0));
          vec3 c = mix(white, gold, iris); c = mix(c, vec3(0.03, 0.035, 0.12), max(pup, ring * 0.85));
          float spark = smoothstep(0.17, 0.12, length(q - vec2(-0.20, 0.27))) + 0.7 * smoothstep(0.08, 0.05, length(q - vec2(0.18, -0.16))) + uWet * 0.6 * smoothstep(0.06, 0.03, abs(r - 0.62)) * smoothstep(0.1, -0.5, q.y);
          diffuseColor.rgb = c * mix(1.0, 0.55, gLife); gEye = gold * iris * (1.0 - pup) * gLife * 0.55 + white * (1.0 - iris) * gLife * 0.16 + vec3(1.0, 0.97, 0.9) * spark * 1.1; }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += gEye;');
  };
  m.customProgramCacheKey = () => 'vigileye'; return m;
}
