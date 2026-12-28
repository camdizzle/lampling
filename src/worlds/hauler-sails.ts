/** The three great sails. The night itself is caught in the cloth: its stars lie as deep behind it as the real sky. Each rolls up for good when its ship's lamp wakes. And the pennants, which know the wind a second early. */
import * as THREE from 'three';
import { U } from '../art';
import { level } from '../level';
import { DK, GOLD, NOISE, SAIL, SAILS, SHIP, Soup, TAIL, at, ball, base, clamp, h1, ring, rod, shipMat, C } from './hauler-kit';
import { fixed, inst } from './harbor-sky';

const H = SAIL.top - SAIL.foot;
/** Where the hem of sail i hangs. */
const HEM = /* glsl */ `float hemY(float up){ return mix(${SAIL.foot.toFixed(1)}, ${(SAIL.top - 0.6).toFixed(1)}, up); }`;
export function sails() {
  const group = new THREE.Group(), NX = 56, NY = 34, p: number[] = [], ix: number[] = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) p.push(i / NX, j / NY, 0); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix);
  SAILS.forEach((s, n) => {
    const u = { ...base(), uUp: SHIP.up[n], uBox: { value: new THREE.Vector2(s.x0, s.x1) }, uN: { value: n }, uGust: SHIP.gust };
    const m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide,
      vertexShader: /* glsl */ `varying vec3 vW, vN; varying vec2 vS, vQ; uniform float uTime, uUp, uN, uGust; uniform vec2 uBox; ${HEM}
        vec3 cloth(vec2 q){ float top = ${SAIL.top.toFixed(1)}, foot = hemY(uUp), l = top - foot, x = q.x * 2.0 - 1.0, v = q.y; float full = sin(3.1416 * min(1.0, v * 0.94 + 0.02)), y = top - v * l - 0.75 * (1.0 - x * x) * v * v * (1.0 - uUp) + 0.5 * v * v * abs(x) * (1.0 - uUp);
          float side = mix(0.90, 1.0, smoothstep(0.0, 0.9, v)) - 0.035 * full; float w = 0.5 * (uBox.y - uBox.x), cx = 0.5 * (uBox.x + uBox.y);
          float z = ${SAIL.z.toFixed(1)} + (1.0 - uUp) * full * (1.0 - 0.75 * x * x) * (1.1 + 0.8 * uGust + 0.14 * sin(uTime * 0.9 + uN)); z += 0.13 * sin(x * 34.0 + 1.2 * sin(v * 3.0) + uTime * 0.5) * smoothstep(0.0, 0.3, v) + (0.10 + 0.14 * uGust) * sin(uTime * 2.3 - x * 7.0 + v * 9.0) * v;
          return vec3(cx + x * side * w, y, z); }
        void main(){ vec2 q = position.xy; vS = vec2(q.x, q.y * (1.0 - uUp)); vQ = q; vec3 a = cloth(q), b = cloth(q + vec2(0.008, 0.0)), c = cloth(q + vec2(0.0, 0.012)); vN = normalize(cross(a - c, b - a)); vW = a; gl_Position = projectionMatrix * viewMatrix * vec4(a, 1.0); }`,
      fragmentShader: /* glsl */ `varying vec3 vW, vN; varying vec2 vS, vQ; uniform float uTime, uDawn, uUp, uN; uniform vec2 uBox; uniform vec3 uHor; ${NOISE} ${HEM}
        void main(){
          vec3 n = normalize(vN), d = normalize(vW - cameraPosition); if (n.z < 0.0) n = -n;
          // the window: a sky at endless distance, bent a little where the cloth bends
          vec2 r = d.xy / -d.z + n.xy * 0.022; r.x += cameraPosition.x * 0.0035 + uN * 2.3; r.y += cameraPosition.y * 0.006 + 0.12;
          vec3 c = mix(vec3(0.052, 0.030, 0.155), vec3(0.012, 0.020, 0.085), smoothstep(-0.15, 0.45, r.y));
          float way = r.y - 0.42 * r.x - 0.10 + 0.42 * (uN - 1.0) * 0.2, cloudy = fbm(r * 5.0 + 3.0), band = exp(-way * way * 34.0); c += band * (vec3(0.16, 0.07, 0.30) * (0.4 + cloudy) + vec3(0.30, 0.13, 0.30) * smoothstep(0.50, 0.82, cloudy)); c += vec3(0.03, 0.07, 0.16) * smoothstep(0.45, 0.8, fbm(r * 3.1 + 11.0));
          for (int i = 0; i < 3; i++) { float sc = i == 0 ? 13.0 : i == 1 ? 27.0 : 54.0; vec2 g = r * sc, id = floor(g), f = fract(g) - 0.5; float h = h21(id + float(i) * 31.0), lit = step(i == 0 ? 0.80 : 0.66 - 0.2 * band, h); vec2 o = (vec2(h21(id + 3.0), h21(id + 9.0)) - 0.5) * 0.7; float l = length(f - o), tw = 0.65 + 0.35 * sin(uTime * (0.8 + h * 2.4) + h * 70.0);
            vec3 tint = mix(vec3(0.72, 0.84, 1.0), vec3(1.0, 0.84, 0.66), h21(id + 5.0)); vec2 a = abs(f - o); float ray = i == 0 ? smoothstep(0.24, 0.0, a.x + a.y * 9.0) + smoothstep(0.24, 0.0, a.y + a.x * 9.0) : 0.0; c += lit * tw * tint * (smoothstep(i == 0 ? 0.055 : i == 1 ? 0.075 : 0.10, 0.0, l) * (i == 0 ? 2.6 : i == 1 ? 1.5 : 0.75) + ray * 0.8); }
          // banks of moonlit cloud adrift inside the cloth
          { vec2 q = vec2(r.x * 3.0 + uTime * 0.006, r.y * 9.0); q += 0.5 * vec2(vn(q * 1.7), vn(q * 1.3 + 8.0)); float a = fbm(q), b = fbm(q + vec2(0.08, -0.42)), cov = smoothstep(0.50, 0.66, a) * smoothstep(0.34, -0.06, r.y); c = mix(c, mix(vec3(0.075, 0.050, 0.19), vec3(0.42, 0.30, 0.62), clamp((a - b) * 3.4 + 0.25, 0.0, 1.0)), cov * 0.72); }
          if (uN > 0.5 && uN < 1.5) { vec2 m = r - vec2(uN * 2.3 + 73.0 * 0.0035 + 0.02, 0.235); float l = length(m), disc = smoothstep(0.046, 0.0445, l), bite = smoothstep(0.037, 0.043, length(m - vec2(-0.019, 0.011))); c += vec3(0.92, 0.82, 0.66) * disc * mix(0.06, 1.0, bite) * (0.8 + 0.3 * vn(m * 140.0)) + vec3(0.26, 0.26, 0.50) * exp(-l * 13.0) * 0.6; }
          // it is cloth all the same: gathers, seams, a sheen along each fold
          float fold = dot(n, normalize(vec3(-0.5, 0.45, 0.75))), wdt = uBox.y - uBox.x, X = vS.x * wdt, Y = vS.y * ${H.toFixed(1)}; c *= 0.55 + 0.75 * fold; c += vec3(0.115, 0.070, 0.235) * pow(max(0.0, fold), 5.0) + vec3(0.10, 0.045, 0.16) * pow(1.0 - abs(dot(n, d)), 2.0);
          float ps = wdt / 9.0, sm = abs(fract(X / ps) - 0.5) * ps, seam = smoothstep(0.05, 0.015, ps * 0.5 - sm); c = mix(c, c * 0.35, seam); c += vec3(0.34, 0.24, 0.52) * smoothstep(0.028, 0.012, abs(ps * 0.5 - sm - 0.11)) * step(0.45, fract(Y * 2.6)) * 0.75;
          float ys = abs(fract(Y / 3.6) - 0.5) * 3.6; c += vec3(0.26, 0.18, 0.44) * smoothstep(0.030, 0.012, abs(1.8 - ys - 0.06)) * step(0.45, fract(X * 2.6)) * 0.6;
          // gold braid down both edges and along the foot
          float ex = min(X, wdt - X), ey = (1.0 - vQ.y) * (${SAIL.top.toFixed(1)} - hemY(uUp)), e = min(ex, ey), braid = smoothstep(0.62, 0.58, e) * smoothstep(0.16, 0.20, e); float tw = 0.65 + 0.35 * sin((ex < ey ? Y : X) * 16.0 + e * 14.0);
          vec3 gold = vec3(0.92, 0.55, 0.20) * tw * (0.35 + 0.65 * fold); c = mix(c, gold, braid); c = mix(c, vec3(0.13, 0.06, 0.24) * (0.6 + 0.6 * fold), smoothstep(0.17, 0.13, e));
          // the sunrise behind it burns through the hem and the edges
          c += vec3(1.0, 0.36, 0.20) * (exp(-ey * 0.9) * 0.34 + exp(-ex * 1.6) * 0.20) * (0.45 + 0.55 * vn(vec2(X * 0.8, Y * 0.5)));
          gl_FragColor = vec4(c, 1.0); ${TAIL} }` });
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 40; o.name = 'sail'; group.add(o);
  });
  return group;
}

