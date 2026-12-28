/** The board's land: a torn slab of nine papers cut in two by a river, its cliffs, its small plants, and the clouds far below. */
import * as THREE from 'three';
import { rng } from '../../art';
import { sheet } from '../../board/space';
import { B, C, FOOT, HEADER, Kit, NOISE, REGIONS, SLOT, TAIL, V, X, Z, ball, box, clamp, fbm, flat, land, lerp, limb, mat, region, rim, roadAway, rod, shore, smoothstep, st, tri, warp, waterY } from './kit';
import { NODES, indexOf } from './web';
import { h1, leafBall } from '../../scenery-kit';

// ------------------------------------------------------------------ measured once, read by every shader that paints ground or water
const C0 = -2.4, CW = 18.8, R0 = -2.6, RH = 12.6, TW = 470, TH = 315;
function measure() {
  const a = new Uint16Array(TW * TH * 4), b = new Uint16Array(TW * TH * 4), h = THREE.DataUtils.toHalfFloat;
  for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) { const c = C0 + ((i + 0.5) / TW) * CW, r = R0 + ((j + 0.5) / TH) * RH, k = (j * TW + i) * 4, w = warp(c, r); a[k] = h(shore(c, r)); a[k + 1] = h(rim(c, r)); a[k + 2] = h(roadAway(c, r)); b[k] = h(w[0]); b[k + 1] = h(w[1]); b[k + 2] = h(fbm(c * 3, r * 3)); }
  return [a, b].map(d => { const t = sheet(new THREE.DataTexture(d, TW, TH, THREE.RGBAFormat, THREE.HalfFloatType)); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return { value: t }; });
}
const LOOKUP = /* glsl */ `uniform sampler2D uMa, uMb; vec2 cellOf(vec2 w){ return w + vec2(7.0, 4.0); } vec2 mapUv(vec2 c){ return vec2((c.x - (${C0.toFixed(2)})) / ${CW.toFixed(2)}, (c.y - (${R0.toFixed(2)})) / ${RH.toFixed(2)}); }`;
const n2 = (v: number) => v.toFixed(3), idx = REGIONS.map(g => indexOf(g.id)), stops = REGIONS.map(g => NODES[indexOf(g.id)]);

/** Each region's own paper: turf, quilt, letter paper, forest floor, copper stone, moss, rippled sand, meadow, wax. */
const PAPERS = /* glsl */ `
vec3 qc(float h){ return h < 0.17 ? vec3(0.36, 0.45, 0.13) : h < 0.34 ? vec3(0.86, 0.45, 0.10) : h < 0.5 ? vec3(0.42, 0.13, 0.30) : h < 0.68 ? vec3(0.90, 0.72, 0.45) : h < 0.85 ? vec3(0.78, 0.22, 0.13) : vec3(0.15, 0.36, 0.30); }
vec3 quilt(vec2 u){ vec2 i = floor(u), f = fract(u); float h = h21(i + 3.0), k = h21(i * 1.7 + 11.0), e = min(min(f.x, f.y), min(1.0 - f.x, 1.0 - f.y)); vec3 c = qc(h), d = mix(c, vec3(1.0, 0.86, 0.62), 0.45);
  if (k < 0.25) c = mix(c, d, smoothstep(0.17, 0.13, length(fract(u * 3.0) - 0.5))); else if (k < 0.45) c = mix(c, d, smoothstep(0.42, 0.5, abs(fract(u.x * 3.0) - 0.5) * 2.0) * 0.8); else if (k < 0.6) c = mix(c, d, 0.55 * abs(step(0.5, fract(u.x * 2.0)) - step(0.5, fract(u.y * 2.0))));
  c *= 0.62 + 0.46 * smoothstep(0.0, 0.26, e); float along = (min(f.x, 1.0 - f.x) < min(f.y, 1.0 - f.y) ? f.y : f.x); c = mix(c, vec3(1.0, 0.90, 0.66), smoothstep(0.022, 0.012, abs(e - 0.07)) * step(0.45, fract(along * 7.0)) * 0.6); return mix(c, mix(vec3(0.17, 0.27, 0.13), vec3(0.30, 0.36, 0.14), h) * (0.70 + 0.36 * smoothstep(0.0, 0.26, e)), 0.52); }
vec3 turf(vec2 p, vec3 lo, vec3 mid, vec3 hi){ float n = fbm(p * 1.1), m = fbm(p * 3.1 + 7.0), s = vn(vec2(p.x * 17.0 + p.y * 4.0, p.y * 6.0)); vec3 c = mix(lo, mid, smoothstep(0.22, 0.55, n)); c = mix(c, hi, smoothstep(0.42, 0.72, m) * 0.75); return c * (0.84 + 0.30 * s); }
vec3 paper(int i, vec2 p){
  if (i == 0) { vec3 c = turf(p, vec3(0.045, 0.28, 0.10), vec3(0.14, 0.44, 0.12), vec3(0.42, 0.62, 0.16)); float w = h21(floor(p * 9.0)); return mix(c, vec3(0.85, 0.25, 0.10), step(0.972, w) * smoothstep(0.42, 0.3, length(fract(p * 9.0) - 0.5))); }
  if (i == 1) return quilt(vec2(p.x * 0.80 + p.y * 0.55, p.y * 0.80 - p.x * 0.50) * 1.62);
  if (i == 2) { vec3 c = mix(vec3(0.74, 0.47, 0.22), vec3(0.88, 0.66, 0.38), fbm(p * 1.4)); float a = h21(floor(vec2(p.x * 0.9 + p.y * 0.35, p.y * 1.1 - p.x * 0.25))); c *= 0.90 + 0.18 * a; vec2 q = vec2(p.x * 0.9 + p.y * 0.35, p.y * 1.1 - p.x * 0.25), f = fract(q); c *= 1.0 - 0.16 * smoothstep(0.05, 0.0, min(f.x, f.y)); return c * (0.94 + 0.10 * vn(p * vec2(40.0, 9.0))); }
  if (i == 3) { vec3 c = turf(p, vec3(0.020, 0.115, 0.20), vec3(0.035, 0.20, 0.26), vec3(0.10, 0.34, 0.33)); vec2 g = p * 6.5, id = floor(g), f = fract(g) - 0.5; float h = h21(id); f -= (vec2(h21(id + 3.0), h21(id + 8.0)) - 0.5) * 0.5; float a = h * 40.0; f = mat2(cos(a), sin(a), -sin(a), cos(a)) * f; return mix(c, mix(vec3(0.95, 0.50, 0.08), vec3(1.0, 0.72, 0.20), h21(id + 5.0)), step(0.70, h) * smoothstep(0.02, -0.02, abs(f.y) * 1.9 + abs(f.x) - 0.24)); }
  if (i == 4) { vec2 q = p * 2.3, k = floor(q), f = fract(q); float d1 = 9.0, d2 = 9.0; vec2 w = vec2(0.0); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(float(x), float(y)); vec2 s = o + vec2(h21(k + o), h21(k + o + 31.0)) - f; float d = dot(s, s); if (d < d1) { d2 = d1; d1 = d; w = k + o; } else if (d < d2) d2 = d; } vec3 c = mix(vec3(0.40, 0.14, 0.09), vec3(0.66, 0.30, 0.17), h21(w + 7.0)); return c * (0.60 + 0.42 * smoothstep(0.0, 0.10, sqrt(d2) - sqrt(d1))) * (0.88 + 0.22 * vn(p * 14.0)); }
  if (i == 5) { vec3 c = turf(p, vec3(0.02, 0.24, 0.19), vec3(0.05, 0.40, 0.28), vec3(0.24, 0.62, 0.38)); return mix(c, vec3(0.62, 0.86, 0.62), 0.30 * smoothstep(0.62, 0.70, vn(p * 2.1 + 5.0))); }
  if (i == 6) { float w = sin((p.y * 3.4 + p.x * 0.9 + fbm(p * 0.9) * 5.0) * 3.0); vec3 c = mix(vec3(0.88, 0.40, 0.17), vec3(0.98, 0.58, 0.28), fbm(p * 1.2)); return c * (0.93 + 0.09 * smoothstep(-0.5, 0.9, w)) * (0.95 + 0.08 * vn(p * 30.0)); }
  if (i == 7) { vec3 c = turf(p, vec3(0.20, 0.09, 0.34), vec3(0.36, 0.15, 0.46), vec3(0.58, 0.29, 0.60)); vec2 g = p * 5.0, id = floor(g), f = fract(g) - 0.5; float h = h21(id + 2.0); f -= (vec2(h21(id + 3.0), h21(id + 8.0)) - 0.5) * 0.5; return mix(c, h > 0.84 ? vec3(1.0, 0.55, 0.20) : vec3(0.98, 0.70, 0.78), step(0.66, h) * smoothstep(0.02, -0.02, length(f) - 0.10 - 0.03 * cos(atan(f.y, f.x) * 5.0))); }
  float n = fbm(p * 0.9 + 3.0), t = fract(n * 5.0); vec3 c = mix(vec3(0.40, 0.17, 0.36), vec3(0.64, 0.31, 0.47), smoothstep(0.2, 0.7, n)); c *= 0.90 + 0.12 * smoothstep(0.0, 0.8, t); return mix(c, vec3(0.98, 0.78, 0.74), smoothstep(0.10, 0.02, t) * 0.40);
}`;
export { PAPERS };

