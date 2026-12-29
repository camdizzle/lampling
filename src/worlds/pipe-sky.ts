/** The air of World 7: early evening after rain, coral low down and turquoise above, and on the horizon the organ itself, rank behind rank. Inside, more pipes, and thin light between them; below, roots of brass; under water, one long note. */
import * as THREE from 'three';
import { U } from '../art';
import { AIR, DAMP } from './tall-sky';

const TAIL = `\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n`;
/** open: on the island; high: up among the pipe tops; hall: inside the case; cave: under the organ; sea: in a flooded pipe; storm: beside the bellows ship. */
export type PipeMode = 'open' | 'high' | 'hall' | 'cave' | 'sea' | 'storm';
export interface PipeSky { low: number; mid: number; top: number; glow: number; far: number; /** the metal of the pipes in the distance */ pipe: number; mode: PipeMode }
export function pipeSky(l: PipeSky) {
  const N: Record<PipeMode, number> = { open: 0, high: 1, hall: 2, cave: 3, sea: 4, storm: 5 }, col = (c: number) => ({ value: new THREE.Color(c) });
  const m = new THREE.ShaderMaterial({ depthWrite: false, side: THREE.BackSide, fog: false, defines: { MODE: N[l.mode] }, uniforms: { uTime: U.uTime, uWake: AIR.wake, uLow: col(l.low), uMid: col(l.mid), uTop: col(l.top), uGlow: col(l.glow), uFar: col(l.far), uPipe: col(l.pipe) },
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; gl_Position.z *= 0.999999; }`,
    fragmentShader: /* glsl */ `varying vec3 vD; uniform float uTime, uWake; uniform vec3 uLow, uMid, uTop, uGlow, uFar, uPipe; ${DAMP}
      float h(float n){ return fract(sin(n * 91.345) * 47453.5453); } float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p){ return vn(p) * 0.55 + vn(p * 2.1 + 3.0) * 0.28 + vn(p * 4.3 + 7.0) * 0.17; }
      // One rank of organ pipes: each a cylinder with a mouth, the tops in a slow wave. Gives the shade across it, and whether it is there.
      vec2 rank(float x, float y, float k, float H, float wave){ float i = floor(x), u = fract(x) - 0.5, q = h(i * 1.7 + k), top = H + wave * (0.5 + 0.5 * sin(i * 0.61 + k * 2.0)) + 0.1 * H * q, in1 = smoothstep(0.47, 0.44, abs(u)) * smoothstep(0.004, -0.004, y - top); float sh = 0.42 + 0.58 * pow(max(0.0, cos((u + 0.16) * 2.7)), 2.0); float my = y - (top * 0.28 - 0.02); sh *= 1.0 - 0.75 * smoothstep(0.012, 0.004, abs(my)) * step(abs(u), 0.24); sh *= 1.0 - 0.35 * smoothstep(0.03, 0.0, abs(my - 0.024)) * step(abs(u), 0.24); sh += 0.35 * smoothstep(0.012, 0.0, abs(y - top + 0.012)); return vec2(sh, in1); }
      float puff(float x, float k){ float i = floor(x), u = 2.0 * fract(x) - 1.0; return sqrt(max(0.0, 1.0 - u * u)) * (0.45 + 0.55 * h(i * 1.9 + k)); }
      void main(){ vec3 d = normalize(vD); float fl = max(0.05, length(d.xz)), az = atan(d.x, -d.z), e = d.y / fl, cx = cameraPosition.x, cy = cameraPosition.y;
        vec3 c = mix(uLow, uMid, smoothstep(-0.1, 0.16, e)); c = mix(c, uTop, smoothstep(0.1, 0.52, e));
      #if MODE == 0 || MODE == 1 || MODE == 5
        c += uGlow * 0.6 * exp(-abs(e - 0.01) * 8.0) * (0.45 + 0.55 * exp(-(az + 0.3) * (az + 0.3) * 2.6));
        // Rain clouds that have finished, lit from below; and what is left of a rainbow.
        #if MODE == 5
        float run = uTime * 0.03;
        #else
        float run = uTime * 0.0035;
        #endif
        { float x = az * 2.1 + cx * 0.0008 + run, n = fbm(vec2(x * 1.6, e * 7.0 + 3.0)), a = smoothstep(0.5, 0.72, n) * smoothstep(0.08, 0.24, e) * 0.85; vec3 q = mix(uGlow * 1.05, uTop * 0.75 + 0.18, smoothstep(0.52, 0.86, fbm(vec2(x * 1.6, e * 7.0 + 2.55)))); c = mix(c, q, a); }
        { float r = length(vec2(az - 0.42, (e + 0.16) * 1.0)); float u = (r - 0.44) / 0.05; vec3 b = 0.5 + 0.5 * cos(6.283 * (u * 0.8 + vec3(0.02, 0.36, 0.68))); c += b * smoothstep(0.0, 0.25, u) * smoothstep(1.0, 0.75, u) * 0.17 * (0.4 + 0.6 * uWake) * smoothstep(-0.02, 0.1, e); }
        // First stars.
        { vec2 p = vec2(az * 40.0 + cx * 0.01, e * 40.0), i = floor(p), f = fract(p) - 0.5; float q = h2(i); c += vec3(1.0, 0.95, 0.9) * step(0.93, q) * smoothstep(0.1 * q, 0.0, length(f)) * (0.5 + 0.5 * sin(uTime * (0.6 + q) + q * 90.0)) * smoothstep(0.26, 0.5, e); }
        // The organ on the horizon, three ranks of it, each nearer one lower.
        for (int k = 0; k < 4; k++) { float f = float(k), x = (az + cx * (0.0011 + 0.0011 * f)) * (15.0 - 2.2 * f) + f * 7.7, base = -cy * (0.0012 + 0.0011 * f)
          #if MODE == 1
          - 0.2
          #elif MODE == 5
          - 0.26
          #endif
          ; float big = 0.5 + 0.5 * sin((az + cx * (0.0011 + 0.0011 * f)) * (2.3 + f) + f * 2.1); vec2 r = rank(x, e - base, f * 5.0, 0.24 - 0.055 * f, 0.16 * big * (1.0 - 0.2 * f)); vec3 q = mix(uFar, uPipe, 0.22 + 0.2 * f) * r.x * (0.72 + 0.12 * f) + uGlow * 0.16 * r.x; q = mix(q, uFar, 0.45 * smoothstep(0.1, -0.06, e - base)); c = mix(c, q, r.y * 0.96); }
        #if MODE == 0
        // The ground in front of it, dark crimson, and the sea in between.
        for (int k = 0; k < 2; k++) { float f = float(k), x = az * (3.0 + f) + cx * (0.004 + 0.003 * f) + f * 4.0, H = -0.02 - 0.06 * f + 0.028 * sin(x * 1.3 + f) + 0.018 * sin(x * 3.1) - cy * (0.004 + 0.002 * f); vec3 q = mix(uFar, vec3(0.42, 0.12, 0.26), 0.45 + 0.2 * f) * (0.85 + 0.3 * vn(vec2(x * 9.0, e * 60.0))); q += uGlow * 0.18 * smoothstep(0.014, 0.0, H - e); c = mix(c, q, smoothstep(0.002, -0.002, e - H)); }
        #else
        // Clouds underneath.
        for (int k = 0; k < 4; k++) { float f = float(k), x = (az + cx * (0.0008 + 0.0009 * f) + run * (0.6 + 0.4 * f)) * (3.4 + 0.5 * f) + f * 5.7, H = 0.02 - 0.1 * f + 0.2 * (vn(vec2(x * 0.8, f * 3.0)) - 0.5) + max(max(puff(x * 1.7, f), puff(x * 1.7 + 0.5, f + 4.0)) * 0.1, puff(x * 4.3, f + 9.0) * 0.045 + 0.035) - cy * (0.0008 + 0.0009 * f), y = H - e; vec3 q = mix(mix(uGlow, vec3(1.0, 0.9, 0.86), 0.35), uFar, smoothstep(0.02, 0.2, y * 0.75 + 0.2 * (fbm(vec2(x * 1.7, e * 9.0 + f * 5.0)) - 0.25))); q *= 0.95 - 0.07 * f; c = mix(c, q, smoothstep(-0.004, 0.012, y) * 0.94); }
        #endif
      #elif MODE == 2
        // Inside the case: ranks behind ranks, and light through the gaps between them.
        { float x = az * 24.0 + cx * 0.055, y = e * 24.0 + cy * 0.055; c = mix(uLow * 0.5, uMid * 0.55, smoothstep(-9.0, 14.0, y));
          for (int k = 0; k < 3; k++) { float f = float(k), X = (x + cx * 0.02 * f) / (1.15 + 0.55 * f) + f * 3.3, i = floor(X), u = fract(X) - 0.5, q = h(i * 1.3 + f * 11.0), R = 0.47, foot = -7.0 + 3.0 * f - 2.0 * q; float in1 = smoothstep(R, R - 0.035, abs(u)), sh = 0.24 + 0.76 * pow(max(0.0, cos((u + 0.15) * 2.8)), 3.0); float my = mod(y - foot + 40.0, 21.0) - 5.0; float lip = smoothstep(0.75, 0.6, abs(my)) * step(abs(u), 0.27 - 0.05 * my); sh *= 1.0 - 0.8 * lip; sh += 0.3 * smoothstep(0.16, 0.0, abs(my - 0.8)) * step(abs(u), 0.27); vec3 p = mix(uLow, mix(uMid, uPipe, 0.35 + 0.5 * q), 0.3 + 0.24 * f) * sh; float seam = smoothstep(0.1, 0.03, abs(mod(y + q * 9.0, 8.0) - 4.0)); p += uPipe * seam * 0.12 * sh; c = mix(c, p * (0.55 + 0.2 * f), in1); c += uGlow * 0.55 * (1.0 - in1) * smoothstep(0.5, 0.49, abs(u)) * step(0.72, h(i * 3.7 + f)) * (0.35 + 0.65 * uWake) * (0.3 + 0.7 * smoothstep(-8.0, 6.0, y)); }
          c += uGlow * 0.16 * exp(-abs(y - 1.0) * 0.14) * (0.4 + 0.6 * uWake); }
      #elif MODE == 3
        { float x = az * 20.0 + cx * 0.06, y = e * 20.0 + cy * 0.05, n = fbm(vec2(x * 0.3, y * 0.42)); c = mix(uLow, uMid, 0.5 + 0.5 * sin(y * 0.6 + 4.0 * n)); c *= 0.7 + 0.5 * vn(vec2(x * 1.7, y * 2.6));
          // Brass roots that run through the earth, some of them with a light inside.
          for (int k = 0; k < 3; k++) { float f = float(k), w = 0.42 - 0.07 * f, u = y - (f * 5.0 - 4.0) - 3.2 * sin(x * 0.17 + f * 2.0) - 1.4 * sin(x * 0.41 + f * 5.0), s = abs(u) / w; c *= 1.0 - 0.45 * smoothstep(2.4, 1.0, s); float in1 = smoothstep(1.0, 0.9, s); vec3 p = mix(uFar, uPipe, 0.5 + 0.3 * sin(f * 3.0)) * (0.35 + 0.75 * pow(max(0.0, cos((u / w + 0.35) * 1.3)), 2.0)); float ring = smoothstep(0.24, 0.12, abs(mod(x + f * 3.0, 6.0) - 3.0)); p += uPipe * ring * 0.25; float run = mod(x * 0.6 - uTime * (0.8 + 0.3 * f) + f * 9.0, 26.0); p += uGlow * exp(-run * 0.9) * 1.3 * uWake; c = mix(c, p, in1); } }
      #elif MODE == 4
        { float x = az * 20.0 + cx * 0.05, y = e * 20.0 + cy * 0.05; c = mix(uLow, uMid, smoothstep(-0.3, 0.34, e)); c = mix(c, uTop, smoothstep(0.22, 0.6, e));
          // The inside of an enormous pipe: long seams, rings, and light that wanders over them.
          float ring = mod(x + 4.0, 13.0) - 6.5; c *= 1.0 - 0.4 * smoothstep(0.9, 0.3, abs(ring)); c += uPipe * 0.22 * smoothstep(0.34, 0.1, abs(ring - 0.42)); float seam = smoothstep(0.12, 0.0, abs(mod(y, 6.0) - 3.0)); c += uPipe * seam * 0.08; c = mix(c, c * mix(vec3(1.0), uPipe * 1.8, 0.5), 0.5 * smoothstep(0.55, 0.8, fbm(vec2(x * 0.3, y * 0.24))));
          vec2 p = vec2(x * 0.55, y * 0.75); float w = 1.0 - abs(2.0 * vn(p + 0.3 * vec2(sin(uTime * 0.4 + p.y), uTime * 0.25)) - 1.0); w *= 1.0 - abs(2.0 * vn(p * 1.7 - uTime * 0.12) - 1.0); c += uGlow * pow(w, 5.0) * 0.55 * (0.35 + 0.65 * uWake); float ray = vn(vec2(x * 0.5 + y * 0.28, uTime * 0.12)); c += uGlow * 0.24 * smoothstep(0.5, 0.95, ray) * smoothstep(-0.25, 0.5, e); }
      #endif
        // Even asleep each place keeps something of its own colour.
        gl_FragColor = vec4(damp(max(c, vec3(0.0)), max(uWake, 0.34)), 1.0); ${TAIL} }`,
  });
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), m); o.frustumCulled = false; o.renderOrder = 100; o.name = 'sky'; return o;
}
/** What is left of the rain: a few drops that fall from the pipes, and motes of brass dust. */
export function drizzle(n: number, tint: number, up = 0) {
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); const s = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) s[i] = Math.random(); g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, uniforms: { uTime: U.uTime, uC: { value: new THREE.Color(tint) }, uUp: { value: up } },
    vertexShader: `attribute vec4 aSeed; uniform float uTime, uUp; varying vec2 vP; varying float vA; void main(){ vP = position.xy; float v = 0.12 + 0.3 * aSeed.w; vec3 w = vec3((aSeed.x - 0.5) * 34.0, (fract(aSeed.y + uTime * (uUp > 0.5 ? 0.02 : -0.012) * (0.5 + aSeed.w)) - 0.5) * 20.0, -7.0 * aSeed.z + 1.4); w.x += 0.7 * sin(uTime * v + aSeed.x * 40.0); vec3 o = vec3(floor(cameraPosition.x / 34.0 - w.x / 34.0 + 0.5) * 34.0, floor(cameraPosition.y / 20.0 - w.y / 20.0 + 0.5) * 20.0, 0.0); vA = 0.3 + 0.7 * pow(0.5 + 0.5 * sin(uTime * (0.7 + aSeed.w) + aSeed.z * 60.0), 3.0); vec4 p = viewMatrix * vec4(w + o, 1.0); p.xy += position.xy * (0.05 + 0.09 * aSeed.w * aSeed.w); gl_Position = projectionMatrix * p; }`,
    fragmentShader: `uniform vec3 uC; varying vec2 vP; varying float vA; void main(){ float r = length(vP) * 2.0; gl_FragColor = vec4(uC * vA * smoothstep(1.0, 0.0, r) * 0.7, 1.0); ${TAIL} }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
}
