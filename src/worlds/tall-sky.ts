/** The air of World 4: what stands out of focus behind everything, the pollen, and the glass that dew is made of. */
import * as THREE from 'three';
import { LIFE_GLSL, U, rng } from '../art';

const TAIL = `\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n`;
/** How awake the land round him is, 0..1; how hard it rains; the colour the distance goes to. */
export const AIR = { wake: { value: 0 }, rain: { value: 0 }, haze: { value: new THREE.Color() } };
export type Mode = 'garden' | 'pond' | 'shed' | 'comb' | 'earth' | 'open' | 'body';
export interface SkyLook { low: number; mid: number; top: number; sun: number; leaf: number; mode: Mode }
/** Grey and damp where it sleeps. */
export const DAMP = /* glsl */ `vec3 damp(vec3 c, float w){ float l = dot(c, vec3(0.3, 0.59, 0.11)); return mix(mix(vec3(l), c, 0.42) * vec3(0.52, 0.62, 0.68), c, w); }`;
export const dampen = (c: THREE.Color, w: number) => { const l = c.r * 0.3 + c.g * 0.59 + c.b * 0.11, f = (v: number, k: number) => (l + (v - l) * 0.42) * k * (1 - w) + v * w; return c.setRGB(f(c.r, 0.52), f(c.g, 0.62), f(c.b, 0.68)); };
export function sky(l: SkyLook) {
  const M: Record<Mode, number> = { garden: 0, pond: 1, shed: 2, comb: 3, earth: 4, open: 5, body: 6 };
  const m = new THREE.ShaderMaterial({ depthWrite: false, side: THREE.BackSide, fog: false, defines: { MODE: M[l.mode] },
    uniforms: { uTime: U.uTime, uWake: AIR.wake, uRain: AIR.rain, uLow: { value: new THREE.Color(l.low) }, uMid: { value: new THREE.Color(l.mid) }, uTop: { value: new THREE.Color(l.top) }, uSun: { value: new THREE.Color(l.sun) }, uLeaf: { value: new THREE.Color(l.leaf) } },
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; gl_Position.z *= 0.999999; }`,
    fragmentShader: /* glsl */ `varying vec3 vD; uniform float uTime, uWake, uRain; uniform vec3 uLow, uMid, uTop, uSun, uLeaf; ${DAMP}
      float h(float n){ return fract(sin(n * 91.345) * 47453.5453); } float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
      // Blades of grass, or roots when they hang, so far off that they are only shapes.
      float blades(float x, float y, float k, float lo, float hi, float wide, float blur){ float a = 0.0, c = floor(x); for (int j = -2; j <= 2; j++) { float i = c + float(j), q = h(i + k * 17.0), H = mix(lo, hi, h(i * 1.7 + k)), t = y / H; if (t > 1.05) continue; float d = abs(x - i - q - (h(i * 2.3 + k) - 0.5) * 2.6 * t * t - 0.03 * sin(uTime * 0.7 + i) * t), w = wide * (0.6 + 0.8 * h(i * 3.1)) * pow(max(0.0, 1.0 - t), 0.6); a = max(a, smoothstep(w + blur, w - blur, d) * smoothstep(1.05, 0.9, t)); } return a; }
      vec2 hexd(vec2 p){ vec2 r = vec2(1.0, 1.732), a = mod(p, r) - r * 0.5, b = mod(p - r * 0.5, r) - r * 0.5, g = dot(a, a) < dot(b, b) ? a : b; vec2 q = abs(g); return vec2(0.5 - max(dot(q, vec2(0.5, 0.866)), q.x), h2(p - g)); }
      void main(){ vec3 d = normalize(vD); float fl = max(0.05, length(d.xz)), az = atan(d.x, -d.z), e = d.y / fl, cx = cameraPosition.x, cy = cameraPosition.y; vec2 s = vec2(az - 0.22, e - 0.17);
        vec3 c = mix(uLow, uMid, smoothstep(-0.22, 0.08, e)); c = mix(c, uTop, smoothstep(0.04, 0.42, e)); float sun = exp(-dot(s, s) * 9.0);
      #if MODE == 0 || MODE == 1 || MODE == 5 || MODE == 6
        c += uSun * (sun * 0.24 + exp(-dot(s, s) * 60.0) * 0.42) * (1.0 - uRain * 0.85);
        #if MODE == 5 || MODE == 6
        { float n = 0.0, a = 0.5; vec2 p = vec2(az * 3.0 + cx * 0.004 + uTime * 0.006, e * 8.0 + cy * 0.02); for (int i = 0; i < 4; i++) { n += a * vn(p); p = p * 2.1 + 3.1; a *= 0.5; } c = mix(c, vec3(1.0, 0.98, 0.92), smoothstep(0.46, 0.75, n) * 0.72 * smoothstep(-0.12, 0.08, e)); }
        #endif
        for (int k = 0; k < 4; k++) { float f = float(k); 
          #if MODE == 5
          float up = -0.34 + f * 0.012, hi = 0.24 - f * 0.02;
          #else
          float up = -0.36, hi = 0.72 - f * 0.05;
          #endif
          float y = e - up + cy * (0.0012 + 0.0011 * f), a = blades((az + cx * (0.0012 + 0.0016 * f)) * (9.0 - f * 1.3) + f * 31.0, y, f, hi * 0.35, hi, 0.13 + 0.05 * f, 0.16 - 0.025 * f); c = mix(c, mix(mix(uLow, uMid, 0.55), uLeaf, 0.2 + 0.2 * f) * (0.78 + 0.6 * smoothstep(0.0, 0.5, y)), a * (0.34 + 0.13 * f)); }
        // Light through the leaves, out of focus.
        for (int k = 0; k < 2; k++) { vec2 p = vec2((az + cx * 0.0022) * (k == 0 ? 7.0 : 12.0), (e + cy * 0.002) * (k == 0 ? 7.0 : 12.0) + float(k) * 3.7), i = floor(p), q = fract(p) - 0.5; float z = h2(i + float(k) * 9.0); if (z > 0.62) { q -= (vec2(h2(i + 4.0), h2(i + 8.0)) - 0.5) * 0.4; float r = 0.12 + 0.2 * h2(i + 2.0), g = length(q); c += uSun * smoothstep(r, r - 0.05, g) * (0.35 + 0.65 * smoothstep(r - 0.11, r - 0.03, g)) * 0.2 * (0.6 + 0.4 * sin(uTime * (0.4 + z) + z * 40.0)) * (0.35 + 0.65 * uWake) * smoothstep(-0.2, 0.1, e) * (1.0 - uRain); } }
      #elif MODE == 2
        { float x = az * 26.0 + cx * 0.05, y = e * 26.0 + cy * 0.05, p = floor(x / 2.3), u = fract(x / 2.3); c *= 0.62 + 0.5 * h(p) + 0.18 * vn(vec2(x * 3.0, y * 0.25 + p * 9.0)); c *= smoothstep(0.0, 0.05, u) * smoothstep(1.0, 0.95, u) * 0.7 + 0.3; c += uSun * 0.5 * smoothstep(0.03, 0.0, u) * step(0.55, h(p + 3.0)) * uWake;
          float wx = mod(x + 11.0, 34.0) - 17.0; vec2 q = abs(vec2(wx, y - 4.6)) - vec2(6.2, 4.4); float o = max(q.x, q.y), pane = smoothstep(0.25, -0.25, o); vec2 g = abs(fract(vec2(wx / 4.13 + 0.5, (y - 4.6) / 4.4 + 0.5)) - 0.5); float bar = smoothstep(0.43, 0.46, max(g.x, g.y));
          vec3 out1 = mix(uLeaf * 0.8, uSun * 1.15, smoothstep(-2.0, 8.0, y + 2.0 * vn(vec2(x * 0.5, y * 0.4)))); out1 = mix(out1, uLeaf * 0.55, blades(x * 0.35, (y + 1.0) * 0.1, 3.0, 0.4, 0.9, 0.2, 0.12) * 0.6); c = mix(c, mix(out1, uLow * 0.7, bar * 0.85), pane); c += uSun * 0.35 * exp(-max(0.0, o) * 0.28) * (1.0 - pane);
          // Shelves with pots on them.
          for (int k = 0; k < 2; k++) { float sy = k == 0 ? -4.6 : 12.4, t = y - sy; c = mix(c, uLow * 0.5, smoothstep(0.32, 0.22, abs(t))); float i = floor(x / 3.1), v = (fract(x / 3.1) - 0.5) * 3.1, H = 1.1 + 1.5 * h(i + float(k) * 7.0), w = (0.55 + 0.5 * h(i * 1.3)) * (0.72 + 0.28 * clamp((t - 0.3) / H, 0.0, 1.0)); w += 0.14 * step(H * 0.78, t - 0.3); if (h(i * 2.9 + float(k)) > 0.3) c = mix(c, mix(uLow * 0.62, uMid * 0.95, h(i * 5.0)) * (0.7 + 0.5 * smoothstep(-w, w, v)), smoothstep(0.12, -0.02, abs(v) - w) * step(0.25, t) * smoothstep(H + 0.36, H + 0.24, t)); } }
      #elif MODE == 3
        for (int k = 0; k < 2; k++) { float f = float(k), S = k == 0 ? 22.0 : 11.0; vec2 p = vec2(az * S + cx * (0.05 + 0.05 * f), e * S + cy * (0.04 + 0.05 * f) + f * 3.0), q = hexd(p); float bl = k == 0 ? 0.16 : 0.09, a = smoothstep(0.02, 0.02 + bl, q.x), lit = 0.35 + 0.9 * pow(q.y, 2.0) + 0.12 * sin(uTime * 0.8 + q.y * 30.0); vec3 cell = mix(uLow, mix(uMid, uSun, q.y), lit * (0.55 + 0.45 * uWake)); c = k == 0 ? mix(uTop * 0.8, cell, a) : mix(c, mix(uTop, uMid, 0.35) * 0.9, (1.0 - a) * 0.5 * smoothstep(0.75, 0.4, vn(p * 0.17 + 5.0))); } c = mix(c, uLow * 1.15, 0.52) * 0.9; c += uSun * sun * 0.16;
      #elif MODE == 4
        { float x = az * 20.0 + cx * 0.06, y = e * 20.0 + cy * 0.05, l = y + 2.2 * vn(vec2(x * 0.13, 1.0)) + 0.7 * vn(vec2(x * 0.5, y * 0.4)); c = mix(uLow, uMid, 0.5 + 0.5 * sin(l * 1.4)); c = mix(c, uTop, smoothstep(5.0, -7.0, y) * 0.8); vec2 g = vec2(x, y) * 0.8, i = floor(g), q = fract(g) - 0.5; q -= (vec2(h2(i), h2(i + 3.0)) - 0.5) * 0.5; float r = 0.1 + 0.2 * h2(i + 7.0); c = mix(c, mix(uMid, uSun, 0.25) * (0.7 + 0.8 * q.y), smoothstep(r, r - 0.09, length(q * vec2(1.0, 1.4))) * step(0.6, h2(i + 1.0)) * 0.7);
          for (int k = 0; k < 3; k++) { float f = float(k), a = blades((az + cx * (0.002 + 0.0015 * f)) * (5.0 - f) + f * 11.0, 0.42 - e - cy * 0.002, f + 5.0, 0.2, 0.8, 0.09 + 0.05 * f, 0.07); c = mix(c, mix(uMid, uLeaf, 0.5) * (0.6 + 0.25 * f), a * 0.65); }
          float hole = mod(cx * 0.004 + az, 0.9) - 0.45; c += uSun * exp(-hole * hole * 60.0) * smoothstep(-0.25, 0.3, e) * 0.5 * uWake; }
      #endif
        c = damp(c, max(uWake, 0.0)); c = mix(c, vec3(dot(c, vec3(0.33))) * vec3(0.55, 0.68, 0.85), uRain * 0.62);
        #if MODE != 2 && MODE != 3 && MODE != 4
        { vec2 p = vec2((az + e * 0.12) * 70.0, e * 5.0 + uTime * 3.2); float i = floor(p.x), a = smoothstep(0.5, 0.0, abs(fract(p.x) - 0.5)) * smoothstep(0.75, 1.0, fract(p.y + h(i) * 9.0)); c += vec3(0.4, 0.5, 0.6) * a * uRain * 0.4; }
        #endif
        gl_FragColor = vec4(c, 1.0); ${TAIL} }` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), m); o.frustumCulled = false; o.renderOrder = 100; o.name = 'sky'; return o;
}
const card = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
/** Pollen and small flies in the light; the box of them goes round with the camera. */
export function pollen(color: number, n = 170) {
  const g = card(), R = rng(29); g.instanceCount = n; g.setAttribute('aR', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * 4 }, R), 4));
  const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, uC: { value: new THREE.Color(color) }, uRain: AIR.rain }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 aR; uniform float uTime, uRain; uniform vec3 uC; varying vec2 vU; varying vec3 vC; ${LIFE_GLSL} void main(){ vU = position.xy; vec3 s = vec3(36.0, 19.0, 13.0), c = vec3(cameraPosition.xy, -4.0); float t = uTime * (0.2 + aR.w * 0.3) + aR.x * 60.0; vec3 p = aR.xyz * s + vec3(sin(t) * 1.3 + uTime * 0.16, sin(t * 0.7) * 0.8 - uTime * 0.05, cos(t * 0.6)); p = c + mod(p - c, s) - 0.5 * s;
      float l = lifeAt(p.xy), b = (0.55 + 0.45 * sin(t * 2.3 + aR.y * 40.0)) * mix(0.3, 1.0, l) * (1.0 - uRain); vC = uC * b; vec4 mv = viewMatrix * vec4(p, 1.0); mv.xy += position.xy * (0.035 + aR.z * aR.z * 0.13); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vU; varying vec3 vC; void main(){ float a = max(0.0, 1.0 - length(vU)); gl_FragColor = vec4(vC * (a * a * 0.45 + smoothstep(0.55, 0.9, a) * 0.6), 1.0); ${TAIL} }` })); o.frustumCulled = false; o.renderOrder = 7; o.name = 'pollen'; return o;
}
/** Long slanting light. Each: x and y of its upper end, z, length, strength. */
export function shafts(list: number[][], color: number, lean = -0.32) {
  const g = card(); g.instanceCount = list.length; const data = new Float32Array(list.flat()), ib = new THREE.InstancedInterleavedBuffer(data, 5); g.setAttribute('aP', new THREE.InterleavedBufferAttribute(ib, 3, 0)); g.setAttribute('aL', new THREE.InterleavedBufferAttribute(ib, 2, 3));
  const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, uC: { value: new THREE.Color(color) }, uRain: AIR.rain }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 aP; attribute vec2 aL; varying vec2 vU; varying float vS; uniform float uTime; ${LIFE_GLSL} void main(){ vU = position.xy; float k = vU.y * 0.5 + 0.5; vec3 p = aP + vec3(vU.x * (1.0 + (1.0 - k) * 1.6) + (1.0 - k) * aL.x * ${lean.toFixed(2)}, -(1.0 - k) * aL.x, 0.0); vS = aL.y * (0.75 + 0.25 * sin(uTime * 0.5 + aP.x)) * mix(0.25, 1.0, lifeAt(vec2(aP.x + aL.x * ${(lean / 2).toFixed(2)}, aP.y - aL.x * 0.5))); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `varying vec2 vU; varying float vS; uniform vec3 uC; uniform float uRain; void main(){ float a = (1.0 - vU.x * vU.x); a *= a * smoothstep(-1.0, 0.2, vU.y) * smoothstep(1.0, 0.6, vU.y); gl_FragColor = vec4(uC * a * vS * 0.2 * (1.0 - uRain), 1.0); ${TAIL} }` })); o.frustumCulled = false; o.renderOrder = 6; o.name = 'light'; return o;
}

