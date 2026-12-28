/** The board's land: a country cut from sheets of paper like a contour map, its deep rim, the dry gap with the pillar in it, and what grows and lies about on it. */
import * as THREE from 'three';
import { rng } from '../../art';
import { h1 } from '../../scenery-kit';
import { sheet } from '../../board/space';
import { B, C, FOOT, HEADER, Kit, NIGHT, OUT, OUTSIDE, PILLAR, PILLOW, POOLS, SHEETS, SLOT, CORNER, V, X, Z, ball, base, box, clamp, cut, edge, fbm, feather, flat, gap, land, lerp, mat, outside, pillar, quad, rod, roadAway, st, topo, tri } from './kit';
import { TWO } from './web';

const NODES = TWO.nodes, n2 = (v: number) => v.toFixed(3);

// ------------------------------------------------------------------ measured once, read by every shader that paints the ground
const C0 = -2.2, CW = 20.4, R0 = -2.4, RH = 12.6, TW = 510, TH = 315;
function measure() {
  const a = new Uint16Array(TW * TH * 4), h = THREE.DataUtils.toHalfFloat;
  for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) { const c = C0 + ((i + 0.5) / TW) * CW, r = R0 + ((j + 0.5) / TH) * RH, k = (j * TW + i) * 4; a[k] = h(edge(c, r)); a[k + 1] = h(Math.max(gap(c, r), -pillar(c, r))); a[k + 2] = h(roadAway(c, r)); a[k + 3] = h(topo(c, r)); }
  const t = sheet(new THREE.DataTexture(a, TW, TH, THREE.RGBAFormat, THREE.HalfFloatType)); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return { value: t };
}
const PRINTS: [number, number, number][] = [[2.95, 5.05, 0.5], [3.75, 5.35, 0.9], [1.15, 5.2, -0.5], [5.95, 7.25, 1.2], [6.35, 6.75, 0.9], [2.15, 6.85, 0.2], [2.2, 7.75, -0.3], [7.25, 6.2, 0.5], [9.2, 6.6, -0.6]];
const SIZE = B.uS.value.length, W2 = (c: number, r: number) => `vec2(${n2(X(c))}, ${n2(Z(r))})`;
const LOOKUP = /* glsl */ `const int PS[8] = int[8](${POOLS.slice(0, 8).map(q => st(q.id)).join(', ')}); const vec2 PL[8] = vec2[8](${POOLS.slice(0, 8).map(q => W2(q.c, q.r)).join(', ')}); const vec3 PR[9] = vec3[9](${PRINTS.map(q => `vec3(${n2(q[0])}, ${n2(q[1])}, ${n2(q[2])})`).join(', ')}); uniform sampler2D uMap; vec2 cellOf(vec2 w){ return w + vec2(8.0, 4.0); } vec4 look(vec2 c){ return texture2D(uMap, vec2((c.x - (${n2(C0)})) / ${n2(CW)}, (c.y - (${n2(R0)})) / ${n2(RH)})); }`;
/** The corner rolls up over the line along which it is cut: slim at the front, fatter towards the back. Gives back how far beyond the fold a point of the paper lies, 0 where it lies flat. */
const CURL = (() => { const [[a, b], [c, d]] = CORNER, l = Math.hypot(a - c, b - d); return /* glsl */ `float curlUp(inout vec3 p, inout vec3 n){ float k = uS[${SLOT.curl}], s = outAt(p.xz); if (k <= 0.0 || s < -0.5) return 0.0;
  float along = clamp(dot(p.xz - ${W2(c, d)}, vec2(${n2((a - c) / l)}, ${n2((b - d) / l)})) / 4.6, 0.0, 1.0), slim = mix(0.095, 0.25, along), e = 1.0 - pow(1.0 - k, 2.6) - 0.05 * sin(k * 9.42) * (1.0 - k), R = mix(0.75, slim, e), from = mix(3.1, -0.25 * slim, e), out_ = s - from; if (out_ <= 0.0) return 0.0;
  float a = out_ / R, r = R * max(0.35, 1.0 - 0.035 * a); vec2 o = vec2(${n2(OUT.c)}, ${n2(OUT.r)}); p.xz += o * (from + r * sin(a) - s); p.y += R - r * cos(a); n = normalize(vec3(-o.x * sin(a), cos(a), -o.y * sin(a))); return out_; }`; })();
