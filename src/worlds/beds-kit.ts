/** What the Fleet of Beds is made of: brass, linen, quilts, ticking, lacquer, reeds. The shapes are gathered with the kit of the ferry (ferry-kit.ts); here is its material with the patterns this place needs on top, and the beds themselves. */
import * as THREE from 'three';
import { rng } from '../art';
import { Build, GLASS, PLAIN, stuff, type Stuff } from './ferry-kit';
import { C } from './beds-look';

/** Patches of many prints with stitches between them (its second colour stands in `order`), knitting, the ticking of a mattress, rushes tied together, black lacquer. */
export const QUILT = 13, KNIT = 14, TICK = 15, THATCH = 16, LACQUER = 17, MOSS = 18;
/** The six colours of the quilts; `second(n)` writes one into `order`. */
export const second = (n: number) => 0.1 * (n % 6) + 0.05;
const quiltList = C.quilts.map(h => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(3)}, ${c.g.toFixed(3)}, ${c.b.toFixed(3)})`; });
/** With instances, their colour is only for what is quilt or knitting. */
export function linen(o: THREE.MeshStandardMaterialParameters = {}): Stuff {
  const m = stuff(o), first = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => {
    first.call(m, sh, r); sh.vertexShader = sh.vertexShader.replace('#include <color_vertex>', `#include <color_vertex>
      #ifdef USE_INSTANCING_COLOR
        if (aK.x < 12.5 || aK.x > 14.5) vColor.rgb = color.rgb;
      #endif`);
    sh.fragmentShader = sh.fragmentShader.replace('else if (kd == 12.0)', `else if (kd == 13.0) { vec2 s = q / 0.82, i = floor(s), f = fract(s) - 0.5; float h1 = hh(i + 3.0), h2 = hh(i * 1.7 + 11.0), odd = mod(i.x + i.y, 2.0); int n = int(floor(vOrd * 10.0)); vec3 two = n == 0 ? ${quiltList[0]} : n == 1 ? ${quiltList[1]} : n == 2 ? ${quiltList[2]} : n == 3 ? ${quiltList[3]} : n == 4 ? ${quiltList[4]} : ${quiltList[5]}, white = vec3(0.95, 0.92, 0.82), ink = h1 < 0.66 ? diffuseColor.rgb : two, ground = odd < 0.5 && h2 < 0.82 ? white : ink, print = odd < 0.5 ? ink : white; float far1 = smoothstep(24.0, 33.0, vFogDepth);
        vec2 g = f * 5.0, e = fract(g) - 0.5; float p = 0.0; if (h2 < 0.24) p = smoothstep(0.30, 0.22, length(e)); else if (h2 < 0.44) p = smoothstep(0.02, 0.10, abs(fract(f.x * 4.0 + 0.25) - 0.5) - 0.24); else if (h2 < 0.62) p = max(smoothstep(0.28, 0.34, abs(e.x)), smoothstep(0.28, 0.34, abs(e.y))) * 0.6; else if (h2 < 0.82) { float a = atan(f.y, f.x), l = length(f); p = smoothstep(0.02, -0.02, l - 0.24 - 0.09 * cos(a * 6.0)) - 0.9 * smoothstep(0.02, -0.02, l - 0.09); }
        vec3 d = mix(ground, print, p * 0.8 * (1.0 - far1)); vec2 b = 0.5 - abs(f); float edge = min(b.x, b.y) * 1.2, run = b.x < b.y ? f.y : f.x; d *= mix(0.62, 1.0, smoothstep(0.0, 0.05, edge)) * (0.95 + 0.1 * vv(q * 22.0)); d = mix(d, white * 1.1, step(abs(edge - 0.085), 0.013) * step(0.5, fract(run * 9.0)) * (1.0 - far1)); diffuseColor.rgb = d * (0.86 + 0.28 * smoothstep(0.0, 0.3, edge)); }
      else if (kd == 14.0) { float w = abs(fract(q.x * 7.0) - 0.5), y = fract(q.y * 9.0 + w * 1.2); diffuseColor.rgb *= mix(0.72 + 0.42 * smoothstep(0.0, 0.5, y) * (1.0 - w * 0.5), 1.0, away); }
      else if (kd == 15.0) { float f = fract(q.x / 0.62), a = smoothstep(0.02, 0.05, abs(f - 0.5) - 0.13), l = smoothstep(0.012, 0.03, abs(abs(f - 0.5) - 0.23)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.965, 0.93, 0.84), a * l) * (0.93 + 0.12 * vv(q * 24.0)); }
      else if (kd == 16.0) { diffuseColor.rgb *= 0.52 + 0.75 * vv(vec2(vWq.x * 17.0 + vWq.y * 5.0, vWq.z * 1.1 + vWq.y * 0.6)) * (0.75 + 0.5 * vv(vWq.xz * 2.0)); }
      else if (kd == 17.0) { shiny = 1.0; diffuseColor.rgb *= 0.9 + 0.2 * vv(q * vec2(1.2, 9.0)); }
      else if (kd == 18.0) { vec2 g = vWq.xz * 1.1 + vWq.y * vec2(0.4, 0.8); float s = vv(g * 0.6) * 0.5 + vv(g * 2.7) * 0.3 + vv(g * 9.0) * 0.2; diffuseColor.rgb = mix(diffuseColor.rgb * vec3(0.42, 0.60, 0.72), diffuseColor.rgb * vec3(1.35, 1.18, 0.95), smoothstep(0.30, 0.68, s)); }
      else if (kd == 12.0)`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      if (kd == 13.0 || kd == 15.0) totalEmissiveRadiance += diffuseColor.rgb * vK.y;
      if (kd == 17.0) { vec3 V = normalize(vViewPosition); float fr = pow(1.0 - max(0.0, dot(normal, V)), 3.0); vec3 R = reflect(-V, normal); totalEmissiveRadiance += vec3(0.05, 0.30, 0.27) * (fr * 0.9 + 0.22 * smoothstep(0.2, 0.9, R.y)) + vec3(1.0, 0.62, 0.2) * 0.12 * smoothstep(0.86, 0.99, R.y + 0.3 * R.x); }`).replace('if (vK.y > 0.0)', 'if (vK.y > 0.0 && kd != 13.0 && kd != 15.0)').replace('mix(roughnessFactor, 0.24, shiny)', 'mix(roughnessFactor, kd == 17.0 ? 0.12 : 0.24, shiny)');
  };
  m.customProgramCacheKey = () => 'beds-linen'; return m;
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = (v: number, a: number, b: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const hump = (v: number, at: number, w: number) => Math.exp(-(((v - at) / w) ** 2));
/** Half its length, its front, its back; the mattress ends at y 0, where he stands. */
export const BED = { half: 3.25, front: 1.02, back: -2.75 };
/** How high the quilt lies over whoever sleeps along the back of the bed: shoulder, hip, knees, feet. */
export const over = (x: number, z: number) => (0.46 * hump(x, -1.35, 0.5) + 0.34 * hump(x, -0.15, 0.6) + 0.27 * hump(x, 1.0, 0.7) + 0.32 * hump(x, 2.25, 0.3) + 0.1) * smooth(z, -0.42, -1.25) * smooth(z, -2.85, -2.05) * smooth(x, 3.0, 2.5) * smooth(x, -1.95, -1.62);
/** The knobs of brass at x: two posts and what is between them, `h` high in front of us. */
function railing(k: Build, x: number, h: number, fine: boolean) {
  const { front: f, back: b } = BED, seg = fine ? 9 : 5; for (const z of [f, b]) { k.beam(C.brass, [x, -0.62, z], [x, h, z], 0.085, 0.085, seg, 7, 0.12); if (fine) for (const [y, r] of [[0.02, 0.13], [h * 0.55, 0.12], [h - 0.12, 0.13]]) k.turn(C.brass, [[0.085, -0.07], [r, -0.03], [r, 0.03], [0.085, 0.07]], x, y, z, 10, 7, 0.12); k.ball(C.brass, 0.18, x, h + 0.13, z, 7, 0.3, 1, fine ? 12 : 7); }
  const m = (f + b) / 2, w = (f - b) / 2, bow = (y: number, up: number, r: number) => k.rope(C.brass, Array.from({ length: 7 }, (_, i) => { const t = i / 3 - 1; return [x, y + up * (1 - t * t), m + t * w]; }), r, fine ? 14 : 6, fine ? 7 : 4, 7, 0.14); bow(h - 0.25, h * 0.28, 0.07); bow(0.3, 0, 0.05); if (!fine) return;
  for (let i = -3; i <= 3; i++) { const t = i / 4; k.beam(C.brass, [x, 0.3, m + t * w], [x, h - 0.25 + h * 0.28 * (1 - t * t), m + t * w], 0.035, 0.035, 5, 7, 0.1); if (i % 2 === 0) k.ball(C.brass, 0.08, x, h * 0.5 + 0.1, m + t * w, 7, 0.2, 1, 8); }
}
export const HEAD = 2.25, FOOT = 1.15;
/** Head and foot of a brass bed: they duck under what is low. */
export const posts = (k: Build, fine = true) => { railing(k, -BED.half + 0.05, HEAD, fine); railing(k, BED.half - 0.05, FOOT, fine); };
/** The lamp on its head post. */
export const bedLamp = (k: Build, y = HEAD, s = 1.5) => { k.beam(C.brass, [-BED.half + 0.05, y, BED.back], [-BED.half + 0.05, y + 0.6, BED.back], 0.045, 0.045, 6, 7, 0.1); k.lamp(-BED.half + 0.05, y + 0.5, BED.back, C.lamp, s, C.brass, 1.5); };
/** Mattress, sheet, frame and casters. */
export function mattress(k: Build, fine = true, wide = BED.half) {
  const { front: f, back: b } = BED, X = wide - 0.15, soft = (y0: number, y1: number, g: number, col: number, kind: number, glow: number, from = -X, to = X) => { const r = 0.12, P = [[f - g, y0 + r], [f - g + 0.06, (y0 + y1) / 2], [f - g, y1 - r], [f - g - 0.13, y1], [b + 0.1, y1]]; k.skin((u, v) => { const i = Math.min(3, Math.floor(v * 4 + 1e-6)), t = v * 4 - i, z = P[i][0] + (P[i + 1][0] - P[i][0]) * t, y = P[i][1] + (P[i + 1][1] - P[i][1]) * t; return [from + u * (to - from), y, z]; }, fine ? 20 : 2, 4, col, kind, glow); };
  soft(-0.5, -0.02, 0.12, 0x5a8ac8, TICK, 0.1); if (fine) for (let i = 0; i < 6; i++) k.ball(0xd84a5a, 0.05, -X + 0.6 + i * ((X * 2 - 1.2) / 5), -0.27, f - 0.05, 0, 0.1, 1, 6);
  k.beam(C.brass, [-wide, -0.58, f - 0.02], [wide, -0.58, f - 0.02], 0.075, 0.075, fine ? 8 : 4, 7, 0.1); if (fine) { k.beam(C.brass, [-wide, -0.58, b], [wide, -0.58, b], 0.07, 0.07, 5, 7, 0.1); for (const x of [-1, 1]) for (const z of [f, b]) { k.beam(C.brass, [x * (wide - 0.05), -1.25, z], [x * (wide - 0.05), -0.6, z], 0.06, 0.08, 7, 7, 0.1); k.ball(C.brass, 0.13, x * (wide - 0.05), -1.32, z, 7, 0.1, 1, 9); } }
  // The sheet, turned down where the quilt begins, and hanging over the side.
  const n = fine ? 18 : 6; k.skin((u, v) => { const x = -X - 0.02 + u * (X * 2 - 1.2), d = v < 0.5 ? 1 - v * 2 : 0, z = d ? f - 0.02 + 0.03 * Math.sin(x * 9) * d : f - 0.05 - (v - 0.5) * 2 * (f - b - 0.1); return [x, d ? -0.01 - d * (0.34 + 0.05 * Math.sin(x * 4.4)) : 0.0, z]; }, n, fine ? 6 : 2, C.linen, 0, 0.13);
}
/** Whoever sleeps in it: pillow, nightcap, one foot. The quilt is another piece, because it breathes. */
export function dreamer(k: Build, cap: number, fine = true, tint = PLAIN) {
  const s = fine ? 14 : 8; k.push(0, 0, 0); k.ball(C.linen, 1, -2.32, 0.16, -1.72, 0, 0.16, 0.24, s); k.pop(); if (fine) { k.push(-2.5, 0.42, -1.75, 0.1, [0.72, 0.62, 0.62]); k.ball(0xfff2dc, 1, 0, 0, 0, 0, 0.14, 0.34, 14); k.pop(); }
  const hair = [0x9a5a34, 0xd8a050, 0x7a4438, 0xe8dcc8][Math.abs(cap >> 3) % 4], y = 0.5; k.ball(hair, 0.25, -1.94, y - 0.08, -1.55, tint ? 0 : THATCH, 0.08, 0.9, s);
  // A cap that is a cap: a knitted rim, a cone, and its end hanging down with a ball of wool.
  k.push(-2.06, y + 0.02, -1.55, 0, 1, 0, 1.15); k.turn(C.linen, [[0.25, -0.05], [0.31, -0.03], [0.32, 0.06], [0.26, 0.1]], 0, 0, 0, s, tint ? 0 : KNIT, 0.18); k.pop();
  k.rope(cap, [[-2.02, y, -1.55], [-2.32, y + 0.16, -1.5], [-2.66, y + 0.2, -1.28], [-2.84, y - 0.06, -1.0], [-2.86, 0.14, -0.84]], t => 0.27 * (1 - t) ** 0.75 + 0.03, fine ? 14 : 6, fine ? 12 : 6, tint || KNIT, 0.12); k.ball(C.linen, 0.12, -2.86, 0.12, -0.78, tint ? 0 : KNIT, 0.32, 1, fine ? 10 : 6);
  if (!fine) return; k.rope(0xf0b890, [[2.3, 0.14, -0.9], [2.62, 0.16, -0.62], [2.72, 0.2, -0.46]], 0.1, 5, 8, 0, 0.1); k.push(2.74, 0.27, -0.42, 0.3, [0.11, 0.2, 0.1]); k.ball(0xf0b890, 1, 0, 0, 0, 0, 0.1, 1, 10); k.pop(); for (let i = 0; i < 5; i++) k.ball(0xf6c8a4, 0.05 - i * 0.005, 2.66 + i * 0.05, 0.47 - Math.abs(i - 0.8) * 0.022, -0.36, 0, 0.12, 1, 6);
}
/** The quilt: over him, over the side, and into the water. `n`: which two of the six colours. */
export function quilt(k: Build, n: number, fine = true, col = C.quilts[n % 6]) {
  const f = BED.front, b = BED.back + 0.1, x0 = -1.78, x1 = 3.02, len = f - b; k.order = second(n + 2 + (n % 3)); const N = fine ? 30 : 9, M = fine ? 18 : 6, side = fine ? 0.3 : 0.34;
  const at = (u: number, v: number) => { const x = x0 + u * (x1 - x0), d = v < side ? 1 - v / side : 0, w = clamp((v - side) / (1 - side)), z = f + 0.04 - w * len; if (d) { const wave = Math.sin(x * 4.1 + n) * 0.5 + Math.sin(x * 9.3 + n * 2) * 0.24; return [x, 0.05 - d * (0.66 + 0.1 * Math.sin(x * 2.2 + n)), f + 0.07 + wave * 0.1 * d + 0.06 * d]; } return [x, 0.045 + over(x, z) - 0.05 * smooth(u, 0.98, 1) + 0.012 * Math.sin(x * 7 + z * 5), z]; };
  // Its pattern lies along it, however it falls.
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const P = [at(i / N, j / M), at((i + 1) / N, j / M), at((i + 1) / N, (j + 1) / M), at(i / N, (j + 1) / M)], U = x0 + (i / N) * (x1 - x0), v = j / M, V = v < side ? (v / side) * 0.68 - 0.68 : ((v - side) / (1 - side)) * len; k.sway = j === 0 ? 0.03 : 0; k.quad(P, col, QUILT, 0.13, 1, [U, V]); } k.sway = 0;
  // A hem all round, and the sheet turned back over it.
  k.order = 0; k.rope(C.linen, Array.from({ length: 13 }, (_, i) => at(i / 12, 0)), 0.045, fine ? 30 : 8, 5, 0, 0.16); if (fine) k.rope(C.linen, Array.from({ length: 17 }, (_, i) => { const p = at(0.01, i / 16); return [p[0], p[1] + 0.03, p[2] + (i < 5 ? 0.02 : 0)]; }), t => 0.09 + 0.05 * Math.sin(Math.PI * t), 34, 7, 0, 0.18);
}

/** One reed: a stem that bends, and on it a dark brown head or a leaf. */
export function reed(k: Build, r: () => number, x: number, y: number, z: number, h: number, col: number, w = 0.05) {
  const a = (r() - 0.42) * h * 0.24, sway = 0.02 + h * 0.012, tip = r() < 0.5; k.sway = 0; const p = [[x, y, z], [x + a * 0.25, y + h * 0.55, z], [x + a, y + h, z + a * 0.2]]; k.rope(col, p, t => w * (1 - 0.6 * t), 4, 3, 0, 0.03); k.sway = sway * 0; if (tip) k.rope(C.reedTips, [[x + a * 0.94, y + h - 0.35, z + a * 0.2], [x + a * 1.06, y + h + 0.42, z + a * 0.2]], t => w * 1.9 * Math.sqrt(Math.max(0.04, 1 - (2 * t - 1) ** 4)), 4, 5, 0, 0.06);
  for (let i = 0; i < 2; i++) { const s = r() < 0.5 ? -1 : 1, q = 0.35 + r() * 0.4; k.rope(col, [[x + a * q * 0.6, y + h * q * 0.8, z], [x + s * h * 0.14, y + h * (q * 0.8 + 0.2), z + 0.1], [x + s * h * (0.26 + r() * 0.12), y + h * (q * 0.8 + 0.08 + r() * 0.1), z + 0.2]], t => w * 1.2 * (1 - t) + 0.004, 3, 3, 0, 0.03); }
}
/** A clump of them, seen as one thing; hundreds stand along the river. */
export function clump(n: number, seed: number, wide: number, tall: number) { const k = new Build(), r = rng(seed); for (let i = 0; i < n; i++) reed(k, r, (r() + r() - 1) * wide, -1.6, (r() - 0.5) * wide * 0.7, 1.6 + tall * (0.5 + 0.5 * r()), [0x0c5a4c, 0x0a4a40, 0x147a62, 0x0e6a58][i % 4], 0.05); return k; }
export { GLASS, rng };