/** Water with a skin round it: what lies behind stands on its head in it, and the light gathers at the bottom. */
export function glass(tint: number, o: { alpha?: number; wobble?: number; instanced?: boolean } = {}) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, uTint: { value: new THREE.Color(tint) }, uA: { value: o.alpha ?? 0.4 }, uWob: { value: o.wobble ?? 0 } },
    vertexShader: `varying vec3 vN, vV, vO; varying float vL; uniform float uTime, uWob; ${LIFE_GLSL} void main(){ vec3 p = position; float w = uWob; p *= 1.0 + w * (sin(uTime * 2.3 + position.y * 3.0 + position.x * 2.0) * 0.5 + sin(uTime * 3.7 - position.x * 4.0) * 0.35); vO = position;
      #ifdef USE_INSTANCING
        mat4 M = modelMatrix * instanceMatrix;
      #else
        mat4 M = modelMatrix;
      #endif
      vec4 W = M * vec4(p, 1.0); vL = lifeAt(W.xy); vec4 mv = viewMatrix * W; vN = mat3(viewMatrix) * mat3(M) * normal; vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec3 vN, vV, vO; varying float vL; uniform vec3 uTint; uniform float uA, uTime; ${DAMP} void main(){ vec3 n = normalize(vN), v = normalize(vV); float f = pow(1.0 - abs(dot(n, v)), 2.4); vec3 r = reflect(-v, n);
      vec3 c = mix(uTint * 1.15, uTint * 0.34, smoothstep(-0.9, 0.7, n.y)); c += vec3(1.0, 1.0, 0.8) * smoothstep(0.25, 0.95, dot(n, normalize(vec3(0.35, -0.75, 0.55)))) * 0.42; c = mix(c, vec3(0.92, 1.0, 0.95), f * 0.75);
      float hi = smoothstep(0.93, 0.97, dot(n, normalize(vec3(-0.42, 0.55, 0.72)))) + 0.5 * smoothstep(0.965, 0.985, dot(n, normalize(vec3(-0.12, 0.72, 0.68)))); c = damp(c, max(0.35, vL)) + hi * 1.3; gl_FragColor = vec4(c, clamp(uA + f * 0.62 + hi, 0.0, 1.0)); ${TAIL} }` });
}
/** Dew, a mesh for every stretch of the way, so that only the drops in sight are drawn. `share`: how many of them, from 0 to 1. */
export function dewdrops(list: number[][], tint: number, every = 44) {
  const group = new THREE.Group(), ball = new THREE.SphereGeometry(1, 10, 6), mat = glass(tint, { alpha: 0.45 }), M = new THREE.Matrix4(), by = new Map<number, number[][]>(); group.name = 'dew';
  for (const d of list) { const k = Math.floor(d[0] / every); if (!by.has(k)) by.set(k, []); by.get(k)!.push(d); }
  const parts = [...by.values()].map(l => { const o = new THREE.InstancedMesh(ball, mat, l.length); l.forEach(([x, y, z, r], i) => o.setMatrixAt(i, M.makeScale(r, r * 0.92, r).setPosition(x, y, z))); o.renderOrder = 5; o.computeBoundingSphere(); group.add(o); return { o, n: l.length }; });
  return { group, share(k: number) { for (const p of parts) p.o.count = Math.floor(p.n * k); } };
}
/** Still water, honey, or a pond: a box of it with a bright skin. */
export function pool(tint: number, deep: number, thick = false) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...U, uTint: { value: new THREE.Color(tint) }, uDeep: { value: new THREE.Color(deep) }, uThick: { value: thick ? 1 : 0 } },
    vertexShader: `varying vec3 vW, vN; varying float vY; uniform float uTime, uThick; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vY = position.y; if (position.y > 0.49) w.y += (0.05 * sin(w.x * 2.1 + uTime * 2.0) + 0.04 * sin(w.x * 4.3 - uTime * 2.7 + w.z)) * (1.0 - uThick * 0.8); vW = w.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vW, vN; varying float vY; uniform vec3 uTint, uDeep; uniform float uTime, uThick; ${LIFE_GLSL} ${DAMP} void main(){ float l = max(0.3, lifeAt(vW.xy)), up = step(0.5, vN.y), t = vY + 0.5; float sp = mix(1.0, 0.16, uThick); float ca = abs(sin(vW.x * 1.3 + vW.y * 0.7 + uTime * 0.8 * sp + 2.0 * sin(vW.y * 0.9 - uTime * 0.5 * sp))) ; ca = pow(1.0 - ca, 5.0);
      vec3 c = mix(uDeep, uTint, smoothstep(0.0, 1.0, t)) + uTint * ca * 0.35 * smoothstep(0.1, 0.9, t); float skinY = smoothstep(0.93, 1.0, t) * (1.0 - up); c = mix(c, vec3(1.0, 1.0, 0.92), max(skinY * 0.35, up * 0.3)); float a = mix(mix(0.5, 0.42, t), 0.72, uThick); a = max(a, skinY * 0.7); gl_FragColor = vec4(damp(c, l), a); ${TAIL} }` });
}
