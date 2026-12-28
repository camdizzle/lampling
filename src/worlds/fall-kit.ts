/** What the Falling Wood is made of: carved bark whose grain runs round every knot, honey heartwood, and leaves. */
import * as THREE from 'three';
import { noise, once, rng } from '../art';
import { C, Chunks, Glows, Mesher, V, clamp, h1, lerp, sceneMat, smoothstep, type ColFn } from '../scenery-kit';

export const NOISE = /* glsl */ `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= 0.5; } return s; }`;
export const TAIL = `\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n`;
export const BARK = { ridge: C(0x8f5d4c), light: C(0xc58a5e), groove: C(0x3b2340), deep: C(0x1f2350), heart: C(0xd99a52), honey: C(0xf3c878), amber: C(0xb8662f), dark: C(0x4a2830) };
export const GOLD = [0xffb52e, 0xf08a24, 0xffcf5a, 0xd9642a, 0xf7a02c, 0xc94f2a].map(C);
/** Leaf litter, darkest behind so that the hero stands out. */
const LIT = [0xe8a038, 0xc96a2c, 0xf2bc4e, 0xa84a2c].map(C);
export const litter = (x: number, _y: number, z: number, o: THREE.Color) => { const n = noise(x * 1.9, 3, z * 2.6), m = noise(x * 5.1, 9, z * 6.3); o.copy(LIT[0]).lerp(LIT[1], clamp(n * 1.5 - 0.35, 0, 1)).lerp(LIT[m > 0.5 ? 2 : 3], Math.abs(m - 0.5) * 1.3).lerp(SHADE, clamp((-0.75 - z) * 0.55, 0, 0.8)); };
const SHADE = C(0x5a2a30);

/** The foot of the hollow trunk and the forest floor are kept apart from what is high above them, so that either is only drawn when it can be seen. */
export const low = (x: number, y: number) => x + (x > 149 && y < 13 ? 8400 : 0);

/** Curved sheets with a grain: `b` is u across it, v along it, how deep the carving goes (below 0: smooth heartwood with rings), and how much sap runs in it. */
export interface Dot { x: number; y: number; z: number; c: THREE.Color; u: number; v: number; k: number; sap: number }
export class Skins {
  private m = new Map<number, { p: number[]; n: number[]; c: number[]; b: number[]; ix: number[] }>(); private o: Dot = { x: 0, y: 0, z: 0, c: new THREE.Color(), u: 0, v: 0, k: 1, sap: 0 };
  constructor(private size = 44) {}
  private at(x: number, y: number) { const k = Math.floor(low(x, y) / this.size); let v = this.m.get(k); if (!v) this.m.set(k, (v = { p: [], n: [], c: [], b: [], ix: [] })); return v; }
  /** A grid of nu by nv cells. Seen from the front, i runs right and j runs down. `wrap`: the last column is the first again. */
  grid(at: number, nu: number, nv: number, f: (i: number, j: number, o: Dot) => void, wrap = false) {
    const o = this.o; f(nu >> 1, nv >> 1, o); const m = this.at(at, o.y), base = m.p.length / 3, W = nu + 1, N = W * (nv + 1), n = new Float32Array(N * 3), P = m.p;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { f(i, j, o); P.push(o.x, o.y, o.z); m.c.push(o.c.r, o.c.g, o.c.b); m.b.push(o.u, o.v, o.k, o.sap); }
    const tri = (a: number, b: number, c: number) => {
      const A = (base + a) * 3, B = (base + b) * 3, D = (base + c) * 3, ux = P[B] - P[A], uy = P[B + 1] - P[A + 1], uz = P[B + 2] - P[A + 2], vx = P[D] - P[A], vy = P[D + 1] - P[A + 1], vz = P[D + 2] - P[A + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      if (x * x + y * y + z * z < 1e-12) return; m.ix.push(base + a, base + b, base + c); for (const q of [a, b, c]) { n[q * 3] += x; n[q * 3 + 1] += y; n[q * 3 + 2] += z; } };
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; if ((i + j) % 2) { tri(a, c, b); tri(b, c, d); } else { tri(a, c, d); tri(a, d, b); } }
    if (wrap) for (let j = 0; j <= nv; j++) for (let k = 0; k < 3; k++) { const a = (j * W) * 3 + k, b = (j * W + nu) * 3 + k; n[a] = n[b] = n[a] + n[b]; }
    for (let q = 0; q < N; q++) { const l = Math.hypot(n[q * 3], n[q * 3 + 1], n[q * 3 + 2]) || 1; m.n.push(n[q * 3] / l, n[q * 3 + 1] / l, n[q * 3 + 2] / l); }
  }
  build(mat: THREE.Material, into: THREE.Object3D, cast = true, receive = true) {
    for (const v of this.m.values()) { const g = new THREE.BufferGeometry(), a = (k: string, d: number[], n: number) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(d), n)); a('position', v.p, 3); a('normal', v.n, 3); a('color', v.c, 3); a('aB', v.b, 4); g.setIndex(v.ix); const o = new THREE.Mesh(g, mat); o.castShadow = cast; o.receiveShadow = receive; o.matrixAutoUpdate = false; into.add(o); }
    this.m.clear();
  }
}

