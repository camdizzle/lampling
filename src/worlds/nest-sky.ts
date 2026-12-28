/** Night over the clock tower: sky, mist, moonlit dials, beams, silk, drifting down. All shader-driven. */
import * as THREE from 'three';
import { U, LIFE_GLSL, rng } from '../art';
import { HAZE } from '../scenery-kit';

const NOISE = /* glsl */ `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 h22(vec2 p){ float n = h21(p); return vec2(n, h21(p + n + 7.3)); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= 0.5; } return s; }`;
const TAIL = `\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n`;
const base = () => ({ uTime: U.uTime, uDawn: U.uDawn, uLife: U.uLife, uHor: HAZE });
const card = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
const inst = (g: THREE.InstancedBufferGeometry, k: string, a: number[], n: number) => { g.instanceCount = a.length / n; g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(a), n)); };
const fixed = (g: THREE.BufferGeometry, m: THREE.Material, order: number) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = order; return o; };

export function sky() {
  const m = new THREE.ShaderMaterial({ uniforms: base(), depthWrite: false, side: THREE.BackSide, fog: false,
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; gl_Position.z *= 0.999999; }`,
    fragmentShader: /* glsl */ `varying vec3 vD; uniform float uTime, uDawn; uniform vec3 uHor; ${NOISE}
      vec3 ramp(float e, vec3 a, vec3 b, vec3 c, vec3 d, vec3 f){ vec3 k = mix(a, b, smoothstep(-0.12, 0.03, e)); k = mix(k, c, smoothstep(0.0, 0.14, e)); k = mix(k, d, smoothstep(0.10, 0.27, e)); return mix(k, f, smoothstep(0.25, 0.6, e)); }
      void main(){
        // The moon hangs over the bell chamber at the end, so it drifts to the middle as the hero nears it.
        vec3 d = normalize(vD); float fl = max(0.05, length(d.xz)), az = atan(d.x, -d.z) + (cameraPosition.x - 200.0) * 0.0011, e = d.y / fl + (cameraPosition.y - 22.0) / 420.0;
        vec3 dusk = ramp(e, uHor * vec3(0.55, 0.45, 0.8), vec3(0.40, 0.17, 0.175), vec3(0.155, 0.062, 0.20), vec3(0.042, 0.034, 0.145), vec3(0.012, 0.016, 0.07));
        vec3 dawn = ramp(e, uHor, vec3(1.0, 0.52, 0.24), vec3(0.80, 0.30, 0.26), vec3(0.42, 0.22, 0.38), vec3(0.17, 0.17, 0.38));
        vec3 col = mix(dusk, dawn, uDawn);
        float night = (1.0 - uDawn) * smoothstep(0.02, 0.2, e);
        for (int k = 0; k < 2; k++) { vec2 g = vec2(az, e) * (k == 0 ? 38.0 : 80.0), i = floor(g), f = fract(g) - 0.5; float h = h21(i + float(k) * 17.0); vec2 o = vec2(h21(i + 3.0), h21(i + 9.0)) - 0.5;
          float r = length(f - o * 0.8), s = smoothstep(k == 0 ? 0.07 : 0.10, 0.0, r) * step(0.66, h); col += s * night * (0.55 + 0.45 * sin(uTime * (0.8 + h * 2.0) + h * 90.0)) * (k == 0 ? 1.7 : 0.7) * mix(vec3(0.75, 0.82, 1.0), vec3(1.0, 0.82, 0.55), h21(i + 5.0)); }
        // a great pale moon, engraved like an old dial
        vec2 mp = vec2(az - 0.0, e - 0.150); float ml = length(mp), R = 0.088, ma = atan(mp.y, mp.x), mk = 1.0 - uDawn;
        float disc = smoothstep(R + 0.0012, R - 0.0012, ml), mr = ml / R, sea = fbm(mp * 26.0 + 4.0), ring = smoothstep(0.016, 0.004, abs(mr - 0.80)) + smoothstep(0.012, 0.003, abs(mr - 0.72)) * 0.7;
        float tick = smoothstep(0.030, 0.012, abs(fract(ma * 12.0 / 6.28318 + 0.5) - 0.5) * mr) * step(0.72, mr) * step(mr, 0.80);
        vec3 face = mix(vec3(0.95, 0.84, 0.66), vec3(0.60, 0.50, 0.60), smoothstep(0.40, 0.66, sea) * 0.75); face *= 1.0 - 0.20 * (ring + tick); face *= 0.80 + 0.32 * sqrt(max(0.0, 1.0 - mr * mr)) + 0.12 * mp.x / R;
        col = mix(col, face * 0.84, disc * mk); col += mk * (1.0 - disc) * (vec3(0.55, 0.40, 0.42) * exp(-(ml - R) * 26.0) * 0.55 + vec3(0.34, 0.26, 0.48) * exp(-(ml - R) * 6.0) * 0.34);
        vec2 sp = vec2(az + 0.015, e - 0.045); float sl = length(sp), an = atan(sp.y, sp.x), rays = 0.55 + 0.45 * vn(vec2(an * 7.0 + 3.0, uTime * 0.08)) + 0.3 * vn(vec2(an * 19.0, 4.0 - uTime * 0.11));
        col += uDawn * (vec3(1.9, 1.25, 0.62) * smoothstep(0.055, 0.050, sl) + vec3(1.0, 0.55, 0.24) * (exp(-sl * 13.0) * 0.5 + exp(-sl * 4.2) * 0.22 * rays));
        // long torn clouds, silver-gilt near the moon
        vec2 q = vec2(az * 3.0 - uTime * 0.0045, e * 13.0); q += 0.6 * vec2(vn(q * 1.7), vn(q * 1.3 + 8.0)); float n = fbm(q), n2 = fbm(q + vec2(-0.10 * sign(mp.x), 0.30)), cov = smoothstep(0.50, 0.70, n) * smoothstep(-0.05, 0.06, e) * (1.0 - smoothstep(0.26, 0.5, e) * 0.7), lit = clamp((n - n2) * 3.0 + 0.35, 0.0, 1.0), nearMoon = exp(-ml * 7.0);
        vec3 cs = mix(mix(vec3(0.16, 0.07, 0.15), vec3(0.045, 0.035, 0.13), smoothstep(0.02, 0.24, e)), mix(vec3(0.80, 0.36, 0.28), vec3(0.45, 0.28, 0.42), smoothstep(0.02, 0.26, e)), uDawn);
        vec3 cl = mix(mix(vec3(0.62, 0.32, 0.25), vec3(0.20, 0.13, 0.34), smoothstep(0.02, 0.22, e)) + vec3(0.62, 0.50, 0.48) * nearMoon, mix(vec3(1.05, 0.66, 0.36), vec3(0.92, 0.50, 0.42), smoothstep(0.03, 0.26, e)), uDawn);
        col = mix(col, mix(cs, cl, lit), cov * 0.85);
        gl_FragColor = vec4(col, 1.0); ${TAIL} }` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), m); o.frustumCulled = false; o.renderOrder = 100; return o;
}

/** A slow sea of lamplit fog far below, in layers, so the tower stands on nothing you can see. */
export function fogSea() {
  const R = rng(71), L: number[][] = [], g = card();
  for (let i = 0; i < 90; i++) { const z = -11 - Math.pow(R(), 1.25) * 105, s = 8 + R() * 9 - z * 0.1; L.push([-70 + R() * 350, -13 + R() * 4.5 + s * 0.05 - z * 0.02, z, s, R() * 40, 0.4 + R() * 0.45]); }
  for (let i = 0; i < 22; i++) { const z = -26 - R() * 70; L.push([-40 + R() * 300, 2 + R() * 26, z, 10 + R() * 13, R() * 40, 0.22]); }
  L.sort((a, b) => a[2] - b[2]); inst(g, 'aP', L.flatMap(l => l.slice(0, 4)), 4); inst(g, 'aS', L.flatMap(l => l.slice(4)), 2);
  return fixed(g, new THREE.ShaderMaterial({ uniforms: base(), transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 aP; attribute vec2 aS; varying vec2 vU, vS; varying float vZ; uniform float uTime; void main(){ vU = position.xy; vS = aS; vec4 mv = viewMatrix * vec4(aP.xyz + vec3(sin(uTime * 0.05 + aS.x) * 1.8, 0.0, 0.0), 1.0); mv.xy += position.xy * vec2(1.0, 0.34) * aP.w; vZ = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vU, vS; varying float vZ; uniform float uTime, uDawn; uniform vec3 uHor; ${NOISE}
      void main(){ float r = 1.0 - dot(vU, vU); if (r <= 0.0) discard; float n = fbm(vU * vec2(2.4, 1.1) + vS.x + uTime * 0.014), a = smoothstep(0.25, 0.95, r * 0.75 + n * 0.75 - 0.18) * r * vS.y;
        float up = smoothstep(-0.5, 0.6, vU.y + n - 0.5); vec3 c = mix(mix(vec3(0.075, 0.05, 0.17), vec3(0.34, 0.17, 0.22), up), mix(vec3(0.62, 0.32, 0.28), vec3(1.0, 0.64, 0.38), n), uDawn); gl_FragColor = vec4(mix(c, uHor * mix(vec3(0.62, 0.5, 0.78), vec3(1.0), uDawn), smoothstep(30.0, 130.0, vZ)), a); ${TAIL} }` }), 3);
}

