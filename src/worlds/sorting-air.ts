/** The evening over the glass roof, and every letter that moves: on the slides, down the spouts, on the wing. */
import * as THREE from 'three';
import { LIFE_GLSL, U, rng } from '../art';
import { HAZE } from '../scenery-kit';
import { CU, CV, letterMap, type House } from './sorting-kit';

const NOISE = /* glsl */ `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= 0.5; } return s; }`;
export const TAIL = `\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n`;
/** How far the slides and spouts have run: they stand still while the house sleeps. */
export const RUN = { value: 0 };
const base = () => ({ uTime: U.uTime, uDawn: U.uDawn, uLife: U.uLife, uHor: HAZE, uRun: RUN, uMap: { value: letterMap() } });
export const inst = (g: THREE.InstancedBufferGeometry, k: string, a: ArrayLike<number>, n: number) => { g.instanceCount = a.length / n; const q = new THREE.InstancedBufferAttribute(new Float32Array(a), n); g.setAttribute(k, q); return q; };
export const quad = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
export const fixed = (g: THREE.BufferGeometry, m: THREE.Material, order: number) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = order; return o; };

export function sky() {
  const m = new THREE.ShaderMaterial({ uniforms: base(), depthWrite: false, side: THREE.BackSide, fog: false,
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; gl_Position.z *= 0.999999; }`,
    fragmentShader: /* glsl */ `varying vec3 vD; uniform float uTime, uDawn; uniform vec3 uHor; ${NOISE}
      vec3 ramp(float e, vec3 a, vec3 b, vec3 c, vec3 d, vec3 f){ vec3 k = mix(a, b, smoothstep(-0.10, 0.03, e)); k = mix(k, c, smoothstep(0.01, 0.12, e)); k = mix(k, d, smoothstep(0.10, 0.24, e)); return mix(k, f, smoothstep(0.22, 0.55, e)); }
      void main(){
        vec3 d = normalize(vD); float az = atan(d.x, -d.z) + (cameraPosition.x - 178.0) * 0.0021, e = d.y / max(0.05, length(d.xz)) + 0.05;
        vec3 dusk = ramp(e, vec3(0.60, 0.32, 0.25), vec3(0.78, 0.36, 0.21), vec3(0.47, 0.27, 0.28), vec3(0.085, 0.200, 0.270), vec3(0.022, 0.085, 0.150));
        vec3 dawn = ramp(e, uHor, vec3(1.0, 0.60, 0.32), vec3(0.94, 0.48, 0.38), vec3(0.42, 0.42, 0.56), vec3(0.16, 0.30, 0.48)); vec3 col = mix(dusk, dawn, uDawn);
        vec2 g = vec2(az, e) * 52.0, i = floor(g), f = fract(g) - 0.5; float h = h21(i); vec2 o = vec2(h21(i + 3.0), h21(i + 9.0)) - 0.5; col += smoothstep(0.075, 0.0, length(f - o * 0.8)) * step(0.72, h) * (1.0 - uDawn) * smoothstep(0.10, 0.30, e) * (0.7 + 0.5 * sin(uTime * (0.8 + h * 2.0) + h * 90.0)) * vec3(1.0, 0.92, 0.80);
        // the evening star's big neighbour: a low round moon beyond the window at the top of the house
        vec2 mp = vec2(az + 0.012 + (cameraPosition.x - 178.0) * 0.0026, e - 0.178); float ml = length(mp), R = 0.047; float disc = smoothstep(R + 0.0012, R - 0.0012, ml); vec3 face = mix(vec3(0.86, 0.72, 0.52), vec3(0.66, 0.49, 0.44), smoothstep(0.42, 0.66, fbm(mp * 44.0 + 2.0)) * 0.7); col = mix(col, face, disc * (1.0 - uDawn * 0.6)); col += (1.0 - disc) * vec3(0.55, 0.34, 0.24) * (exp(-(ml - R) * 30.0) * 0.40 + exp(-(ml - R) * 7.0) * 0.20) * (1.0 - uDawn * 0.5);
        // long banked clouds, coral below and slate above, like pages laid over each other
        for (int k = 0; k < 2; k++) { float K = float(k); vec2 q = vec2(az * (3.2 + K * 1.4) - uTime * 0.0035 * (1.0 + K) + K * 5.0, e * (15.0 - K * 4.0)); q += 0.5 * vec2(vn(q * 1.7), vn(q * 1.3 + 8.0)); float n = fbm(q), n2 = fbm(q + vec2(0.06, 0.34)), cov = smoothstep(0.50, 0.62, n) * smoothstep(-0.06, 0.05, e) * (1.0 - smoothstep(0.30, 0.6, e) * 0.6), lit = clamp((n - n2) * 3.4 + 0.45, 0.0, 1.0);
          vec3 lo = mix(mix(vec3(0.34, 0.15, 0.24), vec3(0.050, 0.135, 0.205), smoothstep(0.05, 0.22, e)), vec3(0.72, 0.36, 0.38), uDawn), hi = mix(mix(vec3(1.0, 0.46, 0.27), vec3(0.34, 0.36, 0.40), smoothstep(0.08, 0.28, e)), vec3(1.15, 0.76, 0.50), uDawn); col = mix(col, mix(lo, hi, lit), cov * 0.80); }
        gl_FragColor = vec4(col, 1.0); ${TAIL} }` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), m); o.frustumCulled = false; o.renderOrder = 100; return o;
}

/** Shared fragment for moving letters: the sheet's cell, a painter's light, and the life of the place. */
export const LETTER_FRAG = /* glsl */ `varying vec2 vT; varying vec3 vL; varying float vF; uniform sampler2D uMap; ${LIFE_GLSL}
  void main(){ vec3 c = texture2D(uMap, vT).rgb; float l = dot(c, vec3(0.3, 0.59, 0.11)), life = lifeAt(vL.xy); c = mix(mix(vec3(l), c, 0.22) * vec3(0.5, 0.62, 0.95) * 0.8, c, max(life, 0.12)); gl_FragColor = vec4(c * vF * mix(0.62, 1.0, life), 1.0); ${TAIL} }`;
/** Letters on their way along slides, belts and out of spouts. One draw. */
export function runs(b: House) {
  const A: number[] = [], B: number[] = [], Q: number[] = [], R = rng(12); for (const r of b.runs) { const L = r.a.distanceTo(r.b); for (let i = 0; i < r.n; i++) { A.push(r.a.x, r.a.y, r.a.z, (i + R() * 0.7) / r.n); B.push(r.b.x, r.b.y, r.b.z, r.v / L); Q.push(r.s * (0.8 + R() * 0.4), Math.floor(R() * 10), r.flat ? 1 : 0, R()); } }
  const g = quad(); inst(g, 'aA', A, 4); inst(g, 'aB', B, 4); inst(g, 'aQ', Q, 4);
  return fixed(g, new THREE.ShaderMaterial({ uniforms: base(), side: THREE.DoubleSide,
    vertexShader: `attribute vec4 aA, aB, aQ; varying vec2 vT; varying vec3 vL; varying float vF; uniform float uRun, uTime; void main(){ float t = fract(aA.w + uRun * aB.w); vec3 D = normalize(aB.xyz - aA.xyz), p = mix(aA.xyz, aB.xyz, aQ.z > 0.5 ? t : t * t * 0.45 + t * 0.55); vec3 U, W; float cl = aQ.y;
        if (aQ.z > 0.5) { vec3 Z = vec3(0.0, 0.0, 1.0); float a = (aQ.w - 0.5) * 1.5; vec3 S = Z; U = D * cos(a) + S * sin(a); W = -D * sin(a) + S * cos(a); W = -W; vec3 N = normalize(cross(D, S)); if (N.y < 0.0) N = -N; p += N * (0.03 + aQ.w * 0.05) + S * (aQ.w - 0.5) * 0.2; vF = 0.95; }
        else { float a = aQ.w * 40.0 + (uRun * (1.6 + aQ.w * 2.0) + t * 6.0) * (aQ.w > 0.5 ? 1.0 : -1.0), k = a * 0.7 + aQ.w * 9.0; U = vec3(cos(a), sin(a), 0.0); W = vec3(-sin(a) * cos(k), cos(a) * cos(k), sin(k)); p.x += sin(aQ.w * 77.0 + t * 3.0) * 0.45; p.z += cos(aQ.w * 55.0) * 0.35; vF = 0.55 + 0.45 * abs(cos(k)); }
        float s = aQ.x * smoothstep(0.0, 0.05, t) * smoothstep(1.0, 0.95, t); p += U * position.x * 0.36 * s + W * position.y * 0.25 * s; vL = p; vT = vec2(mod(cl, 4.0) * 0.25 + 0.004, 1.0 - (floor(cl / 4.0) + 1.0) * 0.25 + 0.005) + (position.xy * 0.5 + 0.5) * vec2(${CU.toFixed(4)}, ${CV.toFixed(4)}); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`, fragmentShader: LETTER_FRAG }), 0);
}
/** Letters that sit folded on heaps and cabinets while the house sleeps, and circle like doves once it wakes. */
export function doves(b: House) {
  const R = rng(91), H: number[] = [], Q: number[] = []; for (let i = 0; i + 2 < b.perches.length; i += 3) { H.push(b.perches[i], b.perches[i + 1], b.perches[i + 2], Math.floor(R() * 10)); Q.push(R(), R(), R(), R()); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 0, -1, 0, 0, 1, 0, -1, 1, 0, 0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]); inst(g, 'aH', H, 4); inst(g, 'aQ', Q, 4);
  return fixed(g, new THREE.ShaderMaterial({ uniforms: base(), side: THREE.DoubleSide,
    vertexShader: `attribute vec4 aH, aQ; varying vec2 vT; varying vec3 vL; varying float vF; uniform float uTime; ${LIFE_GLSL} void main(){ float l = smoothstep(0.35, 0.95, lifeAt(aH.xy)), t = uTime * (0.35 + aQ.x * 0.3) + aQ.y * 60.0, up = l * smoothstep(-0.25, 0.45, sin(uTime * 0.16 + aQ.z * 6.28) + 0.35), r = 0.8 + aQ.w * 2.6;
        vec3 o = vec3(sin(t) * r, 0.7 + aQ.z * 2.2 + sin(t * 1.7) * 0.4, -0.7 - cos(t) * 0.9), p = aH.xyz + o * up; vec2 v = vec2(cos(t) * r, cos(t * 1.7) * 0.7); float beat = sin(uTime * (9.0 + aQ.x * 5.0) + aQ.y * 40.0) * 0.8 * up + 0.25 * (1.0 - up) + 0.25 * up;
        float s = 0.62 + aQ.w * 0.3; vec3 F = normalize(vec3(v.x, v.y * 0.6, 0.35 * sin(t))), S = normalize(cross(F, vec3(0.0, 1.0, 0.0))), N = cross(S, F); float sd = position.x; vec3 wing = S * sd * cos(beat) * 0.32 * s + N * abs(sd) * sin(beat) * 0.32 * s; vec3 q = p + wing + F * position.y * 0.24 * s;
        vF = 0.70 + 0.35 * (sd * sin(beat) > 0.0 ? 0.4 : 1.0) * step(0.01, abs(sd)) + 0.18 * up; vL = p; vT = vec2(mod(aH.w, 4.0) * 0.25 + 0.004, 1.0 - (floor(aH.w / 4.0) + 1.0) * 0.25 + 0.005) + (position.xy * 0.5 + 0.5) * vec2(${CU.toFixed(4)}, ${CV.toFixed(4)}); gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0); }`, fragmentShader: LETTER_FRAG }), 0);
}
/** Dust in the lamplight, and scraps of paper turning over, in a box that wraps round the camera. */
export function dust() {
  const R = rng(31), g = quad(), many = 190; inst(g, 'aR', Array.from({ length: many * 4 }, R), 4);
  const m = fixed(g, new THREE.ShaderMaterial({ uniforms: base(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 aR; uniform float uTime; varying vec2 vU; varying vec3 vC; ${LIFE_GLSL} void main(){ vU = position.xy; float t = uTime * (0.25 + aR.w * 0.35) + aR.x * 60.0; vec3 s = vec3(34.0, 17.0, 11.0), c = vec3(cameraPosition.x, cameraPosition.y - 1.5, -3.5), p = aR.xyz * s + vec3(sin(t) * 0.8, uTime * (0.05 + aR.y * 0.12) + sin(t * 0.8) * 0.5, cos(t * 0.6)); p = c + mod(p - c, s) - 0.5 * s;
        float l = lifeAt(p.xy), b = pow(0.5 + 0.5 * sin(t * 2.1 + aR.y * 40.0), 2.0) * mix(0.16, 0.8, l) * (1.0 - uDawn * 0.4); vC = mix(vec3(0.45, 0.62, 1.0), mix(vec3(1.0, 0.72, 0.34), vec3(1.0, 0.52, 0.40), step(0.8, aR.w)), l) * b * 1.9; vec4 mv = viewMatrix * vec4(p, 1.0); mv.xy += position.xy * (0.06 + aR.z * 0.08); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vU; varying vec3 vC; void main(){ float a = max(0.0, 1.0 - length(vU)); gl_FragColor = vec4(vC * (a * a * 0.35 + smoothstep(0.62, 0.8, a)), 1.0); ${TAIL} }` }), 7);
  return { mesh: m, many };
}
