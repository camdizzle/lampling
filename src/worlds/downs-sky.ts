/** The sky over The Snoring Downs, evening blue over real cotton clouds, and the mist that fills the valley. */
import * as THREE from 'three';
import { U, LIFE_GLSL, rng } from '../art';
import { HAZE } from '../scenery-kit';
import { AIR, MIST } from './downs-cloth';

const NOISE = /* glsl */ `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= 0.5; } return s; }`;
const TAIL = `\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n`;
/** How awake the country round the hero is, 0..1. */
export const WAKE = { value: 0 };
const base = () => ({ uTime: U.uTime, uDawn: U.uDawn, uLife: U.uLife, uHor: HAZE, uWake: WAKE, uAir: AIR, uMist: MIST });

export function sky() {
  const m = new THREE.ShaderMaterial({ uniforms: base(), depthWrite: false, side: THREE.BackSide, fog: false,
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; gl_Position.z *= 0.999999; }`,
    fragmentShader: /* glsl */ `varying vec3 vD; uniform float uTime, uDawn, uWake; uniform vec3 uHor; ${NOISE}
      vec3 ramp(float e, vec3 a, vec3 b, vec3 c, vec3 d, vec3 f){ vec3 k = mix(a, b, smoothstep(0.0, 0.10, e)); k = mix(k, c, smoothstep(0.08, 0.20, e)); k = mix(k, d, smoothstep(0.17, 0.33, e)); return mix(k, f, smoothstep(0.30, 0.62, e)); }
      // Clouds of teased cotton.
      vec4 cloud(vec2 p, float seed){ vec2 c = vec2(floor(p.x), 0.0); float hv = h21(c + seed), h2 = h21(c + seed + 4.0); vec2 q = vec2(fract(p.x) - 0.5, p.y - 0.25 - 0.5 * hv); if (h2 < 0.42) return vec4(0.0); float s = 0.62 + 0.4 * hv, d = 9.0;
        for (int i = 0; i < 5; i++) { float k = float(i) - 2.0, r = (0.115 - 0.022 * abs(k)) * (0.75 + 0.5 * h21(c + seed + float(i) * 3.1)) * s; d = min(d, length((q - vec2(k * 0.095 * s, r * 0.55)) * vec2(1.0, 1.0)) - r); } d += (fbm(q * 26.0 + seed) - 0.47) * 0.085 + smoothstep(0.0, -0.05, q.y) * 0.09;
        return vec4(d, q, 1.0); }
      void main(){ vec3 d = normalize(vD); float fl = max(0.05, length(d.xz)), az = atan(d.x, -d.z) + cameraPosition.x * 0.0007, e = d.y / fl + (cameraPosition.y + 9.0) / 260.0, day = max(uDawn, uWake * 0.05);
        vec3 dusk = ramp(e, uHor, vec3(0.46, 0.27, 0.46), vec3(0.135, 0.13, 0.42), vec3(0.038, 0.062, 0.25), vec3(0.015, 0.028, 0.14));
        vec3 dawn = ramp(e, uHor, vec3(0.96, 0.55, 0.36), vec3(0.74, 0.42, 0.50), vec3(0.34, 0.38, 0.70), vec3(0.13, 0.25, 0.58));
        dusk += uWake * (vec3(0.20, 0.03, 0.05) * exp(-pow((e - 0.10) / 0.10, 2.0)) + vec3(0.035, 0.0, 0.05) * smoothstep(0.1, 0.3, e));
        vec3 col = mix(dusk, dawn, day); float up = smoothstep(-0.02, 0.05, e);
        col *= 0.965 + 0.05 * vn(vec2(az, e) * vec2(420.0, 900.0)) + 0.03 * vn(vec2(az, e) * vec2(900.0, 300.0)); // the weave
        float night = (1.0 - uDawn) * smoothstep(0.13, 0.30, e);
        { vec2 g = vec2(az, e) * 24.0, i = floor(g), f = fract(g) - 0.5; float h = h21(i); if (h > 0.42) { f -= (vec2(h21(i + 3.0), h21(i + 9.0)) - 0.5) * 0.7; float r = length(f), big = step(0.90, h), s = exp(-r * r * mix(1500.0, 420.0, big)) + big * 0.5 * exp(-min(abs(f.x), abs(f.y)) * 110.0) * smoothstep(0.17, 0.0, r);
            col += s * night * mix(vec3(0.75, 0.85, 1.0), vec3(1.0, 0.88, 0.62), h21(i + 5.0)) * (0.65 + 0.35 * sin(uTime * (0.8 + h) + h * 90.0)); } }
        // A great low moon in two rings of thin mist.
        vec2 mp = vec2(az - 0.115, e - mix(0.170, 0.215, uDawn)); float ml = length(mp), R = 0.078, disc = smoothstep(R, R - 0.0018, ml);
        vec3 moon = mix(vec3(0.86, 0.62, 0.42), vec3(0.80, 0.76, 0.66), smoothstep(-R, R * 0.6, mp.y)) * (0.93 + 0.10 * vn(mp * 60.0 + 3.0)) * (0.94 + 0.09 * vn(mp * vec2(700.0, 260.0))); moon = mix(moon, vec3(1.10, 0.86, 0.52), uDawn);
        col += mix(vec3(0.62, 0.48, 0.52), vec3(1.0, 0.70, 0.40), day) * (exp(-ml * 17.0) * 0.34 + exp(-ml * 5.0) * 0.08);
        col = mix(col, moon, disc); col += mix(vec3(0.30, 0.22, 0.30), vec3(0.4, 0.26, 0.14), day) * (1.0 - disc) * (0.55 * exp(-pow((ml - R * 1.42) / (R * 0.16), 2.0)) + 0.26 * exp(-pow((ml - R * 1.95) / (R * 0.22), 2.0))) * smoothstep(0.10, 0.2, e);
        // Long thin wisps, high up.
        { float w = smoothstep(0.52, 0.85, fbm(vec2(az * 3.0 + uTime * 0.002, e * 26.0 + 2.0 * vn(vec2(az * 5.0, 3.0))))) * smoothstep(0.17, 0.30, e); col += w * mix(vec3(0.11, 0.09, 0.19), vec3(0.24, 0.14, 0.10), day); }
        for (int k = 0; k < 2; k++) { float fk = float(k); vec4 c = cloud(vec2(az * (k == 0 ? 2.6 : 3.7) + fk * 0.37 - uTime * (0.0012 + fk * 0.0008) , (e - (k == 0 ? 0.20 : 0.115)) * (k == 0 ? 2.6 : 3.7)), fk * 13.0 + 2.0); if (c.w > 0.5) { float a = smoothstep(0.012, -0.022, c.x), hi = smoothstep(-0.05, 0.12, c.z); vec3 body = mix(mix(vec3(0.26, 0.23, 0.50), vec3(0.50, 0.42, 0.66), hi), mix(vec3(0.95, 0.70, 0.62), vec3(1.05, 0.94, 0.84), hi), day);
            body *= 0.86 + 0.26 * fbm(c.yz * 34.0 + 5.0); col = mix(col, mix(uHor, body, smoothstep(0.02, 0.16, e)), a * 0.9); } }
        gl_FragColor = vec4(mix(uHor, col, up), 1.0); ${TAIL} }` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), m); o.frustumCulled = false; o.renderOrder = 100; return o;
}
/** Moon mist lying in the valley, combed level, with slow swells. */
export function mistSea() {
  const NX = 120, NZ = 56, p: number[] = [], ix: number[] = []; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) p.push(i - NX / 2, 0, 9 - 150 * Math.pow(j / NZ, 1.8)); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix);
  const m = new THREE.ShaderMaterial({ uniforms: base(),
    vertexShader: /* glsl */ `varying vec3 vW, vN; varying float vH, vZ; uniform float uTime; ${NOISE}
      float H(vec2 p){ float t = uTime * 0.10; return vn(p * vec2(0.11, 0.20) + vec2(t, 0.0)) * 1.7 + vn(p * vec2(0.27, 0.42) - vec2(t * 1.4, 2.0)) * 0.7 + vn(p * 0.05) * 1.3; }
      void main(){ float s = max(0.55, (30.0 - position.z) * 0.0145); vec2 w = vec2((floor(cameraPosition.x / s) + position.x) * s, position.z); float h = H(w), k = 0.5 + s * 0.5; vN = normalize(vec3(h - H(w + vec2(k, 0)), k, h - H(w + vec2(0, k)))); vH = h; vW = vec3(w.x, -9.4 + h + 1.6 * smoothstep(-6.0, -40.0, w.y), w.y); vec4 mv = viewMatrix * vec4(vW, 1.0); vZ = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `varying vec3 vW, vN; varying float vH, vZ; uniform float uTime, uDawn; uniform vec3 uHor, uMist; ${NOISE}
      void main(){ vec3 n = normalize(vN), v = normalize(cameraPosition - vW); float det = fbm(vec2(vW.x * 0.22 + uTime * 0.05, vW.z * 0.8)), crest = clamp(vH / 3.6 + (det - 0.5) * 0.6, 0.0, 1.0), rim = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.0);
        vec3 c = mix(uMist * 0.34, uMist * 0.92, smoothstep(0.25, 0.8, crest)); c = mix(c, mix(vec3(0.62, 0.58, 0.82), vec3(1.05, 0.88, 0.70), uDawn), clamp(rim * 0.35 + smoothstep(0.55, 1.0, crest) * 0.35, 0.0, 1.0));
        gl_FragColor = vec4(mix(c, uHor, smoothstep(30.0, 140.0, vZ) * 0.85), 1.0); ${TAIL} }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 50; return o;
}
const card = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
const inst = (g: THREE.InstancedBufferGeometry, k: string, a: number[], n: number) => { g.instanceCount = a.length / n; g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(a), n)); };
const fixed = (g: THREE.BufferGeometry, m: THREE.Material, order = 5) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = order; return o; };
/** Banks of mist between one row of hills and the next, sorted far to near once. */
export function veils() {
  const R = rng(171), L: number[][] = [], g = card();
  for (let i = 0; i < 74; i++) { const row = R(), z = row < 0.4 ? -16 - R() * 3 : row < 0.8 ? -36 - R() * 6 : -9.4 - R() * 0.8, s = 9 + R() * 8 - z * 0.14; L.push([-60 + R() * 330, (z < -30 ? -5 : z < -12 ? -5.5 : -7.2) + R() * 1.6, z, s, R() * 40, 0.28 + R() * 0.28]); }
  L.sort((a, b) => a[2] - b[2]); inst(g, 'aP', L.flatMap(l => l.slice(0, 4)), 4); inst(g, 'aS', L.flatMap(l => l.slice(4)), 2);
  return fixed(g, new THREE.ShaderMaterial({ uniforms: base(), transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 aP; attribute vec2 aS; varying vec2 vU, vS; varying float vZ; uniform float uTime; void main(){ vU = position.xy; vS = aS; vec4 mv = viewMatrix * vec4(aP.xyz + vec3(sin(uTime * 0.05 + aS.x) * 2.0, 0.0, 0.0), 1.0); mv.xy += position.xy * vec2(1.2, 0.24) * aP.w; vZ = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vU, vS; varying float vZ; uniform float uTime, uDawn; uniform vec3 uHor, uMist; ${NOISE}
      void main(){ float r = 1.0 - dot(vU, vU); if (r <= 0.0) discard; float n = fbm(vU * vec2(2.0, 1.4) + vS.x + uTime * 0.012), a = smoothstep(0.15, 0.95, r * 0.8 + n * 0.6 - 0.2) * r * vS.y; vec3 c = mix(uMist * 0.9, mix(vec3(0.52, 0.50, 0.78), vec3(1.0, 0.84, 0.68), uDawn), smoothstep(-0.4, 0.8, vU.y + n - 0.4)); gl_FragColor = vec4(mix(c, uHor, smoothstep(26.0, 120.0, vZ) * 0.7), a); ${TAIL} }` }), 3);
}
/** Down and lint, hanging in the lamplight; the box goes round with the camera. */
export function lint() {
  const g = card(), R = rng(23); inst(g, 'aR', Array.from({ length: 150 * 4 }, R), 4);
  return fixed(g, new THREE.ShaderMaterial({ uniforms: base(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 aR; uniform float uTime; varying vec2 vU; varying vec3 vC; ${LIFE_GLSL} void main(){ vU = position.xy; vec3 s = vec3(34.0, 17.0, 11.0), c = vec3(cameraPosition.x, cameraPosition.y - 1.5, -4.6); float t = uTime * (0.25 + aR.w * 0.3) + aR.x * 60.0; vec3 p = aR.xyz * s + vec3(sin(t) * 1.4 + uTime * 0.12, 0.9 * sin(uTime * 6.2832 / 4.0 * 0.5 + aR.z * 6.0) + sin(t * 0.7) * 0.6, cos(t * 0.6)); p = c + mod(p - c, s) - 0.5 * s;
      float l = lifeAt(p.xy), b = (0.5 + 0.5 * sin(t * 2.0 + aR.y * 40.0)) * mix(0.35, 1.0, l) * (1.0 - uDawn * 0.6); vC = mix(vec3(0.50, 0.58, 0.95), aR.w > 0.6 ? vec3(1.0, 0.66, 0.30) : vec3(1.0, 0.90, 0.76), l) * b; vec4 mv = viewMatrix * vec4(p, 1.0); mv.xy += position.xy * (0.05 + aR.z * 0.07); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vU; varying vec3 vC; void main(){ float a = max(0.0, 1.0 - length(vU)); gl_FragColor = vec4(vC * (a * a * 0.8 + smoothstep(0.6, 0.85, a) * 0.8), 1.0); ${TAIL} }` }), 7);
}