/** Where his foot stood so long there is a round hole in the paper at the end. */
export const HOLE_AT = { c: 2.86, r: 3.06, w: 0.47, d: 0.43 };
const HOLE = /* glsl */ `float holeAt(vec2 w){ float k = uS[${SLOT.hole}]; if (k <= 0.0) return 9.0; k = 1.0 - pow(1.0 - k, 2.5); vec2 v = w - ${W2(HOLE_AT.c, HOLE_AT.r)}; float a = atan(v.y, v.x); return (length(v / vec2(${n2(HOLE_AT.w)}, ${n2(HOLE_AT.d)})) - k * (1.0 + 0.03 * sin(a * 3.0) + 0.02 * sin(a * 7.0 + 1.0))) * 0.45; }`;
function groundMat(map: { value: THREE.Texture }) {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, envMapIntensity: 0, fog: false, side: THREE.DoubleSide }), K = 7.5;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, B, { uMap: map });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vMW; varying float vRoll; uniform float uS[${SIZE}]; ${OUTSIDE} ${CURL}`)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 rolled = position; vRoll = curlUp(rolled, objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed = rolled; vMW = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vMW; varying float vRoll; ${HEADER} ${NIGHT} ${LOOKUP} ${HOLE}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec4 M; { M = look(cellOf(vMW.xz)); if (min(M.r, M.g) < 0.0 || holeAt(vMW.xz) < 0.0) discard; }')
      .replace('#include <opaque_fragment>', /* glsl */ `
        { vec2 w = vMW.xz, p = cellOf(w); vec3 wn = inverseTransformDirection(normal, viewMatrix); float sun = min(1.1, reflectedLight.directDiffuse.g * 0.93); Night N = nightAt(w);
          // sheet upon sheet: where the height crosses a step there is a cut edge, bright towards the sun, with a blue shadow on the sheet below
          float e = 0.05, hx = look(p + vec2(e, 0.0)).a - look(p - vec2(e, 0.0)).a, hz = look(p + vec2(0.0, e)).a - look(p - vec2(0.0, e)).a; vec2 g = vec2(hx, hz) / (2.0 * e) * ${n2(K)}; float gl = max(length(g), 0.12), t = M.a * ${n2(K)}, f = fract(t), up = (1.0 - f) / gl, dn = f / gl, face = dot(g / gl, normalize(vec2(-0.55, 0.85)));
          float steps = floor(t), under = pow(smoothstep(0.30, 0.0, up), 1.6) * (0.45 + 0.55 * smoothstep(-0.2, 0.9, -face)), lip = smoothstep(0.050, 0.030, dn) * step(0.0001, steps), ink = smoothstep(0.018, 0.006, dn) * step(0.0001, steps);
          vec3 tint = DYE, glow = lampLight(vMW, wn), day = vec3(0.0), night = vec3(0.0); float grain = uFine > 0.5 ? 0.955 + 0.05 * vn(p * 24.0) + 0.05 * vn(p * vec2(90.0, 40.0)) : 1.0, wide = max(length(fwidth(p)), 0.0005), rim = min(M.r, M.g); float high = clamp(steps / 5.0, 0.0, 1.0); vec3 ivory = vec3(0.97, 0.90, 0.755), sheet = mix(mix(tint, ivory, 0.05) * vec3(0.98, 0.93, 0.93), mix(tint, ivory, 0.32), high) * grain;
          if (N.d > -0.06) { day = sheet * noonLight(sun, wn); day = mix(day, day * vec3(0.50, 0.58, 0.95), under * 0.80); day = mix(day, vec3(1.25, 1.15, 0.98), lip * 0.42 * smoothstep(-0.5, 0.6, face)); day = mix(day, vec3(0.16, 0.22, 0.66), ink * 0.38);
          // the edge of the land, the lip of the gap, and a soft blue under the roads
          day = mix(day, vec3(0.10, 0.15, 0.55), smoothstep(0.045, 0.025, rim) * 0.85); day *= 1.0 - vec3(0.32, 0.24, 0.05) * smoothstep(0.42, 0.18, M.b) ;
          // a round dent where a pool is going to be
          for (int i = 0; i < ${NODES.filter(n => n.kind === 'level' || n.kind === 'fortress').length}; i++) { float s = uS[PS[i]]; if (s <= 0.0 || s >= 2.0) continue; float q = poolOf(i), k = min(s, 1.0) * clamp(2.0 - s, 0.0, 1.0); vec2 o = normalize(w - PL[i]); float side = dot(o, normalize(vec2(-0.55, 0.85))); day *= 1.0 - k * vec3(0.22, 0.17, 0.03) * smoothstep(0.02, -0.02, q); day *= 1.0 - k * vec3(0.55, 0.45, 0.10) * smoothstep(0.02, -0.02, q) * exp(min(q, 0.0) * 9.0) * smoothstep(-0.7, 0.8, side); day += k * vec3(0.5, 0.42, 0.28) * smoothstep(0.045, 0.015, abs(q - 0.02)) * smoothstep(0.3, -0.8, side); }
          // three-toed prints, as if somebody very big had gone for a walk before he stood still
          if (uFine > 0.5) for (int i = 0; i < 9; i++) { vec2 v = p - PR[i].xy; if (dot(v, v) > 0.25) continue; float a = PR[i].z, cs = cos(a), sn = sin(a); v = vec2(cs * v.x + sn * v.y, -sn * v.x + cs * v.y); float q = 9.0; for (int k = -1; k < 2; k++) { float b = float(k) * 0.62; vec2 e = vec2(sin(b), -cos(b)) * 0.30; float h = clamp(dot(v, e) / dot(e, e), 0.0, 1.0); q = min(q, length(v - e * h) - 0.036 * (1.0 - 0.45 * h)); } q = min(q, length(v - vec2(0.0, 0.05)) - 0.055); day *= 1.0 - vec3(0.42, 0.32, 0.06) * smoothstep(0.012, -0.012, q); day += vec3(0.16, 0.14, 0.10) * smoothstep(0.03, 0.012, abs(q - 0.02)) * smoothstep(0.0, 0.4, v.y + 0.3); }
          day += sheet * glow * 0.12; }
          // ink soaked into the same paper: clouds of a second colour, stars, the steps still to be felt
          if (N.d < 0.06) { float a = fbm(p * 0.75 + 3.0), b = fbm(p * 1.7 - 7.0 + a * 1.8), c = uFine > 0.5 ? fbm(p * 5.0) : 0.47; night = N.deep * (0.30 + 1.15 * a) * mix(0.55, 1.05, smoothstep(-1.0, 0.0, N.d)) + N.mist * (0.40 * smoothstep(0.52, 0.86, b) + 0.20 * exp(max(-abs(N.d + 0.30), -3.0) * 9.0)); night *= 0.70 + 0.55 * c; night *= 1.0 - 0.45 * under; night += N.mist * lip * 0.10;
          night += pinsAt(p, N.star, 0.95, wide) * (1.0 - 0.75 * smoothstep(0.40, 0.24, M.b)) + glow * (N.mist * 0.35 + vec3(0.16, 0.10, 0.07)) + N.deep * sun * 0.35; 
          { float all = uS[${SLOT.lights}]; if (all > 0.0) { float v = 0.5 + 0.5 * sin(p.x * 0.50 + p.y * 1.05 + 2.4 * vn(p * 0.33 + uTime * 0.025) - uTime * 0.13), rays = 0.60 + 0.40 * vn(vec2(p.x * 5.5 + p.y * 2.0, p.y * 0.5 + uTime * 0.10)); night += all * v * v * v * v * rays * mix(vec3(0.03, 0.62, 0.38), vec3(0.46, 0.14, 0.72), smoothstep(0.38, 0.66, vn(p * 0.42 + 4.0))) * 0.60; } }
          night = mix(night, vec3(0.9, 0.55, 0.35) * 0.4 + N.mist * 0.4, smoothstep(0.045, 0.02, rim) * 0.8); }
          vec3 o = meet(day, night, N.d);
          // the small round night he carries with him, three stars in it
          float h = distance(w, uHero.xz) - 0.66 - 0.03 * sin(atan(w.y - uHero.z, w.x - uHero.x) * 5.0 + uTime * 0.6), k = smoothstep(0.03, -0.03, h) * step(0.0, N.d); vec3 his = vec3(0.045, 0.030, 0.165) + vec3(0.16, 0.05, 0.20) * exp(h * 3.5) + glow * vec3(0.30, 0.17, 0.12); for (int i = 0; i < 3; i++) { float q = float(i) * 2.1 + 0.6 + uTime * 0.12; vec2 s = w - uHero.xz - vec2(cos(q), sin(q)) * (0.46 + 0.05 * float(i)); his += vec3(1.6, 1.4, 1.0) * (smoothstep(0.034, 0.016, length(s)) + 0.35 * (exp(-abs(s.x) * 40.0 - abs(s.y) * 160.0) + exp(-abs(s.y) * 40.0 - abs(s.x) * 160.0))) * (0.7 + 0.3 * sin(uTime * 2.0 + q * 3.0)); } o = mix(o, his, k * 0.96); o = mix(o, vec3(1.5, 0.75, 0.42), smoothstep(0.036, 0.014, abs(h)) * step(0.0, N.d) * 0.85); o *= 1.0 - (1.0 - k) * step(0.0, N.d) * 0.35 * vec3(0.8, 0.7, 0.2) * smoothstep(0.35, 0.0, h);
          // round the hole that his foot has left, the cut edge of the paper
          { float q = holeAt(w); o = mix(o, vec3(1.35, 0.80, 0.40), smoothstep(0.055, 0.03, q) * step(0.001, uS[${SLOT.hole}])); }
          // the corner, curled up: the back of the paper, plain, with a faint blue weave
          if (vRoll > 0.0 && !gl_FrontFacing) { float weave = 0.93 + 0.07 * step(0.5, fract((p.x + p.y) * 9.0)); vec3 back = mix(vec3(0.99, 0.86, 0.66), vec3(0.80, 0.62, 0.86), smoothstep(0.7, 1.0, sin(vRoll * 5.0)) * 0.35) * weave * grain; vec3 lit_ = back * noonLight(sun, wn), dim = back * (vec3(0.20, 0.20, 0.46) * (0.9 + 0.4 * wn.y) + vec3(0.62, 0.60, 0.95) * sun * 0.75 + glow * 0.5); o = mix(lit_, dim, ink01(N.d)); }
          else if (vRoll > 0.0) o *= 0.62;
          outgoingLight = o; }
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'ground two'; return m;
}
function ground(map: { value: THREE.Texture }) {
  const S = 0.14, x0 = -9.7, z0 = -5.8, nx = Math.ceil(19.4 / S), nz = Math.ceil(11.6 / S), p: number[] = [], ix: number[] = [], on: boolean[] = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * S, z = z0 + j * S, c = x + 8, r = z + 4; p.push(x, land(c, r), z); on.push(edge(c, r) > -0.15 && Math.max(gap(c, r), -pillar(c, r)) > -0.15); }
  // where the corner curls the net is finer, but lies just as high
  const FINE = 4; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; if (!(on[a] || on[b] || on[c] || on[d])) continue; const x = x0 + i * S, z = z0 + j * S; if (outside(x + S + 8, z + S + 4) < -0.3) { ix.push(a, c, b, b, c, d); continue; }
    const o = p.length / 3, h = [a, b, c, d].map(k => p[k * 3 + 1]); for (let v = 0; v <= FINE; v++) for (let u = 0; u <= FINE; u++) { const f = u / FINE, g = v / FINE; p.push(x + f * S, f + g < 1 ? h[0] + (h[1] - h[0]) * f + (h[2] - h[0]) * g : h[3] + (h[2] - h[3]) * (1 - f) + (h[1] - h[3]) * (1 - g), z + g * S); } for (let v = 0; v < FINE; v++) for (let u = 0; u < FINE; u++) { const A = o + v * (FINE + 1) + u, B2 = A + 1, D = A + FINE + 1; ix.push(A, D, B2, B2, D, D + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const o = new THREE.Mesh(g, groundMat(map)); o.receiveShadow = true; o.renderOrder = 5; /* after all that stands on it: what they cover is not painted */ return o;
}

// ------------------------------------------------------------------ thickness: sheets under the rim, down into the gap, and the pillar
type Pt = { c: number; r: number; nx: number; nz: number };
/** The line where `f` is 0, walked round (c0, r0); each point knows the way out. */
function ring(f: (c: number, r: number) => number, c0: number, r0: number, sx: number, N: number, far: number): Pt[] {
  const P: Pt[] = []; for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, dx = Math.cos(a) * sx, dz = Math.sin(a); let t = 0.05; while (f(c0 + dx * t, r0 + dz * t) > 0 && t < far) t += 0.05; let lo = t - 0.05, hi = t; for (let k = 0; k < 9; k++) { const m = (lo + hi) / 2; if (f(c0 + dx * m, r0 + dz * m) > 0) lo = m; else hi = m; } P.push({ c: c0 + dx * lo, r: r0 + dz * lo, nx: 0, nz: 0 }); }
  P.forEach((p, i) => { const a = P[(i + N - 1) % N], b = P[(i + 1) % N], l = Math.hypot(b.c - a.c, b.r - a.r) || 1; p.nx = (b.r - a.r) / l; p.nz = -(b.c - a.c) / l; }); return P;
}
/** A stack of thick sheets along a ring: each a cut edge and the ledge it leaves on the sheet below. `out(k, i)`: how far sheet `k` reaches beyond the line; `y(k, i)`: its top. */
function stack(t: Kit, P: Pt[], n: number, out: (k: number, i: number) => number, y: (k: number, i: number) => number, wall: THREE.Color[], ledge: THREE.Color[]) {
  const N = P.length, at = (i: number, o: number, h: number) => { const p = P[i % N]; return V(X(p.c + p.nx * o), h, Z(p.r + p.nz * o)); };
  for (let k = 0; k < n; k++) for (let i = 0; i < N; i++) { const j = i + 1, o0 = out(k, i), o1 = out(k, j % N), t0 = y(k, i), t1 = y(k, j % N), b0 = y(k + 1, i), b1 = y(k + 1, j % N), q0 = out(k + 1, i), q1 = out(k + 1, j % N); const A = at(i, o0, t0), D = at(j, o1, t1), E = at(i, o0, b0), F = at(j, o1, b1), G = at(i, q0, b0), H = at(j, q1, b1), p = P[i];
    for (const [a, b, c, col, nx, ny, nz] of [[A, E, D, wall[k], p.nx, 0.15, p.nz], [D, E, F, wall[k], p.nx, 0.15, p.nz], [E, G, F, ledge[k], 0, 1, 0], [F, G, H, ledge[k], 0, 1, 0]] as [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Color, number, number, number][]) { const g = b.clone().sub(a).cross(c.clone().sub(a)); for (const v of g.x * nx + g.y * ny + g.z * nz < 0 ? [a, c, b] : [a, b, c]) t.vert(v.x, v.y, v.z, nx, ny, nz, col); } }
}
const shades = (n: number, a: number, b: number, c: number) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return u < 0.5 ? C(a).lerp(C(b), u * 2) : C(b).lerp(C(c), u * 2 - 1); });
function depths(t: Kit) {
  t.free().loose().day = 1; t.slot = SLOT.one; const wob = (k: number, i: number, a: number, b: number) => a * (fbm(i * 0.11 + k * 7.3, k * 3.1) - 0.5) + b * Math.sin(i * 0.23 + k * 1.9);
  // under the rim: each sheet a little further in and a little bluer
  { const P = ring(edge, 8, 3.95, 1.7, 220, 9), top = P.map(p => land(p.c, p.r)); stack(t, P, 8, (k, i) => (k ? lerp(-0.13, 0.055, clamp(P[i].nz * 1.5, 0, 1)) * Math.min(k, 9 - k) - 0.02 * k + wob(k, i, 0.16, 0.04) : 0), (k, i) => top[i] - (k ? 0.03 + k * 0.17 : 0.0), ['#fff0cc', '#ffd98c', '#ffb878', '#ff9488', '#e985b4', '#b487dc', '#7f86ea', '#4f62d0', '#3a48b0'].map(C), ['#fff6dc', '#ffe6ae', '#ffcb96', '#ffaca2', '#f4a0c8', '#c8a2ee', '#98a0f6', '#6478e0', '#4a58c0'].map(C)); }
  // down into the gap: the same sheets, the other way round
  { const P = ring((c, r) => -gap(c, r), 11.5, 4.68, 0.55, 150, 5), top = P.map(p => land(p.c, p.r)); P.forEach(p => { p.nx = -p.nx; p.nz = -p.nz; }); stack(t, P, 6, (k, i) => (k ? 0.10 * k - 0.05 + wob(k, i, 0.20, 0.035) : 0), (k, i) => top[i] - (k ? 0.02 + k * 0.27 : 0), shades(6, 0xe9e2f2, 0x7f92e0, 0x2c3aa0), shades(6, 0xc6cff4, 0x6478d4, 0x232f8c));
    // its floor, where something round once lay for a long time
    const y = base(4.7) - 1.66; t.add(new THREE.PlaneGeometry(4.2, 6.2, 1, 1).rotateX(-Math.PI / 2), 0x1c2578, mat(X(11.5), y, Z(4.7))); for (let i = 0; i < 9; i++) { const a = i * 0.7; t.add(new THREE.RingGeometry(0.35 + i * 0.27, 0.37 + i * 0.27, 40).rotateX(-Math.PI / 2), 0x4658c8, mat(X(11.5 + 0.1 * Math.sin(a)), y + 0.012, Z(4.9), 0, 0, 0, 0.8, 1, 1.15)); } }
  hole(t);
  // the pillar: many sheets, none quite on the other
  { const P = ring((c, r) => -pillar(c, r), PILLAR.c, PILLAR.r, 1.3, 46, 2), top = P.map(p => land(p.c, p.r)); stack(t, P, 11, (k, i) => (k ? -0.10 + 0.12 * (h1(k * 3.7) - 0.4) + wob(k, i, 0.12, 0.03) - 0.02 * k : 0), (k, i) => top[i] - k * 0.155, shades(11, 0xfff0d0, 0xa8b6f0, 0x4252bc), shades(11, 0xf0dcc0, 0x8ea0e4, 0x3a48ac)); }
}

