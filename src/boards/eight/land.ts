/** The ground of the Lampless Land, its river, the dead lamp posts along every road and in the lanes beside them, and what else has been left standing. */
import * as THREE from 'three';
import { rng } from '../../art';
import type { Lights } from '../../map-kit';
import { along, roadLines } from '../../board/road';
import { sheet as painted } from '../../board/space';
import { B, C, FOOT, HEADER, Kit, NOISE, REGIONS, RIVER, SLOT, SPACE, TAIL, V, X, Z, ball, bank, base, box, clamp, fbm, land, limb, lit, mat, roadAway, rod, st, turn } from './kit';
import { STREETS } from './states';
import { EIGHT } from './web';

const n2 = (v: number) => v.toFixed(3), C0 = -8, CW = 33, R0 = -9, RH = 24, TW = 528, TH = 384;
/** Measured once, read by the shaders of the ground and of the river: how far from the bank, how near a road, and two noises. */
function measure() {
  const a = new Uint16Array(TW * TH * 4), h = THREE.DataUtils.toHalfFloat; for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) { const c = C0 + ((i + 0.5) / TW) * CW, r = R0 + ((j + 0.5) / TH) * RH, k = (j * TW + i) * 4; a[k] = h(clamp(bank(c, r), -4, 9)); a[k + 1] = h(roadAway(c, r)); a[k + 2] = h(fbm(c * 0.45 + 3, r * 0.45)); a[k + 3] = h(fbm(c * 1.6, r * 1.6)); }
  const t = painted(new THREE.DataTexture(a, TW, TH, THREE.RGBAFormat, THREE.HalfFloatType)); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return { value: t };
}
const LOOKUP = /* glsl */ `uniform sampler2D uMa; vec2 cellOf(vec2 w){ return w + vec2(8.0, 5.0); } vec4 atlas(vec2 c){ return texture2D(uMa, clamp(vec2((c.x - (${n2(C0)})) / ${n2(CW)}, (c.y - (${n2(R0)})) / ${n2(RH)}), 0.003, 0.997)); }`;
/** What lies round each place, by its place in `REGIONS`: sleepers and rails, a quay, planks (three times), mown rings, cobbles, soft soot in ripples, a floor in two halves, the tracks of the great wheels, and a garden. */
const FLOORS = /* glsl */ `
vec3 ash(vec2 p, vec4 a, float warm){ float n = a.a * 0.6 + a.b * 0.45; vec3 c = mix(vec3(0.20, 0.21, 0.32), vec3(0.50, 0.50, 0.62), smoothstep(0.25, 0.75, n)); vec3 g = mix(vec3(0.16, 0.34, 0.34), vec3(0.86, 0.56, 0.24), smoothstep(0.36, 0.66, n)); c = mix(c, g, warm); c *= 0.84 + 0.30 * vn(vec2(p.x * 22.0, p.y * 8.0));
  // cracks in the ash; where it is awake, small flowers instead
  float k = abs(vn(p * 1.3) * 0.6 + vn(p * 3.1) * 0.4 - 0.5); c = mix(c, c * 0.45, 0.6 * (1.0 - warm) * smoothstep(0.016, 0.003, k)); vec2 q = p * 3.2, id = floor(q), f = fract(q) - 0.5; f -= (vec2(h21(id + 3.0), h21(id + 8.0)) - 0.5) * 0.5; float h = h21(id + 2.0), an = atan(f.y, f.x); vec3 fl = h > 0.9 ? vec3(1.0, 0.94, 0.78) : h > 0.82 ? vec3(0.98, 0.46, 0.52) : vec3(1.0, 0.74, 0.28); return mix(c, fl, warm * step(0.74, h) * smoothstep(0.02, -0.02, length(f) - 0.10 - 0.035 * cos(an * 5.0))); }
vec3 floorOf(int i, vec2 p, vec2 at, vec4 a){ vec2 q = p - at; float d = length(q);
  if (i == 0) { float s = abs(fract(p.x * 2.6) - 0.5), y = abs(abs(q.y - 0.05) - 0.36); vec3 c = mix(vec3(0.34, 0.27, 0.30), vec3(0.56, 0.44, 0.40), a.a); c = mix(c, vec3(0.38, 0.20, 0.17), smoothstep(0.30, 0.26, s) * step(abs(q.y - 0.05), 0.60)); return mix(c, vec3(0.90, 0.76, 0.66), smoothstep(0.045, 0.03, y)); }
  if (i == 1) { vec2 g = p * vec2(2.2, 3.4); g.x += 0.5 * mod(floor(g.y), 2.0); vec2 f = fract(g); float e = min(min(f.x, 1.0 - f.x) * 1.5, min(f.y, 1.0 - f.y)); return mix(vec3(0.24, 0.22, 0.32), mix(vec3(0.52, 0.44, 0.48), vec3(0.76, 0.62, 0.56), h21(floor(g))), smoothstep(0.04, 0.12, e)); }
  if (i <= 4) { float y = fract(p.y * 3.0), pl = floor(p.y * 3.0); vec3 c = mix(vec3(0.46, 0.30, 0.26), vec3(0.72, 0.50, 0.36), h21(vec2(pl, floor(p.x * 0.9 + pl * 0.4)))); return mix(c, vec3(0.20, 0.11, 0.14), smoothstep(0.08, 0.03, min(y, 1.0 - y))); }
  if (i == 5) { float w = d * 2.6 + 0.25 * vn(p * 2.0), s = fract(w); vec3 c = mix(vec3(0.20, 0.42, 0.42), vec3(0.42, 0.62, 0.46), step(0.5, s)); return mix(c, vec3(0.94, 0.80, 0.48), smoothstep(0.06, 0.02, abs(s - 0.5)) * 0.7); }
  if (i == 6) { vec2 g = p * 3.1; g.x += 0.5 * mod(floor(g.y), 2.0); vec2 id = floor(g), f = fract(g) - 0.5; float r = length(f * vec2(0.9, 1.1)); return mix(vec3(0.28, 0.20, 0.26), mix(vec3(0.60, 0.44, 0.38), vec3(0.94, 0.72, 0.48), h21(id)), smoothstep(0.46, 0.38, r)) * (1.0 - 0.25 * smoothstep(0.1, 0.4, r)); }
  if (i == 7) { float w = p.y * 3.6 + 0.55 * sin(p.x * 2.2 + 1.2 * sin(p.y * 1.3)) + 0.4 * a.b, s = fract(w); vec3 c = mix(vec3(0.17, 0.13, 0.22), vec3(0.48, 0.34, 0.42), pow(s, 1.6)); return mix(c, vec3(1.0, 0.62, 0.34), smoothstep(0.90, 0.98, s) * 0.8); }
  if (i == 8) { bool e = q.x > 0.35; vec2 g = floor(vec2(abs(q.x - 0.35), q.y) * 2.4); float k = mod(g.x + g.y, 2.0); if (e) k = 1.0 - k; vec3 c = e ? mix(vec3(0.52, 0.16, 0.18), vec3(0.94, 0.62, 0.38), k) : mix(vec3(0.14, 0.24, 0.40), vec3(0.62, 0.78, 0.82), k); return mix(vec3(1.0, 0.86, 0.60), c, smoothstep(0.02, 0.045, abs(q.x - 0.35))); }
  if (i == 9) { float y = abs(abs(q.y - 0.25) - 0.42), s = abs(fract(p.x * 3.2 + sign(q.y - 0.25) * abs(q.y - 0.25) * 1.1) - 0.5); vec3 c = mix(vec3(0.42, 0.32, 0.26), vec3(0.72, 0.54, 0.34), a.a); return mix(c, mix(vec3(0.26, 0.18, 0.20), vec3(0.16, 0.10, 0.14), smoothstep(0.2, 0.24, s)), smoothstep(0.19, 0.16, y)); }
  vec2 g = p * 2.0, id = floor(g), f = fract(g) - 0.5; float an = atan(f.y, f.x), r = length(f), k = step(0.45, h21(id + 6.0)); vec3 c = mix(vec3(0.14, 0.32, 0.28), vec3(0.32, 0.54, 0.34), a.a); vec3 fl = h21(id) > 0.5 ? vec3(0.96, 0.50, 0.50) : vec3(0.98, 0.90, 0.72); c = mix(c, fl, k * smoothstep(0.02, -0.02, r - 0.20 - 0.07 * cos(an * 6.0))); return mix(c, vec3(1.0, 0.70, 0.24), k * smoothstep(0.08, 0.05, r));
}`;
function groundMat(map: { value: THREE.Texture }) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.92 }), N = REGIONS.length;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, B, { uMa: map });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMW = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vMW; ${HEADER} ${LOOKUP} ${NOISE} ${FLOORS}
        const vec4 RG[${N}] = vec4[${N}](${REGIONS.map(g => `vec4(${n2(g.c)}, ${n2(g.r)}, ${n2(g.k)}, ${st(g.id)}.0)`).join(', ')}); const vec2 ST[${N}] = vec2[${N}](${REGIONS.map(g => `vec2(${EIGHT.node(g.id).x}.0, ${EIGHT.node(g.id).y}.0)`).join(', ')});
        float woken(int i, vec2 p, float n){ float s = uS[int(RG[i].w)], l = 0.42 * min(s, 1.0); if (s > 1.0) l += 0.58 * smoothstep(0.0, 0.5, (s - 1.0) * 7.0 - distance(p, ST[i]) + n * 0.8); return l; }
        float gDay, gFront, gFar, gLane;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec2 p = cellOf(vMW.xz); vec4 a = atlas(p); vec2 q = p + (vec2(vn(p * 2.3), vn(p * 2.3 + 19.0)) - 0.5) * 0.5; int i = 0, j = 0; float d1 = 99.0, d2 = 99.0; for (int k = 0; k < ${N}; k++) { float d = distance(q, RG[k].xy) - RG[k].z; if (d < d1) { d2 = d1; j = i; d1 = d; i = k; } else if (d < d2) { d2 = d; j = k; } }
          float day = dawnAt(vMW.xz), aw = max(0.10, woken(i, p, a.a) * smoothstep(1.6, -0.2, d1)), hero = 0.60 * smoothstep(uHero.w, uHero.w * 0.55, distance(vMW.xz, uHero.xz) + (a.a - 0.5) * 0.35); if (d2 < 1.6) aw = max(aw, woken(j, p, a.a) * smoothstep(1.6, -0.2, d2)); gFront = day * (1.0 - day); gDay = day; float grow = max(smoothstep(0.45, 1.0, aw), day); aw = mix(max(aw, hero), 1.0, day);
          vec3 c = ash(p, a, grow); if (d1 < 0.10) c = mix(c * (1.0 - 0.34 * exp(-max(d1, 0.0) * 14.0)), floorOf(i, p, RG[i].xy, a), smoothstep(0.014, -0.014, d1)); c = mix(c, vec3(0.92, 0.72, 0.52), 0.6 * smoothstep(0.034, 0.016, abs(d1 - 0.03)));
          // the bank: black stone in courses, with a pale edge
          float rock = smoothstep(0.24, 0.12, a.r), layer = vn(vec2(p.x * 1.5 + p.y * 1.5, vMW.y * 13.0)); c = mix(c, mix(vec3(0.14, 0.13, 0.22), vec3(0.40, 0.34, 0.42), layer) * (0.75 + 0.5 * a.a), rock); c = mix(c, vec3(0.86, 0.74, 0.80), 0.6 * smoothstep(0.03, 0.01, abs(a.r - 0.26)));
          c = mix(asleep(c), c, aw); c *= 1.0 - 0.18 * smoothstep(0.42, 0.16, a.g); c *= mix(vec3(1.0), vec3(0.46, 0.50, 0.78), day); gLane = exp(-max(a.g, 0.0) * 1.5); gFar = smoothstep(-6.0, -12.5, vMW.z); diffuseColor.rgb = c * 0.95 * (1.0 - gFar); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec3 wn = inverseTransformDirection(normal, viewMatrix); totalEmissiveRadiance += diffuseColor.rgb * (lampLight(vMW, wn) + 0.05 + gFront * vec3(1.2, 0.62, 0.18) + gDay * vec3(2.6, 1.25, 0.42) * gLane) + gFar * mix(vec3(0.105, 0.030, 0.050), vec3(0.060, 0.030, 0.075), uDay); }`);
  };
  return m;
}
/** Fine in the middle, wide apart where nobody goes. */
const steps = (from: number, a: number, b: number, to: number, fine: number) => { const o: number[] = []; for (let v = from; v < a; v += 0.55) o.push(v); for (let v = a; v < b; v += fine) o.push(v); for (let v = b; v <= to; v += 0.55) o.push(v); return o; };
function ground(map: { value: THREE.Texture }) {
  const cs = steps(-16, -2.6, 18.6, 34, 0.12), rs = steps(-13, -2.2, 11.4, 16, 0.12), w = cs.length, p: number[] = [], ix: number[] = []; for (const r of rs) for (const c of cs) p.push(X(c), land(c, r), Z(r)); for (let j = 0; j < rs.length - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i; if (bank(cs[i], rs[j]) < -0.35 && bank(cs[i + 1], rs[j + 1]) < -0.35) continue; ix.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const o = new THREE.Mesh(g, groundMat(map)); o.receiveShadow = true; o.frustumCulled = false; return o;
}
/** The river: black, with a little red from somewhere in it. Once the barges have their lamps it turns out to be blue. */
function river(map: { value: THREE.Texture }) {
  const g = new THREE.PlaneGeometry(50, 13).rotateX(-Math.PI / 2).translate(1, RIVER, 5.6), m = new THREE.ShaderMaterial({ uniforms: { ...B, uMa: map }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `varying vec3 vP; ${HEADER} ${LOOKUP} ${NOISE}
      void main(){ vec2 p = cellOf(vP.xz); vec4 a = atlas(p); float s = uS[${st('N')}], blue = max(dawnAt(vP.xz), s > 1.0 ? smoothstep(0.0, 1.5, (s - 1.0) * 14.0 - distance(p, vec2(6.0, 8.0))) : 0.0), shore = -a.r;
        vec2 w = vP.xz + vec2(-uTime * 0.10, -uTime * 0.03); float rip = vn(w * vec2(1.0, 2.9) + uTime * 0.10) * 0.55 + vn(w * vec2(2.4, 7.0) - uTime * 0.15) * 0.45, slow = vn(vP.xz * vec2(0.3, 0.6) + 3.0);
        vec3 c = mix(vec3(0.010, 0.012, 0.034), vec3(0.030, 0.034, 0.080), slow); c = mix(c, vec3(0.22, 0.20, 0.42), smoothstep(0.56, 0.78, rip) * 0.55); c += vec3(0.42, 0.10, 0.05) * smoothstep(0.62, 0.80, rip * (0.7 + 0.6 * slow)) * 0.6;
        vec3 b = mix(vec3(0.020, 0.110, 0.230), vec3(0.050, 0.270, 0.400), 0.35 + 0.5 * slow) * mix(1.0, 0.45, dawnAt(vP.xz)); b = mix(b, vec3(0.98, 0.66, 0.34), smoothstep(0.55, 0.78, rip) * 0.5); c = mix(c, b, blue);
        c = mix(c, mix(vec3(0.10, 0.10, 0.20), vec3(0.16, 0.46, 0.52), blue), smoothstep(0.45, 0.0, shore + 0.2 * a.a) * 0.6); float foam = smoothstep(0.045, 0.012, abs(shore - 0.10 - 0.05 * sin(uTime * 0.8 + p.x * 1.3) - 0.07 * vn(p * 5.0))); c = mix(c, mix(vec3(0.30, 0.32, 0.52), vec3(0.96, 0.90, 0.78), blue), foam * 0.7);
        c += c * lampLight(vP, vec3(0.0, 1.0, 0.0)) * 1.5; gl_FragColor = vec4(c, 1.0); ${TAIL} }` }), o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
}

const IRON = 0x70749a, RIM = 0xa8aed4;
/** A lamp post, its lamp out until its slot says otherwise. */
export function post(t: Kit, x: number, y: number, z: number, h: number, lean = 0, broken = false) {
  const top = V(x + lean * h, y + h, z); rod(t, IRON, V(x, y - 0.05, z), top, 0.020, 6, 0.014); t.add(new THREE.CylinderGeometry(0.030, 0.045, 0.09, 7), RIM, mat(x, y + 0.03, z)); if (broken) { rod(t, IRON, top, V(top.x + 0.1, top.y - 0.07, z), 0.012, 5); return top; }
  t.add(new THREE.CylinderGeometry(0.062, 0.036, 0.02, 6), RIM, mat(top.x, top.y, z)); t.lit(1.9, () => t.add(new THREE.CylinderGeometry(0.052, 0.032, 0.10, 6), 0xe0a860, mat(top.x, top.y + 0.055, z))); t.add(new THREE.ConeGeometry(0.075, 0.06, 6), IRON, mat(top.x, top.y + 0.135, z)); ball(t, RIM, 0.014, top.x, top.y + 0.175, z, 1, 0); return top;
}
const nodes = EIGHT.nodes, clear = (c: number, r: number, h: number, w: number) => bank(c, r) > 0.4 && roadAway(c, r) > w + 0.16 && [0.2, 0.4, 0.6, 0.8, 0.95].every(k => roadAway(c - w * 0.6, r - h * k) > 0.3 && roadAway(c + w * 0.6, r - h * k) > 0.3) && Object.entries(FOOT).every(([id, p]) => Math.hypot((p[0] - c) * (id === 'S' ? 0.5 : id === 'K' ? 0.66 : 0.9), (p[1] - r) * 1.1) > 1.05) && nodes.every(n => Math.hypot(n.x - c, n.y + 0.5 - r) > 0.72);
/** Which road a place in the land belongs to: its lanes are lit together with it. */
const nearest = (c: number, r: number) => { let b = 0, d = 99; EIGHT.roads.forEach((q, i) => { for (const [x, y] of EIGHT.cells(q)) { const e = Math.hypot(x - c, y - r); if (e < d) { d = e; b = i; } } }); return b; };
/** The street slot of a road. In the last scene they come one after another from the Dark House back. */
export const street = (road: number) => SLOT.street + (STREETS - 1 - road);
function posts(t: Kit, L: Lights) {
  const P = V(0, 0, 0), H = V(0, 0, 0);
  // along each road, on its far side, one at every half square: they take light together with the stop at its end, and once more, brighter, in the last scene
  roadLines(SPACE).forEach((l, i) => { const end = EIGHT.roads[i].b, wet = 'HIJ'.includes(end); for (let s = 0.5; s < l.len - 0.3; s += 1) { along(l, s, P, H); const flat = Math.abs(H.x) > 0.7, side = flat ? 0 : H.z > 0 ? 1 : -1, x = P.x + (flat ? 0 : 0.36 * (P.x > 0 ? 1 : side)), z = P.z - (flat ? 0.36 : 0); t.free(); t.slot = st(end); t.glowSlot = lit(end); const q = post(t, x, wet ? base(9) : P.y, z, 0.52, 0.05 * Math.sin(s * 5 + i)); q.y += 0.055; L.halo(q, 0.46, 0xffa648, 0.55, lit(end)); L.halo(q, 1.05, 0xffb45a, 0.6, street(i)); } });
  // and dead rows in the lanes, where no road goes any more; these wait for the very end
  const rows: [number, number, number, number, number][] = [[-1.6, 6.0, 0.95, -0.02, 6], [-1.7, 4.2, 0.1, -0.95, 5], [-0.6, 3.6, 0.1, -0.95, 5], [3.6, 2.35, 0.95, 0.02, 14], [0.4, -1.0, 0.8, -0.12, 4], [12.4, 0.6, 0.95, -0.05, 6], [9.0, -2.3, 0.95, -0.1, 11], [-1.4, -2.2, 0.95, -0.12, 10], [-1.4, -3.9, 1.3, -0.08, 15], [9.6, 6.55, 0.95, 0.0, 5], [16.6, 9.4, 0.1, -0.95, 12], [-1.5, 10.3, 0.95, 0.03, 9], [12.2, 2.0, 0.95, 0.02, 6], [17.6, 8.8, 0.1, -0.95, 12], [-2.6, 9.4, -0.02, -0.95, 12]]; let k = 0;
  for (const [c0, r0, dc, dr, n] of rows) for (let i = 0; i < n; i++, k++) { const c = c0 + dc * i, r = r0 + dr * i; if (!clear(c, r, 0.45, 0.06)) continue; const y = land(c, r), far = clamp((-1 - r) / 6, 0, 1); t.free(); t.slot = SLOT.awake + 2; t.slot = street(nearest(c, r)); t.glowSlot = t.slot; const off = k % 7 === 3, q = post(t, X(c), y, Z(r), 0.46 + 0.08 * Math.sin(k * 2.3), 0.12 * Math.sin(k * 1.7), off); if (!off) { q.y += 0.055; L.halo(q, 1.15 + 0.5 * far, 0xffa648, 1.0, t.glowSlot); } }
}
/** Bare trees, heaps of soot, stones, and a kerb here and there. */
function dress(t: Kit, low: Kit) {
  const R = rng(83), used: [number, number, number][] = [], whose = (c: number, r: number) => { let b = 0, d = 99; REGIONS.forEach((g, j) => { const q = Math.hypot(c - g.c, r - g.r) - g.k; if (q < d) { d = q; b = j; } }); return REGIONS[b].id; };
  const put = (n: number, gap: number, h: number, w: number, f: (k: number) => void, on = t) => { for (let i = 0, k = 0; i < n * 70 && k < n; i++) { const c = -2.4 + R() * 20.6, r = -3.4 + R() * 14.2; if (!clear(c, r, h, w) || used.some(u => Math.hypot(u[0] - c, u[1] - r) < gap + u[2])) continue; used.push([c, r, gap * 0.4]); const id = whose(c, r); on.slot = st(id); on.glowSlot = lit(id); on.at(c, r); f(k++); } };
  put(17, 0.6, 0.95, 0.24, k => { const h = 0.62 + 0.4 * R(), s = R() - 0.5, col = k % 3 ? 0x6a5a72 : 0x565070; limb(t, [V(0, -0.05, 0), V(s * 0.16, h * 0.45, 0), V(s * 0.05, h, 0.02)], 0.072, 0.022, 7, 7, col, 0); for (let i = 0; i < 5; i++) { const e = i % 2 ? 1 : -1, y = h * (0.42 + i * 0.12), l = 0.30 - i * 0.035; limb(t, [V(s * 0.12, y, 0), V(e * l * 0.6, y + 0.07, 0.05 * e), V(e * l, y + 0.20, 0.03)], 0.030, 0.010, 5, 5, col, 0.01); if (k % 2) for (let q = 0; q < 2; q++) ball(t, [0xe89a44, 0xf4c46a, 0x4f9a90][(k + i + q) % 3], 0.045 + 0.02 * R(), e * l * (0.7 + 0.3 * q), y + 0.12 + 0.09 * q, 0.04, 0.8, 1); } });
  put(24, 0.34, 0.3, 0.26, k => { const s = 0.15 + 0.14 * R(), soot = (_x: number, y: number, _z: number, o: THREE.Color) => { o.set(0x221c30).lerp(C(k % 4 ? 0x5a4a66 : 0x8a4a40), clamp(y / s, 0, 1)); }; ball(low, soot, s, 0, 0, 0, 0.62, 2); ball(low, soot, s * 0.66, s * 0.9, 0, 0.05, 0.6, 2); }, low);
  put(34, 0.24, 0.2, 0.14, k => { const s = 0.06 + 0.09 * R(); ball(low, k % 2 ? 0x7a7a98 : 0x5c5c7a, s, 0, s * 0.3, 0, 0.72, 1); if (k % 3 === 0) ball(low, 0x8c88a4, s * 0.6, s * 1.1, s * 0.2, 0.03, 0.72, 1); }, low);
  put(40, 0.20, 0.3, 0.10, k => { for (let i = 0; i < 5; i++) { const h = 0.12 + 0.16 * R(), x = (R() - 0.5) * 0.18, z = (R() - 0.5) * 0.12, l = (R() - 0.5) * 0.14; limb(low, [V(x, -0.04, z), V(x + l * 0.4, h * 0.6, z), V(x + l, h, z)], 0.010, 0.003, 3, 3, k % 3 ? 0xd8984a : 0x5aa89a, 0.02); } }, low);
}
/** The long bridge over the dark water: planks on iron, with a rail on its far side. */
function bridge(t: Kit) {
  const y = base(9) - 0.03, z = Z(9); t.free(); for (let i = 0; i < 44; i++) { const c = 7.72 + i * 0.146, id = c < 10 ? 'H' : c < 12 ? 'I' : 'J'; t.slot = st(id); t.glowSlot = lit(id); if (bank(c, 9) > 0.34) continue; box(t, i % 3 ? 0x8a6a62 : 0x745650, 0.128, 0.05, 1.02 + 0.05 * Math.sin(i * 2.7), X(c), y - 0.02, z, 0.012 * Math.sin(i * 4.1)); if (i % 7 === 2) for (const e of [-1, 1]) { rod(t, IRON, V(X(c), RIVER - 0.4, z + e * 0.42), V(X(c), y - 0.03, z + e * 0.42), 0.045, 7); if (e < 0) { rod(t, RIM, V(X(c), y, z - 0.47), V(X(c), y + 0.20, z - 0.47), 0.016, 5); } } }
  t.slot = st('I'); t.glowSlot = lit('I'); for (const e of [-0.44, 0.44]) box(t, IRON, 6.2, 0.07, 0.07, X(11), y - 0.08, z + e); 
}
export function buildLand(t: Kit, low: Kit, group: THREE.Group, L: Lights) { const map = measure(); group.add(river(map), ground(map)); dress(t, low); bridge(t); posts(t, L); void turn; }
