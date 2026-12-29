/** The air of World 6: the hour after sunset in which the snow is blue. Stars and a slow aurora, hills with firs and lit windows; inside, stone and frosted glass; below, water. And the snow itself. */
import * as THREE from 'three';
import { LIFE_GLSL, U } from '../art';
import { AIR, DAMP } from './tall-sky';

const TAIL = `\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n`;
/** hills: on the ground; clouds: over them; hall: a stone house with tall windows; cave: under the snow; sea: under the ice; storm: from the deck of the sledge; green: the hills of the eighth place. */
export type ColdMode = 'hills' | 'clouds' | 'hall' | 'cave' | 'sea' | 'storm' | 'green';
export interface ColdSky { low: number; mid: number; top: number; glow: number; far: number; mode: ColdMode; /** how strong the aurora is, 0..1 */ aurora?: number; /** how many windows are lit in the distance */ homes?: number }
export function coldSky(l: ColdSky) {
  const N: Record<ColdMode, number> = { hills: 0, clouds: 1, hall: 2, cave: 3, sea: 4, storm: 5, green: 6 }, col = (c: number) => ({ value: new THREE.Color(c) });
  const m = new THREE.ShaderMaterial({ depthWrite: false, side: THREE.BackSide, fog: false, defines: { MODE: N[l.mode] }, uniforms: { uTime: U.uTime, uWake: AIR.wake, uLow: col(l.low), uMid: col(l.mid), uTop: col(l.top), uGlow: col(l.glow), uFar: col(l.far), uAur: { value: l.aurora ?? 0 }, uHomes: { value: l.homes ?? 0 } },
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; gl_Position.z *= 0.999999; }`,
    fragmentShader: /* glsl */ `varying vec3 vD; uniform float uTime, uWake, uAur, uHomes; uniform vec3 uLow, uMid, uTop, uGlow, uFar; ${DAMP}
      float h(float n){ return fract(sin(n * 91.345) * 47453.5453); } float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p){ return vn(p) * 0.55 + vn(p * 2.1 + 3.0) * 0.28 + vn(p * 4.3 + 7.0) * 0.17; }
      // A wood of firs along a hill: how much of it is at (x, y), y measured from the ground.
      float firs(float x, float y, float k){ float a = 0.0, c = floor(x); for (int j = -1; j <= 1; j++) { float i = c + float(j), q = h(i * 1.7 + k), H = 0.9 + 1.5 * h(i * 2.3 + k); if (q < 0.25) continue; float u = y / H, w = 0.44 * (1.0 - u) * (0.72 + 0.28 * abs(fract(u * 5.0) - 0.5) * 2.0); a = max(a, step(0.0, u) * step(u, 1.0) * smoothstep(w + 0.03, w - 0.03, abs(x - i - 0.5 - (q - 0.6) * 0.5))); } return a; }
      void main(){ vec3 d = normalize(vD); float fl = max(0.05, length(d.xz)), az = atan(d.x, -d.z), e = d.y / fl, cx = cameraPosition.x, cy = cameraPosition.y;
        vec3 c = mix(uLow, uMid, smoothstep(-0.12, 0.14, e)); c = mix(c, uTop, smoothstep(0.08, 0.5, e));
      #if MODE == 0 || MODE == 1 || MODE == 5 || MODE == 6
        c += uGlow * 0.55 * exp(-abs(e + 0.02) * 9.0) * (0.55 + 0.45 * exp(-(az - 0.35) * (az - 0.35) * 3.0));
        // Stars; the bright ones breathe.
        { vec2 p = vec2(az * 46.0 + cx * 0.012, e * 46.0), i = floor(p), f = fract(p) - 0.5; float q = h2(i); f -= (vec2(h2(i + 3.0), h2(i + 5.0)) - 0.5) * 0.7; c += vec3(0.85, 0.92, 1.0) * step(0.86, q) * smoothstep(0.12 * q, 0.0, length(f)) * (0.5 + 0.5 * sin(uTime * (0.6 + q) + q * 90.0)) * smoothstep(0.06, 0.3, e) * 1.1; }
        // A moon with a hole in it, where somebody looked through.
        { vec2 s = vec2(az + 0.36, e - 0.27); float r = length(s); c += vec3(0.75, 0.86, 1.0) * exp(-r * 9.0) * 0.4; float disc = smoothstep(0.063, 0.058, r) * (1.0 - 0.9 * smoothstep(0.056, 0.061, length(s - vec2(0.026, 0.014)) * -1.0 + 0.117)); c = mix(c, vec3(1.25, 1.28, 1.2), disc); }
        // The aurora: curtains, slowly.
        for (int k = 0; k < 3; k++) { float f = float(k), x = az * (2.2 + 0.7 * f) + cx * 0.0012 + f * 4.0, fold = 0.075 * sin(x * 2.1 + uTime * 0.09 + f) + 0.05 * sin(x * 4.7 - uTime * 0.13), base = 0.2 + 0.09 * f + fold, u = e - base, ray = 0.45 + 0.55 * vn(vec2(x * 13.0 + uTime * 0.12, f)) ; float a = smoothstep(0.0, 0.025, u) * exp(-max(u, 0.0) * (6.0 + 2.0 * f)) * ray * (0.4 + 0.6 * vn(vec2(x * 1.3 - uTime * 0.03, 5.0 + f))); c += mix(vec3(0.16, 0.95, 0.62), vec3(0.62, 0.32, 0.98), clamp(u * 4.2, 0.0, 1.0)) * a * uAur * (0.35 + 0.65 * uWake); }
      #endif
      #if MODE == 0 || MODE == 6
        for (int k = 0; k < 4; k++) { float f = float(k), par = 0.0009 + 0.0013 * f, x = az * (3.2 + f * 0.8) + cx * par * 3.0 + f * 7.3, H = 0.055 - 0.05 * f + 0.06 * sin(x * 0.9 + f) + 0.03 * sin(x * 2.3 + f * 2.0) - cy * (0.0014 + 0.0012 * f), y = e - H;
          #if MODE == 6
          vec3 g = mix(mix(uFar, vec3(0.30, 0.62, 0.36), 0.5 + 0.14 * f), vec3(0.93, 0.97, 1.0), smoothstep(0.42, 0.62, fbm(vec2(x * 2.2, y * 9.0 + f * 3.0)))); g *= 0.62 + 0.12 * f;
          #else
          vec3 g = mix(uFar, vec3(0.80, 0.88, 1.0), 0.18 + 0.16 * f); g = mix(g, uTop, 0.28 * smoothstep(0.35, 0.75, fbm(vec2(x * 3.0, y * 12.0)))); g += uGlow * 0.12 * smoothstep(-0.05, 0.0, y);
          #endif
          float S = 26.0 - 4.0 * f, t = k > 0 ? firs(x * 5.0, y * S, f * 9.0) : 0.0; c = mix(c, mix(uTop * 0.55, uFar * 0.6, 0.55 - 0.12 * f), t * 0.92); 
          // Small windows on the hill: somebody is always up.
          if (k < 3) { float X = x * 9.0, i = floor(X), q = h(i * 3.1 + f * 17.0); vec2 w = vec2(fract(X) - 0.5, (y + 0.022 + 0.05 * h(i * 5.7 + f)) * S * 1.5); float on = step(1.0 - uHomes * 0.16, q); c = mix(c, g, smoothstep(0.002, -0.002, y)); vec2 roof = abs(w) ; float body = on * step(roof.x, 0.26) * step(-0.28, w.y) * step(w.y, 0.12), top1 = on * step(0.12, w.y) * step(w.y, 0.44 - roof.x * 1.0) * step(roof.x, 0.33); c = mix(c, uFar * 0.45, body); c = mix(c, vec3(0.92, 0.96, 1.0) * 0.8, top1); c += vec3(1.25, 0.72, 0.28) * on * step(abs(roof.x - 0.12), 0.06) * step(abs(w.y + 0.08), 0.08) * (0.8 + 0.2 * sin(uTime * 0.7 + q * 60.0)); c += vec3(1.0, 0.5, 0.18) * on * 0.16 * exp(-dot(w, w) * 5.0); }
          else c = mix(c, g, smoothstep(0.002, -0.002, y)); }
      #elif MODE == 1 || MODE == 5
        #if MODE == 5
        float run = uTime * 0.035;
        #else
        float run = uTime * 0.003;
        #endif
        for (int k = 0; k < 5; k++) { float f = float(k), x = (az + cx * (0.0008 + 0.0009 * f) + run * (0.5 + 0.4 * f)) * (3.4 + 0.5 * f) + f * 5.7, n = fbm(vec2(x * 1.6, f * 3.0)), H = 0.12 - 0.095 * f + 0.17 * (n - 0.5) + 0.05 * abs(sin(x * 3.0 + n * 5.0)) - cy * (0.0008 + 0.0009 * f), y = H - e, a = smoothstep(-0.004, 0.012, y); vec3 q = mix(vec3(0.82, 0.88, 1.0), uFar, smoothstep(0.0, 0.16, y + 0.05 * vn(vec2(x * 7.0, e * 20.0)))); q = mix(q, uGlow, 0.24 * smoothstep(0.05, 0.0, y)); q *= 0.92 - 0.06 * f; c = mix(c, q, a * 0.94); }
      #elif MODE == 2
        { float x = az * 24.0 + cx * 0.06, y = e * 24.0 + cy * 0.06, row = floor(y / 1.1), bx = x / 2.6 + 0.5 * mod(row, 2.0); vec2 g = vec2(fract(bx), fract(y / 1.1)); float id = h2(vec2(floor(bx), row)); vec3 b = mix(uLow, uMid, 0.2 + 0.6 * id) * (0.8 + 0.3 * vn(vec2(x * 2.0, y * 3.0))); float gap = smoothstep(0.02, 0.05, min(g.x, 1.0 - g.x)) * smoothstep(0.05, 0.11, min(g.y, 1.0 - g.y)); c = mix(uLow * 0.55, b, gap); c = mix(c, vec3(0.82, 0.92, 1.0), smoothstep(0.62, 0.9, fbm(vec2(x * 0.35, y * 0.5))) * 0.4);
          // Tall windows, frosted over from the edge, with the evening behind them.
          vec2 q = vec2(mod(x + 8.0, 17.0) - 8.5, mod(y + 7.0, 19.0) - 8.0); float W = 2.5, arch = q.y > 3.0 ? length(vec2(q.x, q.y - 3.0)) - W : max(abs(q.x) - W, -4.6 - q.y), in1 = smoothstep(0.08, -0.08, arch), bar = smoothstep(0.16, 0.08, min(abs(q.x), abs(mod(q.y + 1.0, 2.6) - 1.3))); vec3 o = mix(uGlow * 0.9, uTop * 1.5, smoothstep(-4.0, 4.0, q.y)); float fl2 = step(0.93, h2(floor(vec2(q.x * 4.0 + sin(uTime * 0.6 + floor(q.y)), q.y * 4.0 + uTime * 2.2)))); o += fl2 * 0.5; float fr = smoothstep(-1.5, -0.1, arch + 0.8 * fbm(q * 1.8)); o = mix(o, vec3(0.78, 0.92, 1.0) * (0.7 + 0.5 * fbm(q * 5.0)), fr * 0.85); c = mix(c, uLow * 0.45, smoothstep(0.75, 0.6, arch)); c = mix(c, mix(o, uLow * 0.5, bar), in1); c += uGlow * 0.24 * exp(-max(0.0, arch) * 0.35) * (1.0 - in1) * (0.45 + 0.55 * uWake); }
      #elif MODE == 3
        { float x = az * 20.0 + cx * 0.06, y = e * 20.0 + cy * 0.05, n = fbm(vec2(x * 0.32, y * 0.5)), l = y * 0.7 + 3.0 * n; c = mix(uLow, uMid, 0.5 + 0.5 * sin(l * 1.7)); c = mix(c, uTop, smoothstep(0.5, 0.75, n) * 0.6); float v = 1.0 - abs(2.0 * vn(vec2(x * 0.22 + 0.3 * y, y * 0.3)) - 1.0); c += uGlow * pow(v, 14.0) * 0.45 * (0.4 + 0.6 * uWake); for (int k = 0; k < 2; k++) { float f = float(k), X = (az + cx * (0.002 + 0.002 * f)) * (11.0 - 3.0 * f), i = floor(X), H = 0.15 + 0.5 * h(i + f * 9.0), t = (0.62 - e - cy * 0.002) / H, w = 0.46 * (1.0 - t); c = mix(c, mix(uMid, uTop, 0.4) * (0.55 + 0.3 * f) + uGlow * 0.1 * t, step(0.0, t) * smoothstep(w + 0.03, w - 0.03, abs(fract(X) - 0.5)) * 0.8); } vec2 p = vec2(x, y) * 1.4, i2 = floor(p), f2 = fract(p) - 0.5; c += vec3(0.7, 0.95, 1.0) * step(0.94, h2(i2)) * smoothstep(0.1, 0.0, length(f2)) * (0.5 + 0.5 * sin(uTime * 1.3 + h2(i2) * 80.0)); }
      #elif MODE == 4
        { float x = az * 3.0 + cx * 0.006, y = e + cy * 0.01; c = mix(uLow, uMid, smoothstep(-0.5, 0.15, y)); c = mix(c, uTop, smoothstep(0.05, 0.6, y)); float r = 0.0; for (int k = 0; k < 3; k++) { float f = float(k); r += smoothstep(0.55, 1.0, vn(vec2((x + y * 0.55) * (3.0 + 2.0 * f) + uTime * 0.05 * (f - 1.0), f * 3.0))) ; } c += uGlow * r * 0.17 * smoothstep(-0.4, 0.5, y) * (0.4 + 0.6 * uWake); for (int k = 0; k < 3; k++) { float f = float(k), X = x * (2.0 + f) + f * 7.0, H = -0.3 - 0.05 * f + 0.13 * vn(vec2(X, f)) + 0.05 * vn(vec2(X * 4.0, f + 3.0)); c = mix(c, uFar * (0.75 - 0.2 * f), smoothstep(0.006, -0.006, y - H) * 0.85); float i = floor(X * 7.0), H2 = 0.1 + 0.22 * h(i + f * 5.0), t = (y - H) / H2, sw = 0.25 * t * sin(uTime * 0.7 + i + t * 3.0); c = mix(c, uFar * (0.6 - 0.1 * f), step(0.55, h(i * 1.3 + f)) * step(0.0, t) * smoothstep(1.0, 0.9, t) * smoothstep(0.16, 0.08, abs(fract(X * 7.0) - 0.5 - sw)) * 0.8); }
          // A shoal, passing.
          for (int k = 0; k < 2; k++) { vec2 p = vec2((az + cx * 0.003 - uTime * (0.012 + 0.006 * float(k))) * 16.0, y * 24.0 + 1.5 * sin(az * 5.0 + uTime * 0.2) + float(k) * 3.0), i = floor(p), f = fract(p) - 0.5; float g = step(0.7, h2(i + 9.0)) * smoothstep(0.25, 0.6, vn(i * 0.13 + float(k) * 9.0)) * step(-6.0, i.y) * step(i.y, 5.0); c = mix(c, uGlow * 0.85, g * smoothstep(0.17, 0.11, length(f * vec2(0.75, 2.2))) * 0.6); } }
      #endif
        gl_FragColor = vec4(damp(c, max(uWake, 0.0)), 1.0); ${TAIL} }` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), m); o.frustumCulled = false; o.renderOrder = 100; o.name = 'sky'; return o;
}
/** Falling snow, near and far, always round the picture. `slant`: how the wind takes it, `fall`: how fast it comes down; both in units a second. */
export function snowfall(n: number, slant: number, fall: number, size = 1) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n; g.setAttribute('aR', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * 4 }, (_, i) => { const s = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s); }), 4));
  const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, uV: { value: new THREE.Vector3(slant, fall, size) } }, vertexShader: `attribute vec4 aR; varying vec2 vU; varying float vA; uniform float uTime; uniform vec3 uV; ${LIFE_GLSL} void main(){ vU = position.xy; float z = -16.0 + 21.0 * aR.z, sp = 0.7 + 0.6 * aR.w; vec3 q = vec3(aR.x * 52.0 + uTime * uV.x * sp + 0.5 * sin(uTime * (0.7 + aR.w) + aR.x * 60.0), aR.y * 30.0 - uTime * uV.y * sp, z); q.x = mod(q.x - cameraPosition.x, 52.0) - 26.0 + cameraPosition.x; q.y = mod(q.y - cameraPosition.y, 30.0) - 15.0 + cameraPosition.y; float near1 = smoothstep(1.2, 3.0, z); vA = (0.55 + 0.45 * lifeAt(q.xy)) * mix(1.0, 0.45, near1) * step(0.15, abs(z) - 1.1 * step(-1.2, z) * 0.0); vec4 mv = viewMatrix * vec4(q, 1.0); mv.xy += position.xy * (0.035 + 0.06 * aR.w * aR.w + near1 * 0.09) * uV.z; gl_Position = projectionMatrix * mv; }`, fragmentShader: `varying vec2 vU; varying float vA; void main(){ float r = dot(vU, vU); if (r > 1.0) discard; gl_FragColor = vec4(vec3(0.93, 0.97, 1.0), (1.0 - r) * vA * 0.85); ${TAIL} }` })); o.frustumCulled = false; o.renderOrder = 8; o.name = 'snowfall'; return o;
}
/** Water that pulls sideways: streaks in it, going the way it goes. */
export function currentMesh(x: number, y: number, w: number, h: number, v: number) {
  const n = 26, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n; g.setAttribute('aR', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * 4 }, (_, i) => { const s = Math.sin(i * 7.13 + 1.7) * 43758.5453; return s - Math.floor(s); }), 4));
  const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, uB: { value: new THREE.Vector4(x, y, w, h) }, uV: { value: v } }, vertexShader: `attribute vec4 aR; varying vec2 vU; varying float vA; uniform float uTime, uV; uniform vec4 uB; void main(){ vU = position.xy; float u = fract(aR.x + uTime * uV * (0.8 + 0.5 * aR.w) / uB.z), l = 1.6 + 2.6 * aR.z; vA = sin(u * 3.1416); vec3 p = vec3(uB.x + u * uB.z + position.x * l, uB.y + (0.08 + 0.84 * aR.y) * uB.w + 0.18 * sin(uTime * 1.4 + aR.y * 30.0 + position.x * 2.0) + position.y * 0.07, -1.4 + 2.4 * aR.w); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`, fragmentShader: `varying vec2 vU; varying float vA; void main(){ gl_FragColor = vec4(0.8, 0.96, 1.0, vA * 0.5 * smoothstep(0.5, 0.1, abs(vU.x)) * smoothstep(0.5, 0.15, abs(vU.y))); }` })); o.frustumCulled = false; o.renderOrder = 7; return o;
}