/** Under the paper where his foot stood: round sheets, each a little smaller, and steps that go down into the dark. Nobody sees it until the hole is there. */
function hole(t: Kit) {
  const { c, r, w, d } = HOLE_AT, x = X(c), z = Z(r), y = land(c, r), N = 40, n = 7, side = shades(n, 0xffc58a, 0xb45aa8, 0x1a1660), P = (i: number, k: number, h: number) => { const a = (i / N) * 6.283, q = 1.06 - 0.03 * k; return V(x + Math.cos(a) * w * q, h, z + Math.sin(a) * d * q); };
  t.day = 1; for (let k = 0; k < n; k++) for (let i = 0; i < N; i++) { const h0 = y - 0.01 - k * 0.17, h1 = h0 - 0.17, a = P(i, k, h0), b = P(i + 1, k, h0), e = P(i, k, h1), f = P(i + 1, k, h1), g = P(i, k + 1, h1), q = P(i + 1, k + 1, h1), m = V(x, h0, z); t.heart = m.multiplyScalar(-1).addScaledVector(a, 2); quad(t, a, e, f, b, side[k]); t.heart = V(x, h1 - 1, z); quad(t, e, g, q, f, side[Math.min(n, k + 1)]); } t.heart = null;
  t.add(new THREE.CircleGeometry(0.6, 24).rotateX(-Math.PI / 2), 0x080a30, mat(x, y - 0.01 - n * 0.17, z)); for (let k = 0; k < 7; k++) { const u = k / 6, zz = z + d * (0.86 - 1.62 * u), h = y - 0.10 - k * 0.125, s = 0.30 - 0.015 * k, q = C(0xffe9c4).lerp(C(0x7a5ad0), Math.min(1, u * 1.15)); box(t, q, s * 2, 0.03, 0.135, x, h, zz); box(t, C(0xc86a90).lerp(C(0x1c1a68), u), s * 2 - 0.03, 0.12, 0.012, x, h - 0.065, zz + 0.062); }
  t.glowSlot = SLOT.hole; t.lit(1.7, () => { for (const [a, b, s] of [[-0.1, 0.05, 0.020], [0.16, -0.10, 0.014], [0.03, -0.22, 0.017]]) t.add(new THREE.OctahedronGeometry(s), 0xffe6a8, mat(x + a, y - 1.12, z + b)); }); t.glowSlot = SLOT.one;
}