/** What rides on the hem of each sail: a roll that fattens as it climbs, a spar with gold ends, and a row of little bells. */
export class Hems {
  group = new THREE.Group(); private list: THREE.Group[] = []; private rolls: THREE.Mesh[] = [];
  constructor() {
    const mat = shipMat({ min: 0.5, wake: 0.75 });
    for (const s of SAILS) {
      const w = s.x1 - s.x0, g = new THREE.Group(), t = new Soup(), L = w / 2 + 0.7; rod(t, DK.spar, [-L, 0, 0], [L, 0, 0], 0.17, 0.17, 10); for (const e of [-1, 1]) { ball(t, DK.gold, e * L, 0, 0, 0.32, GOLD, 1, 12); ring(t, DK.gold, e * (L - 0.45), 0, 0, 0.2, 0.05, GOLD, 0, Math.PI / 2, 12); }
      const n = Math.round(w / 2.1); for (let i = 0; i <= n; i++) { const x = -w / 2 + (w * i) / n; ring(t, DK.gold, x, 0, 0, 0.19, 0.035, GOLD, 0, Math.PI / 2, 10, 4); rod(t, DK.rope, [x, -0.1, 0], [x, -0.5, 0], 0.02, 0.02, 4); t.add(new THREE.LatheGeometry([[0.001, 0.2], [0.06, 0.18], [0.09, 0.08], [0.15, -0.04], [0.16, -0.08]].map(([a, b]) => new THREE.Vector2(a, b)), 10), DK.gold, at(x, -0.66, 0), { k: GOLD }); ball(t, DK.gold, x, -0.78, 0, 0.05, GOLD, 1, 6); }
      const o = new THREE.Mesh(build(t), mat); o.castShadow = false; g.add(o);
      const t2 = new Soup(), c = new THREE.CylinderGeometry(1, 1, w * 0.985, 20, Math.round(w * 1.4)); c.rotateZ(Math.PI / 2); const P = c.attributes.position, tie = w / n; for (let i = 0; i < P.count; i++) { const x = P.getX(i), k = (0.86 + 0.20 * Math.pow(Math.abs(Math.sin(((x + w / 2) / tie) * Math.PI)), 0.6)) * (1 + 0.05 * Math.sin(x * 2.9)); P.setY(i, P.getY(i) * k); P.setZ(i, P.getZ(i) * k); } c.computeVertexNormals();
      t2.add(c, (x, y, z, o) => { const a = Math.atan2(z, y); o.copy(DK.clothDark).lerp(DK.cloth, clamp(0.40 + 0.40 * Math.sin(a * 5 + x * 0.9) * Math.sin(a * 2 + 1) + 0.15 * y, 0, 1)); }); for (let i = 1; i < n; i++) t2.add(new THREE.TorusGeometry(0.90, 0.075, 5, 16), DK.gold, at(-w / 2 + tie * i, 0, 0, 1, 0, Math.PI / 2), { k: GOLD }); for (let i = 0; i < w * 1.7; i++) { const a = h1(i * 3 + w) * 2.4 - 0.5, x = (h1(i) - 0.5) * w * 0.96; t2.add(new THREE.OctahedronGeometry(0.05 + 0.04 * h1(i * 7), 0), 0xdfe6ff, at(x, Math.cos(a) * 1.02, Math.sin(a) * 1.02), { k: 1.8 }); }
      const roll = new THREE.Mesh(build(t2), mat); g.add(roll); g.position.set((s.x0 + s.x1) / 2, SAIL.foot, SAIL.z + 0.25); this.group.add(g); this.list.push(g); this.rolls.push(roll);
    }
  }
  update(cx: number) { SAILS.forEach((s, n) => { const g = this.list[n], up = SHIP.up[n].value, r = 0.10 + 0.72 * Math.sqrt(up); g.visible = cx > s.x0 - 22 && cx < s.x1 + 22; g.position.y = SAIL.foot + (SAIL.top - 0.6 - SAIL.foot) * up; this.rolls[n].scale.set(1, r, r); this.rolls[n].position.y = r * 0.9; }); }
}
export function build(t: Soup) { const g = new THREE.BufferGeometry(), f = (k: string, a: number[], n: number) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n)); f('position', t.p, 3); f('normal', t.n, 3); f('color', t.c, 3); f('aK', t.k, 2); t.p = t.n = t.c = t.k = []; return g; }

