/** Sky, cloud sea, light shafts and everything that floats. All shader-driven. */
import * as THREE from 'three';
import { U, LIFE_GLSL, rng } from './art';
import { HAZE, type Glows } from './scenery-kit';

const NOISE = /* glsl */ `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= 0.5; } return s; }`;
const TAIL = `\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n`;
const base = () => ({ uTime: U.uTime, uDawn: U.uDawn, uLife: U.uLife, uHor: HAZE });
/** Position of the sun and moon on the painted sky (azimuth, height over the horizon). */
export const SUN = new THREE.Vector2(-0.07, 0.085);

export function sky() {
  const m = new THREE.ShaderMaterial({
    uniforms: base(), depthWrite: false, side: THREE.BackSide, fog: false,
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; gl_Position.z *= 0.999999; }`,
    fragmentShader: /* glsl */ `varying vec3 vD; uniform float uTime, uDawn; uniform vec3 uHor; ${NOISE}
      vec3 ramp(float e, vec3 a, vec3 b, vec3 c, vec3 d, vec3 f){ vec3 k = mix(a, b, smoothstep(0.0, 0.075, e)); k = mix(k, c, smoothstep(0.05, 0.16, e)); k = mix(k, d, smoothstep(0.13, 0.29, e)); return mix(k, f, smoothstep(0.27, 0.65, e)); }
      void main(){
        vec3 d = normalize(vD); float fl = max(0.05, length(d.xz)), az = atan(d.x, -d.z) + cameraPosition.x * 0.0009, e = d.y / fl + (cameraPosition.y + 9.0) / 230.0;
        vec3 dusk = ramp(e, uHor, vec3(0.50, 0.175, 0.20), vec3(0.17, 0.095, 0.235), vec3(0.035, 0.10, 0.19), vec3(0.012, 0.08, 0.12));
        vec3 dawn = ramp(e, uHor, vec3(0.86, 0.40, 0.17), vec3(0.66, 0.25, 0.27), vec3(0.25, 0.23, 0.42), vec3(0.09, 0.21, 0.40));
        vec3 col = mix(dusk, dawn, uDawn); float up = smoothstep(-0.01, 0.05, e);
        // stars
        float night = (1.0 - uDawn) * smoothstep(0.09, 0.26, e);
        for (int k = 0; k < 2; k++) { vec2 g = vec2(az, e) * (k == 0 ? 42.0 : 85.0), i = floor(g), f = fract(g) - 0.5; float h = h21(i + float(k) * 17.0); vec2 o = vec2(h21(i + 3.0), h21(i + 9.0)) - 0.5;
          float s = smoothstep(k == 0 ? 0.075 : 0.10, 0.0, length(f - o * 0.8)) * step(0.72, h); col += s * night * (0.55 + 0.45 * sin(uTime * (1.0 + h * 2.0) + h * 90.0)) * (k == 0 ? 1.5 : 0.7) * mix(vec3(0.7, 0.9, 1.0), vec3(1.0, 0.85, 0.65), h21(i + 5.0)); }
        // moon
        vec2 mp = vec2(az - 0.33, e - 0.185); float ml = length(mp), disc = smoothstep(0.0275, 0.0262, ml), bite = smoothstep(0.024, 0.0275, length(mp - vec2(-0.012, 0.008)));
        float mk = 1.0 - uDawn; col += mk * (vec3(1.25, 1.15, 0.95) * disc * mix(0.10, 1.0, bite) * (0.82 + 0.25 * vn(mp * 160.0)) + vec3(0.35, 0.42, 0.55) * exp(-ml * 16.0) * 0.55);
        // sun
        vec2 sp = vec2(az - (${SUN.x.toFixed(3)}), e - ${SUN.y.toFixed(3)}); float sl = length(sp), an = atan(sp.y, sp.x);
        float rays = 0.55 + 0.45 * vn(vec2(an * 7.0 + 3.0, uTime * 0.08)) + 0.3 * vn(vec2(an * 19.0, 4.0 - uTime * 0.11));
        col += uDawn * up * (vec3(2.6, 1.9, 1.05) * smoothstep(0.042, 0.038, sl) + vec3(1.0, 0.58, 0.25) * (exp(-sl * 17.0) * 0.75 + exp(-sl * 5.0) * 0.26 * rays));
        // painted clouds: long soft banks with lit undersides
        vec2 q = vec2(az * 3.6 - uTime * 0.0035, e * 15.0); q += 0.55 * vec2(vn(q * 1.7), vn(q * 1.3 + 8.0));
        float n = fbm(q), n2 = fbm(q + vec2(0.10, -0.42)), cov = smoothstep(0.47, 0.66, n) * smoothstep(0.0, 0.05, e) * (1.0 - smoothstep(0.24, 0.46, e) * 0.75), lit = clamp((n - n2) * 3.2 + 0.42, 0.0, 1.0);
        vec3 cs = mix(mix(vec3(0.36, 0.13, 0.22), vec3(0.10, 0.095, 0.21), smoothstep(0.04, 0.24, e)), mix(vec3(0.78, 0.36, 0.33), vec3(0.45, 0.33, 0.48), smoothstep(0.04, 0.26, e)), uDawn);
        vec3 cl = mix(mix(vec3(0.98, 0.42, 0.28), vec3(0.42, 0.22, 0.40), smoothstep(0.03, 0.24, e)), mix(vec3(1.0, 0.62, 0.34), vec3(0.85, 0.50, 0.44), smoothstep(0.04, 0.26, e)), uDawn);
        col = mix(col, mix(cs, cl, lit), cov * 0.82);
        col = mix(uHor, col, up);
        // cumulus standing on the horizon, two ranges deep
        for (int k = 0; k < 2; k++) { float fk = float(k), x = az * (k == 0 ? 7.0 : 11.0) + fk * 9.0 + uTime * 0.002, bump = fbm(vec2(x, 2.0 + fk)) + 0.35 * abs(sin(x * 2.3 + 2.0 * vn(vec2(x, 5.0)))) + 0.12 * abs(sin(x * 7.0 + 3.0 * vn(vec2(x * 2.0, 1.0)))), top = (k == 0 ? 0.115 : 0.062) * (bump - 0.28), in1 = top - e;
          float a = smoothstep(0.0, 0.0035, in1) * smoothstep(-0.03, 0.02, e + 0.02), puff = vn(vec2(az * 60.0, e * 85.0) + fk * 7.0) * 0.6 + vn(vec2(az * 25.0, e * 38.0)) * 0.4;
          vec3 rimC = mix(vec3(0.92, 0.47, 0.33), vec3(1.05, 0.70, 0.40), uDawn), body = mix(mix(vec3(0.40, 0.17, 0.24), vec3(0.52, 0.22, 0.25), fk), mix(vec3(0.62, 0.30, 0.30), vec3(0.74, 0.40, 0.29), fk), uDawn);
          vec3 cc = mix(body, rimC, clamp(smoothstep(0.022, 0.0, in1) * 0.75 + (puff - 0.5) * 0.35, 0.0, 1.0)); cc = mix(cc, uHor, smoothstep(0.03, -0.005, e)); col = mix(col, cc, a * 0.9); }
        gl_FragColor = vec4(col, 1.0); ${TAIL} }`,
  });
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), m); o.frustumCulled = false; o.renderOrder = 100; return o;
}

/** A rolling floor of cloud. Its rows widen with distance and snap to world steps, so nothing swims. */
export function cloudSea() {
  const NX = 190, NZ = 88, p: number[] = [], ix: number[] = [];
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) p.push(i - NX / 2, 0, 8 - 178 * Math.pow(j / NZ, 1.7));
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix);
  const m = new THREE.ShaderMaterial({
    uniforms: base(),
    vertexShader: /* glsl */ `varying vec3 vW, vN; varying float vH, vZ; uniform float uTime; ${NOISE}
      float puff(vec2 p){ vec2 i = floor(p), f = fract(p); float m = 0.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), o = vec2(h21(i + g), h21(i + g + 31.0)) * 0.8; float r = 0.65 + 0.45 * h21(i + g + 7.0); vec2 d = (g + o - f) / r; m = max(m, r * sqrt(max(0.0, 1.0 - dot(d, d)))); } return m; }
      float H(vec2 p){ p += vec2(uTime * 0.22, 0.0); return puff(p * 0.13) * 2.9 + puff(p * 0.31 + 5.0) * 1.3 + vn(p * 0.04) * 2.0; }
      void main(){ float s = max(0.35, (30.0 - position.z) * 0.0092); vec2 w = vec2((floor(cameraPosition.x / s) + position.x) * s, position.z); float h = H(w), k = 0.28 + s * 0.5;
        vN = normalize(vec3(h - H(w + vec2(k, 0)), k, h - H(w + vec2(0, k)))); vH = h; vW = vec3(w.x, -14.2 + h, w.y); vec4 mv = viewMatrix * vec4(vW, 1.0); vZ = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `varying vec3 vW, vN; varying float vH, vZ; uniform float uDawn, uTime; uniform vec3 uHor; ${NOISE}
      void main(){ vec3 n = normalize(vN), v = normalize(cameraPosition - vW); float det = fbm(vW.xz * 0.55 + vec2(uTime * 0.12, vW.y * 0.6));
        float crest = clamp(vH / 5.2 + (det - 0.5) * 0.5, 0.0, 1.0), back = clamp(dot(n, normalize(vec3(-0.25, 0.55, -0.8))) * 0.5 + 0.5, 0.0, 1.0), rim = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.2);
        vec3 lo = mix(vec3(0.04, 0.065, 0.17), vec3(0.27, 0.16, 0.28), uDawn), mi = mix(vec3(0.17, 0.12, 0.27), vec3(0.60, 0.33, 0.32), uDawn), hi = mix(vec3(0.78, 0.35, 0.29), vec3(0.98, 0.64, 0.38), uDawn);
        vec3 c = mix(lo, mi, smoothstep(0.1, 0.75, crest)); c = mix(c, hi, clamp(back * back * smoothstep(0.3, 1.0, crest) * 0.75 + rim * 0.4, 0.0, 1.0));
        gl_FragColor = vec4(mix(c, uHor, smoothstep(34.0, 150.0, vZ)), 1.0); ${TAIL} }`,
  });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 50; return o;
}