export interface Dial { x: number; y: number; z: number; r: number; seed: number; broken?: number }
/** Cracked milk-glass clock faces with the moon behind them. */
export function dials(at: Dial[]) {
  const g = card(); inst(g, 'aP', at.flatMap(d => [d.x, d.y, d.z, d.r]), 4); inst(g, 'aS', at.flatMap(d => [d.seed, d.broken ?? 0.1]), 2);
  return fixed(g, new THREE.ShaderMaterial({ uniforms: base(), transparent: true, depthWrite: true,
    vertexShader: `attribute vec4 aP; attribute vec2 aS; varying vec2 vU, vP; flat varying vec2 vS; void main(){ vU = position.xy; vS = aS; vec3 p = aP.xyz + vec3(position.xy * aP.w, 0.0); vP = p.xy; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec2 vU, vP; flat varying vec2 vS; uniform float uTime; ${LIFE_GLSL} uniform vec3 uHor; ${NOISE}
      void main(){ float r = length(vU); if (r > 1.0) discard; float an = atan(vU.x, vU.y), life = lifeAt(vP);
        // cracks: borders between random cells that spread from one blow
        vec2 hit = vec2(h21(vS.xx), h21(vS.xx + 3.0)) * 1.1 - 0.55, w = vU - hit; float lw = length(w); vec2 p = vec2(atan(w.y, w.x) * 1.45 + vS.x, log(lw + 0.10) * 1.7) * 1.55, i = floor(p), f = fract(p); float d1 = 9.0, d2 = 9.0, id = 0.0;
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 c = vec2(x, y), o = h22(i + c + vS.x) * 0.9; float d = length(c + o - f); if (d < d1) { d2 = d1; d1 = d; id = h21(i + c + vS.x * 1.7); } else if (d < d2) d2 = d; }
        float edge = d2 - d1; if (id < vS.y * 1.6 && r < 0.985) discard;
        float crack = smoothstep(0.035, 0.012, edge) * smoothstep(1.25, 0.35, lw);
        // painted dial: rings, twelve lozenges, minute dots, a petal rose in the middle
        float seg = an * 12.0 / 6.28318, k = abs(fract(seg + 0.5) - 0.5) * 6.28318 / 12.0 * r, lead = 0.0;
        lead = max(lead, smoothstep(0.009, 0.004, abs(r - 0.93))); lead = max(lead, smoothstep(0.012, 0.006, abs(r - 0.66))); lead = max(lead, smoothstep(0.008, 0.004, abs(r - 0.30)));
        float loz = k * 2.1 + abs(r - 0.795) * 0.92; lead = max(lead, smoothstep(0.090, 0.080, loz)); lead = max(lead, smoothstep(0.018, 0.010, length(vec2(abs(fract(seg * 5.0 + 0.5) - 0.5) * 6.28318 / 60.0 * r, r - 0.93 + 0.035))));
        float pet = abs(r - 0.30 - 0.30 * abs(cos(an * 6.0))); lead = max(lead, smoothstep(0.012, 0.005, pet) * step(0.3, r) * step(r, 0.66)); lead = max(lead, smoothstep(0.007, 0.003, abs(fract(seg) - 0.5) * 6.28318 / 12.0 * r) * step(0.30, r) * step(r, 0.66) * 0.7);
        float grain = fbm(vU * 5.0 + vS.x), glow = exp(-dot(vU - vec2(0.18, 0.12), vU - vec2(0.18, 0.12)) * 1.6), pane = 0.82 + 0.3 * id;
        vec3 cold = mix(vec3(0.045, 0.055, 0.20), vec3(0.24, 0.27, 0.52), glow), warm = mix(vec3(0.42, 0.13, 0.09), vec3(1.0, 0.56, 0.20), glow); if (r < 0.66 && r > 0.30) { float inP = step(r, 0.30 + 0.30 * abs(cos(an * 6.0))); cold = mix(cold, cold * vec3(0.95, 0.72, 0.95), inP); warm = mix(warm, warm * vec3(0.98, 0.62, 0.62), inP); }
        vec3 c = mix(cold, warm, life) * pane * (0.72 + 0.5 * grain) * mix(1.0, 1.15, uDawn); c = mix(c, c * 0.13 + vec3(0.012, 0.008, 0.03), lead * 0.9); c = mix(c, mix(vec3(0.45, 0.50, 0.80), vec3(1.4, 1.0, 0.6), life) * 0.95, crack * 0.6); c *= mix(0.55, 1.0, smoothstep(1.0, 0.9, r));
        gl_FragColor = vec4(c, 1.0); ${TAIL} }` }), 1);
}