// ---------------------------------------------------------------- pennants
export interface Flag { x: number; y: number; z: number; l: number; c: number; w?: number }
/** Long forked pennants. `uWarn` lifts their tips and makes them shiver in the last second before a gust; `uOn` lays them out straight. */
export function pennants(list: Flag[], u: { uOn: { value: number }; uWarn: { value: number } }) {
  const g = new THREE.InstancedBufferGeometry(), N = 18, p: number[] = [], ix: number[] = []; for (let i = 0; i <= N; i++) p.push(i / N, 1, 0, i / N, -1, 0); for (let i = 0; i < N; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); inst(g, 'aP', list.flatMap(f => [f.x, f.y, f.z, f.l]), 4); const q = C(0), cols = [DK.coral, DK.saffron, DK.rose, DK.teal]; inst(g, 'aC', list.flatMap(f => { q.copy(cols[f.c % 4]); return [q.r, q.g, q.b, f.w ?? 0.24]; }), 4);
  return fixed(g, new THREE.ShaderMaterial({ uniforms: { ...base(), ...u, uDawn: U.uDawn, uFlame: SHIP.flame }, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `attribute vec4 aP, aC; uniform float uTime, uOn, uWarn; varying vec3 vC, vP; varying vec2 vU; varying float vS; uniform sampler2D uLife; uniform float uDawn;
      void main(){ float L = aP.w, u = position.x, ph = uTime * mix(2.0, 13.0, uOn) + aP.x * 1.7, on = clamp(uOn + uWarn * uWarn * 0.62, 0.0, 1.0), sh = uWarn * (1.0 - uOn) * 0.10; vec3 c = aP.xyz; vec2 t = vec2(0.0);
        for (int k = 0; k < 8; k++) { float s = u * (float(k) + 0.5) / 8.0, a = mix(-1.42 + 0.35 * s + 0.10 * sin(uTime * 1.3 + aP.x - s * 3.0), 0.02 - 0.07 * s, on) + (0.30 * uOn + 0.05) * sin(ph - s * 8.0) * (0.35 + s) + sh * sin(uTime * 41.0 - s * 14.0); t = vec2(cos(a), sin(a)); c.xy += t * u * L / 8.0; }
        float w = aC.w * (1.0 - 0.62 * u); c.xy += vec2(-t.y, t.x) * position.y * w; c.z += 0.10 * sin(ph - u * 8.0) * u; vU = vec2(u, position.y); vS = 0.72 + 0.30 * sin(ph - u * 8.0 + 0.8) * mix(0.4, 1.0, on); vP = c; float l = max(texture2D(uLife, vec2((c.x + 30.0) / 250.0, (c.y + 12.0) / 60.0)).r, uDawn); vC = mix(mix(vec3(dot(aC.rgb, vec3(0.33))), aC.rgb, 0.55) * vec3(0.62, 0.66, 0.95), aC.rgb, l); gl_Position = projectionMatrix * viewMatrix * vec4(c, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec3 vC, vP; varying vec2 vU; varying float vS; uniform vec4 uFlame; void main(){ if (vU.x > 0.80 && abs(vU.y) < (vU.x - 0.80) * 4.6) discard; vec3 c = vC * vS; c = mix(c, vec3(1.0, 0.86, 0.62) * vS * (0.5 + 0.5 * vC), step(0.74, abs(vU.y)) * 0.65); c = mix(c, vec3(1.0, 0.88, 0.66) * vS, smoothstep(0.30, 0.24, length(vec2((vU.x - 0.16) * 4.6, vU.y)))); c += c * vec3(1.0, 0.6, 0.3) * uFlame.w * 1.4 / (1.0 + 0.08 * dot(uFlame.xyz - vP, uFlame.xyz - vP)); gl_FragColor = vec4(c, 1.0); ${TAIL} }` }), 0);
}

