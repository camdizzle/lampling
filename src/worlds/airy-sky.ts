/** The air of World 5: a late afternoon, lines of washing as far as one can see, and clouds that are washing too. */
import * as THREE from 'three';
import { LIFE_GLSL, U } from '../art';
import { AIR, DAMP } from './tall-sky';

const TAIL = `\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n`;
/** field: on the ground; clouds: over the first clouds; room: a brick house with round windows; boil: the copper's inside; flat: where she has been already. */
export type AiryMode = 'field' | 'clouds' | 'room' | 'boil' | 'flat';
export interface AirySky { low: number; mid: number; top: number; sun: number; cloth: number; mode: AiryMode; /** what the far clouds are, so that no two places have the same ones: heaps (0), folded sheets (1), balls of wool (2), long and blown flat (3), a sea of them deep below (4) */ form?: number }
export function airySky(l: AirySky) {
  const N: Record<AiryMode, number> = { field: 0, clouds: 1, room: 2, boil: 3, flat: 4 }, col = (c: number) => ({ value: new THREE.Color(c) });
  const m = new THREE.ShaderMaterial({ depthWrite: false, side: THREE.BackSide, fog: false, defines: { MODE: N[l.mode], FORM: l.form ?? 0 }, uniforms: { uTime: U.uTime, uWake: AIR.wake, uLow: col(l.low), uMid: col(l.mid), uTop: col(l.top), uSun: col(l.sun), uCloth: col(l.cloth) },
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; gl_Position.z *= 0.999999; }`,
    fragmentShader: /* glsl */ `varying vec3 vD; uniform float uTime, uWake; uniform vec3 uLow, uMid, uTop, uSun, uCloth; ${DAMP}
      float h(float n){ return fract(sin(n * 91.345) * 47453.5453); } float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
      // A bank of folded cloth, round at the top: height of it at x, and how far below its edge y is.
      vec3 bank(float x, float y, float k, float lo, float hi, float r){ float best = -9.0, id = 0.0, c = floor(x); for (int j = -1; j <= 1; j++) { float i = c + float(j), q = h(i * 1.3 + k * 7.0), cy = mix(lo, hi, q), R = r * (0.75 + 0.6 * h(i * 2.1 + k)), d = R - length(vec2(x - i - 0.5 - (h(i + k * 3.0) - 0.5) * 0.5, (y - cy) * (y > cy ? 1.0 : 0.25))); if (d > best) { best = d; id = q; } } return vec3(best, id, 0.0); }
      vec3 billow(vec3 c, float az, float e, float k, float S, float lo, float hi, float a, vec3 light, vec3 dark){ vec3 b = bank(az * S, e * S, k, lo * S, hi * S, 0.72); float in1 = smoothstep(0.0, 0.03 + 0.02 * k, b.x); vec3 q = mix(light, dark, smoothstep(0.0, 1.0, b.x + 0.35 * vn(vec2(az * S * 3.0, e * S * 3.0)))); q *= 0.96 + 0.035 * sin(b.x * 34.0 + b.y * 20.0); q = mix(q, light * 1.08, smoothstep(0.1, 0.02, b.x) * 0.8);
        float st = smoothstep(0.03, 0.015, abs(b.x - 0.13)) * step(0.5, fract((az * S + e * S * 0.7) * 6.0)); q = mix(q, uTop * 0.75, st * 0.55); return mix(c, q, in1 * a); }
      vec3 dye(float s){ return s < 0.4 ? uCloth : s < 0.6 ? vec3(0.86, 0.36, 0.26) : s < 0.8 ? vec3(0.32, 0.5, 0.76) : vec3(0.95, 0.74, 0.32); }
      // Sheets, folded and piled up, one pile beside the other.
      vec3 piles(vec3 c, float az, float e, float k, float S, float lo, float hi, vec3 light, vec3 dark){ float x = az * S, y = e * S, i = floor(x), top = mix(lo, hi, h(i * 1.3 + k * 7.0)) * S + 0.55, t = (top - y) / 0.17, row = floor(t), f = fract(t), id = h(row * 3.7 + i * 1.9 + k), w = 0.46 - 0.05 * id - 0.04 * pow(abs(2.0 * f - 1.0), 5.0), dx = x - i - 0.5 + 0.03 * (h(row + i * 5.0) - 0.5), a = step(0.0, t) * smoothstep(w, w - 0.012, abs(dx));
        vec3 q = mix(light, dark, clamp(0.12 + 0.5 * f + 0.05 * row, 0.0, 1.0)); q = mix(q, q * dye(id) * 1.15, 0.5); q *= 1.0 - 0.3 * smoothstep(0.1, 0.0, min(f, 1.0 - f)) - 0.12 * smoothstep(0.06, 0.0, abs(f - 0.5)); return mix(c, q, a * 0.94); }
      // Balls of wool as big as hills, wound three ways.
      vec3 wool(vec3 c, float az, float e, float S, float lo, float hi, vec3 dark){ float x = az * S, i = floor(x), q = h(i * 1.7 + 3.0), R = 0.36 + 0.12 * h(i * 2.3); vec2 p = vec2(x - i - 0.5, e * S - mix(lo, hi, q) * S); float l = length(p) / R; if (l > 1.0) return c; float z = sqrt(1.0 - l * l), t = floor(q * 3.0) * 1.05 + (vn(p * 5.0 + i) > 0.5 ? 1.2 : 0.0); vec2 g = p / R / (0.55 + 0.45 * z); float th = 0.5 + 0.5 * sin((g.x * cos(t) + g.y * sin(t)) * 26.0); vec3 a = mix(mix(uCloth, uMid, 0.3), dye(0.42 + 0.58 * h(i * 4.1)), 0.62); a = mix(dark * 0.8, a, 0.35 + 0.65 * smoothstep(-0.9, 0.7, p.y / R + 0.4 * z)) * (0.78 + 0.26 * th); return mix(c, a, smoothstep(1.0, 0.97, l) * 0.92); }
      // A line of washing: posts, a rope that sags, and what hangs on it.
      vec4 washing(float az, float e, float k, float S, float y0){ float x = az * S + k * 5.3, y = e * S - y0, span = 7.0, u = fract(x / span), n = floor(x / span), sag = 0.55 * (1.0 - pow(2.0 * u - 1.0, 2.0)); vec4 o = vec4(0.0); float rope = -sag; if (abs(y - rope) < 0.035) o = vec4(uLow * 0.45, 0.8);
        float c = floor(x / 0.95), q = h(c * 1.7 + k * 9.0), w = 0.3 + 0.16 * h(c * 3.1 + k), L = 0.9 + 1.5 * h(c * 2.3 + k * 3.0), v = (rope - y) / L, sw = 0.12 * v * sin(uTime * 1.1 + c * 1.9 + k), px = (fract(x / 0.95) - 0.5) * 0.95 - sw, edge = w * (q < 0.25 ? 0.75 + 0.5 * v : 1.0); if (q > 0.22 && v > 0.0 && v < 1.0 + 0.05 * sin(px * 14.0 + c) && abs(px) < edge) { float s = h(c * 5.3 + k); vec3 a = s < 0.45 ? uCloth : s < 0.65 ? mix(uCloth, vec3(0.86, 0.32, 0.22), 0.72) : s < 0.85 ? mix(uCloth, vec3(0.25, 0.46, 0.72), 0.7) : mix(uCloth, vec3(0.95, 0.74, 0.28), 0.75); if (s > 0.55) a = mix(a, uCloth, step(0.5, fract((s > 0.75 ? px : v * L) * 4.0)) * 0.8); a *= 0.8 + 0.2 * cos(px * 22.0 + v * 3.0); a += uSun * 0.16 * (1.0 - v); o = vec4(a, 0.95); }
        if (abs(u - 0.0) * span < 0.07 && y < 0.12) o = vec4(uLow * 0.4, 0.9); return o; }
      void main(){ vec3 d = normalize(vD); float fl = max(0.05, length(d.xz)), az = atan(d.x, -d.z), e = d.y / fl, cx = cameraPosition.x, cy = cameraPosition.y; vec2 s = vec2(az + 0.3, e - 0.09);
        vec3 c = mix(uLow, uMid, smoothstep(-0.2, 0.1, e)); c = mix(c, uTop, smoothstep(0.05, 0.5, e)); float sun = exp(-dot(s, s) * 7.0);
      #if MODE == 0 || MODE == 1 || MODE == 4
        c += uSun * (sun * 0.34 + exp(-dot(s, s) * 45.0) * 0.5); c = mix(c, vec3(1.5, 1.42, 1.15), smoothstep(0.052, 0.046, length(s)) * 0.9);
        // High up: thin cloth, blown long.
        { float n = vn(vec2(az * 3.0 + cx * 0.002 + uTime * 0.008, e * 16.0 - az * 2.0)) * 0.6 + 0.4 * vn(vec2(az * 9.0 + uTime * 0.015, e * 40.0)); c = mix(c, uCloth, smoothstep(0.5, 0.85, n) * 0.5 * smoothstep(0.05, 0.3, e)); }
      #endif
      #if MODE == 0
        c = billow(c, az + cx * 0.0006 + uTime * 0.0012, e + cy * 0.0006, 1.0, 3.2, 0.1, 0.26, 0.85, uCloth, mix(uMid, uTop, 0.35)); c = billow(c, az + cx * 0.001 + uTime * 0.002, e + cy * 0.0009, 2.0, 4.6, 0.02, 0.12, 0.9, uCloth * 0.98, mix(uMid, uLow, 0.4));
        for (int k = 0; k < 3; k++) { float f = float(k), x = az * (3.0 + f) + cx * (0.004 + 0.004 * f) + f * 7.0, H = -0.02 - 0.05 * f + 0.05 * sin(x * 1.3) + 0.03 * sin(x * 2.9 + f) - cy * (0.002 + 0.001 * f), a = smoothstep(0.004, -0.004, e - H); vec3 g = mix(vec3(0.62, 0.68, 0.30), vec3(0.33, 0.48, 0.22), f / 2.0); g = mix(g, uMid, 0.5 - 0.2 * f); g *= 0.9 + 0.16 * sin((x * 9.0 + e * 60.0) * 1.4) * 0.5; g += uSun * 0.25 * sun; if (k < 2) { vec4 w = washing(az + cx * (0.0014 + 0.0012 * f), e - H, f, 26.0 - 8.0 * f, 2.3); c = mix(c, w.rgb, w.a * 0.9); } c = mix(c, g, a); }
      #elif MODE == 1 || MODE == 4
        #if MODE == 1
        for (int k = 0; k < 5; k++) { float f = float(k), S = 6.5 - f * 0.9, y = e + cy * (0.0008 + 0.0009 * f) + 0.02; if (k == 1 || k == 3) { vec4 w = washing(az + cx * (0.0008 + 0.0008 * f), y + 0.03 * f, f, 30.0 - 5.0 * f, 2.6 - 0.3 * f); c = mix(c, w.rgb, w.a * 0.85); } float A = az + cx * (0.0007 + 0.0009 * f) + uTime * 0.0015 * (f + 1.0) + f * 1.7, lo = -0.14 - 0.06 * f, hi = 0.09 - 0.075 * f; vec3 lit = mix(uCloth, uMid, 0.32 - 0.07 * f), dim = mix(uTop, uMid, 0.2) * vec3(1.05, 0.95, 1.05) * (0.86 + 0.04 * f);
          #if FORM == 1
          if (k == 0 || k == 2) c = piles(c, A - uTime * 0.0015 * (f + 1.0), y, f + 1.0, S * 1.15, lo, hi + 0.05, lit, dim); else c = billow(c, A, y, f + 1.0, S, lo - 0.03, hi - 0.03, 0.94, lit, dim);
          #elif FORM == 2
          if (k == 0 || k == 2) c = wool(c, A - uTime * 0.0015 * (f + 1.0), y, S * (k == 0 ? 1.0 : 0.8), lo + 0.13, hi + 0.06, dim); c = billow(c, A, y, f + 1.0, S, lo - 0.06, hi - 0.1, 0.94, lit, dim);
          #elif FORM == 3
          c = billow(c, A * 0.36, y, f + 1.0, S * 1.5, lo + 0.02, hi - 0.03, 0.9, lit, dim);
          #elif FORM == 4
          c = billow(c, A * 0.62, y + 0.12, f + 1.0, S * 1.25, lo, hi, 0.94, lit, dim);
          #else
          c = billow(c, A, y, f + 1.0, S, lo, hi, 0.94, lit, dim);
          #endif
        }
        #else
        // Pressed smooth: bands, with a crease here and there.
        for (int k = 0; k < 5; k++) { float f = float(k), H = 0.05 - 0.075 * f - cy * (0.001 + 0.001 * f), a = smoothstep(0.003, -0.003, e - H); vec3 q = mix(mix(uCloth, uMid, 0.4), mix(uTop, uLow, 0.5) * 0.9, f / 5.0); float x = az * (5.0 - 0.6 * f) + cx * (0.002 + 0.003 * f); q *= 1.0 - 0.1 * smoothstep(0.03, 0.0, abs(fract(x + f * 0.37) - 0.5)); q = mix(q, uCloth * 1.05, smoothstep(0.012, 0.0, abs(e - H + 0.006)) * 0.8); c = mix(c, q, a); }
        for (int k = 0; k < 2; k++) { float f = float(k); c = billow(c, az + 0.9 - f * 0.4 + cx * 0.0012, e + cy * 0.0009 - 0.02, f + 3.0, 5.0, -0.05, 0.08, 0.9 * smoothstep(0.05, 0.35, az - 0.1 + cx * 0.0004), uCloth, mix(uTop, uMid, 0.5)); }
        #endif
      #else
        { float x = az * 24.0 + cx * 0.06, y = e * 24.0 + cy * 0.06, row = floor(y / 0.8), bx = x / 1.9 + 0.5 * mod(row, 2.0); vec2 g = vec2(fract(bx), fract(y / 0.8)); float id = h2(vec2(floor(bx), row)); vec3 b = mix(uLow, uMid, 0.25 + 0.6 * id) * (0.8 + 0.3 * vn(vec2(x * 2.0, y * 3.0))); float gap = smoothstep(0.03, 0.06, min(g.x, 1.0 - g.x)) * smoothstep(0.06, 0.13, min(g.y, 1.0 - g.y)); c = mix(mix(uLow * 0.55, b, 0.35), b, gap); c *= 0.62 + 0.5 * smoothstep(-0.4, 0.4, e);
          // Round windows with the afternoon in them.
          vec2 q = vec2(mod(x + 9.0, 21.0) - 10.5, mod(y + 5.0, 15.0) - 7.5); float R = length(q), cross1 = smoothstep(0.16, 0.1, min(abs(q.x), abs(q.y))); vec3 out1 = mix(uSun * 1.1, uTop, smoothstep(-2.5, 3.0, q.y)); out1 = mix(out1, uCloth, smoothstep(0.45, 0.7, vn(q * 0.8 + vec2(uTime * 0.05 + floor((x + 9.0) / 21.0) * 7.0, 0.0))) * 0.8); c = mix(c, uLow * 0.45, smoothstep(3.35, 3.2, R)); c = mix(c, mix(out1, uLow * 0.5, cross1), smoothstep(2.75, 2.65, R)); c += uSun * 0.3 * exp(-max(0.0, R - 2.7) * 0.4) * step(2.7, R) * (0.5 + 0.5 * uWake); }
        #if MODE == 3
        { float n = vn(vec2(az * 5.0 + cx * 0.01, e * 5.0 - uTime * 0.25)) * 0.6 + 0.4 * vn(vec2(az * 13.0, e * 12.0 - uTime * 0.5)); c = mix(c, vec3(1.0, 0.93, 0.84), smoothstep(0.42, 0.95, n) * 0.6); c += vec3(1.0, 0.36, 0.08) * exp(-max(0.0, e + 0.32 + cy * 0.003) * 9.0) * (0.55 + 0.1 * sin(uTime * 5.0) * vn(vec2(uTime * 3.0, 1.0))); }
        #endif
      #endif
      #if MODE == 1 || MODE == 4
        c = max(mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, 1.45), 0.0) * 0.72;
      #elif MODE == 0
        c = max(mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, 1.35), 0.0) * 0.82;
      #endif
        gl_FragColor = vec4(damp(c, max(uWake, 0.0)), 1.0); ${TAIL} }` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), m); o.frustumCulled = false; o.renderOrder = 100; o.name = 'sky'; return o;
}
const quad = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
/** Rising warm air: a column that one can see, with lint going up in it. */
export function draughtMesh(x: number, y: number, w: number, h: number) {
  const g = quad(); g.instanceCount = 3; g.setAttribute('aK', new THREE.InstancedBufferAttribute(new Float32Array([0, 1, 2]), 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...U, uB: { value: new THREE.Vector4(x + w / 2, y, w, h) } },
    vertexShader: `attribute float aK; varying vec2 vU; varying float vK; uniform vec4 uB; void main(){ vK = aK; vU = vec2(position.x + 0.5, position.y); gl_Position = projectionMatrix * viewMatrix * vec4(uB.x + position.x * uB.z * (1.12 - 0.1 * aK), uB.y + position.y * uB.w, (aK - 1.0) * 0.9, 1.0); }`,
    fragmentShader: `varying vec2 vU; varying float vK; uniform float uTime; uniform vec4 uB; float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
      void main(){ float x = vU.x * uB.z, y = vU.y * uB.w, t = uTime * (5.0 + vK); float n = vn(vec2(x * 3.0 + 0.4 * sin(y * 0.7 - t * 0.4) + vK * 9.0, (y - t) * 0.42)); float a = smoothstep(0.42, 0.9, n) * 0.36; vec2 p = vec2(x * 2.2 + 0.5 * sin(y * 0.6 + vK * 2.0), (y - t * 1.1) * 0.9), i = floor(p), f = fract(p) - 0.5; float q = h2(i + vK * 7.0); a += step(0.8, q) * smoothstep(0.16, 0.05, length(f * vec2(1.0, 0.7))) * 0.8; a *= smoothstep(0.0, 0.12, vU.x) * smoothstep(1.0, 0.88, vU.x) * smoothstep(0.0, 0.1, vU.y) * smoothstep(1.0, 0.75, vU.y); gl_FragColor = vec4(1.0, 0.95, 0.84, a); ${TAIL} }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 7; return o;
}
/** Bubbles that drift behind everything, each with a rainbow round its edge. */
export function bubbles(list: number[][]) {
  const g = quad(); g.instanceCount = list.length; g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(list.flat()), 4));
  const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U }, vertexShader: `attribute vec4 aP; varying vec2 vU; varying float vK, vL; uniform float uTime; ${LIFE_GLSL} void main(){ vU = vec2(position.x * 2.0, position.y * 2.0 - 1.0); vK = aP.x; vec3 p = aP.xyz; p.y += mod(uTime * 0.35 + p.x * 3.7, 22.0) - 9.0; p.x += 0.5 * sin(uTime * 0.6 + aP.x); vL = lifeAt(p.xy); vec4 mv = viewMatrix * vec4(p, 1.0); mv.xy += vU * aP.w; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vU; varying float vK, vL; uniform float uTime; void main(){ float r = length(vU); if (r > 1.0) discard; float f = pow(r, 5.0), hi = smoothstep(0.2, 0.1, length(vU - vec2(-0.42, 0.5))) + 0.5 * smoothstep(0.1, 0.05, length(vU - vec2(0.45, -0.5))); vec3 c = 0.6 + 0.4 * cos(6.283 * (vec3(0.0, 0.33, 0.67) + r * 1.3 + vU.x * 0.35 + vK + uTime * 0.08)); c = mix(vec3(1.0), c, 0.55) + hi; gl_FragColor = vec4(c, clamp(0.07 + f * 0.7 * mix(0.5, 1.0, vL) + hi, 0.0, 1.0) * smoothstep(1.0, 0.97, r)); ${TAIL} }` })); o.frustumCulled = false; o.renderOrder = 5; o.name = 'bubbles'; return o;
}
