/** The windy sky over Kite Harbor: torn clouds, a low sun, a combed sea of cloud and everything that blows past. */
import * as THREE from 'three';
import { U, LIFE_GLSL, rng } from '../art';
import { level } from '../level';
import { HAZE } from '../scenery-kit';

export const NOISE = /* glsl */ `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= 0.5; } return s; }`;
export const TAIL = `\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n`;
/** How awake the country round the hero is, 0..1; brightens the sky a little before dawn. */
export const WAKE = { value: 0 };
export const base = () => ({ uTime: U.uTime, uDawn: U.uDawn, uLife: U.uLife, uHor: HAZE, uWake: WAKE });

export function sky() {
  const m = new THREE.ShaderMaterial({
    uniforms: base(), depthWrite: false, side: THREE.BackSide, fog: false,
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; gl_Position.z *= 0.999999; }`,
    fragmentShader: /* glsl */ `varying vec3 vD; uniform float uTime, uDawn, uWake; uniform vec3 uHor; ${NOISE}
      vec3 ramp(float e, vec3 a, vec3 b, vec3 c, vec3 d, vec3 f){ vec3 k = mix(a, b, smoothstep(0.0, 0.09, e)); k = mix(k, c, smoothstep(0.07, 0.17, e)); k = mix(k, d, smoothstep(0.15, 0.30, e)); return mix(k, f, smoothstep(0.28, 0.62, e)); }
      // Cirrus combed by the wind: long fibres, ragged ends.
      float torn(vec2 q, float ragged){ q.y += 0.30 * vn(vec2(q.x * 0.5, 3.0)); vec2 w = vec2(fbm(q * vec2(0.55, 1.4)), fbm(q * vec2(0.6, 1.1) + 9.0)); q += (w - 0.5) * vec2(1.7, 0.9); float body = fbm(q * vec2(0.42, 1.0)), fib = vn(vec2(q.x * 1.3, q.y * 13.0)) * 0.6 + vn(vec2(q.x * 3.1, q.y * 29.0)) * 0.4; return body + (fib - 0.5) * ragged; }
      void main(){
        vec3 d = normalize(vD); float fl = max(0.05, length(d.xz)), az = atan(d.x, -d.z) + cameraPosition.x * 0.0009, e = d.y / fl + (cameraPosition.y + 9.0) / 260.0, day = max(uDawn, uWake * 0.34);
        vec3 dusk = ramp(e, uHor, vec3(0.93, 0.37, 0.24), vec3(0.50, 0.17, 0.36), vec3(0.17, 0.095, 0.36), vec3(0.045, 0.045, 0.19));
        vec3 dawn = ramp(e, uHor, vec3(1.0, 0.66, 0.30), vec3(0.72, 0.68, 0.50), vec3(0.18, 0.52, 0.58), vec3(0.05, 0.28, 0.46));
        vec3 col = mix(dusk, dawn, day); float up = smoothstep(-0.02, 0.05, e);
        float night = (1.0 - uDawn) * smoothstep(0.16, 0.34, e);
        { vec2 g = vec2(az, e) * 60.0, i = floor(g), f = fract(g) - 0.5; float h = h21(i); vec2 o = vec2(h21(i + 3.0), h21(i + 9.0)) - 0.5; col += smoothstep(0.09, 0.0, length(f - o * 0.8)) * step(0.72, h) * night * (0.5 + 0.5 * sin(uTime * (1.0 + h * 2.0) + h * 90.0)) * vec3(0.95, 0.9, 1.0); }
        // A huge low sun: it hangs over the cloud all evening and climbs at dawn.
        vec2 sp = vec2(az - 0.10, e - mix(0.088, 0.150, uDawn)); float sl = length(sp), R = 0.060, disc = smoothstep(R, R - 0.0016, sl); vec3 sunC = mix(mix(vec3(1.35, 0.42, 0.22), vec3(1.7, 0.98, 0.46), smoothstep(-R, R, sp.y)), vec3(1.7, 1.42, 0.92), uDawn);
        col = mix(col, sunC, disc * 0.94); col += mix(vec3(0.95, 0.34, 0.20), vec3(1.0, 0.72, 0.34), day) * (exp(-sl * 15.0) * 0.55 + exp(-sl * 4.2) * 0.24) * (1.0 - 0.45 * uDawn);
        // Far bank on the horizon, its top drawn out into streamers.
        float bank = 0.052 * fbm(vec2(az * 6.0 + uTime * 0.004, 2.0)) + 0.030 * vn(vec2(az * 2.2, 7.0)), ib = bank - e + 0.012 * vn(vec2(az * 30.0 - uTime * 0.03, e * 160.0));
        col = mix(col, mix(mix(vec3(0.44, 0.15, 0.30), vec3(0.78, 0.46, 0.36), day), mix(vec3(1.0, 0.50, 0.30), vec3(1.05, 0.85, 0.58), day), smoothstep(0.014, 0.0, ib)), smoothstep(0.0, 0.004, ib) * 0.86);
        // High, slow veils, then low, fast rags.
        vec2 q = vec2(az * 5.2 - uTime * 0.016, e * 15.0 - az * 1.7); float n = torn(q, 0.26), n2 = torn(q + vec2(0.12, -0.34), 0.26), cov = smoothstep(0.48, 0.70, n) * smoothstep(0.02, 0.09, e), lit = clamp((n - n2) * 2.6 + 0.45, 0.0, 1.0);
        vec3 cs = mix(mix(vec3(0.52, 0.18, 0.34), vec3(0.20, 0.12, 0.40), smoothstep(0.06, 0.28, e)), mix(vec3(0.86, 0.55, 0.42), vec3(0.45, 0.60, 0.66), smoothstep(0.06, 0.30, e)), day), cl = mix(mix(vec3(1.2, 0.60, 0.34), vec3(0.80, 0.36, 0.52), smoothstep(0.06, 0.30, e)), mix(vec3(1.25, 0.98, 0.66), vec3(1.0, 0.96, 0.88), smoothstep(0.06, 0.30, e)), day);
        col = mix(col, mix(cs, cl, lit) + sunC * 0.18 * exp(-sl * 9.0), cov * 0.84);
        vec2 r = vec2(az * 9.0 - uTime * 0.055, e * 21.0 - az * 3.0 + 4.0); float t = torn(r, 0.40), t2 = torn(r + vec2(-0.08, -0.45), 0.40), c2 = smoothstep(0.58, 0.72, t) * smoothstep(0.05, 0.12, e) * (1.0 - smoothstep(0.30, 0.5, e)), l2 = clamp((t - t2) * 2.2 + 0.25, 0.0, 1.0);
        col = mix(col, mix(mix(vec3(0.24, 0.085, 0.29), vec3(0.62, 0.48, 0.52), day), mix(vec3(1.15, 0.45, 0.32), vec3(1.2, 0.90, 0.62), day), l2), c2 * 0.72);
        gl_FragColor = vec4(mix(uHor, col, up), 1.0); ${TAIL} }`,
  });
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), m); o.frustumCulled = false; o.renderOrder = 100; return o;
}

/** A sea of cloud combed into long swells, with spray torn off the crests. */
export function cloudSea() {
  const NX = 180, NZ = 84, p: number[] = [], ix: number[] = [];
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) p.push(i - NX / 2, 0, 8 - 182 * Math.pow(j / NZ, 1.7));
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix);
  const m = new THREE.ShaderMaterial({ uniforms: base(),
    vertexShader: /* glsl */ `varying vec3 vW, vN; varying float vH, vZ; uniform float uTime; ${NOISE}
      float H(vec2 p){ p.x -= uTime * 1.1; float bend = vn(p * 0.05) * 5.0, a = p.x * 0.20 + p.y * 0.34 + bend, sw = pow(0.5 + 0.5 * sin(a), 1.7) * 2.7, b = p.x * 0.43 + p.y * 0.18 + bend * 1.7; return sw + pow(0.5 + 0.5 * sin(b), 2.0) * 1.0 + vn(p * vec2(0.16, 0.5)) * 1.5 + vn(p * 0.05) * 1.6; }
      void main(){ float s = max(0.36, (30.0 - position.z) * 0.0096); vec2 w = vec2((floor(cameraPosition.x / s) + position.x) * s, position.z); float h = H(w), k = 0.3 + s * 0.5;
        vN = normalize(vec3(h - H(w + vec2(k, 0)), k, h - H(w + vec2(0, k)))); vH = h; vW = vec3(w.x, -14.6 + h, w.y); vec4 mv = viewMatrix * vec4(vW, 1.0); vZ = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `varying vec3 vW, vN; varying float vH, vZ; uniform float uDawn, uTime, uWake; uniform vec3 uHor; ${NOISE}
      void main(){ float day = max(uDawn, uWake * 0.34); vec3 n = normalize(vN), v = normalize(cameraPosition - vW); vec2 q = vec2(vW.x - uTime * 1.6, vW.z); float det = fbm(vec2(q.x * 0.22 + q.y * 0.2, q.y * 1.1 - q.x * 0.12));
        float crest = clamp(vH / 6.0 + (det - 0.5) * 0.75, 0.0, 1.0), back = clamp(dot(n, normalize(vec3(0.15, 0.5, -0.85))) * 0.5 + 0.5, 0.0, 1.0), rim = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.2);
        vec3 lo = mix(vec3(0.075, 0.055, 0.21), vec3(0.24, 0.30, 0.42), day), mi = mix(vec3(0.27, 0.13, 0.35), vec3(0.62, 0.50, 0.50), day), hi = mix(vec3(1.0, 0.47, 0.30), vec3(1.05, 0.86, 0.62), day);
        vec3 c = mix(lo, mi, smoothstep(0.1, 0.7, crest)); c = mix(c, hi, clamp(back * back * smoothstep(0.35, 1.0, crest) * 0.95 + rim * 0.42, 0.0, 1.0));
        gl_FragColor = vec4(mix(c, uHor, smoothstep(34.0, 155.0, vZ)), 1.0); ${TAIL} }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 50; return o;
}

export const card = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
export const inst = (g: THREE.InstancedBufferGeometry, k: string, a: number[], n: number) => { g.instanceCount = a.length / n; g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(a), n)); };
export const fixed = (g: THREE.BufferGeometry, m: THREE.Material, order = 5) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = order; return o; };

/** Long rags of cloud that race between the stacks. They wrap round the camera, far ones first. */
export function scud() {
  const R = rng(171), L: number[][] = [], g = card();
  for (let i = 0; i < 46; i++) { const z = -9 - Math.pow(R(), 1.2) * 92; L.push([R(), -10 + R() * 5 + (R() < 0.35 ? R() * 34 : 0), z, 6 + R() * 8 - z * 0.12, R() * 40, 0.24 + R() * 0.34, 1.2 + R() * 1.6]); }
  L.sort((a, b) => a[2] - b[2]); inst(g, 'aP', L.flatMap(l => l.slice(0, 4)), 4); inst(g, 'aS', L.flatMap(l => l.slice(4)), 3);
  return fixed(g, new THREE.ShaderMaterial({ uniforms: base(), transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 aP; attribute vec3 aS; varying vec2 vU, vS; varying float vZ; uniform float uTime; void main(){ vU = position.xy; vS = aS.xy; float span = 60.0 - aP.z * 1.5, x = cameraPosition.x + mod(aP.x * span + uTime * aS.z - cameraPosition.x, span) - span * 0.5; vec4 mv = viewMatrix * vec4(x, aP.yz, 1.0); mv.xy += position.xy * vec2(1.35, 0.2) * aP.w; mv.y += position.x * aP.w * 0.09; vZ = -mv.z; gl_Position = projectionMatrix * mv; vS.y *= smoothstep(1.0, 0.8, abs(x - cameraPosition.x) / (span * 0.5)); }`,
    fragmentShader: `varying vec2 vU, vS; varying float vZ; uniform float uTime, uDawn, uWake; uniform vec3 uHor; ${NOISE}
      void main(){ float day = max(uDawn, uWake * 0.34); float r = 1.0 - dot(vU, vU); if (r <= 0.0) discard; vec2 q = vec2(vU.x * 1.8 - uTime * 0.05, vU.y * 1.5 + vU.x * 0.3) + vS.x; float n = fbm(q), f = vn(vec2(q.x * 2.0, q.y * 9.0)), a = smoothstep(0.38, 0.95, r * 0.55 + n * 0.75 + (f - 0.5) * 0.35) * r * vS.y;
        vec3 c = mix(mix(vec3(0.36, 0.17, 0.42), vec3(0.98, 0.50, 0.38), smoothstep(-0.4, 0.7, vU.y + n - 0.5)), mix(vec3(0.66, 0.60, 0.62), vec3(1.05, 0.92, 0.74), n), day); gl_FragColor = vec4(mix(c, uHor, smoothstep(26.0, 140.0, vZ)), a); ${TAIL} }` }), 3);
}