/** The wind over a gap: long soft streaks and a few scraps of sailcloth, seen only while it blows. */
export function gusts(u: { uOn: { value: number }; uWarn: { value: number } }) {
  const W = level.winds, A: number[] = [], B: number[] = [], g = new THREE.InstancedBufferGeometry(), S = 26, p: number[] = [], ix: number[] = []; for (let i = 0; i <= S; i++) p.push(i / S, -1, 0, i / S, 1, 0); for (let i = 0; i < S; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix);
  W.forEach((w, i) => { const n = Math.round(w.w * w.h * 0.21); for (let k = 0; k < n; k++) { const q = k * 7.3 + i * 31; A.push(w.x - 0.6, w.y + w.h * (0.03 + 0.94 * ((k + 0.5) / n)), w.w + 1.2, h1(q)); B.push(2.2 + h1(q + 1) * 3.2, 0.018 + 0.034 * h1(q + 2), (h1(q + 3) - 0.62) * 2.4, h1(q + 4)); } }); inst(g, 'aA', A, 4); inst(g, 'aB', B, 4);
  return fixed(g, new THREE.ShaderMaterial({ uniforms: { ...base(), ...u, uTrav: SHIP.trav }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `attribute vec4 aA, aB; uniform float uTime, uOn, uWarn, uTrav; varying float vA, vV, vK; vec3 path(float d){ return vec3(aA.x + d, aA.y + sin(d * 0.8 + aA.w * 20.0) * (0.12 + 0.30 * aB.w), aB.z); }
      void main(){ float L = aB.x, span = aA.z + L, head = mod(aA.w * span + uTrav * (0.9 + 0.5 * aB.w), span), k = position.x, d = head - L * (1.0 - k), h = d / aA.z; vec3 a = path(d), b = path(d + 0.06); vA = (uOn + 0.10 * uWarn) * smoothstep(0.0, 0.08, h) * smoothstep(1.02, 0.88, h) * sin(3.1416 * pow(k, 1.6)); vec4 va = viewMatrix * vec4(a, 1.0), vb = viewMatrix * vec4(b, 1.0); vec2 t = normalize(vb.xy - va.xy + 1e-5); va.xy += vec2(-t.y, t.x) * position.y * step(0.004, vA) * aB.y * (0.4 + sin(3.1416 * k)); vV = position.y; vK = aB.z; gl_Position = projectionMatrix * va; }`,
    fragmentShader: `varying float vA, vV, vK; void main(){ gl_FragColor = vec4(mix(vec3(0.80, 0.80, 1.0), vec3(1.0, 0.93, 0.84), smoothstep(-1.4, 0.8, vK)), vA * (1.0 - vV * vV) * 0.72); ${TAIL} }` }), 6);
}