/** Broad beams falling out of the windows: x, y, z of the top; length; lean. */
export function beams(at: [number, number, number, number, number, number][]) {
  const g = card(), R = rng(9); inst(g, 'aP', at.flatMap(a => a.slice(0, 4)), 4); inst(g, 'aS', at.flatMap(a => [R() * 20, a[4], a[5]]), 3);
  return fixed(g, new THREE.ShaderMaterial({ uniforms: base(), transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 aP; attribute vec3 aS; varying vec2 vU; varying float vL, vS; ${LIFE_GLSL}
      void main(){ vU = position.xy; vS = aS.x; float t = 0.5 - position.y * 0.5; vec3 p = aP.xyz + vec3(position.x * aS.z * mix(0.75, 1.5, t) + t * aS.y, -t * aP.w, t * 7.5); vL = lifeAt(aP.xy + vec2(aS.y * 0.5, -aP.w * 0.5)); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `varying vec2 vU; varying float vL, vS; uniform float uTime, uDawn; ${NOISE}
      void main(){ float e = 1.0 - vU.x * vU.x, s = vn(vec2(vU.x * 3.0 + vS, uTime * 0.10 + vS)) * 0.65 + vn(vec2(vU.x * 9.0 - vS, uTime * 0.17)) * 0.35, v = smoothstep(-1.0, -0.1, vU.y) * smoothstep(1.0, 0.55, vU.y);
        gl_FragColor = vec4(mix(mix(vec3(0.20, 0.25, 0.62), vec3(0.95, 0.56, 0.24), vL), vec3(1.0, 0.68, 0.36), uDawn) * e * e * s * v * mix(0.17, 0.11, vL), 1.0); ${TAIL} }` }), 4);
}

/** Hanging silk. Attributes from `Silk`: position, uv (u across, v = 0 at the top), sway, seed. */
export class Silk {
  p: number[] = []; t: number[] = []; s: number[] = [];
  /** A sheet slung from A to B, sagging, with a torn lower edge `drop` below. */
  sheet(A: THREE.Vector3, B: THREE.Vector3, sag: number, drop: number, seed: number, belly = 0.5) {
    const NU = 12, NV = 6, P = (i: number, j: number) => { const u = i / NU, v = j / NV, y = THREE.MathUtils.lerp(A.y, B.y, u) - sag * 4 * u * (1 - u) - drop * v * (0.75 + 0.5 * Math.abs(Math.sin(u * 7 + seed))); return [THREE.MathUtils.lerp(A.x, B.x, u) + Math.sin(u * 9 + seed) * 0.12 * v, y, THREE.MathUtils.lerp(A.z, B.z, u) + Math.sin(u * 14 + seed) * 0.2 * v + belly * Math.sin(v * 2.4) * Math.sin(u * 3.14)]; };
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) for (const [a, b] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { this.p.push(...P(i + a, j + b)); const v = (j + b) / NV; this.t.push((i + a) / NU, v); this.s.push(v * 0.16 + 0.03, seed); }
  }
  /** An orb of threads in a corner: a flat fan with radial and round threads. */
  build() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.t, 2)); g.setAttribute('aS', new THREE.Float32BufferAttribute(this.s, 2)); g.computeVertexNormals();
    return fixed(g, new THREE.ShaderMaterial({ uniforms: base(), transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `attribute vec2 aS; varying vec2 vT; varying vec3 vN, vV, vP; varying float vS; uniform float uTime; void main(){ vT = uv; vS = aS.y; vec3 p = position; float ph = p.x * 0.7 + p.y * 0.4; p += aS.x * vec3(sin(uTime * 0.9 + ph), 0.15 * sin(uTime * 1.3 + ph), 1.2 * cos(uTime * 0.8 + ph * 1.3)); vP = p; vec4 mv = viewMatrix * vec4(p, 1.0); vN = normalMatrix * normal; vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying vec2 vT; varying vec3 vN, vV, vP; varying float vS; uniform float uTime; ${LIFE_GLSL} ${NOISE}
        void main(){ float l = lifeAt(vP.xy), hang = vn(vec2(vT.x * 46.0 + vS, vT.y * 1.6)), fine = vn(vec2(vT.x * 130.0 + vS, vT.y * 4.0)), tear = vn(vec2(vT.x * 13.0 + vS * 3.0, vT.y * 2.0 + vS));
          float a = (0.16 + 0.55 * hang * hang + 0.25 * fine) * smoothstep(1.0, 0.55, vT.y + (1.0 - hang) * 0.55 + (tear - 0.5) * 0.5) * smoothstep(0.0, 0.02, vT.x) * smoothstep(1.0, 0.98, vT.x); a = max(a, smoothstep(0.03, 0.0, vT.y) * 0.8);
          float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0); vec3 c = mix(vec3(0.24, 0.26, 0.52), vec3(0.95, 0.70, 0.56), l) * (0.55 + 0.5 * hang + 0.7 * f); c = mix(c, vec3(1.05, 0.80, 0.62) * (0.7 + 0.4 * hang), uDawn * 0.6);
          gl_FragColor = vec4(c, a * 0.62); ${TAIL} }` }), 5);
  }
}