function groundMat(maps: { value: THREE.Texture }[]) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.94 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, B, { uMa: maps[0], uMb: maps[1] });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMW = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vMW; ${HEADER} ${LOOKUP} ${NOISE} ${PAPERS}
        const vec4 RG[9] = vec4[9](${REGIONS.map((g, i) => `vec4(${n2(g.c)}, ${n2(g.r)}, ${n2(g.k)}, ${idx[i]}.0)`).join(', ')});
        const vec2 ST[9] = vec2[9](${stops.map(s => `vec2(${s.x}.0, ${s.y}.0)`).join(', ')});
        float woken(int i, vec2 p, float n){ float s = uS[int(RG[i].w)], l = 0.42 * min(s, 1.0); if (s > 1.0) l += 0.58 * smoothstep(0.0, 0.5, (s - 1.0) * 7.0 - distance(p, ST[i]) + n * 0.8); return l; }
        float gAwake, gDay, gFront;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec2 p = cellOf(vMW.xz); vec4 a = texture2D(uMa, mapUv(p)), w = texture2D(uMb, mapUv(p)); if (a.g < 0.0) discard; vec2 q = p + w.rg + (vec2(vn(p * 7.0), vn(p * 7.0 + 19.0)) - 0.5) * 0.10;
          int i = 0, j = 0; float d1 = 99.0, d2 = 99.0; for (int k = 0; k < 9; k++) { float d = distance(q, RG[k].xy) / RG[k].z; if (d < d1) { d2 = d1; j = i; d1 = d; i = k; } else if (d < d2) { d2 = d; j = k; } }
          float gap = d2 - d1, n = w.b; vec3 c = paper(i, p); float aw = woken(i, p, n), hero = 0.62 * smoothstep(uHero.w, uHero.w * 0.55, distance(vMW.xz, uHero.xz) + (n - 0.5) * 0.35);
          float night = scrap(int(RG[i].w), uS[int(RG[i].w)]), dawn = dawnAt(vMW.xz), day = dawn * (1.0 - night); gFront = dawn * (1.0 - dawn); gDay = day; aw = mix(max(aw, hero), 1.0, day); gAwake = aw;
          // sand along the water, then a wet edge
          float s = a.r + (vn(p * 9.0) - 0.5) * 0.05; c = mix(c, vec3(0.90, 0.66, 0.36), smoothstep(0.17, 0.13, s)); c *= 1.0 - 0.45 * smoothstep(0.05, -0.02, s);
          c = mix(asleep(c), c, aw);
          // sheets lie over one another: a light cut edge above, a soft shadow below
          if (j > i) c *= 1.0 - 0.42 * exp(-gap * 9.0); else c = mix(c, c * 1.25 + vec3(0.10, 0.085, 0.075) * mix(0.55, 1.0, aw), smoothstep(0.055, 0.02, gap) * 0.85);
          c *= (1.0 - 0.21 * smoothstep(0.42, 0.16, a.b)) * (i == 2 || i == 6 ? mix(0.92, 0.72, day) : mix(1.0, 0.88, day));
          diffuseColor.rgb = c; }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec3 wn = inverseTransformDirection(normal, viewMatrix); totalEmissiveRadiance += diffuseColor.rgb * (lampLight(vMW, wn) + 0.05 + gFront * vec3(2.8, 1.35, 0.4) + gDay * vec3(0.10, 0.05, 0.015)); }`);
  };
  return m;
}

/** The edge of the land as a ring of points, each with the way out. */
function ring(N: number) {
  const P: { c: number; r: number; nx: number; nz: number; wet: boolean }[] = [];
  for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, dx = Math.cos(a) * 1.5, dz = Math.sin(a); let t = 0; while (rim(7 + dx * t, 3.6 + dz * t) > 0 && t < 14) t += 0.05; let lo = t - 0.05, hi = t; for (let k = 0; k < 10; k++) { const m = (lo + hi) / 2; if (rim(7 + dx * m, 3.6 + dz * m) > 0) lo = m; else hi = m; } P.push({ c: 7 + dx * lo, r: 3.6 + dz * lo, nx: 0, nz: 0, wet: false }); }
  P.forEach((p, i) => { const a = P[(i + N - 1) % N], b = P[(i + 1) % N], l = Math.hypot(b.c - a.c, b.r - a.r) || 1; p.nx = (b.r - a.r) / l; p.nz = -(b.c - a.c) / l; p.wet = shore(p.c, p.r) < 0.02; });
  return P;
}
const LIP: Record<string, [number, number]> = { '1': [0x2f8f4e, 0x7cc062], '2': [0xc65a3c, 0xe8b25a], '3': [0xc99a62, 0xe6c48e], '4': [0x1f5a72, 0x3f8c94], N: [0x8a4a3c, 0xb87052], '5': [0x2a8f78, 0x6fc79a], '6': [0xd88a52, 0xf4b87e], C: [0x7a4a9c, 0xb184c8], K: [0x8a4f78, 0xc88aa4] };
function cliffs(t: Kit) {
  const N = 232, P = ring(N), K = 7, seedy = (i: number) => h1(i * 1.37), top = (i: number) => land(P[i].c, P[i].r); t.free();
  // the rolled edge of each paper, with drips
  const len = (i: number) => { const k = (i / N) * 74, c = Math.floor(k), f = k - c; return 0.05 + (0.05 + 0.2 * h1(c * 2.3) ** 2) * Math.sqrt(Math.max(0, 1 - (2 * f - 1) ** 2)); };
  const rows: [number, (i: number) => number, number][] = [[-0.09, () => 0.012, 0], [-0.02, () => 0.008, 0], [0.04, () => -0.03, 0.1], [0.065, () => -0.09, 0.25], [0.06, i => -0.1 - len(i) * 0.6, 0.5], [0.03, i => -0.1 - len(i), 0.8], [-0.05, i => -0.08 - len(i), 1]], a = C(0), b = C(0);
  const at = (i: number, k: number) => { const p = P[i % N], [o, dy] = rows[k]; return V(X(p.c + p.nx * o), top(i % N) + dy(i % N), Z(p.r + p.nz * o)); };
  for (let i = 0; i < N; i++) { const p = P[i], q = P[(i + 1) % N]; if (p.wet && q.wet) continue; const id = region(p.c, p.r); t.slot = st(id); a.set(LIP[id][0]); b.set(LIP[id][1]);
    for (let k = 0; k < rows.length - 1; k++) { const A = at(i, k), D = at(i + 1, k), E = at(i, k + 1), F = at(i + 1, k + 1), n = D.clone().sub(A).cross(E.clone().sub(A)).normalize(); if (n.y < -0.3 && k < 4) n.negate(); const c1 = b.clone().lerp(a, rows[k][2]), c2 = b.clone().lerp(a, rows[k + 1][2]); if (n.x * p.nx + n.z * p.nz + n.y < 0) n.negate(); for (const [v, c] of [[A, c1], [E, c2], [D, c1], [D, c1], [E, c2], [F, c2]] as const) t.vert(v.x, v.y, v.z, n.x, n.y, n.z, c); } }
  // torn plum rock in courses, tapering under
  const rock = [0xa07a92, 0x7f6590, 0xb98f94, 0x8c6a92].map(C), deep = C(0x3f3068), q = C(0), pt: THREE.Vector3[][] = [];
  for (let j = 0; j <= K; j++) { const v = j / K; pt.push(P.map((p, i) => { const rag = 0.5 + 0.95 * fbm(p.c * 0.9 + 3, p.r * 0.9), lay = Math.floor(v * 5), blk = h1(Math.floor(i / 5 + h1(lay) * 5) * 3.1 + lay * 17), inn = -0.03 - 1.9 * Math.pow(v, lerp(1.7, 3.4, clamp(p.nz * 1.6, 0, 1))) - 0.20 * blk * Math.min(1, v * 6); return V(X(p.c + p.nx * inn), top(i) - 0.08 - v * 2.5 * lerp(1, rag, Math.min(1, v * 1.4)) + 0.06 * (seedy(i * 3 + j * 5) - 0.5), Z(p.r + p.nz * inn)); })); }
  for (let j = 0; j < K; j++) for (let i = 0; i < N; i++) { const k = (i + 1) % N, p = P[i], s = h1(Math.floor(i / 2) * 9 + Math.floor(j / 1.5) * 31), d = j / K, id = region(p.c, p.r); t.slot = st(id); q.copy(rock[Math.floor(h1(j * 1.7) * 4)]).lerp(rock[Math.floor(s * 4)], 0.5).multiplyScalar(0.80 + 0.36 * s).lerp(deep, d * 0.78); if (j === 0) q.multiplyScalar(0.62);
    for (const [A, D, E] of [[pt[j][i], pt[j][k], pt[j + 1][i]], [pt[j][k], pt[j + 1][k], pt[j + 1][i]]]) { const n = D.clone().sub(A).cross(E.clone().sub(A)).normalize(); if (n.x * p.nx + n.z * p.nz < 0) n.negate(); n.y += 0.25; n.normalize(); for (const v of [A, D, E]) t.vert(v.x, v.y, v.z, n.x, n.y, n.z, q); } }
  return P;
}

function ground(maps: { value: THREE.Texture }[]) {
  const S = 0.14, nx = Math.ceil(17.6 / S), nz = Math.ceil(11.6 / S), p: number[] = [], ix: number[] = [], on: boolean[] = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = -8.8 + i * S, z = -6 + j * S, c = x + 7, r = z + 4; p.push(x, land(c, r), z); on.push(rim(c, r) > -0.14); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; if (on[a] || on[b] || on[c] || on[d]) ix.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const o = new THREE.Mesh(g, groundMat(maps)); o.receiveShadow = true; return o;
}

function river(maps: { value: THREE.Texture }[], P: ReturnType<typeof ring>) {
  const p: number[] = [], k: number[] = [], ix: number[] = [], N = 30;
  for (let j = 0; j <= N; j++) { const r = -1.7 + (j / N) * 11; for (const c of [4.9, 9.6]) { p.push(X(c), waterY(r), Z(r)); k.push(c, 0); } if (j) { const q = j * 2; ix.push(q - 2, q, q - 1, q - 1, q, q + 1); } }
  // it falls off the south edge in a torn sheet
  const run = P.map((q, i) => ({ ...q, i })).filter(q => shore(q.c, q.r) < 0.1 && q.r > 6).sort((a, b) => a.c - b.c), M = 12, off = p.length / 3;
  run.forEach((q, i) => { for (let m = 0; m <= M; m++) { const v = m / M, out = -0.03 + 0.42 * Math.pow(v, 0.55); p.push(X(q.c + q.nx * out), waterY(q.r) - 0.004 - Math.pow(v, 1.35) * 2.7, Z(q.r + q.nz * out)); k.push(q.c, v + 0.0001); if (i && m) { const e = off + i * (M + 1) + m; ix.push(e - M - 2, e - M - 1, e - 1, e - 1, e - M - 1, e); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(k, 2)); g.setIndex(ix);
  const m = new THREE.ShaderMaterial({ uniforms: { ...B, uMa: maps[0], uMb: maps[1] }, side: THREE.DoubleSide, transparent: true,
    vertexShader: 'attribute vec2 aK; varying vec2 vK; varying vec3 vP; void main(){ vK = aK; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `varying vec2 vK; varying vec3 vP; ${HEADER} ${LOOKUP} ${NOISE}
      void main(){ vec2 p = cellOf(vP.xz); vec4 a = texture2D(uMa, mapUv(p)); float fall = vK.y, L = mix(clamp(0.20 + 0.35 * lifeOf(uS[${st('N')}]) + 0.35 * lifeOf(uS[${st('5')}]) + 0.2 * uS[${SLOT.bridge}], 0.0, 1.0), 1.0, dawnAt(vP.xz));
        L = max(L, 0.7 * smoothstep(uHero.w, uHero.w * 0.4, distance(vP.xz, uHero.xz)));
        if (fall > 0.0) { float s = -a.r, st = vn(vec2(vK.x * 13.0, vP.y * 1.1 + uTime * 1.5)), s2 = vn(vec2(vK.x * 34.0, vP.y * 2.2 + uTime * 2.3)); float hem = 0.80 + 0.16 * vn(vec2(vK.x * 6.0, 2.0)) + 0.10 * vn(vec2(vK.x * 19.0, uTime * 0.8)); float al = smoothstep(hem, hem - 0.16, fall) ;
          vec3 c = mix(vec3(0.10, 0.16, 0.42), vec3(0.08, 0.42, 0.52), L); c = mix(c, mix(vec3(0.42, 0.52, 0.92), vec3(0.62, 0.95, 0.92), L), 0.75 * smoothstep(0.45, 0.8, st * 0.6 + s2 * 0.45)); c = mix(c, mix(vec3(0.62, 0.70, 1.0), vec3(1.0, 0.98, 0.92), L), smoothstep(0.10, 0.0, fall) * 0.8 + 0.6 * smoothstep(0.35, 0.95, fall) * s2); if (al < 0.02) discard; gl_FragColor = vec4(c, al); ${TAIL} return; }
        if (a.g < -0.02 || a.r > 0.24) discard; float d = -a.r + 0.05, n = fbm(p * 2.2), nn = (n - 0.5) * 0.10; vec2 fl = vec2(p.x, p.y - uTime * 0.16);
        // sheets of blue card, darker towards the middle, with cut wave edges
        float w = d + nn + 0.045 * sin(p.y * 5.0 - uTime * 0.7 + p.x * 3.0); vec3 c0 = mix(vec3(0.17, 0.25, 0.62), vec3(0.16, 0.62, 0.66), L), c1 = mix(vec3(0.10, 0.16, 0.46), vec3(0.05, 0.42, 0.55), L), c2 = mix(vec3(0.055, 0.095, 0.33), vec3(0.025, 0.27, 0.43), L);
        vec3 c = mix(c0, c1, smoothstep(0.235, 0.25, w)); c = mix(c, c2, smoothstep(0.545, 0.56, w)); c *= 1.0 - 0.28 * smoothstep(0.14, 0.0, abs(w - 0.245) + step(w, 0.245)) - 0.28 * smoothstep(0.16, 0.0, abs(w - 0.555) + step(w, 0.555));
        vec3 foam = mix(vec3(0.50, 0.60, 0.98), vec3(1.0, 0.95, 0.86), L); float e = 0.5 + 0.5 * sin(uTime * 0.9 + p.y * 2.0); c = mix(c, foam, 0.9 * smoothstep(0.075, 0.06, w)); c = mix(c, foam, 0.42 * smoothstep(0.016, 0.006, abs(w - 0.13 - 0.02 * e)));
        // glints drifting down stream
        vec2 g = vec2(p.x * 3.2 + 0.4 * sin(p.y * 1.7), fl.y * 1.15), id = floor(g), f = fract(g) - 0.5; float h = h21(id); f.x += (h - 0.5) * 0.5; float gl = smoothstep(0.055, 0.03, abs(f.x + 0.06 * sin(f.y * 9.0 + h * 9.0))) * smoothstep(0.34 * h + 0.1, 0.1, abs(f.y)) * step(0.45, h); c = mix(c, foam, gl * 0.5 * smoothstep(0.16, 0.3, w));
        c += (c0 + 0.1) * lampLight(vP, vec3(0.0, 1.0, 0.0)) * 0.6; c *= 1.0 + 0.25 * dawnAt(vP.xz); gl_FragColor = vec4(c, 1.0); ${TAIL} }` });
  return new THREE.Mesh(g, m);
}

/** Cut-paper clouds seen from above, the same card as every sky of World 1. */
function clouds() {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const m = new THREE.ShaderMaterial({ uniforms: { ...B, uAsp: ASPECT, uCut: CUT }, depthWrite: false, depthTest: false, fog: false, vertexShader: 'varying vec2 vU; void main(){ vU = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 1.0, 1.0); }',
    fragmentShader: /* glsl */ `varying vec2 vU; uniform float uTime, uDay, uAsp, uCut; ${NOISE}
      float cut(vec2 p, float R, float S){ float d = p.y; for (int o = 0; o < 2; o++) { float r = R * (o == 0 ? 1.0 : 2.1), id = floor(p.x / r); for (int k = -1; k <= 1; k++) { float i = id + float(k), h = h21(vec2(i, S + float(o) * 9.0)), h2 = h21(vec2(i + 40.0, S)); vec2 c = vec2((i + 0.3 + 0.4 * h) * r, (h2 - 0.62) * r * (o == 0 ? 0.5 : 0.35)); d = min(d, length(p - c) - r * (0.50 + 0.28 * h2)); } } return d; }
      vec3 four(float k, vec3 a, vec3 b, vec3 c, vec3 d){ return k < 0.35 ? mix(a, b, k / 0.35) : k < 0.7 ? mix(b, c, (k - 0.35) / 0.35) : mix(c, d, (k - 0.7) / 0.3); }
      void main(){ vec2 q = vec2((vU.x - 0.5) * uAsp, vU.y); vec3 col = mix(vec3(0.86, 0.34, 0.17), vec3(1.0, 0.62, 0.26), uDay);
        for (int i = 0; i < 8; i++) { float fi = float(i), K = fi / 7.0, R = mix(0.125, 0.165, K) * uCut, top = 0.965 - fi * 0.137; vec2 p = vec2(q.x + fi * 3.71 + 0.02 * sin(uTime * 0.11 + fi * 1.9) + uTime * 0.0016 * (1.0 + fi * 0.3), q.y - top); p.y -= sin(p.x * 2.6 / uCut + fi) * R * 0.35 + 0.004 * sin(uTime * 0.2 + fi * 2.4);
          if (p.y > R * 2.6) continue; float d = cut(p, R, fi + 1.0), aa = fwidth(q.y) * 0.8; float sh = exp(-max(0.0, d) / (R * 0.20)) * 0.40; col = mix(col, vec3(0.05, 0.02, 0.09), sh * (1.0 - 0.55 * uDay));
          float inn = smoothstep(aa, -aa, d); if (inn < 0.001) continue; float grain = vn(p * 70.0) * 0.5 + vn(p * vec2(240.0, 330.0)) * 0.5, dep = clamp(-d / (R * 2.4), 0.0, 1.0);
          vec3 a = mix(four(K, vec3(0.80, 0.29, 0.16), vec3(0.50, 0.15, 0.20), vec3(0.23, 0.085, 0.25), vec3(0.075, 0.055, 0.21)), four(K, vec3(0.88, 0.36, 0.13), vec3(0.80, 0.25, 0.14), vec3(0.58, 0.16, 0.20), vec3(0.30, 0.10, 0.25)), uDay);
          vec3 b = four(min(1.0, K + 0.22), vec3(0.74, 0.25, 0.16), vec3(0.42, 0.13, 0.20), vec3(0.17, 0.065, 0.22), vec3(0.055, 0.045, 0.17)); b = mix(b, a * vec3(0.92, 0.72, 0.82), uDay);
          vec3 c = mix(a, b, dep * 0.7) * (0.86 + 0.27 * grain); c += a * smoothstep(-0.05 * R - aa, -0.02 * R, d) * 0.5; c += mix(vec3(0.95, 0.48, 0.34), vec3(1.0, 0.78, 0.50), uDay) * smoothstep(-0.022 * R - aa * 1.5, 0.0, d) * mix(0.55, 0.30, K); col = mix(col, c, inn); }
        // the land's own shadow, far below
        vec2 s = vec2((q.x - 0.06) / (uAsp * 0.47), (vU.y - 0.40) / 0.44); col *= 1.0 - (0.42 - 0.16 * uDay) * smoothstep(1.15, 0.65, length(s)); gl_FragColor = vec4(col, 1.0); ${TAIL} }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -100; return o;
}
/** Shape of the window, and how large the scallops are cut for it. */
export const ASPECT = { value: 16 / 9 }, CUT = { value: 1 };