// ------------------------------------------------------------------ what lies and grows on it
const feet = [...Object.values(FOOT), [15.5, 7.55], [14.86, 6.58], [14.52, 7.42]], free = (c: number, r: number, d: number) => feet.every(p => Math.hypot(p[0] - c, (p[1] - r) * 1.1) > d);
/** Room for a thing `h` high and `w` wide that hides no road and no lantern. */
const clear = (c: number, r: number, h: number, w = 0.15) => Math.abs(outside(c, r) + 0.12) > w && Math.abs(Math.hypot((X(c) - PILLOW.x) / PILLOW.w, (Z(r) - PILLOW.z) / PILLOW.d) - 1) > w * 0.8 && Math.hypot(c - HOLE_AT.c, r - HOLE_AT.r) > 0.75 && edge(c, r) > 0.24 && Math.max(gap(c, r), -pillar(c, r)) > 0.24 && roadAway(c, r) > w + 0.26 && Math.abs(c - 11) + (r > 1 && r < 8.4 ? 0 : 9) > w + 0.4 && !(c > 14.7 && r > 6.6 && c + 0.67 * r > 19.6) && [0.35, 0.7, 1].every(k => roadAway(c - w, r - h * 0.85 * k) > 0.25 && roadAway(c + w, r - h * 0.85 * k) > 0.25) && NODES.every(n => Math.hypot(n.x - c, n.y + 0.55 - r) > 0.6 && !(Math.abs(n.x - c) < 0.42 + w && r > n.y - 0.2 && r - h * 0.95 < n.y + 0.9));
const hill = (c: number, r: number) => HILLS.every(q => Math.hypot(q[0] - c, (q[1] - r) * 1.3) > q[2] + 0.12);
const HOME = (c: number, r: number) => { let a = SHEETS[0][0], d = 99; for (const s of SHEETS) { const q = Math.hypot(c - s[1], r - s[2]) / s[3]; if (q < d) { d = q; a = s[0]; } } return a; };