/** Embers of lamplight, and pale down shed by moths, in a box that wraps around the camera. */
export function drifters() {
  const mk = (n: number, seed: number) => { const g = card(), R = rng(seed); inst(g, 'aR', Array.from({ length: n * 4 }, R), 4); return g; };
  const wrap = `attribute vec4 aR; uniform float uTime; vec3 box(vec3 p, vec3 s, vec3 c){ return c + mod(p - c, s) - 0.5 * s; }`;
  const sparks = fixed(mk(170, 31), new THREE.ShaderMaterial({ uniforms: base(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `${wrap} ${LIFE_GLSL} varying vec2 vU; varying vec3 vC; void main(){ vU = position.xy; float t = uTime * (0.3 + aR.w * 0.4) + aR.x * 60.0;
      vec3 p = box(aR.xyz * vec3(34.0, 17.0, 11.0) + vec3(sin(t) * 0.9, uTime * (0.12 + aR.y * 0.2) + sin(t * 0.8 + 2.0) * 0.5, cos(t * 0.6)), vec3(34.0, 17.0, 11.0), vec3(cameraPosition.x, cameraPosition.y - 1.5, -4.0));
      float l = lifeAt(p.xy), b = pow(0.5 + 0.5 * sin(t * 2.3 + aR.y * 40.0), 2.0) * mix(0.22, 1.0, l) * (1.0 - uDawn * 0.4); vC = mix(vec3(0.42, 0.50, 1.0), mix(vec3(1.0, 0.62, 0.20), vec3(1.0, 0.42, 0.34), step(0.8, aR.w)), l) * b * 2.2;
      vec4 mv = viewMatrix * vec4(p, 1.0); mv.xy += position.xy * (0.08 + aR.z * 0.09); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vU; varying vec3 vC; void main(){ float a = max(0.0, 1.0 - length(vU)); gl_FragColor = vec4(vC * (a * a * 0.35 + smoothstep(0.62, 0.8, a)), 1.0); ${TAIL} }` }), 7);
  const down = fixed(mk(120, 32), new THREE.ShaderMaterial({ uniforms: base(), side: THREE.DoubleSide, transparent: true, depthWrite: false,
    vertexShader: `${wrap} ${LIFE_GLSL} varying vec2 vU; varying vec3 vC; varying float vA; void main(){ vU = position.xy; float t = uTime * (0.5 + aR.w * 0.4) + aR.y * 50.0;
      vec3 p = box(aR.xyz * vec3(36.0, 18.0, 10.0) + vec3(sin(t) * 1.1 + uTime * 0.15, -uTime * (0.25 + aR.z * 0.3) + sin(t * 2.0) * 0.18, sin(t * 0.7) * 0.6), vec3(36.0, 18.0, 10.0), vec3(cameraPosition.x, cameraPosition.y - 1.5, -3.6));
      float l = lifeAt(p.xy), a = sin(t) * 0.9 + aR.x * 6.0; vec2 s = position.xy * vec2(0.17, 0.065) * (0.6 + aR.w * 0.7); s.y += s.x * s.x * 1.6; vec3 q = vec3(s.x * cos(a) - s.y * sin(a), s.x * sin(a) + s.y * cos(a), 0.0);
      vC = mix(vec3(0.42, 0.46, 0.75), vec3(1.0, 0.82, 0.70), l) * (0.7 + 0.3 * sin(t * 2.0)); vA = 0.75; gl_Position = projectionMatrix * viewMatrix * vec4(p + q, 1.0); }`,
    fragmentShader: `varying vec2 vU; varying vec3 vC; varying float vA; void main(){ float r = length(vU * vec2(1.0, 1.0)); if (r > 1.0) discard; float barb = 0.6 + 0.4 * abs(sin(vU.x * 16.0 + abs(vU.y) * 7.0)); gl_FragColor = vec4(vC, vA * (1.0 - r * r) * barb); ${TAIL} }` }), 7);
  return { sparks, down };
}