/** Bark and heartwood. Grooves are cut in the shader, and where the wood wakes, sap climbs in some of them. */
export function woodMat(haze = 0) {
  const m = sceneMat({ roughness: 0.82 }, { rim: 0.42 }), prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    prev.call(m, sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aB; varying vec4 vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = aB;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vB; uniform float uTime; float gSap, gCut, gWide; vec2 gDip; ${NOISE}
      vec2 barkAt(vec2 q){ float u = q.x + (vn(vec2(q.x * 0.55, q.y * 0.22)) - 0.5) * 1.5, a = abs(fract(u * 0.95) - 0.5) * 2.0, id = floor(u * 0.95), t = u * 3.8 + vn(vec2(u * 1.7, q.y * 0.6 + id * 7.0)) * 1.3, b = abs(fract(t) - 0.5) * 2.0;
        float cross = smoothstep(0.10, 0.0, abs(vn(vec2(id * 3.7, q.y * 0.8 + id)) - 0.5) * 1.6) * 0.22;
        return vec2(smoothstep(0.0, 0.42, a) * 0.72 * (1.0 - cross * smoothstep(0.1, 0.5, a)) + smoothstep(0.0, 0.5, b) * 0.28, (1.0 - smoothstep(0.02 * gWide, 0.15 * gWide, a)) * step(0.55, h21(vec2(id, 4.0)))); }
      vec3 carpet(vec2 p, float k){ p = p * (1.9 + 0.35 * k) + k * 5.3; vec2 i = floor(p), f = fract(p) - 0.5; float h = h21(i + k * 9.0), a = h * 6.283; f = mat2(cos(a), sin(a), -sin(a), cos(a)) * (f - (vec2(h21(i + 3.0), h21(i + 8.0)) - 0.5) * 0.34);
        float d = length(vec2(f.x, f.y * (1.7 + 0.8 * f.x))) / 0.44, in1 = 1.0 - smoothstep(0.9, 1.0, d); return vec3(max(in1, (1.0 - smoothstep(0.9, 1.25, d)) * 0.5), mix(0.42, (0.68 + 0.62 * h21(i + 5.0 + k)) * (1.0 + 0.3 * smoothstep(0.05, 0.0, abs(f.y)) - 0.25 * smoothstep(0.6, 1.0, d)), in1), 0.0); }
      vec2 ringAt(vec2 q){ float u = (q.x + (vn(vec2(q.x * 0.8, q.y * 0.18)) - 0.5) * 0.9) * 1.7, a = fract(u); return vec2(smoothstep(0.0, 0.16, a) * (1.0 - 0.75 * smoothstep(0.35, 1.0, a)) + 0.18 * vn(vec2(u * 8.0, q.y * 0.7)), (1.0 - smoothstep(0.0, 0.10 * gWide, abs(a - 0.03))) * step(0.62, h21(vec2(floor(u), 2.0)))); }`)
      .replace('#include <color_fragment>', /* glsl */ `gSap = 0.0; gCut = 1.0; gDip = vec2(0.0);
        { float fw = max(fwidth(vB.x), fwidth(vB.y) * 0.4), near = clamp(1.4 - fw * 11.0, 0.0, 1.0), e = max(0.018, fw * 0.8); gWide = clamp(length(vec2(dFdx(vB.x), dFdy(vB.x))) / max(1e-6, 0.8 * max(length(dFdx(vWP)), length(dFdy(vWP)))), 0.12, 1.0);
          if (vB.z > 0.02) { vec2 h = barkAt(vB.xy); if (near > 0.0) gDip = (vec2(barkAt(vB.xy + vec2(e, 0.0)).x, barkAt(vB.xy + vec2(0.0, e * 2.0)).x) - h.x) / vec2(e, e * 2.0) * near * 0.15 * vB.z; gCut = mix(0.75, h.x, near); gSap = h.y * vB.w; diffuseColor.rgb *= mix(1.0, mix(0.34, 1.16, gCut), min(1.0, vB.z)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.62, 0.55, 1.05), (1.0 - gCut) * 0.6 * min(1.0, vB.z)); }
          else if (vB.z < -0.02) { vec2 r = ringAt(vB.xy); gCut = mix(0.6, r.x, near); diffuseColor.rgb *= mix(vec3(0.60, 0.42, 0.36), vec3(1.14, 1.10, 1.0), gCut); gSap = r.y * vB.w; }
          else if (vB.w < -0.5) { vec3 c = diffuseColor.rgb; float sharp = clamp(1.6 - max(fwidth(vB.x), fwidth(vB.y)) * 7.0, 0.0, 1.0), tone = 0.86; for (int k = 0; k < 3; k++) { vec3 f = carpet(vB.xy, float(k)); tone = mix(tone, f.y, f.x); } diffuseColor.rgb = c * mix(0.95, tone, sharp); } }
        #include <color_fragment>`)
      .replace('#include <normal_fragment_maps>', /* glsl */ `#include <normal_fragment_maps>
        if (gDip != vec2(0.0)) { vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition), n1 = cross(q1, normal), n0 = cross(normal, q0); vec2 s0 = dFdx(vB.xy), s1 = dFdy(vB.xy); vec3 T = n1 * s0.x + n0 * s1.x, B = n1 * s0.y + n0 * s1.y; float k = 1.0 / max(1e-9, max(dot(T, T), dot(B, B))), m = sqrt(k); vec3 g = (T * gDip.x + B * gDip.y) * m; normal = normalize(normal - clamp(g, vec3(-0.9), vec3(0.9))); }`)
      .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
        if (gSap > 0.0) { float run = 0.5 + 0.5 * sin(vB.y * 1.1 - uTime * 1.5 + floor(vB.x) * 2.1), front = smoothstep(0.02, 0.2, gLife) * (1.0 - smoothstep(0.25, 0.75, gLife)); totalEmissiveRadiance += vec3(1.0, 0.50, 0.10) * gSap * gLife * (0.35 + 1.5 * run * run * run + 1.6 * front); }`);
    if (haze) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', VEIL(haze));
  };
  m.customProgramCacheKey = () => 'fallwood' + haze; return m;
}

/** The blue air between us and what is far, thickest where it goes down into the mist. */
const VEIL = (k: number) => `#include <opaque_fragment>\n{ float far = smoothstep(0.05, 0.9, lifeAt(mix(cameraPosition, vWP, cameraPosition.z / (cameraPosition.z - vWP.z)).xy)), low = smoothstep(19.0, 10.5, vWP.y) * (1.0 - smoothstep(148.0, 164.0, vWP.x)); gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(mix(mix(vec3(0.020, 0.072, 0.225), vec3(0.090, 0.195, 0.405), low), mix(vec3(0.078, 0.052, 0.195), vec3(0.240, 0.170, 0.310), low), far), vec3(0.72, 0.40, 0.20), uDawn), mix(${k.toFixed(2)}, 1.0, low * 0.92)); }`;
/** Leaves far behind, sunk in the blue air. */
export function dimmed(m: THREE.MeshStandardMaterial, k = 0.62) { const prev = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', VEIL(k).replace('{ float far', '{ gl_FragColor.rgb = min(gl_FragColor.rgb, vec3(0.30, 0.22, 0.24)); float far')); }; m.customProgramCacheKey = () => 'falldim' + k; return m; }

/** Even asleep, the leaves of this tree keep some of their gold. */
export function golden(m: THREE.MeshStandardMaterial) { const prev = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('diffuseColor.rgb = mix(asleep, diffuseColor.rgb, gLife);', 'diffuseColor.rgb = mix(asleep, diffuseColor.rgb, 0.42 + 0.58 * gLife);'); }; const key = m.customProgramCacheKey(); m.customProgramCacheKey = () => key + 'gold'; return m; }

export interface Knot { x: number; y: number; r: number }
/** Bends the grain round the knots, as a stream bends round stones. */
const bent = (u: number, x: number, y: number, ks: Knot[]) => { for (const k of ks) { const dx = x - k.x, dy = y - k.y, d = dx * dx + dy * dy, r = k.r * 1.5; if (d < r * r * 9) u -= dx * Math.min(0.96, (r * r) / Math.max(d, 1e-4)) * smoothstep(r * r * 9 - d, 0, r * r * 4); } return u; };
/** One rounded lobe of the trunk, 0 in the furrow to 1 on its crown. */
const lobe = (u: number, y: number, s: number) => { const q = u / 2.7 + 0.5 * noise(u * 0.21 + s, y * 0.13, s), a = Math.abs((q - Math.floor(q)) * 2 - 1); return Math.pow(1 - a, 0.55); };

/** How round the front corners are. */
const RIM = 1.25;
export interface Stump { x0: number; x1: number; top: number; h: number; zF?: number; zB?: number; /** how far it runs on below, and what it narrows to */ drop?: number; narrow?: number; lean?: number; leanZ?: number; seed?: number; knots?: Knot[]; sap?: number; /** width of a cell */ step?: number; /** where its sides carry on under another piece */ dark?: number }
/** A fork of the tree, broad as a street: true to the rules for its height `h`, then narrowing and drawing back below. */
export function stump(S: Skins, o: Stump) {
  const zF = o.zF ?? 1.9, zB = o.zB ?? -4, R = Math.min(RIM, (o.x1 - o.x0) * 0.3), s = o.seed ?? o.x0, ks = o.knots ?? [], path: { x: number; z: number; nx: number; nz: number; u: number }[] = []; let u = 0;
  const put = (x: number, z: number, nx: number, nz: number) => { const l = path[path.length - 1]; if (l) u += Math.hypot(x - l.x, z - l.z); path.push({ x, z, nx, nz, u }); };
  for (let i = 0; i < 5; i++) put(o.x0, lerp(zB, zF - R, i / 5), -1, 0); for (let i = 0; i <= 4; i++) { const a = Math.PI - (i / 4) * Math.PI / 2; put(o.x0 + R + Math.cos(a) * R, zF - R + Math.sin(a) * R, Math.cos(a), Math.sin(a)); }
  const nf = Math.max(2, Math.round((o.x1 - o.x0 - 2 * R) / (o.step ?? 0.36))); for (let i = 1; i < nf; i++) put(lerp(o.x0 + R, o.x1 - R, i / nf), zF, 0, 1);
  for (let i = 0; i <= 4; i++) { const a = Math.PI / 2 - (i / 4) * Math.PI / 2; put(o.x1 - R + Math.cos(a) * R, zF - R + Math.sin(a) * R, Math.cos(a), Math.sin(a)); } for (let i = 1; i <= 5; i++) put(o.x1, lerp(zF - R, zB, i / 5), 1, 0);
  const rows: { y: number; inn: number; t: number }[] = [{ y: 0, inn: 0.24, t: 0 }, { y: 0.05, inn: 0.09, t: 0 }, { y: 0.16, inn: 0.0, t: 0 }], n = Math.max(1, Math.round((o.h - 0.16) / ((o.step ?? 0.36) * 1.25))), drop = o.drop ?? 9, nd = Math.round(drop / (drop < 3 ? 0.35 : 0.9)), cx = (o.x0 + o.x1) / 2, nar = o.narrow ?? 0.5;
  for (let i = 1; i <= n; i++) rows.push({ y: 0.16 + ((o.h - 0.16) * i) / n, inn: 0, t: 0 }); for (let i = 1; i <= nd; i++) rows.push({ y: o.h + (drop * i) / nd, inn: 0, t: i / nd });
  S.grid(cx, path.length - 1, rows.length - 1, (i, j, q) => {
    const p = path[i], r = rows[j], y = o.top - r.y, e = 1 - Math.pow(1 - r.t, 2.2), k = lerp(1, nar, e), lb = lobe(p.u, y, s), side = Math.abs(p.nx), d = -r.inn - (1 - lb) * lerp(0.42, 0.06, side) - 0.14 * noise(p.x * 1.1, y * 0.9, s) * (1 - side * 0.7);
    q.x = cx + (p.x + p.nx * d - cx) * k + (o.lean ?? 0) * r.t * r.t; q.y = y - (r.y > 0.3 ? 0 : 0); q.z = lerp(p.z + p.nz * d, (p.z + p.nz * d) * 0.55 + (o.leanZ ?? -3.4), smoothstep(r.t, 0, 0.5)) ; if (r.t) q.z = Math.min(q.z, p.z + p.nz * d);
    q.u = bent(p.u, p.x, y, ks) + s; q.v = y; q.k = r.inn > 0.1 ? 0.35 : 1; q.sap = (o.sap ?? 1) * (1 - r.t * 0.7);
    q.c.copy(BARK.groove).lerp(BARK.ridge, 0.3 + 0.7 * lb).lerp(BARK.light, clamp(0.42 - r.y * 0.35, 0, 0.42) + 0.16 * noise(p.x * 0.8, y * 0.5, s + 4)).lerp(BARK.deep, clamp((r.y - 2.5) / (o.dark ?? 13), 0, 0.88));
  });
}
/** A low heap runs out towards the open ends of its street; a deep one lies between walls. */
const mound = (heap: number, end: number) => heap > 0.7 ? heap : heap * smoothstep(end, -0.1, 1.4);
/** The floor of leaves on top of a fork: dead level where he walks, heaped behind, spilling a little over the front edge. `heap`: how high it lies at the back. */
export function floor(S: Skins, x0: number, x1: number, top: number, zF = 1.9, zB = -4, heap = 0.5, seed = x0) {
  const nx = Math.max(3, Math.round((x1 - x0) / 0.42)), zs = [zB, lerp(zB, -1, 0.3), lerp(zB, -1, 0.6), lerp(zB, -1, 0.85), -1, -0.45, 0, 0.5, zF - 0.55, zF - 0.16, zF + 0.05, zF + 0.1, zF - 0.02];
  S.grid((x0 + x1) / 2, nx, zs.length - 1, (i, j, o) => {
    const x = lerp(x0, x1, i / nx), z = zs[j], back = smoothstep(-z, 0.9, 3.2), sp = j - (zs.length - 4), scal = 0.06 + 0.2 * Math.pow(Math.abs(Math.sin(x * 2.1 + seed + noise(x * 0.7, seed) * 5)), 1.6);
    const end = 1 - Math.min(1, Math.min(x - x0, x1 - x) / RIM); o.x = x; o.z = z > 0.5 ? Math.min(z, z - RIM * (1 - Math.sqrt(1 - end * end)) * ((z - 0.5) / (zF - 0.5))) : z; o.y = top + back * mound(heap, Math.min(x - x0, x1 - x)) * (0.35 + 1.1 * noise(x * 0.5, 2, z * 0.5 + seed)) - (sp === 1 ? 0.1 : sp === 2 ? 0.1 + scal * 0.7 : sp === 3 ? 0.1 + scal : sp === 0 ? 0.012 : 0);
    litter(x, 0, z, o.c); if (sp >= 0) o.c.lerp(GOLD[2], 0.3 - sp * 0.08); if (sp === 3) o.c.multiplyScalar(0.5); o.u = x; o.v = z + o.y * 0.8; o.k = 0; o.sap = -1;
  });
}
/** A bough: a tapering, furrowed tube. */
export function bough(S: Skins, pts: THREE.Vector3[], r0: number, r1: number, seg: number, rad = 12, o: { flare?: number; dark?: number; sap?: number; seed?: number; k?: number; /** its ends are rounded off */ tip?: boolean } = {}) {
  const cv = new THREE.CatmullRomCurve3(pts), fr = cv.computeFrenetFrames(seg, false), L = cv.getLength(), s = o.seed ?? pts[0].x, P = V(0, 0, 0), N = V(0, 0, 0), mid = cv.getPointAt(0.5);
  S.grid(mid.x, rad, seg, (i, j, q) => {
    const t = j / seg, a = (-i / rad) * Math.PI * 2, r = lerp(r0, r1, Math.pow(t, 0.8)) * (1 + (o.flare ?? 0) * Math.pow(1 - t, 6)) * (o.tip ? Math.sqrt(Math.max(0.01, 1 - Math.pow(Math.max(0, t - 0.94, 0.06 - t) / 0.06, 2))) : 1); cv.getPointAt(t, P); N.copy(fr.normals[j]).multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[j], Math.sin(a));
    const w = 3 + Math.round(r0), lb = Math.pow(Math.abs(Math.cos(a * w * 0.5 + t * 2.2 + s)), 0.6), k = r * (0.9 + 0.13 * lb + 0.08 * noise(P.x * 0.8 + Math.cos(a), P.y * 0.8, s)); P.addScaledVector(N, k); q.x = P.x; q.y = P.y; q.z = P.z;
    q.u = (a * r0 * 0.9) / 1 + s; q.v = t * L; q.k = o.k ?? 1; q.sap = o.sap ?? 1; q.c.copy(BARK.groove).lerp(BARK.ridge, 0.35 + 0.65 * lb).lerp(BARK.light, 0.22 * noise(P.x, P.y, P.z)).lerp(BARK.deep, o.dark ?? 0);
  }, true); return cv;
}

// ---------------------------------------------------------------- leaves
/** One small folded leaf, stem at the origin, pointing along +x, face up. */
const LEAF = (() => { const p: number[] = [], S = V(0, 0, 0), T = V(1, -0.07, 0), M = V(0.45, -0.03, 0); for (const s of [1, -1]) { const A = V(0.24, 0.07, 0.3 * s), B = V(0.62, 0.05, 0.27 * s); for (const t of [[S, A, M], [A, B, M], [B, T, M]]) for (const q of s > 0 ? t : [t[1], t[0], t[2]]) p.push(q.x, q.y, q.z); } return p; })();
export const leafGeometry = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(LEAF.map((v, i) => (i % 3 ? v : v - 0.5)), 3)); return g; };
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), W = V(0, 0, 0), NN = V(0, 0, 0);
export const mat4 = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(V(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), V(sx, sy, sz));
export function leaf(m: Mesher, x: number, y: number, z: number, s: number, rx: number, ry: number, rz: number, c: THREE.Color, sway = 0) {
  M4.compose(W.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), NN.set(s, s, s)); const e = M4.elements; for (let i = 0; i < LEAF.length; i += 3) { const a = LEAF[i], b = LEAF[i + 1], d = LEAF[i + 2], k = d === 0 ? 1.12 : 0.92, l = Math.hypot(e[4], e[5], e[6]); m.vert(e[0] * a + e[4] * b + e[8] * d + x, e[1] * a + e[5] * b + e[9] * d + y, e[2] * a + e[6] * b + e[10] * d + z, e[4] / l, e[5] / l, e[6] / l, T3.copy(c).multiplyScalar(k), sway * a); }
}
const T3 = new THREE.Color();
/** Loose leaves lying on a floor, thicker towards the back, and a few hanging over its edge. */
export function strew(b: Chunks, x0: number, x1: number, top: number, n: number, zF = 1.9, zB = -3.6, heap = 0.5, seed = x0) {
  const R = rng(Math.floor(seed * 13) + 5), q = new THREE.Color(), front = (x: number) => { const e = 1 - Math.min(1, Math.min(x - x0, x1 - x) / RIM); return zF - RIM * (1 - Math.sqrt(1 - e * e)); };
  for (let i = 0; i < (x1 - x0) * 5.5; i++) { const x = lerp(x0 + 0.1, x1 - 0.1, R()), dip = R(); q.copy(GOLD[Math.floor(R() * 6)]).multiplyScalar(1 - dip * 0.35); leaf(b.at(low(x, top)), x, top - 0.02 - dip * 0.2, front(x) + 0.05 + (1 - dip) * 0.05, 0.3 + R() * 0.2, (R() - 0.5) * 0.7, -Math.PI / 2 + (R() - 0.5) * 1.5, -0.75 - R() * 0.7, q, 0.04); }
  for (let i = 0; i < (x1 - x0) * n; i++) { const x = lerp(x0 + 0.15, x1 - 0.15, R()), z = lerp(front(x) - 0.1, zB, Math.pow(R(), 0.8)), back = smoothstep(-z, 0.9, 3.2), y = top + back * mound(heap, Math.min(x - x0, x1 - x)) * (0.35 + 1.1 * noise(x * 0.5, 2, z * 0.5 + seed)) + 0.02;
    q.copy(GOLD[Math.floor(R() * 6)]).multiplyScalar(z < -1 ? 0.62 : 0.95); const s = 0.22 + R() * 0.24; leaf(b.at(low(x, top)), x, y, z, s, (R() - 0.5) * (z < -1 ? 1.3 : 0.4), R() * 6.28, (R() - 0.5) * (z < -1 ? 1 : 0.15), q); }
}
/** A bunch of broad leaves on one card. */
export const bunch = once(() => {
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = 256; return c; }, a = mk(), b = mk(), x = a.getContext('2d')!, y = b.getContext('2d')!, r = rng(11);
  x.fillStyle = '#b8b8b8'; x.fillRect(0, 0, 256, 256); y.fillStyle = '#000'; y.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 11; i++) { const out = i < 7, an = i * 0.9 + r() * 0.3 + (out ? 0 : 0.5), d = out ? 62 : 22, cx = 128 + Math.cos(an) * d, cy = 128 + Math.sin(an) * d, L = 50 + r() * 12, w = 25 + r() * 7, s = 150 + Math.floor(r() * 95);
    for (const [q, mask] of [[x, false], [y, true]] as const) { q.save(); q.translate(cx, cy); q.rotate(an + (mask ? 0 : 0)); q.beginPath(); q.moveTo(-L, 0); q.bezierCurveTo(-L * 0.75, -w * 1.5, L * 0.35, -w * 1.25, L, 0); q.bezierCurveTo(L * 0.35, w * 1.25, -L * 0.75, w * 1.5, -L, 0); q.fillStyle = mask ? '#fff' : `rgb(${s},${s},${s})`; q.fill();
      if (!mask) { q.strokeStyle = 'rgba(70,70,70,.35)'; q.lineWidth = 3; q.stroke(); q.strokeStyle = 'rgba(255,255,255,.7)'; q.lineWidth = 3; q.beginPath(); q.moveTo(-L, 0); q.lineTo(L * 0.86, 0); q.stroke(); q.lineWidth = 1.6; for (let k = -0.6; k < 0.6; k += 0.28) for (const e of [-1, 1]) { q.beginPath(); q.moveTo(k * L, 0); q.lineTo((k + 0.3) * L, e * w * 0.72); q.stroke(); } } q.restore(); } }
  const map = new THREE.CanvasTexture(a), alphaMap = new THREE.CanvasTexture(b); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; return { map, alphaMap };
});