/** Paper scraps, petals and sparks streaming past in the wind; the box wraps round the camera. They all drift one way, so they keep out of the streams that push: there only the stream's own leaves tell which way it blows. */
export function blown() {
  const N = Math.max(1, level.winds.length), un = { ...base(), uBox: { value: Array.from({ length: N }, (_, i) => { const w = level.winds[i]; return w ? new THREE.Vector4(w.x, w.y, w.x + w.w, w.y + w.h) : new THREE.Vector4(); }) } };
  const CALM = `uniform vec4 uBox[${N}]; float calm(vec2 p){ float k = 1.0; for (int i = 0; i < ${N}; i++) { vec2 q = max(uBox[i].xy - p, p - uBox[i].zw); k = min(k, smoothstep(0.0, 1.2, max(q.x, q.y))); } return k; }`;
  const g = card(), R = rng(31); inst(g, 'aR', Array.from({ length: 220 * 4 }, R), 4);
  const paper = fixed(g, new THREE.ShaderMaterial({ uniforms: un, side: THREE.DoubleSide, transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 aR; uniform float uTime; ${LIFE_GLSL} ${CALM} varying vec2 vU; varying vec3 vC; varying float vA;
      void main(){ vU = position.xy; vec3 s = vec3(36.0, 19.0, 12.0), c = vec3(cameraPosition.x, cameraPosition.y - 1.5, -4.6); float t = uTime * (1.1 + aR.w * 0.8) + aR.y * 50.0;
        vec3 p = aR.xyz * s + vec3(uTime * (2.6 + aR.x * 2.6) + sin(t * 0.6) * 1.2, sin(t) * 0.7 + sin(t * 0.31) * 1.3 - uTime * 0.25, sin(t * 0.7) * 0.6); p = c + mod(p - c, s) - 0.5 * s;
        float l = lifeAt(p.xy), a = t * 2.1, b = t * 1.7; vec2 q = position.xy * mix(vec2(0.10, 0.075), vec2(0.13, 0.05), step(0.5, aR.w)) * (0.7 + aR.z * 0.6); vec2 k = vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a));
        vec3 warm = aR.w < 0.25 ? vec3(0.95, 0.20, 0.12) : aR.w < 0.5 ? vec3(1.0, 0.62, 0.16) : aR.w < 0.72 ? vec3(0.14, 0.62, 0.48) : vec3(1.0, 0.86, 0.66); vC = mix(vec3(0.36, 0.40, 0.66), warm, l) * (0.62 + 0.45 * abs(cos(b))); vA = (0.3 + 0.7 * l) * calm(p.xy); if (aR.z * 1.3 > 0.45 + l) vA = 0.0;
        gl_Position = vA < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(p + vec3(k.x, k.y * cos(b), k.y * sin(b)), 1.0); }`,
    fragmentShader: `varying vec2 vU; varying vec3 vC; varying float vA; void main(){ gl_FragColor = vec4(vC * (0.85 + 0.2 * vU.x), vA * 0.92); ${TAIL} }` }), 7);
  const h = card(); inst(h, 'aR', Array.from({ length: 90 * 4 }, R), 4);
  const sparks = fixed(h, new THREE.ShaderMaterial({ uniforms: un, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 aR; uniform float uTime; ${LIFE_GLSL} ${CALM} varying vec2 vU; varying vec3 vC;
      void main(){ vU = position.xy; vec3 s = vec3(34.0, 18.0, 11.0), c = vec3(cameraPosition.x, cameraPosition.y - 1.5, -4.0); float t = uTime * 0.8 + aR.y * 40.0; vec3 p = aR.xyz * s + vec3(uTime * (1.2 + aR.x), sin(t) * 0.9, cos(t * 0.6)); p = c + mod(p - c, s) - 0.5 * s;
        float l = lifeAt(p.xy), b = pow(0.5 + 0.5 * sin(t * 2.3 + aR.y * 40.0), 3.0) * mix(0.22, 0.9, l) * (1.0 - uDawn * 0.7) * calm(p.xy); vC = mix(vec3(0.5, 0.6, 1.0), vec3(1.0, 0.70, 0.30), l) * b * 2.2; vec4 mv = viewMatrix * vec4(p, 1.0); mv.xy += position.xy * vec2(1.5, 0.8) * (0.08 + aR.z * 0.09); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vU; varying vec3 vC; void main(){ float a = max(0.0, 1.0 - length(vU)); gl_FragColor = vec4(vC * (a * a * 0.4 + smoothstep(0.62, 0.8, a)), 1.0); ${TAIL} }` }), 7);
  return { paper, sparks };
}
