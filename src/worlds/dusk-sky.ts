/** The air of World 8: deep night, not black. Ink and violet above, a low band of ember at the horizon, soot clouds lit from under, and roofs, posts and windows that nobody has lit; where a flower wakes, a few of the near ones begin to glow. Also what lies under the footholds: embers, and the black water of the harbour. */
import * as THREE from 'three';
import { LIFE_GLSL, U } from '../art';
import { AIR } from './tall-sky';

const TAIL = `\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n`;
/** road: roofs and lamp posts on the horizon; harbour: cranes over black water; high: above the soot clouds; pit: under the road, where the hands come from; hall: inside the house; works: beside the great engine. */
export type DuskMode = 'road' | 'harbour' | 'high' | 'pit' | 'hall' | 'works';
export interface DuskSky { low: number; mid: number; top: number; ember: number; /** what stands far away */ far: number; mode: DuskMode; /** a house of two halves: above this height it is warm, below it cold */ half?: number }
/** A little of the colour goes where it sleeps, never the embers. */
export const DIM = /* glsl */ `vec3 dim(vec3 c, float w){ float l = dot(c, vec3(0.3, 0.59, 0.11)); return mix(mix(vec3(l), c, 0.78) * vec3(0.8, 0.84, 0.98), c * 1.08, w); }`;
export const NOISE = /* glsl */ `float h(float n){ return fract(sin(n * 91.345) * 47453.5453); } float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p){ return vn(p) * 0.55 + vn(p * 2.1 + 3.0) * 0.28 + vn(p * 4.3 + 7.0) * 0.17; }`;
export function duskSky(l: DuskSky) {
  const N: Record<DuskMode, number> = { road: 0, harbour: 1, high: 2, pit: 3, hall: 4, works: 5 }, col = (c: number) => ({ value: new THREE.Color(c) });
  const m = new THREE.ShaderMaterial({ depthWrite: false, side: THREE.BackSide, fog: false, defines: { MODE: N[l.mode], ...(l.half === undefined ? {} : { HALF: l.half.toFixed(1) }) }, uniforms: { uTime: U.uTime, uWake: AIR.wake, uLow: col(l.low), uMid: col(l.mid), uTop: col(l.top), uEmber: col(l.ember), uFar: col(l.far) },
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; gl_Position.z *= 0.999999; }`,
    fragmentShader: /* glsl */ `varying vec3 vD; uniform float uTime, uWake; uniform vec3 uLow, uMid, uTop, uEmber, uFar; ${DIM} ${NOISE}
      float bx(vec2 p, vec2 b, float s){ vec2 q = abs(p) - b; return smoothstep(s, -s, max(q.x, q.y)); }
      const vec3 LAMP = vec3(1.0, 0.62, 0.22);
      // A street of roofs: whether something is there, and whether it is a window.
      vec2 town(float x, float y, float k){ float i = floor(x), u = fract(x) - 0.5, q = h(i * 1.7 + k), w = 0.3 + 0.17 * h(i * 2.9 + k), H = 0.035 + 0.05 * q, a = step(abs(u), w) * smoothstep(0.003, -0.003, y - H - 0.055 * (0.6 + q) * max(0.0, 1.0 - abs(u) / w)); float cu = u - w * (h(i * 5.3 + k) - 0.5); a = max(a, step(abs(cu), 0.045) * smoothstep(0.003, -0.003, y - H - 0.075 - 0.03 * q)); a *= step(0.16, h(i * 7.1 + k)); vec2 g = vec2(u / w * 2.5, (y - H * 0.3) / 0.026), gi = floor(g), gf = fract(g) - 0.5; float win = bx(gf, vec2(0.2, 0.27), 0.05) * step(0.42, h2(gi + i * 3.0 + k)) * step(abs(u), w * 0.8) * step(y, H - 0.006) * step(0.0, y - H * 0.3 + 0.03); return vec2(a, win * a); }
      float puff(float x, float k){ float i = floor(x), u = 2.0 * fract(x) - 1.0; return sqrt(max(0.0, 1.0 - u * u)) * (0.45 + 0.55 * h(i * 1.9 + k)); }
      void main(){ vec3 d = normalize(vD); float fl = max(0.05, length(d.xz)), az = atan(d.x, -d.z), e = d.y / fl, cx = cameraPosition.x, cy = cameraPosition.y, lamps = 0.12 + 0.88 * uWake;
        vec3 c;
      #if MODE == 0 || MODE == 1 || MODE == 2 || MODE == 5
        float side = 0.55 + 0.45 * exp(-(az - 0.18) * (az - 0.18) * 3.2);
        c = mix(uLow, uMid, smoothstep(-0.02, 0.17, e)); c = mix(c, uTop, smoothstep(0.1, 0.46, e)); c += uEmber * 0.75 * exp(-abs(e - 0.015) * 15.0) * side;
        { vec2 p = vec2(az * 46.0 + cx * 0.01, e * 46.0), i = floor(p), f = fract(p) - 0.5; float q = h2(i); c += vec3(0.75, 0.84, 1.0) * step(0.93, q) * smoothstep(0.12 * q, 0.0, length(f)) * (0.55 + 0.45 * sin(uTime * (0.5 + q) + q * 90.0)) * smoothstep(0.14, 0.34, e); }
        // Soot clouds: heavy, slow, and red under the belly.
        #if MODE == 2
        float run = uTime * 0.05;
        #else
        float run = uTime * 0.006;
        #endif
        for (int k = 0; k < 2; k++) { float f = float(k), x = az * (1.7 + f) + cx * (0.0012 + 0.0012 * f) + run * (1.0 + f) + f * 9.0; vec2 p = vec2(x * 1.5, e * (6.0 - f) + f * 4.0); float n = fbm(p), lo = fbm(p - vec2(0.05, 0.34)), a = smoothstep(0.46, 0.66, n) * smoothstep(0.03, 0.2, e); vec3 q = mix(uTop * 0.62, uMid * 0.75, 0.25 + 0.2 * f); q += (uEmber * 0.5 + uLow * 0.45) * smoothstep(0.02, 0.2, n - lo) * smoothstep(0.5, 0.06, e); q += vec3(0.10, 0.13, 0.24) * smoothstep(0.02, 0.18, lo - n); c = mix(c, q, a * 0.92); }
      #endif
      #if MODE == 0 || MODE == 5
        for (int k = 0; k < 3; k++) { float f = float(k), par = (0.0013 + 0.0014 * f), base = -0.012 - 0.036 * f - cy * par * 0.9 + 0.018 * sin((az + cx * par) * (2.6 + f) + f * 2.0), y = e - base; vec3 q = mix(mix(uLow, uFar, 0.62), uFar, 0.3 + 0.35 * f) * (1.0 - 0.14 * f);
          #if MODE == 5
          // Chimneys that smoke over sheds.
          { float x = (az + cx * par) * (7.0 - f) + f * 3.3, i = floor(x), u = fract(x) - 0.5, T = 0.1 + 0.13 * h(i * 3.1 + f), w = 0.1 + 0.05 * (T - y) / T; float a = step(abs(u), w) * smoothstep(0.003, -0.003, y - T) * step(0.3, h(i * 1.3 + f)); float su = u - 0.35 * max(0.0, y - T) * 4.0 - 0.05 * sin(y * 40.0 - uTime * 0.6 + i), sm = smoothstep(0.12 + (y - T) * 1.6, 0.0, abs(su)) * smoothstep(0.0, 0.02, y - T) * smoothstep(0.3, 0.02, y - T) * step(0.3, h(i * 1.3 + f)) * (0.4 + 0.6 * vn(vec2(u * 9.0, y * 30.0 - uTime * 0.5))); c = mix(c, uTop * 0.75 + uEmber * 0.12, sm * 0.7); c = mix(c, q, a); c += uEmber * a * smoothstep(0.014, 0.0, abs(y - T + 0.01)) * 0.5; }
          #endif
          vec2 t = town((az + cx * par) * (11.0 - 2.4 * f) + f * 17.0, y, f * 5.0); c = mix(c, q, t.x); { float few = step(1.5, f) * step(0.8, h2(floor(vec2(((az + cx * par) * 6.2 + 34.0) * 6.0, y * 38.0)))) * uWake; c = mix(c, uTop * 0.7, t.y * 0.6); c = mix(c, LAMP * 0.5, t.y * few * 0.8); }
          c = mix(c, q, smoothstep(0.004, -0.004, y - 0.006)); c += uLow * 0.35 * smoothstep(0.01, 0.0, abs(y - 0.004)) * (1.0 - t.x);
          // The road that comes this way, a post every ten paces.
          { float x = (az + cx * par * 1.15) * (8.0 - 1.6 * f) + f * 2.7, i = floor(x), u = (fract(x) - 0.5) / (8.0 - 1.6 * f), T = 0.075 + 0.022 * f; float po = smoothstep(0.0022, 0.0008, abs(u)) * step(y, T) * step(-0.02, y), hd = smoothstep(0.0058, 0.0044, length(vec2(u, (y - T) * 0.8))); c = mix(c, q * 0.72, max(po, hd)); float on = uWake * step(1.5, f) * step(0.72, h(i + f)); c += LAMP * on * (hd * 0.5 + 0.14 * exp(-length(vec2(u, y - T)) * 70.0)); } }
      #elif MODE == 1
        { float hz = -0.03 - cy * 0.0012, y = e - hz; for (int k = 0; k < 2; k++) { float f = float(k), par = 0.0013 + 0.0012 * f, x = (az + cx * par) * (4.4 - f) + f * 3.0, i = floor(x), u = (fract(x) - 0.5) / (4.4 - f), q = h(i * 2.3 + f), yy = y + 0.012 * f; vec3 s = mix(mix(uLow, uFar, 0.66), uFar, 0.3 + 0.4 * f); float a = 0.0;
            // A crane, or a barge with its lantern out.
            if (q > 0.68) { float T = 0.15 + 0.07 * h(i + 3.0); a = max(bx(vec2(u, yy - T * 0.5), vec2(0.006, T * 0.5), 0.0015), bx(vec2(u - 0.035, yy - T - (u - 0.035) * 0.55), vec2(0.075, 0.0035), 0.0015)); a = max(a, smoothstep(0.0016, 0.0004, abs(u - 0.1)) * step(0.05, yy) * step(yy, T + 0.03)); a = max(a, bx(vec2(u + 0.02, yy - T + 0.02), vec2(0.016, 0.014), 0.002)); c += LAMP * uWake * exp(-length(vec2(u - 0.1, yy - 0.045)) * 60.0) * 0.8; }
            else { a = max(bx(vec2(u, yy - 0.012), vec2(0.085 - yy * 0.7 + 0.012, 0.018), 0.002), bx(vec2(u + 0.045, yy - 0.045), vec2(0.018, 0.02), 0.002)); a = max(a, smoothstep(0.0022, 0.0006, abs(u - 0.02)) * step(yy, 0.12) * step(0.0, yy)); c += LAMP * uWake * exp(-length(vec2(u - 0.02, yy - 0.12)) * 60.0) * 0.8; }
            c = mix(c, s, a); }
          float dn = max(0.0, -y); vec3 w = mix(mix(uFar, uLow, 0.3), uTop * 0.55, smoothstep(0.0, 0.25, dn)); float rip = vn(vec2(az * 26.0 / (0.12 + dn * 5.0) + cx * 0.05, dn * 220.0 / (0.3 + dn * 8.0) - uTime * 0.7)); w += (uEmber * 0.42 + uLow * 0.4) * smoothstep(0.42, 0.95, rip) * exp(-dn * 6.0) * side; c = mix(c, w, smoothstep(0.001, -0.001, y)); }
      #elif MODE == 2
        // Other balloons, and the clouds from above.
        for (int k = 0; k < 2; k++) { float f = float(k), S = 5.0 - 1.6 * f; vec2 p = vec2((az + cx * (0.003 + 0.002 * f) + uTime * 0.004) * S + f * 2.2, (e + cy * 0.002) * S - 0.15 - 0.2 * f); float i = floor(p.x), q = h(i * 3.7 + f); vec2 u = vec2(fract(p.x) - 0.5, p.y - 0.75 * (q - 0.3) - 0.03 * sin(uTime * 0.5 + i)); float r = 0.13 + 0.05 * f; vec2 b = u; b.y = b.y < 0.0 ? b.y * 0.78 : b.y; float ball = smoothstep(r + 0.006, r - 0.006, length(b)), bas = bx(u + vec2(0.0, r * 1.75), vec2(r * 0.24, r * 0.17), 0.006), rope = bx(u + vec2(0.0, r * 1.45), vec2(r * 0.2, r * 0.3), 0.004) * step(0.8, abs(u.x) / (r * 0.2)); float is = step(0.42, q); vec3 s = mix(uMid, uFar, 0.6 + 0.2 * f); s *= 0.8 + 0.3 * cos(b.x / r * 11.0); s += uEmber * 0.55 * (1.0 - smoothstep(-r, 0.1 * r, b.y)) + vec3(0.12, 0.16, 0.3) * smoothstep(0.3, 1.0, length(b) / r) * smoothstep(0.0, r, b.y); c = mix(c, s, max(ball, max(bas, rope)) * is); c += (uEmber + LAMP * uWake) * exp(-length(u + vec2(0.0, r * 1.35)) * 26.0) * is * (0.5 + 0.2 * sin(uTime * 7.0 + i)); }
        for (int k = 0; k < 4; k++) { float f = float(k), x = (az + cx * (0.0014 + 0.0012 * f) + run * (0.5 + 0.3 * f)) * (3.2 + 0.5 * f) + f * 5.7, H = -0.02 - 0.1 * f + 0.18 * (vn(vec2(x * 0.8, f * 3.0)) - 0.5) + max(max(puff(x * 1.7, f), puff(x * 1.7 + 0.5, f + 4.0)) * 0.1, puff(x * 4.3, f + 9.0) * 0.045 + 0.035) - cy * (0.0008 + 0.0009 * f), y = H - e; vec3 q = mix(mix(uMid, vec3(0.27, 0.30, 0.56), 0.45), mix(uTop, uFar, 0.6), smoothstep(0.0, 0.1, y + 0.05 * (fbm(vec2(x * 1.7, e * 9.0 + f * 5.0)) - 0.4))); q += uEmber * (0.3 - 0.05 * f) * smoothstep(0.62, 0.82, fbm(vec2(x * 1.2 + 4.0, e * 5.0 + f))) * smoothstep(0.03, 0.14, y); c = mix(c, q * (0.86 - 0.1 * f), smoothstep(-0.004, 0.012, y) * 0.95); }
      #elif MODE == 3
        { float x = az * 20.0 + cx * 0.055, y = e * 20.0 + cy * 0.05, n = fbm(vec2(x * 0.16, y * 0.3 - uTime * 0.03)); c = mix(uLow, uMid, smoothstep(-8.0, 1.0, y + 3.0 * n)); c = mix(c, uTop, smoothstep(-2.0, 9.0, y - 2.0 * n)); c += uEmber * 0.7 * exp(-max(0.0, y + 7.0) * 0.32) * (0.7 + 0.5 * n);
          // More hands, bigger ones, that reach up out of the heat.
          for (int k = 0; k < 3; k++) { float f = float(k), S = 13.0 - 2.5 * f, X = (x + cx * 0.022 * f) / S + f * 0.43, i = floor(X), u = (fract(X) - 0.5) * S, q = h(i * 2.7 + f * 5.0), up = -4.5 + 4.6 * q - 0.8 * f + 0.25 * sin(uTime * 0.35 + i * 2.0 + f), a = 0.0, sh = 0.0;
            for (int j = 0; j < 5; j++) { float g = float(j) - 2.0, T = up + 3.0 - 0.55 * g * g + (j == 0 ? -1.3 : 0.0), R = 0.52, v = u - g * 1.16 - (y - up) * g * 0.085 - 0.12 * sin(y * 1.1 + g); float top = y - T, D = top > 0.0 ? length(vec2(v, top)) : abs(v); float in1 = smoothstep(R, R - 0.09, D); float kn = smoothstep(0.13, 0.03, abs(fract((y - T) * 0.62) - 0.5)) * step(abs(v), 0.42); if (in1 > a) { a = in1; sh = 0.55 + 0.25 * v / R - 0.2 * kn; } }
            float pw = 2.75 - 0.5 * smoothstep(up - 1.6, up - 5.0, y), pa = smoothstep(pw, pw - 0.12, abs(u)) * smoothstep(up + 0.5, up + 0.1, y); if (pa > a) { a = pa; sh = 0.55 + 0.15 * u / pw; }
            float hot = exp(-max(0.0, y + 7.5) * 0.3); vec3 s = mix(uMid, uFar, 0.45 + 0.2 * f) * (0.65 + 0.4 * sh); s += (uEmber * 0.42 + uLow * 0.3) * hot; c = mix(c, s, a * (0.6 + 0.17 * f)); } }
      #elif MODE == 4
        // The inside of the house: wallpaper, a rail, tall windows, and pictures of lamps.
        { float x = az * 24.0 + cx * 0.06, y = e * 24.0 + cy * 0.06; float st = smoothstep(0.42, 0.5, abs(fract(x * 0.6) - 0.5)); c = mix(uMid, uMid * 1.28, st); vec2 g = vec2(x * 1.2, y * 1.2 + 0.6 * step(1.0, mod(x * 1.2, 2.0))), gf = fract(g) - 0.5; float fl1 = smoothstep(0.24, 0.18, length(gf) + 0.07 * cos(atan(gf.y, gf.x) * 4.0)); c += uTop * 0.35 * fl1; c *= 0.7 + 0.5 * fbm(vec2(x * 0.22, y * 0.2)); c *= mix(1.0, 0.55, smoothstep(4.0, 14.0, y));
          float W = 15.0, i = floor((x + 5.0) / W), wx = mod(x + 5.0, W) - W * 0.5; vec2 p = vec2(wx, y - 3.2); float arch = p.y > 3.0 ? length(vec2(p.x, p.y - 3.0)) - 2.3 : max(abs(p.x) - 2.3, -4.6 - p.y), pane = smoothstep(0.06, -0.06, arch), fr = smoothstep(0.42, 0.34, arch) * (1.0 - pane); vec3 o = mix(uLow + uEmber * 0.35, uTop * 1.5 + 0.03, smoothstep(-5.0, 4.0, p.y + 1.6 * fbm(vec2(x * 0.4, y * 0.5)))); vec2 t = town(x * 0.35 + i, (p.y + 4.6) * 0.045, 3.0); o = mix(o, uFar, t.x); o = mix(o, LAMP * 0.45, t.y * uWake * step(0.75, h(i * 3.3))); { vec2 q = vec2(p.x * 3.0, p.y * 3.0), qi = floor(q); o += vec3(0.7, 0.8, 1.0) * step(0.93, h2(qi)) * smoothstep(0.2, 0.0, length(fract(q) - 0.5)) * step(0.5, p.y); }
          float bar = max(smoothstep(0.12, 0.07, abs(p.x)), smoothstep(0.12, 0.07, abs(mod(p.y + 0.6, 2.4) - 1.2))); o = mix(o, uFar * 0.7, bar); c = mix(c, uFar * 0.85 + vec3(0.05, 0.06, 0.12), fr); c = mix(c, o, pane); c += (uLow * 0.5) * 0.4 * exp(-max(0.0, arch) * 0.5) * (1.0 - pane);
          vec2 pp = vec2(mod(x + 5.0 + W * 0.5, W) - W * 0.5, y - 3.6); float pf = max(abs(pp.x) - 1.25, abs(pp.y) - 1.6); c = mix(c, mix(uFar, uLow, 0.4) * 1.3, smoothstep(0.05, -0.05, pf)); c = mix(c, uFar * 0.9, smoothstep(-0.22, -0.3, pf)); float lp = max(smoothstep(0.09, 0.04, abs(pp.x)) * step(pp.y, 0.4) * step(-1.3, pp.y), smoothstep(0.34, 0.28, length(pp - vec2(0.0, 0.65)))); c = mix(c, mix(uTop * 1.6 + 0.05, LAMP, uWake), lp * step(pf, -0.3)); c += LAMP * uWake * 0.35 * exp(-length(pp - vec2(0.0, 0.65)) * 1.6) * step(pf, -0.3);
          float rail = y + 3.2; c = mix(c, uFar * 0.8 * (0.8 + 0.4 * smoothstep(0.35, 0.45, abs(fract(x * 0.33) - 0.5))), smoothstep(0.05, -0.05, rail)); c = mix(c, uMid * 1.7 + 0.02, smoothstep(0.16, 0.1, abs(rail))); c = mix(c, uLow * 0.6, smoothstep(-6.0, -13.0, y));
          #ifdef HALF
          { float up = smoothstep(HALF - 1.5, HALF + 1.5, cy), g = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(mix(vec3(g), c, 0.3) * vec3(0.42, 0.72, 1.35), mix(vec3(g), c, 0.4) * vec3(2.5, 1.12, 0.62) + uEmber * 0.10 * exp(-max(0.0, y + 4.0) * 0.12), up); }
          #endif
        }
      #endif
        gl_FragColor = vec4(dim(max(c, vec3(0.0)), uWake), 1.0); ${TAIL} }`,
  });
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), m); o.frustumCulled = false; o.renderOrder = 100; o.name = 'sky'; return o;
}
/** Ash that sinks, or sparks that rise; the box of them goes round with the camera. */
export function flakes(n: number, tint: number, up = false, wind = 0) {
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); const s = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) s[i] = Math.random(); g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: up ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false, uniforms: { uTime: U.uTime, uC: { value: new THREE.Color(tint) }, uV: { value: new THREE.Vector2(wind, up ? 1.1 : -0.55) }, uUp: { value: up ? 1 : 0 } },
    vertexShader: `attribute vec4 aSeed; uniform float uTime, uUp; uniform vec2 uV; varying vec2 vP; varying float vA; void main(){ float k = 0.4 + 0.9 * aSeed.w, a = uTime * k + aSeed.x * 40.0; vec3 w = vec3(aSeed.x * 36.0 + uV.x * uTime * k + 0.7 * sin(a), aSeed.y * 22.0 + uV.y * uTime * k, -9.0 * aSeed.z + 2.6); vec3 b = vec3(36.0, 22.0, 1.0), c = vec3(cameraPosition.xy, 0.0); w.xy = c.xy + mod(w.xy - c.xy, b.xy) - 0.5 * b.xy; vA = mix(0.75, 0.35 + 0.65 * pow(0.5 + 0.5 * sin(a * 3.0), 2.0), uUp); vec4 p = viewMatrix * vec4(w, 1.0); float s = sin(a * 1.3), z = (0.035 + 0.07 * aSeed.w * aSeed.w); vP = position.xy; p.xy += mat2(cos(a), sin(a), -sin(a), cos(a)) * (position.xy * vec2(1.0, mix(0.35 + 0.65 * abs(s), 1.0, uUp))) * z * mix(1.5, 1.7, uUp); gl_Position = projectionMatrix * p; }`,
    fragmentShader: `uniform vec3 uC; uniform float uUp; varying vec2 vP; varying float vA; void main(){ float r = length(vP) * 2.0; gl_FragColor = vec4(uC * mix(1.0, vA, uUp), vA * smoothstep(1.0, mix(0.6, 0.0, uUp), r)); ${TAIL} }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 7; o.name = 'flakes'; return o;
}
/** How high the embers lie at z, if their near edge is at y. */
export const emberY = (y: number, z: number) => y + Math.max(0, -z) * 0.05;
const emberMat = () => new THREE.ShaderMaterial({ fog: false, uniforms: { uTime: U.uTime },
    vertexShader: `varying vec3 vW; void main(){ vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec3 vW; uniform float uTime; ${NOISE} vec2 cell(vec2 p){ vec2 i = floor(p), f = fract(p); float a = 9.0, b = 9.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); float q = h2(i + g), r = h2(i + g + 17.0); vec2 o = g + 0.5 + 0.38 * vec2(sin(uTime * 0.22 + q * 6.28), cos(uTime * 0.18 + r * 6.28)) - f; float d = dot(o, o); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return vec2(sqrt(a), sqrt(b)); }
      void main(){ vec2 p = vec2(vW.x + uTime * 0.12, vW.z * 1.25); p += 0.5 * vec2(vn(p * 0.7), vn(p * 0.7 + 9.0)); vec2 q = cell(p * 0.72); float cr = q.y - q.x, br = 0.55 + 0.45 * sin(uTime * 0.7 + vn(p * 0.25) * 12.0); float live = smoothstep(0.3, 0.75, fbm(p * 0.16 + uTime * 0.01)), hot = (1.0 - smoothstep(0.0, 0.22, cr)) * (0.2 + 0.8 * live) * (0.6 + 0.5 * br), core = (1.0 - smoothstep(0.0, 0.07, cr)) * live; vec3 c = mix(vec3(0.030, 0.012, 0.020), vec3(0.16, 0.035, 0.03), 0.5 * vn(p * 3.0) + 0.5 * (1.0 - smoothstep(0.2, 0.7, cr)) * live); c += vec3(0.85, 0.13, 0.03) * hot * 0.7 + vec3(1.0, 0.5, 0.14) * core * (0.25 + 0.5 * br); float bk = smoothstep(-2.0, -28.0, vW.z); c = mix(c, vec3(0.27, 0.055, 0.05), bk * 0.85); gl_FragColor = vec4(c, 1.0); ${TAIL} }` });
/** A field of embers from x0 to x1 whose near edge lies at y: a dark crust that drifts, and the glow in its cracks. Falls off towards the back. */
export function emberSea(x0: number, x1: number, y: number, deep = 30) {
  const g = new THREE.PlaneGeometry(x1 - x0, deep + 4, 1, 10).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, 2 - deep / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, y + Math.max(0, -p.getZ(i)) * 0.05 - Math.max(0, p.getZ(i) - 1.6) * 1.6);
  const o = new THREE.Mesh(g, emberMat()); o.name = 'embers'; return o;
}
/** The same in troughs, all of them in one. */
export function emberPools(at: { x: number; y: number; w: number }[]) {
  const p: number[] = []; for (const b of at) { const y = b.y + 0.2, q = (x: number, z: number, d = 0) => p.push(x, y - d, z), x1 = b.x + b.w; q(b.x, 1.62); q(x1, 1.62); q(x1, -3.8); q(b.x, 1.62); q(x1, -3.8); q(b.x, -3.8); q(b.x, 1.62, 0.3); q(x1, 1.62, 0.3); q(x1, 1.62); q(b.x, 1.62, 0.3); q(x1, 1.62); q(b.x, 1.62); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const o = new THREE.Mesh(g, emberMat()); o.name = 'embers'; return o;
}
/** Black water with a skin of ember light, from behind the lane as far back as `deep`. What he swims in belongs to the extras. */
export function blackWater(w: { x: number; y: number; w: number; h: number }, deep = 46) {
  const top = w.y + w.h, g = new THREE.PlaneGeometry(w.w, deep - 1.6, Math.min(300, Math.ceil(w.w * 1.2)), 16).rotateX(-Math.PI / 2).translate(w.x + w.w / 2, top - 0.02, -(deep + 1.6) / 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const k = (P.getX(i) - w.x) / w.w, back = P.getZ(i) < -4.2 ? 80 : 0; P.setX(i, P.getX(i) + (k < 0.004 ? -back : k > 0.996 ? back : 0)); }
  const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ fog: false, uniforms: { ...U }, vertexShader: `varying vec3 vW; uniform float uTime; void main(){ vec3 p = position; vW = p; p.y += 0.05 * sin(p.x * 1.7 + uTime * 1.6) + 0.035 * sin(p.x * 3.9 - uTime * 2.2 + p.z); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec3 vW; uniform float uTime; ${NOISE} ${LIFE_GLSL} void main(){ float far = 1.0 - smoothstep(-${deep.toFixed(1)}, -4.0, vW.z), l = lifeAt(vW.xy); vec2 p = vec2(vW.x * 0.42, vW.z * 1.3); float n = vn(p + vec2(uTime * 0.2, uTime * 0.4)) * 0.6 + vn(p * 2.3 - vec2(uTime * 0.25, -uTime * 0.5)) * 0.4; vec3 c = mix(vec3(0.012, 0.018, 0.055), vec3(0.030, 0.034, 0.090), n); c += vec3(0.40, 0.09, 0.08) * smoothstep(0.48, 0.85, n) * (0.25 + 0.75 * far); c += vec3(0.07, 0.11, 0.25) * smoothstep(0.56, 0.75, 1.0 - n) * (1.0 - far); c += vec3(0.8, 0.42, 0.14) * smoothstep(0.6, 0.85, n) * l * 0.5; c = mix(c, vec3(0.20, 0.06, 0.10), far * far * 0.5); gl_FragColor = vec4(c, 1.0); ${TAIL} }` })); o.name = 'water';
  // A dark wall under it, so that nobody looks through the water at the sky.
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(w.w, w.h).translate(w.x + w.w / 2, w.y + w.h / 2 - 0.12, -1.75), new THREE.ShaderMaterial({ fog: false, uniforms: { ...U }, vertexShader: `varying vec3 vW; void main(){ vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`, fragmentShader: /* glsl */ `varying vec3 vW; uniform float uTime; ${NOISE} ${LIFE_GLSL} void main(){ float d = ${top.toFixed(2)} - vW.y, l = lifeAt(vW.xy); vec3 c = mix(vec3(0.020, 0.045, 0.110), vec3(0.006, 0.010, 0.034), smoothstep(0.0, 6.0, d)); float r = vn(vec2(vW.x * 0.5 + d * 0.35, uTime * 0.12)); c += mix(vec3(0.05, 0.08, 0.17), vec3(0.24, 0.15, 0.08), l) * smoothstep(0.5, 0.95, r) * smoothstep(7.0, 0.0, d); gl_FragColor = vec4(c, 1.0); ${TAIL} }` })); wall.name = 'water'; const group = new THREE.Group(); group.add(o, wall); return group;
}