const card = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
const inst = (g: THREE.InstancedBufferGeometry, k: string, a: number[], n: number) => { g.instanceCount = a.length / n; g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(a), n)); };
const fixed = (g: THREE.BufferGeometry, m: THREE.Material, order = 5) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = order; return o; };

/** Soft banks of mist between the islands, sorted far to near once. */
export function mist() {
  const R = rng(71), L: number[][] = [], g = card();
  for (let i = 0; i < 78; i++) { const z = -7 - Math.pow(R(), 1.3) * 100, s = 7 + R() * 9 - z * 0.09; L.push([-60 + R() * 330, -10.5 + R() * 3 + s * 0.05, z, s, R() * 40, 0.3 + R() * 0.4]); }
  for (let i = 0; i < 14; i++) { const z = -40 - R() * 60; L.push([-40 + R() * 300, 2 + R() * 26, z, 9 + R() * 12, R() * 40, 0.22]); }
  L.sort((a, b) => a[2] - b[2]); inst(g, 'aP', L.flatMap(l => l.slice(0, 4)), 4); inst(g, 'aS', L.flatMap(l => l.slice(4)), 2);
  return fixed(g, new THREE.ShaderMaterial({ uniforms: base(), transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 aP; attribute vec2 aS; varying vec2 vU, vS; varying float vZ; uniform float uTime; void main(){ vU = position.xy; vS = aS; vec4 mv = viewMatrix * vec4(aP.xyz + vec3(sin(uTime * 0.05 + aS.x) * 1.5, 0.0, 0.0), 1.0); mv.xy += position.xy * vec2(1.0, 0.3) * aP.w; vZ = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vU, vS; varying float vZ; uniform float uTime, uDawn; uniform vec3 uHor; ${NOISE}
      void main(){ float r = 1.0 - dot(vU, vU); if (r <= 0.0) discard; float n = fbm(vU * vec2(2.4, 1.1) + vS.x + uTime * 0.012), a = smoothstep(0.25, 0.95, r * 0.75 + n * 0.75 - 0.18) * r * vS.y;
        vec3 c = mix(mix(vec3(0.24, 0.16, 0.32), vec3(0.62, 0.30, 0.32), smoothstep(-0.5, 0.6, vU.y + n - 0.5)), mix(vec3(0.55, 0.32, 0.33), vec3(0.88, 0.57, 0.38), n), uDawn); gl_FragColor = vec4(mix(c, uHor, smoothstep(26.0, 130.0, vZ)), a); ${TAIL} }` }), 3);
}

export function glowCards(G: Glows) {
  const g = card(); inst(g, 'aP', G.a, 4); inst(g, 'aC', G.b, 4);
  return fixed(g, new THREE.ShaderMaterial({ uniforms: base(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 aP, aC; varying vec2 vU; varying vec3 vC; uniform float uTime; ${LIFE_GLSL}
      void main(){ vU = position.xy; float l = max(lifeAt(aP.xy), aC.w); vec4 mv = viewMatrix * vec4(aP.xyz, 1.0); vC = aC.rgb * l * (0.85 + 0.15 * sin(uTime * 2.1 + aP.x * 3.0)) * (1.0 - 0.65 * smoothstep(30.0, 150.0, -mv.z)) * (1.0 - uDawn * 0.45);
        mv.xy += position.xy * aP.w; mv.z += 0.15; gl_Position = l < 0.02 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vU; varying vec3 vC; void main(){ float r = length(vU); float a = max(0.0, 1.0 - r); gl_FragColor = vec4(vC * (a * a * 0.45 + pow(a, 5.0) * 0.6), 1.0); ${TAIL} }` }), 6);
}

export function shafts(at: [number, number, number, number][]) {
  const g = card(), R = rng(9); inst(g, 'aP', at.flat(), 4); inst(g, 'aS', at.flatMap(() => [R() * 20, 0.6 + R() * 0.5]), 2);
  return fixed(g, new THREE.ShaderMaterial({ uniforms: base(), transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 aP; attribute vec2 aS; varying vec2 vU; varying float vL, vS; uniform float uTime; ${LIFE_GLSL}
      void main(){ vU = position.xy; vS = aS.x; float t = position.y * 0.5 + 0.5; vec3 p = aP.xyz + vec3(position.x * aS.y * mix(1.7, 0.75, t) - (1.0 - t) * aP.w * -0.42, t * aP.w, 0.0); vL = mix(0.30, 1.0, lifeAt(vec2(aP.x, aP.y + 2.0))); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `varying vec2 vU; varying float vL, vS; uniform float uTime, uDawn; ${NOISE}
      void main(){ float e = 1.0 - vU.x * vU.x; float s = vn(vec2(vU.x * 3.0 + vS, uTime * 0.12 + vS)) * 0.7 + vn(vec2(vU.x * 9.0 - vS, uTime * 0.2)) * 0.3; float v = smoothstep(-1.0, -0.2, vU.y) * smoothstep(1.0, 0.3, vU.y);
        gl_FragColor = vec4(mix(vec3(0.85, 0.52, 0.42), vec3(1.0, 0.74, 0.42), uDawn) * e * e * s * v * vL * mix(0.15, 0.22, uDawn), 1.0); ${TAIL} }` }), 4);
}

/** Fireflies and petals live in a box that wraps around the camera. */
export function drifters() {
  const mk = (n: number, seed: number) => { const g = card(), R = rng(seed); inst(g, 'aR', Array.from({ length: n * 4 }, R), 4); return g; };
  const wrap = `attribute vec4 aR; uniform float uTime; vec3 box(vec3 p, vec3 s, vec3 c){ return c + mod(p - c, s) - 0.5 * s; }`;
  const flies = fixed(mk(190, 21), new THREE.ShaderMaterial({ uniforms: base(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `${wrap} ${LIFE_GLSL} varying vec2 vU; varying vec3 vC; void main(){ vU = position.xy; float t = uTime * (0.4 + aR.w * 0.5) + aR.x * 60.0;
      vec3 p = box(aR.xyz * vec3(34.0, 17.0, 11.0) + vec3(sin(t) * 1.1 + sin(t * 0.37) * 1.7, sin(t * 0.8 + 2.0) * 0.8, cos(t * 0.6)), vec3(34.0, 17.0, 11.0), vec3(cameraPosition.x, cameraPosition.y - 1.5, -4.5));
      float l = lifeAt(p.xy), b = pow(0.5 + 0.5 * sin(t * 2.3 + aR.y * 40.0), 3.0) * mix(0.28, 1.0, l) * (1.0 - uDawn * 0.6); vC = mix(vec3(0.35, 0.75, 0.95), aR.w > 0.72 ? vec3(0.45, 1.0, 0.75) : vec3(1.0, 0.72, 0.28), l) * b * 2.4;
      vec4 mv = viewMatrix * vec4(p, 1.0); mv.xy += position.xy * (0.10 + aR.z * 0.11); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vU; varying vec3 vC; void main(){ float a = max(0.0, 1.0 - length(vU)); gl_FragColor = vec4(vC * (a * a * 0.35 + smoothstep(0.62, 0.8, a)), 1.0); ${TAIL} }` }), 7);
  const petals = fixed(mk(170, 22), new THREE.ShaderMaterial({ uniforms: base(), side: THREE.DoubleSide, transparent: true, depthWrite: false,
    vertexShader: `${wrap} ${LIFE_GLSL} varying vec2 vU; varying vec3 vC; varying float vA; void main(){ vU = position.xy; float t = uTime * (0.8 + aR.w * 0.6) + aR.y * 50.0;
      vec3 p = box(aR.xyz * vec3(36.0, 18.0, 10.0) + vec3(uTime * (0.7 + aR.x * 0.6) + sin(t) * 0.5, -uTime * (0.35 + aR.z * 0.35) + sin(t * 1.3) * 0.2, sin(t * 0.7) * 0.5), vec3(36.0, 18.0, 10.0), vec3(cameraPosition.x, cameraPosition.y - 1.5, -3.8));
      float l = lifeAt(p.xy), a = t * 1.7, b = t * 1.1; vec2 s = position.xy * vec2(0.115, 0.07) * (0.7 + aR.w * 0.6); vec3 q = vec3(s.x * cos(a) - s.y * sin(a), (s.x * sin(a) + s.y * cos(a)) * cos(b), (s.x * sin(a) + s.y * cos(a)) * sin(b));
      vC = mix(mix(vec3(0.85, 0.22, 0.27), vec3(1.0, 0.55, 0.22), step(0.55, aR.w)), vec3(0.95, 0.62, 0.58), step(0.85, aR.w)) * (0.62 + 0.38 * abs(cos(b))); vA = smoothstep(0.05, 0.6, l) * step(aR.w * 0.75, l);
      gl_Position = vA < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(p + q, 1.0); }`,
    fragmentShader: `varying vec2 vU; varying vec3 vC; varying float vA; void main(){ vec2 u = vU; u.y *= 1.0 + 0.35 * u.x; if (dot(u, u) > 0.95) discard; gl_FragColor = vec4(vC * (0.8 + 0.3 * u.x), vA * 0.95); ${TAIL} }` }), 7);
  return { flies, petals };
}

export function waterfalls(at: { x: number; y: number; z: number; w: number; h: number }[]) {
  const g = card(); inst(g, 'aP', at.flatMap(f => [f.x, f.y, f.z, f.w]), 4); inst(g, 'aS', at.flatMap((f, i) => [f.h, i * 7.3]), 2);
  return fixed(g, new THREE.ShaderMaterial({ uniforms: base(), transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 aP; attribute vec2 aS; varying vec2 vU; varying float vS, vZ, vH; void main(){ vU = position.xy; vS = aS.y; vH = aS.x; float t = 0.5 - position.y * 0.5; vec4 mv = viewMatrix * vec4(aP.x + position.x * aP.w * (0.5 + t * 0.45), aP.y - t * aS.x, aP.z + sqrt(t) * 0.8, 1.0); vZ = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vU; varying float vS, vZ, vH; uniform float uTime, uDawn; uniform vec3 uHor; ${NOISE}
      void main(){ float t = 0.5 - vU.y * 0.5, y = t * vH, n = vn(vec2(vU.x * 5.0 + vS, y * 0.55 - uTime * 1.9)) * 0.6 + vn(vec2(vU.x * 13.0 + vS, y * 0.9 - uTime * 3.1)) * 0.4;
        float a = smoothstep(1.0, 0.6, abs(vU.x)) * mix(1.0, smoothstep(0.35, 0.8, n), t) * (1.0 - smoothstep(0.5, 1.0, t)) * 0.62; vec3 c = mix(mix(vec3(0.22, 0.34, 0.50), vec3(0.50, 0.62, 0.76), n), mix(vec3(0.75, 0.55, 0.55), vec3(1.1, 0.95, 0.82), n), uDawn);
        gl_FragColor = vec4(mix(c, uHor, smoothstep(26.0, 150.0, vZ) * 0.85), a); ${TAIL} }` }), 2);
}