/** A small sunflower: a stalk, a ring of petals, a dark round face that looks straight up at the sun. */
export function sunflower(t: Kit, x: number, y: number, z: number, h: number, s: number, lean: [number, number], R: () => number) {
  const top = V(x + lean[0], y + h, z + lean[1]); t.tint(0.55, () => rod(t, 0x7f9a4c, V(x, y, z), top, 0.013 * s, 4, 0.010 * s)); const n = 11, a0 = R() * 6; t.tint(1, () => { for (let i = 0; i < n; i++) { const a = a0 + (i / n) * 6.283, d = V(Math.cos(a), 0.25, Math.sin(a) * 0.95), e = V(-Math.sin(a), 0, Math.cos(a)); tri(t, top.clone().addScaledVector(d, 0.03 * s).addScaledVector(e, 0.040 * s), top.clone().addScaledVector(d, 0.03 * s).addScaledVector(e, -0.040 * s), top.clone().addScaledVector(d, 0.150 * s), C(i % 2 ? 0xffb326 : 0xffdc5c), [0.012, 0.012, 0.012], 0.9); } t.add(new THREE.CylinderGeometry(0.046 * s, 0.040 * s, 0.03 * s, 9), 0xa8501e, mat(top.x, top.y + 0.012, top.z)); });
}
export function sheep(t: Kit, x: number, y: number, z: number, s: number, ry: number) {
  const c = Math.cos(ry), n = Math.sin(ry), at = (a: number, b: number, d: number): [number, number, number] => [x + (a * c + d * n) * s, y + b * s, z + (-a * n + d * c) * s]; t.tint(0.6, () => { for (const [a, b, d, r] of [[0, 0.13, 0, 0.105], [-0.09, 0.12, 0.02, 0.08], [0.085, 0.13, -0.01, 0.08], [0.0, 0.19, 0.0, 0.08]]) t.add(new THREE.IcosahedronGeometry(r * s, 1), 0xfffdf6, mat(...at(a, b, d), 0, 0, 0, 1, 0.9, 1)); }); t.tint(1, () => { t.add(new THREE.SphereGeometry(0.052 * s, 8, 6), 0x34406e, mat(...at(0.17, 0.14, 0.02), ry, 0, -0.5, 1.25, 0.9, 0.85)); for (const [a, d] of [[-0.07, 0.05], [0.07, 0.05], [-0.07, -0.05], [0.07, -0.05]]) t.add(new THREE.BoxGeometry(0.022 * s, 0.09 * s, 0.022 * s), 0x34406e, mat(...at(a, 0.035, d))); });
}
/** A tree of tissue paper that opens like a honeycomb: a round of pleats on a stem, sometimes one upon another. */
function tuft(t: Kit, x: number, y: number, z: number, s: number, a: number, b: number, kind: number) {
  t.tint(0.7, () => rod(t, 0xc88a6a, V(x, y - 0.03, z), V(x, y + 0.26 * s, z), 0.022, 5, 0.016)); const N = 18, qa = C(a), qb = C(b);
  const round = (cy: number, r: number, tall: number, point: number) => { const at = (i: number, k: number) => { const q = (i / N) * 6.283, v = k * Math.PI, w = r * Math.pow(Math.sin(v), point) * (i % 2 ? 1 : 0.84); return V(x + Math.cos(q) * w, cy + Math.cos(v) * tall, z + Math.sin(q) * w); }; const M = 6; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const k0 = Math.max(0.02, j / M), k1 = Math.min(0.98, (j + 1) / M), col = qa.clone().lerp(qb, 1 - (j + 0.5) / M).multiplyScalar(i % 2 ? 0.93 : 1.04), w = 0.012; quad(t, at(i, k0), at(i + 1, k0), at(i + 1, k1), at(i, k1), col, [w, w, w, w]); } };
  t.tint(0.95, () => { t.phase = 0.2 + ((x * 3.1 + z) % 1 + 1) % 1; if (kind === 0) round(y + 0.40 * s, 0.19 * s, 0.19 * s, 1); else if (kind === 1) { round(y + 0.34 * s, 0.17 * s, 0.13 * s, 1); round(y + 0.53 * s, 0.115 * s, 0.10 * s, 1); } else round(y + 0.46 * s, 0.15 * s, 0.30 * s, 1.35); t.phase = 0; });
}
const TREES: [number, number][] = [[0xf0563f, 0xff9a72], [0xf79a1e, 0xffd257], [0x3f6be0, 0x8fb4ff], [0xe0457e, 0xff93b4], [0x1f9c98, 0x7fdcc4]];
function plants(t: Kit) {
  const R = rng(23), used: number[][] = []; t.free().loose();
  const spread = (id: string | string[], n: number, gapTo: number, h: number, w: number, off: number, f: (x: number, y: number, z: number, k: number) => void, more = (_c: number, _r: number) => true) => { for (let i = 0, k = 0; i < n * 40 && k < n; i++) { const c = -1.2 + R() * 18.6, r = -1.3 + R() * 10.4, o = HOME(c, r); if (!(typeof id === 'string' ? id === o : id.includes(o)) || !more(c, r) || !clear(c, r, h, w) || !free(c, r, off) || !hill(c, r) || used.some(u => Math.hypot(u[0] - c, u[1] - r) < gapTo)) continue; used.push([c, r]); f(X(c), land(c, r), Z(r), k++); } };
  // groves along the far edge and in the corners of the land, where nothing is hidden
  spread(['Y', 'K'], 14, 0.46, 0.62, 0.2, 0.75, (x, y, z, k) => tuft(t, x, y, z, 0.95 + R() * 0.35, ...TREES[[2, 3, 2, 4][k % 4]], k % 3)); spread(['X', 'start'], 15, 0.46, 0.6, 0.2, 0.7, (x, y, z, k) => tuft(t, x, y, z, 0.9 + R() * 0.35, ...TREES[[1, 0, 1, 3][k % 4]], k % 3)); spread('5', 5, 0.5, 0.6, 0.2, 0.8, (x, y, z, k) => tuft(t, x, y, z, 0.9 + R() * 0.3, ...TREES[k % 2 ? 0 : 3], 1));
  spread('N', 9, 0.46, 0.6, 0.2, 0.95, (x, y, z, k) => tuft(t, x, y, z, 0.95 + R() * 0.3, ...TREES[k % 2 ? 2 : 3], k % 3));
  // one field, one flock, one heap of stones, one shore, one garden: every part of the land says whose it is
  spread('1', 44, 0.27, 0.32, 0.05, 0.5, (x, y, z) => sunflower(t, x, y, z, 0.24 + R() * 0.14, 1.15 + R() * 0.35, [(R() - 0.5) * 0.04, 0.02], R)); spread('2', 26, 0.34, 0.24, 0.13, 0.7, (x, y, z) => sheep(t, x, y, z, 0.92 + R() * 0.35, R() * 6.28));
  spread('3', 30, 0.27, 0.16, 0.08, 0.62, (x, y, z) => { const s = 0.05 + 0.07 * R(); t.tint(0.75, () => t.add(flat(new THREE.IcosahedronGeometry(s, 1)), [0x9aa2c4, 0xb8bdd6, 0x8089b4][Math.floor(R() * 3)], mat(x, y + s * 0.55, z, R() * 6, 0.2, 0, 1.15, 0.85, 1))); });
  spread('H', 16, 0.42, 0.34, 0.06, 0.85, (x, y, z, k) => { t.tint(0.8, () => { cut(t, [[-0.035, 0], [0.035, 0], [0.012, 0.32], [-0.012, 0.32]], 0.03, k % 3 ? 0xffffff : 0x35b89a, mat(x, y - 0.01, z, 0.4)); }); });
  spread('4', 34, 0.22, 0.3, 0.05, 0.6, (x, y, z) => { t.tint(0.85, () => { for (let j = 0; j < 4; j++) { const a = R() * 6.28, l = 0.16 + R() * 0.16, u = V(x + (R() - 0.5) * 0.08, y, z + (R() - 0.5) * 0.06); tri(t, u.clone().add(V(-0.013, 0, 0)), u.clone().add(V(0.013, 0, 0)), u.clone().add(V(Math.cos(a) * 0.07, l, Math.sin(a) * 0.04)), C(j % 2 ? 0x3f86d8 : 0x4cc0d0), [0, 0, 0.03]); } }); });
  spread('5', 16, 0.42, 0.42, 0.13, 0.75, (x, y, z, k) => { const g = [0x8cc48c, 0x6fb28a, 0xa8d49a][k % 3]; t.tint(0.8, () => { if (k % 3 === 0) { t.add(new THREE.ConeGeometry(0.12, 0.36, 8), g, mat(x, y + 0.2, z)); } else if (k % 3 === 1) { t.add(new THREE.IcosahedronGeometry(0.115, 1), g, mat(x, y + 0.13, z)); t.add(new THREE.IcosahedronGeometry(0.075, 1), g, mat(x, y + 0.29, z)); } else box(t, g, 0.24, 0.17, 0.15, x, y + 0.08, z, R()); }); t.tint(1, () => { for (let j = 0; j < 5; j++) { const a = R() * 6.28; ball(t, j % 2 ? 0xff7a92 : 0xfff2e4, 0.022, x + Math.cos(a) * 0.11, y + 0.05 + R() * 0.24, z + Math.sin(a) * 0.09 + 0.04, 1, 0); } }); });
  spread('R', 17, 0.34, 0.36, 0.1, 0.8, (x, y, z, k) => coral(t, x, y, z, 0.26 + R() * 0.16, [0xff7d6a, 0xffa27a, 0xff9ac0, 0x4fc6c4][k % 4], R));
  spread(['K', 'R', 'Y', 'X'], 15, 0.5, 0.05, 0.16, 0.6, (x, y, z, k) => { const a = R() * 6.28; t.tint(0.9, () => feather(t, V(x, y + 0.03, z), V(Math.cos(a), 0.05, Math.sin(a)), V(0, 1, 0), 0.34, 0.11, -0.25, 0xfffaf0, [0xffc862, 0xf7a0b4, 0x8fb0ff][k % 3])); });
  // folded linen left to bleach round the house of nights
  spread('N', 9, 0.3, 0.12, 0.12, 0.7, (x, y, z, k) => { const a = R() * 3; t.tint(0.9, () => { for (let j = 0; j < 3; j++) box(t, [0xffffff, 0xcdb6f2, 0x4a3aa0][(j + k) % 3], 0.2, 0.035, 0.14, x, y + 0.02 + j * 0.038, z, a + j * 0.05); }); });
}
/** A branching coral cut from card, with round tips. */
export function coral(t: Kit, x: number, y: number, z: number, h: number, col: number, R: () => number, day = 0.88) {
  const arm = (a: THREE.Vector3, ang: number, l: number, w: number, n: number) => { const b = V(a.x + Math.sin(ang) * l, a.y + Math.cos(ang) * l, a.z + (R() - 0.5) * 0.03); rod(t, col, a, b, w, 5, w * 0.8); if (n) { const k = R() < 0.4 ? 3 : 2; for (let i = 0; i < k; i++) arm(b, ang + lerp(-0.6, 0.6, i / (k - 1)) + (R() - 0.5) * 0.3, l * 0.78, w * 0.78, n - 1); } else ball(t, col, w * 1.35, b.x, b.y, b.z, 1, 0); };
  t.tint(day, () => arm(V(x, y - 0.01, z), (R() - 0.5) * 0.3, h * 0.38, h * 0.085, 2));
}
/** A small hill: a few sheets laid one on another, each smaller, with something growing on top. */
const HILLS: [number, number, number, number, number, number][] = [[1.55, 0.35, 0.62, 4, 0xbfa4f0, 2], [7.05, 1.05, 0.40, 3, 0xc6b4f4, 3], [2.05, 5.05, 0.50, 3, 0xff9f96, 0], [4.85, 5.1, 0.46, 3, 0xffc07a, 1], [6.95, 5.35, 0.30, 2, 0x7fd0ee, 4], [5.15, 7.05, 0.62, 4, 0xffc468, 1], [1.1, 7.45, 0.78, 5, 0xffb45e, 0], [9.35, 5.6, 0.42, 3, 0xb4c2f0, 2], [12.9, 0.05, 0.42, 3, 0xb9a2f0, 3], [16.2, 1.6, 0.5, 3, 0x8fbcf8, 2], [15.62, 5.12, 0.38, 3, 0xffcf6a, 1], [1.4, 3.05, 0.001, 0, 0, 0], [6.0, 0.2, 0.44, 3, 0xd0b0f0, 3]];
function hills(t: Kit) {
  t.free().loose(); const R = rng(8); for (const [c, r, w, n, col, tree] of HILLS) { if (!n) continue; const y0 = land(c, r) - 0.03, top = C(0xfff6e0), h = 0.075; for (let k = 0; k < n; k++) { const u = k / n, s = w * (1 - 0.62 * u), pts: THREE.Vector2[] = [], a0 = R() * 6; for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283, q = s * (1 + 0.10 * Math.sin(a * 2 + a0) + 0.07 * Math.sin(a * 3 - a0 * 2) + 0.03 * Math.sin(a * 7 + a0)); pts.push(new THREE.Vector2(Math.cos(a) * q, Math.sin(a) * q * 0.72)); } const side = C(col).lerp(top, u * 0.25), face = C(col).lerp(top, 0.18 + 0.5 * u); t.tint(1, () => cut(t, new THREE.Shape(pts.map(p => p.clone())), h, (_x, y, _z, o) => { o.copy(y > y0 + (k + 0.95) * h ? face : side); }, mat(X(c) + 0.05 * w * k, y0 + (k + 0.5) * h, Z(r) - 0.03 * k, 0, -Math.PI / 2), 1)); }
    const y = y0 + n * h; if (w > 0.35) { tuft(t, X(c) + 0.05 * w * n, y, Z(r) - 0.06, 0.9 + w * 0.35, ...TREES[tree], tree % 3); if (w > 0.45) tuft(t, X(c) + w * 0.52, y0 + h * 1.4, Z(r) + 0.10, 0.62, ...TREES[(tree + 1) % 5], 0); } }
}
/** Wool that wells out of the gate at 2 and pours over the edge into the gap. */
function wool(t: Kit) {
  const R = rng(5); t.free(); t.slot = SLOT.awake; t.glowSlot = SLOT.one; const path = (u: number) => { const c = lerp(13.75, 12.72, Math.min(1, u * 1.7)), r = 3.42 + 0.55 * u + 0.1 * Math.sin(u * 7), over = clamp((u - 0.52) / 0.48, 0, 1); return V(X(c), (over > 0 ? base(r) : land(c, r)) + 0.02 - over * over * 1.45, Z(r)); };
  t.tint(0.55, () => { for (let i = 0; i < 74; i++) { const u = (i + R()) / 74, p = path(u), w = lerp(0.16, 0.42, u), s = 0.085 + R() * 0.075; t.phase = 0.2 + R(); t.add(new THREE.IcosahedronGeometry(s, 1), R() > 0.82 ? 0xdbe8ff : 0xffffff, mat(p.x + (R() - 0.5) * 0.10, p.y + 0.05 + R() * 0.07, p.z + (R() - 0.5) * 2 * w * 0.6)); } t.phase = 0; }); for (const u of [0.18, 0.40, 0.55, 0.70, 0.88]) { const p = path(u); sheep(t, p.x, p.y + 0.09, p.z + (R() - 0.5) * 0.3, 1.0, Math.PI + (R() - 0.5)); }
}
export function buildLand(low: Kit, t: Kit, group: THREE.Group) { const map = measure(), g = ground(map); depths(low); hills(t); plants(t); wool(t); t.free(); low.free(); group.add(g); return { map, ground: g }; }