// ---------------------------------------------------------------- who lives here
export interface Bags { /** wood that throws shadows, wood that need not, and wood far behind */ wood: Skins; air: Skins; back: Skins; solid: Chunks; glow: Chunks; leaf: Chunks; crown: Chunks; /** crowns far behind, in the blue */ dim: Chunks; glows: Glows }
const ring = (m: Mesher, x: number, y: number, z: number, r: number, t: number, c: THREE.ColorRepresentation | ColFn, seg = 20, round = 5) => m.add(new THREE.TorusGeometry(r, t, round, seg), c, mat4(x, y, z));
const ball = (m: Mesher, x: number, y: number, z: number, sx: number, sy: number, sz: number, c: THREE.ColorRepresentation, d = 7) => m.add(new THREE.SphereGeometry(1, d, Math.ceil(d * 0.7)), c, mat4(x, y, z, 0, 0, 0, sx, sy, sz));
export function owl(b: Bags, x: number, y: number, z: number, s: number, seed: number, asleep = false) {
  const m = b.solid.at(low(x, y)), c = [0xc9a184, 0x9a7a86, 0xe0c29a, 0x7a6a92][Math.floor(h1(seed) * 4)], d = C(c).multiplyScalar(0.55); ball(m, x, y + 0.42 * s, z, 0.34 * s, 0.44 * s, 0.28 * s, c, 9); ball(m, x, y + 0.34 * s, z + 0.12 * s, 0.22 * s, 0.3 * s, 0.2 * s, 0xf0dcc0, 7);
  for (const k of [-1, 1]) { m.add(new THREE.ConeGeometry(0.09 * s, 0.24 * s, 5), c, mat4(x + k * 0.2 * s, y + 0.86 * s, z, 0, 0, -k * 0.4)); ball(m, x + k * 0.32 * s, y + 0.38 * s, z, 0.1 * s, 0.3 * s, 0.18 * s, d, 6); m.add(new THREE.CylinderGeometry(0.135 * s, 0.135 * s, 0.05 * s, 9), 0xfaeed6, mat4(x + k * 0.125 * s, y + 0.6 * s, z + 0.25 * s, Math.PI / 2));
    if (asleep) m.add(new THREE.TorusGeometry(0.07 * s, 0.018 * s, 4, 8, Math.PI), 0x3a2440, mat4(x + k * 0.125 * s, y + 0.61 * s, z + 0.29 * s, 0, 0, Math.PI)); else { ball(b.glow.at(low(x, y)), x + k * 0.125 * s, y + 0.6 * s, z + 0.27 * s, 0.085 * s, 0.085 * s, 0.03 * s, 0xffb030, 6); ball(m, x + k * (0.125 - 0.02) * s, y + 0.6 * s, z + 0.295 * s, 0.045 * s, 0.05 * s, 0.02 * s, 0x20142e, 5); } }
  m.add(new THREE.ConeGeometry(0.045 * s, 0.12 * s, 5), 0xe08a30, mat4(x, y + 0.52 * s, z + 0.3 * s, Math.PI * 0.85)); if (asleep) { m.add(new THREE.ConeGeometry(0.24 * s, 0.5 * s, 9), 0xc8506a, mat4(x + 0.05 * s, y + 1.02 * s, z, 0, 0, -0.35)); ball(m, x + 0.2 * s, y + 1.24 * s, z, 0.07 * s, 0.07 * s, 0.07 * s, 0xfff0d0, 7); }
}
export function beetle(b: Bags, x: number, y: number, z: number, s: number, seed: number) {
  const m = b.solid.at(low(x, y)), c = [0x2f8f8a, 0xc8506a, 0x5a62b8, 0xd98a2e][Math.floor(h1(seed) * 4)]; ball(m, x, y + 0.24 * s, z, 0.34 * s, 0.26 * s, 0.24 * s, c, 11); ball(m, x + 0.3 * s, y + 0.26 * s, z + 0.03 * s, 0.14 * s, 0.13 * s, 0.13 * s, 0x33244a, 8); m.add(new THREE.BoxGeometry(0.02 * s, 0.5 * s, 0.5 * s), 0x2a1c3c, mat4(x - 0.05 * s, y + 0.26 * s, z, 0, 0, 0.25, 1, 0.98, 0.98));
  for (const k of [-1, 1]) { ball(m, x + 0.38 * s, y + 0.3 * s, z + k * 0.07 * s, 0.035 * s, 0.035 * s, 0.035 * s, 0xfff4dc, 6); for (let i = 0; i < 3; i++) m.add(new THREE.CylinderGeometry(0.014 * s, 0.014 * s, 0.2 * s, 4), 0x2a1c3c, mat4(x + (i - 1) * 0.17 * s, y + 0.07 * s, z + k * 0.2 * s)); }
}
/** A hanging lamp the size of a hazelnut, or of a pumpkin. */
export function lamp(b: Bags, x: number, y: number, z: number, s: number, c = 0xffb040, power = 0.8, min = 0.35, cord = 0) {
  if (cord) b.solid.at(low(x, y)).add(new THREE.CylinderGeometry(0.014, 0.014, cord, 4), 0x4a3048, mat4(x, y + cord / 2 + 0.16 * s, z)); b.solid.at(low(x, y)).add(new THREE.ConeGeometry(0.17 * s, 0.14 * s, 8), 0x6b3f3a, mat4(x, y + 0.17 * s, z)); ball(b.glow.at(low(x, y)), x, y, z, 0.13 * s, 0.16 * s, 0.13 * s, c, 8); b.glows.add(x, y, z + 0.2, 1.5 * s, c, power, min);
}
/** A round lit window in a carved ring, with somebody in it. */
export function nook(b: Bags, x: number, y: number, z: number, r: number, who: 'owl' | 'nap' | 'beetle' | 'pots' | 'books' | 'none', seed = x * 7 + y, /** how brightly the room is lit */ lit = 1) {
  const m = b.solid.at(low(x, y)), g = b.glow.at(low(x, y)), rim = C(0xa8704c); m.add(new THREE.CylinderGeometry(r * 1.12, r * 1.25, 0.3, 20, 1, true), C(0x5a3440), mat4(x, y, z - 0.1, Math.PI / 2)); g.add(new THREE.CircleGeometry(r * 1.05, 20), (X, Y, _z, o) => { const d = Math.hypot(X - x, Y - y + r * 0.3) / r; o.set(0xffc25e).lerp(C2.set(0xc8501c), clamp(d * 0.75, 0, 1)).multiplyScalar(0.62 * lit); }, mat4(x, y, z - 0.06));
  ring(m, x, y, z + 0.1, r * 1.12, r * 0.17, (X, Y, _z, o) => { o.copy(rim).multiplyScalar(0.75 + 0.5 * h1(Math.floor(Math.atan2(Y - y, X - x) * 5) + seed)); }, 24, 4); ring(m, x, y, z + 0.02, r * 1.42, r * 0.09, BARK.dark, 22, 3);
  m.add(new THREE.BoxGeometry(r * 1.9, 0.09, 0.36), C(0xc08a5c), mat4(x, y - r * 0.92, z + 0.2, 0, 0, (h1(seed) - 0.5) * 0.1)); const f = y - r * 0.88, k = r * 1.35;
  if (who === 'owl' || who === 'nap') owl(b, x + (h1(seed) - 0.5) * r * 0.5, f, z + 0.12, k, seed, who === 'nap'); else if (who === 'beetle') beetle(b, x - 0.1 * r, f, z + 0.16, k * 1.05, seed);
  else if (who === 'pots') for (let i = 0; i < 3; i++) { const X = x + (i - 1) * r * 0.5, h = r * (0.35 + 0.2 * h1(seed + i)); m.add(new THREE.CylinderGeometry(r * 0.17, r * 0.13, h, 8), [0xc8506a, 0x3f8f8a, 0xe0b060][i], mat4(X, f + h / 2, z + 0.12)); leaf(b.leaf.at(low(x, y)), X, f + h, z + 0.12, r * 0.5, 0.4, h1(seed + i) * 6, 1.1, GOLD[i]); leaf(b.leaf.at(low(x, y)), X, f + h, z + 0.12, r * 0.45, -0.4, h1(seed + i) * 6 + 2, 0.9, GOLD[i + 2]); }
  else if (who === 'books') for (let i = 0; i < 6; i++) m.add(new THREE.BoxGeometry(r * 0.16, r * (0.6 + 0.35 * h1(seed + i)), 0.16), [0xc8506a, 0x3f8f8a, 0xe0b060, 0x5a62b8, 0xd97a3a, 0xf0dcc0][i], mat4(x + (i - 2.5) * r * 0.2, f + r * 0.36, z + 0.12, 0, 0, i === 5 ? -0.25 : 0));
  b.glows.add(x, y, z + 0.45, r * 3.4, 0xff9a3a, 0.42 * lit, 0.3);
}
const C2 = new THREE.Color();
/** Little steps pegged into the bark. */
export function steps(b: Bags, x: number, y: number, z: number, n: number, dx: number, dy: number, w = 0.5) { for (let i = 0; i < n; i++) b.solid.at(low(x, y)).add(new THREE.CylinderGeometry(w * 0.55, w * 0.45, 0.09, 8), C(0xc08a5c).multiplyScalar(0.8 + 0.3 * h1(i + x)), mat4(x + dx * i, y + dy * i, z)); }
export function cord(b: Bags, a: THREE.Vector3, e: THREE.Vector3, sag: number, lamps: number, col = 0xffb040) {
  const f = (t: number) => V(lerp(a.x, e.x, t), lerp(a.y, e.y, t) - sag * 4 * t * (1 - t), lerp(a.z, e.z, t)); b.solid.at((a.x + e.x) / 2).add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.25, 0.5, 0.75, 1].map(f)), 18, 0.018, 4), 0x5a3a4a); for (let i = 1; i <= lamps; i++) { const p = f(i / (lamps + 1)); lamp(b, p.x, p.y - 0.22, p.z, 0.62, i % 3 ? col : 0xffe08a, 0.45, 0.25); }
}