// ------------------------------------------------------------------ what grows
export const LEAF = { coral: [0xff7f5c, 0xf2694f, 0xff9a68, 0xe8587a].map(C), gold: [0xffc25a, 0xf5a742, 0xffd57e, 0xf08a4b].map(C), rose: [0xe8587a, 0xd2467a, 0xf77f92, 0xb8477f].map(C), sun: [0xffcf4e, 0xf7a92c, 0xffe27e, 0xe8892c].map(C), blossom: [0xf7a8cc, 0xe07ab4, 0xffc8dc, 0xc868a8].map(C), teal: [0x3f9ca4, 0x2f7d94, 0x62b8a8, 0x2a6a84].map(C) };
export const puff = (t: Kit, leaf: Kit, x: number, y: number, z: number, r: number, cols: THREE.Color[], n: number, size: number, crown: THREE.Vector3, R: () => number, core = 0x8a3d4c) => { ball(t, core, r * (r < 0.25 ? 0.84 : 0.74), x, y, z, 0.82, r < 0.29 ? 0 : 1); leaf.slot = t.slot; leaf.glowSlot = t.glowSlot; leafBall(leaf, V(x, y, z), r, crown, n, size, cols, R, 0.85, 0); };
export const bark = (lo: number, hi: number) => { const a = C(lo), b = C(hi); return (x: number, y: number, z: number, o: THREE.Color) => { o.copy(a).lerp(b, clamp(fbm(x * 6 + 9, y * 2 + z * 6) * 1.2, 0, 1)); }; };
const WOOD = bark(0x5a3442, 0xb87c62);
export function smallTree(t: Kit, leaf: Kit, c: number, r: number, s: number, cols: THREE.Color[], core: number, R: () => number, fruit = 0) {
  t.at(c, r, s, R() * 6.28); leaf.at(c, r, s); limb(t, [V(0, -0.04, 0), V(0.03, 0.2, 0), V(-0.01, 0.42, 0)], 0.05, 0.03, 4, 5, WOOD, 0.1, 1, 0.7); const cr = V(0, 0.6, 0);
  puff(t, leaf, 0, 0.62, 0, 0.27, cols, 40, 0.24, cr, R, core); puff(t, leaf, 0.17, 0.5, 0.1, 0.18, cols, 18, 0.21, cr, R, core); puff(t, leaf, -0.15, 0.52, 0.09, 0.17, cols, 16, 0.21, cr, R, core);
  if (fruit) t.lit(1.5, () => { for (let i = 0; i < 4; i++) { const a = i * 1.9 + c; ball(t, fruit, 0.03, Math.cos(a) * 0.27, 0.42 + 0.05 * (i % 3), Math.sin(a) * 0.2 + 0.1, 1, 0); } });
}
function pine(t: Kit, leaf: Kit, c: number, r: number, s: number, gold: boolean, R: () => number) {
  t.at(c, r, s, R() * 6.28); leaf.at(c, r, s); rod(t, 0x5b3f58, V(0, -0.02, 0), V(0, 0.24, 0), 0.04, 5); const cols = gold ? LEAF.sun : LEAF.teal, core = gold ? 0x9a5a2a : 0x1f4a64;
  for (let k = 0; k < 3; k++) { const y = 0.2 + k * 0.2, w = 0.27 - k * 0.07; t.add(new THREE.ConeGeometry(w, 0.32, 8), core, mat(0, y + 0.13, 0)); leaf.slot = t.slot; for (let i = 0; i < 13 - k * 3; i++) { const a = i * 2.4 + k, d = w * 0.92, P = V(Math.cos(a) * d, y + 0.02 + R() * 0.09, Math.sin(a) * d), q = cols[Math.floor(R() * 4)].clone().multiplyScalar(0.72 + 0.22 * k), n = V(Math.cos(a), 0.7, Math.sin(a)).normalize(), u = V(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(0.12), v = V(Math.cos(a) * 0.05, -0.12, Math.sin(a) * 0.05); for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) leaf.vert(P.x + u.x * su + v.x * sv, P.y + v.y * sv, P.z + u.z * su + v.z * sv, n.x, n.y, n.z, q, 0.01, su * 0.5 + 0.5, sv * 0.5 + 0.5); } }
}
const feet = Object.values(FOOT), away = (c: number, r: number, d: number) => feet.every(p => Math.hypot(p[0] - c, (p[1] - r) * 1.1) > d);
/** Free ground: nothing on it may hide a road square that lies behind. */
const clear = (c: number, r: number, h: number, w = 0.3) => roadAway(c, r) > w + 0.12 && shore(c, r) > 0.22 && rim(c, r) > 0.28 && [0.3, 0.6, 0.85].every(k => roadAway(c - w * 0.5, r - h * k) > 0.24 && roadAway(c + w * 0.5, r - h * k) > 0.24) && NODES.every(n => Math.hypot(n.x - c, n.y + 0.55 - r) > 0.62 && !(Math.abs(n.x - c) < 0.42 + w && r > n.y - 0.2 && r - h * 0.95 < n.y + 0.9));
function plants(t: Kit, leaf: Kit) {
  const R = rng(41), used: number[][] = [];
  const spread = (id: string, n: number, gap: number, h: number, w: number, off: number, f: (c: number, r: number, k: number) => void) => { for (let i = 0, k = 0; i < n * 30 && k < n; i++) { const c = -1 + R() * 16.4, r = -1.6 + R() * 10.6; if (region(c, r) !== id || (id === '1' && c < 1.1 && h > 0.5) || (id === 'K' && c < 11.3) || !clear(c, r, h, w) || !away(c, r, off) || used.some(u => Math.hypot(u[0] - c, u[1] - r) < gap)) continue; used.push([c, r]); t.slot = leaf.slot = st(id); t.glowSlot = SLOT.lit + indexOf(id); f(c, r, k++); } };
  spread('1', 9, 0.62, 0.7, 0.22, 0.95, (c, r, k) => smallTree(t, leaf, c, r, 0.72 + R() * 0.3, [LEAF.coral, LEAF.gold, LEAF.rose][k % 3], [0x8a3d4c, 0x9a5a34, 0x7a2f54][k % 3], R, 0xffb648));
  spread('4', 17, 0.5, 0.95, 0.34, 1.0, (c, r, k) => pine(t, leaf, c, r, 0.85 + R() * 0.45, k % 3 === 0, R));
  spread('K', 13, 0.66, 0.75, 0.22, 1.35, (c, r) => smallTree(t, leaf, c, r, 0.72 + R() * 0.4, LEAF.blossom, 0x7a3f78, R));
  spread('K', 7, 0.5, 0.4, 0.14, 1.2, (c, r) => candle(t, c, r, 0.7 + R() * 0.5));
  spread('N', 9, 0.42, 0.25, 0.14, 0.8, (c, r) => { t.at(c, r, 0.7 + R() * 0.7, R() * 6); t.add(flat(new THREE.DodecahedronGeometry(0.16)), 0xb8674a, mat(0, 0.05, 0, 1, 0.4, 0, 1, 1.1, 1)); t.add(flat(new THREE.DodecahedronGeometry(0.09)), 0x8f4a3c, mat(0.17, 0.02, 0.07, 2)); });
  spread('N', 4, 0.4, 0.35, 0.12, 0.7, (c, r) => { t.at(c, r, 0.9, R() * 6); t.glow = -1; t.add(new THREE.TorusGeometry(0.13, 0.035, 5, 12), 0xd9a24c, mat(0, 0.1, 0, 0, 0.35)); for (let i = 0; i < 8; i++) { const a = i * 0.785; t.add(new THREE.BoxGeometry(0.06, 0.06, 0.05), 0xd9a24c, mat(Math.cos(a) * 0.18, 0.1 + Math.sin(a) * 0.18 * 0.94, Math.sin(a) * 0.06, 0, 0, a)); } t.glow = 0; });
  spread('5', 11, 0.45, 0.4, 0.1, 1.05, (c, r) => { t.at(c, r, 0.8 + R() * 0.5); for (let j = 0; j < 7; j++) { const a = j * 0.9 + R(), l = 0.3 + R() * 0.16, q = C(0x2f9f86).lerp(C(0xb6ecae), R()); tri(t, V(-0.02, 0, 0), V(0.02, 0, 0), V(Math.cos(a) * 0.2, l, Math.sin(a) * 0.13), q, [0, 0, 0.03]); } });
  spread('5', 7, 0.5, 0.25, 0.1, 0.95, (c, r) => bloom(t, c, r, 0.9 + R() * 0.3, 0xf7b0c4, 0xffe08a, R)); spread('1', 9, 0.4, 0.25, 0.1, 0.8, (c, r) => bloom(t, c, r, 0.8 + R() * 0.3, 0xffa060, 0xffe08a, R));
  spread('6', 10, 0.55, 0.5, 0.1, 1.15, (c, r, k) => { t.at(c, r, 0.9 + R() * 0.35); rod(t, 0x9a6a55, V(0, 0, 0), V(0, 0.52, 0), 0.016, 5); const q = C([0xf0604a, 0x2fa8b4, 0xffc25a, 0xe8587a][k % 4]); tri(t, V(0, 0.52, 0), V(0, 0.32, 0), V(0.27, 0.42, 0.03), q, [0, 0, 0.05]); });
  spread('6', 9, 0.4, 0.15, 0.1, 0.7, (c, r) => { t.at(c, r, 0.8 + R() * 0.8, R() * 6); t.add(flat(new THREE.DodecahedronGeometry(0.1)), 0xf3dcc4, mat(0, 0.02, 0, 0, 0, 0, 1.3, 0.6, 1)); });
  spread('C', 9, 0.42, 0.3, 0.12, 0.85, (c, r, k) => { t.at(c, r, 0.8 + R() * 0.35); rod(t, 0x4a9a7a, V(0, 0, 0), V(0, 0.2, 0), 0.018, 4); t.add(new THREE.LatheGeometry([[0, 0], [0.06, 0.02], [0.13, 0.1], [0.115, 0.11], [0, 0.07]].map(p => new THREE.Vector2(p[0], p[1])), 9), [0xff9a5a, 0xffd05a, 0xf07aa8][k % 3], mat(0, 0.18, 0, 0, 0.25)); });
  spread('2', 9, 0.45, 0.2, 0.1, 0.75, (c, r, k) => { t.at(c, r, 1); rod(t, 0xcfd6e8, V(0, 0, 0), V(0.03, 0.2, 0), 0.009, 4); ball(t, [0xff7a5c, 0xfff0cf, 0x4fc0b4][k % 3], 0.05, 0.03, 0.22, 0); });
  spread('3', 15, 0.32, 0.05, 0.1, 0.5, (c, r) => letter(t, c, r, R)); 
  // grass, three blades to a tuft
  const G: Record<string, [number, number]> = { '1': [0x2f9a4c, 0xc8e87a], '5': [0x2a9a82, 0xa4e8b0], '4': [0x1f6a80, 0x6fc0b0], C: [0x7a4aa4, 0xd8a4e4] };
  for (let i = 0; i < 2300; i++) { const c = -1 + R() * 16.4, r = -1.6 + R() * 10.6, id = region(c, r), g = G[id]; if (!g || roadAway(c, r) < 0.27 || shore(c, r) < 0.2 || rim(c, r) < 0.1) continue; t.slot = st(id); t.at(c, r); const a = C(g[0]), b = C(g[1]), o = C(0); for (let k = 0; k < 3; k++) { const h = 0.07 + R() * 0.09, x = (R() - 0.5) * 0.09, z = (R() - 0.5) * 0.09, lx = (R() - 0.5) * 0.08; o.copy(a).lerp(b, R() * 0.4); t.vert(x - 0.014, 0, z, 0, 0.92, 0.35, o); t.vert(x + 0.014, 0, z, 0, 0.92, 0.35, o); t.vert(x + lx, h, z, 0, 0.92, 0.35, o.lerp(b, 0.65), 0.012); } }
  t.free(); leaf.free();
}
/** The game's own lamp-flower, small: shut and grey, or open round a warm heart. */
function bloom(t: Kit, c: number, r: number, s: number, petal: number, heart: number, R: () => number) { t.at(c, r, s, R() * 6); rod(t, 0x4f9a70, V(0, 0, 0), V(0, 0.15, 0), 0.012, 4); const q = C(petal); for (let i = 0; i < 6; i++) { const a = i * 1.047, d = V(Math.cos(a), 0, Math.sin(a)), n = V(-d.z, 0, d.x); tri(t, V(0, 0.14, 0).addScaledVector(d, 0.01), V(0, 0.2, 0).addScaledVector(d, 0.07).addScaledVector(n, 0.04), V(0, 0.23, 0).addScaledVector(d, 0.13), q); tri(t, V(0, 0.14, 0).addScaledVector(d, 0.01), V(0, 0.2, 0).addScaledVector(d, 0.07).addScaledVector(n, -0.04), V(0, 0.23, 0).addScaledVector(d, 0.13), q); } t.lit(2.2, () => ball(t, heart, 0.036, 0, 0.2, 0, 1, 1)); }
export function letter(t: Kit, c: number, r: number, R: () => number, y = 0) { t.at(c, r, 0.9 + R() * 0.3, R() * 6.28); const pink = R() > 0.8; box(t, pink ? 0xf6a890 : 0xfffaea, 0.17, 0.012, 0.115, 0, 0.03 + y, 0, 0, (R() - 0.5) * 0.3, (R() - 0.5) * 0.4); box(t, pink ? 0xfff6df : 0xe8705a, 0.03, 0.016, 0.03, 0.055, 0.035 + y, -0.03); }
/** A stump of wax with a dead wick. */
function candle(t: Kit, c: number, r: number, s: number) { t.at(c, r, s); const k = 0.16 + 0.24 * h1(c * 7 + r), a = C(0xd9a07c), b = C(0xfff3da), f = (_x: number, y: number, _z: number, o: THREE.Color) => { o.copy(a).lerp(b, smoothstep(y, 0, 0.35)); }; t.add(new THREE.LatheGeometry([[0.15, 0], [0.1, 0.03], [0.085, 0.1], [0.085, k], [0.07, k + 0.02], [0.03, k - 0.02], [0, k - 0.02]].map(p => new THREE.Vector2(p[0], p[1])), 10), f, mat(0, 0, 0)); rod(t, 0x3a2a40, V(0, k - 0.03, 0), V(0.012, k + 0.07, 0), 0.01, 4); }

/** Folded stars on long threads, hung over the clouds round the board. */
function stars(t: Kit) {
  t.free(); t.slot = SLOT.awake; const R = rng(77), cols = [0xffc25a, 0xff8a6a, 0x9fd8d0, 0xffe0a0];
  for (const [x, y, z, s] of [[-9.6, 1.5, -5.2, 0.24], [-8.9, 0.6, -3.1, 0.15], [-10.4, 0.4, -1.6, 0.2], [-10.2, -0.2, 1.4, 0.16], [-10.9, 0.8, 3.8, 0.2], [9.2, 1.4, -5.4, 0.2], [10.2, 0.9, -3.9, 0.26], [9.7, 0.2, -1.4, 0.15], [10.6, 0.5, 0.8, 0.2], [10.3, -0.4, 3.2, 0.16], [-7.4, 1.2, -6.5, 0.14], [6.6, 1.3, -7.0, 0.15]]) {
    const q = C(cols[Math.floor(R() * 4)]), T = V(x, y, z + 0.06 * s), pt = (i: number) => { const r = (i % 2 ? 0.42 : 1) * s, w = (i / 10) * 6.283 + 1.571; return V(x + Math.cos(w) * r, y + Math.sin(w) * r * 0.8, z - Math.sin(w) * r * 0.6); }; T.y += 0.25 * s; T.z += 0.3 * s; t.phase = x * 0.3 + 9;
    for (let i = 0; i < 10; i++) { const a = T, b = pt(i), c = pt(i + 1), n = b.clone().sub(a).cross(c.clone().sub(a)).normalize(), k = q.clone().multiplyScalar(0.62 + 0.55 * Math.max(0, n.x * -0.5 + n.y * 0.5 + n.z * 0.4)); for (const v of [a, b, c]) t.vert(v.x, v.y, v.z, n.x, n.y, n.z, k, 0.04); }
    for (const [dx, h] of [[-0.008, 0], [0.008, 0], [0.008, 9], [-0.008, 0], [0.008, 9], [-0.008, 9]]) t.vert(x + dx, y + 0.8 * s + h, z - 0.6 * s, 0, 0.5, 0.8, C(0xb98a7a), h ? 0 : 0.04);
  } t.phase = 0;
}

export function buildLand(t: Kit, leaf: Kit, still: Kit, group: THREE.Group) {
  const maps = measure(), P = cliffs(still); plants(t, leaf); stars(still);
  const g = ground(maps), w = river(maps, P), k = clouds(); w.renderOrder = 1; group.add(k, g, w); return { maps, ground: g, river: w };
}
