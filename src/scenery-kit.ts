/** Scenery building blocks: a triangle collector, patched materials, islands, limbs and leaf clouds. */
import * as THREE from 'three';
import { enliven, noise, rng, PAL, type EnlivenOpts, once } from './art';

export type ColFn = (x: number, y: number, z: number, out: THREE.Color) => void;
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const C = (c: THREE.ColorRepresentation) => new THREE.Color(c);
export const { lerp, clamp, smoothstep } = THREE.MathUtils;
export const h1 = (n: number) => { const s = Math.sin(n * 91.345 + 17.13) * 47453.5453; return s - Math.floor(s); };

/** Growing non-indexed triangle soup with position, normal, colour, sway and optional uv. */
export class Mesher {
  p: number[] = []; n: number[] = []; c: number[] = []; s: number[] = []; t: number[] = [];
  constructor(public uv = false) {}
  vert(x: number, y: number, z: number, nx: number, ny: number, nz: number, c: THREE.Color, sway = 0, u = 0, v = 0) {
    this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(c.r, c.g, c.b); this.s.push(sway); if (this.uv) this.t.push(u, v);
  }
  /** Adds any geometry, optionally moved by `m`. Colour functions see final positions. */
  add(g: THREE.BufferGeometry, c: THREE.ColorRepresentation | ColFn, m?: THREE.Matrix4, sway: number | ((x: number, y: number, z: number) => number) = 0) {
    if (m) g.applyMatrix4(m);
    const q = g.index ? g.toNonIndexed() : g; if (!q.attributes.normal) q.computeVertexNormals();
    const P = q.attributes.position, N = q.attributes.normal, col = new THREE.Color(); if (typeof c !== 'function') col.set(c);
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (typeof c === 'function') c(x, y, z, col);
      this.vert(x, y, z, N.getX(i), N.getY(i), N.getZ(i), col, typeof sway === 'function' ? sway(x, y, z) : sway);
    }
    g.dispose(); return this;
  }
  build() {
    const g = new THREE.BufferGeometry(), f = (k: string, a: number[], n: number) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n));
    f('position', this.p, 3); f('normal', this.n, 3); f('color', this.c, 3); f('aSway', this.s, 1); if (this.uv) f('uv', this.t, 2);
    this.p = this.n = this.c = this.s = this.t = []; return g;
  }
}
/** One Mesher per stretch of x, so that off-screen stretches are culled. */
export class Chunks {
  m = new Map<number, Mesher>();
  constructor(public size = 40, public uv = false) {}
  at(x: number) { const k = Math.floor(x / this.size); let v = this.m.get(k); if (!v) this.m.set(k, (v = new Mesher(this.uv))); return v; }
  build(mat: THREE.Material, into: THREE.Object3D, cast = true, receive = true) {
    for (const v of this.m.values()) { if (!v.p.length) continue; const o = new THREE.Mesh(v.build(), mat); o.castShadow = cast; o.receiveShadow = receive; o.matrixAutoUpdate = false; into.add(o); }
  }
}

/** Bends whatever is drawn into it: it is drawn level, with its top at `top`, and comes out lying against the face `face(x)` of a slope that stands on `base`. `steep`: how much the face rises in one unit to the right. */
export function leaning(into: Chunks, top: number, deep: number, base: number, face: (x: number) => number, steep: number): Chunks {
  const l = Math.hypot(steep, 1), out = new Chunks(into.size, into.uv); out.at = x => {
    const m = new Mesher(into.uv), to = into.at(x); m.vert = (x, y, z, nx, ny, nz, ...rest) => { const f = face(x), d = top - y, room = Math.max(0.5, f - base + 0.4); to.vert(x, f - (d < 0.5 ? d : 0.5 + ((d - 0.5) * (room - 0.5)) / Math.max(0.1, deep - 0.5)), z, (nx - steep * ny) / l, (ny + steep * nx * 0.2) / l, nz, ...rest); }; return m;
  }; return out;
}
export interface SceneMatOpts extends EnlivenOpts {
  /** Move by the aSway attribute. */ sway?: boolean;
  /** Keep the stored normal on back faces (leaves, blades). */ noFlip?: boolean;
  /** Emissive takes the vertex colour. */ glowColor?: boolean;
  /** Background: partly awake always, extra haze. */ far?: boolean;
  /** Fake light through leaves. */ through?: number;
}
export const HAZE = { value: new THREE.Color(0xd9826f) };
export function sceneMat(p: THREE.MeshStandardMaterialParameters, o: SceneMatOpts = {}) {
  const { sway, noFlip, glowColor, far, through, ...e } = o;
  const m = enliven(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, ...p }), e), prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    prev.call(m, sh, r);
    if (sway) sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSway;').replace('#include <begin_vertex>', `#include <begin_vertex>
      { float ph = position.x * 0.6 + position.z * 0.5; transformed += aSway * vec3(sin(uTime * 1.3 + ph) + 0.5 * sin(uTime * 3.1 + ph * 2.3), 0.3 * sin(uTime * 1.9 + ph * 1.7), 0.4 * cos(uTime * 1.2 + ph)); }`);
    if (noFlip) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);');
    if (glowColor) sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vColor.rgb;');
    if (through) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight += diffuseColor.rgb * mix(0.35, 1.0, gLife) * ${through.toFixed(3)};\n#include <opaque_fragment>`);
    if (far) {
      sh.uniforms.uHaze = HAZE;
      sh.fragmentShader = sh.fragmentShader.replace('gLife = lifeAt(vWP.xy);', 'gLife = max(0.5, lifeAt(vWP.xy));')
        .replace('#include <common>', '#include <common>\nuniform vec3 uHaze;')
        .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze * vec3(0.52, 0.42, 0.74), 0.20 + 0.36 * smoothstep(34.0, 115.0, vViewPosition.z));');
    }
  };
  const key = 'scn' + JSON.stringify(o); m.customProgramCacheKey = () => key; return m;
}

/** A cluster of leaves on one card: colour and cut-out drawn separately so edges stay clean. */
export const leafMaps = once(() => {
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = 128; return c; };
  const a = mk(), b = mk(), x = a.getContext('2d')!, y = b.getContext('2d')!, r = rng(5);
  x.fillStyle = '#c4c4c4'; x.fillRect(0, 0, 128, 128); y.fillStyle = '#000'; y.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 13; i++) {
    const an = i * 2.4 + r() * 0.5, d = i < 8 ? 34 : 14, cx = 64 + Math.cos(an) * d, cy = 64 + Math.sin(an) * d, L = 24 + r() * 6, W = 11 + r() * 3, s = 165 + Math.floor(r() * 90);
    for (const [q, mask] of [[x, false], [y, true]] as const) {
      q.save(); q.translate(cx, cy); q.rotate(an + (r() - 0.5) * 0.02); q.beginPath(); q.moveTo(-L, 0); q.quadraticCurveTo(-L * 0.2, -W * 1.7, L, 0); q.quadraticCurveTo(-L * 0.2, W * 1.7, -L, 0);
      q.fillStyle = mask ? '#fff' : `rgb(${s},${s},${s})`; q.fill();
      if (!mask) { q.strokeStyle = 'rgba(255,255,255,.55)'; q.lineWidth = 1.6; q.beginPath(); q.moveTo(-L, 0); q.lineTo(L * 0.8, 0); q.stroke(); }
      q.restore();
    }
  }
  const map = new THREE.CanvasTexture(a), alphaMap = new THREE.CanvasTexture(b); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; return { map, alphaMap };
});

// ---------------------------------------------------------------- islands
export interface Island {
  x0: number; x1: number; top: number; h: number; zF?: number; zB?: number; under?: number; joinL?: boolean; joinR?: boolean;
  step?: number; style?: 'rock' | 'bark'; seed?: number; round?: number; turf?: ColFn; drip?: number; fine?: number;
}
export interface RP { x: number; z: number; nx: number; nz: number; s: number }
export function ring(o: Island, step: number, backStep: number): RP[] {
  const zF = o.zF ?? 2, zB = o.zB ?? -3.5, w = o.x1 - o.x0, seed = o.seed ?? 0, out: RP[] = []; let s = 0;
  const R = Math.min(o.round ?? 1, w * 0.45, (zF - zB) * 0.45), rL = o.joinL ? Math.min(0.3, R) : R, rR = o.joinR ? Math.min(0.3, R) : R;
  const push = (x: number, z: number, nx: number, nz: number) => { const l = out[out.length - 1]; if (l) s += Math.hypot(x - l.x, z - l.z); out.push({ x, z, nx, nz, s }); };
  const line = (ax: number, az: number, bx: number, bz: number, nx: number, nz: number, st: number) => {
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / st)); for (let i = 0; i < n; i++) push(lerp(ax, bx, i / n), lerp(az, bz, i / n), nx, nz); };
  const corner = (cx: number, cz: number, r: number, a0: number) => { const n = Math.max(2, Math.round((r * 1.57) / step)); for (let i = 0; i < n; i++) { const a = a0 - (i / n) * Math.PI / 2; push(cx + Math.cos(a) * r, cz + Math.sin(a) * r, Math.cos(a), Math.sin(a)); } };
  line(o.x0 + rL, zF, o.x1 - rR, zF, 0, 1, step); corner(o.x1 - rR, zF - rR, rR, Math.PI / 2);
  line(o.x1, zF - rR, o.x1, zB + R, 1, 0, step); corner(o.x1 - R, zB + R, R, 0);
  line(o.x1 - R, zB, o.x0 + R, zB, 0, -1, backStep); corner(o.x0 + R, zB + R, R, -Math.PI / 2);
  line(o.x0, zB + R, o.x0, zF - rL, -1, 0, step); corner(o.x0 + rL, zF - rL, rL, Math.PI);
  // Front and back edges meander inwards; the x edges stay true.
  for (const p of out) { const k = Math.max(0, p.nz) * 0.7 * noise(p.x * 0.32 + seed, 3) + Math.max(0, -p.nz) * 0.8 * noise(p.x * 0.3 + seed, 9); p.z -= Math.sign(p.nz) * k; }
  return out;
}
const ROCKS = [0x9b7890, 0x7d6688, 0xb58a90, 0x6a6690, 0x8d6c8c, 0x74799a].map(C), BARKS = [0x8c5a50, 0x6d434c, 0xa06d55, 0x5d3a4a].map(C);
const DEEP = C(0x3d3560), MOSS = C(PAL.moss).lerp(C(0x237a50), 0.5), MOSSL = C(PAL.mossLight).lerp(C(0x7cc255), 0.55), WARM = C(0xc9c46a);
export const turfColor: ColFn = (x, _y, z, out) => {
  const n = noise(x * 0.55, 0, z * 0.7), m = noise(x * 1.9, 4, z * 1.9);
  out.copy(MOSS).lerp(MOSSL, clamp(n * 0.7 + m * 0.25 - 0.05, 0, 1)); out.lerp(WARM, 0.42 * Math.exp(-z * z * 1.6) * (0.5 + m * 0.6));
};
/** Smooth or faceted skin over a list of closed rings, ordered from the top centre down and under. */
export function skin(m: Mesher, rows: THREE.Vector3[][], flat: boolean, col: (c: THREE.Vector3, n: THREE.Vector3, out: THREE.Color, row: number, i: number) => void) {
  const R = rows.length, N = rows[0].length, a = V(0, 0, 0), b = V(0, 0, 0), nn = V(0, 0, 0), cen = V(0, 0, 0), q = new THREE.Color();
  const face = (A: THREE.Vector3, B: THREE.Vector3, D: THREE.Vector3) => nn.crossVectors(a.subVectors(B, A), b.subVectors(D, A));
  if (flat) {
    const tri = (A: THREE.Vector3, B: THREE.Vector3, D: THREE.Vector3, r: number, i: number) => {
      face(A, B, D); if (nn.lengthSq() < 1e-9) return; nn.normalize(); cen.copy(A).add(B).add(D).divideScalar(3); col(cen, nn, q, r, i);
      for (const P of [A, B, D]) m.vert(P.x, P.y, P.z, nn.x, nn.y, nn.z, q); };
    for (let r = 0; r < R - 1; r++) for (let i = 0; i < N; i++) { const j = (i + 1) % N, A = rows[r][i], B = rows[r][j], D = rows[r + 1][i], E = rows[r + 1][j]; if ((r + i) % 2) { tri(A, D, E, r, i); tri(A, E, B, r, i); } else { tri(A, D, B, r, i); tri(B, D, E, r, i); } }
    return;
  }
  const ns = rows.map(r => r.map(() => V(0, 0, 0)));
  for (let r = 0; r < R - 1; r++) for (let i = 0; i < N; i++) { const j = (i + 1) % N; face(rows[r][i], rows[r + 1][i], rows[r + 1][j]); ns[r][i].add(nn); ns[r + 1][i].add(nn); ns[r + 1][j].add(nn); face(rows[r][i], rows[r + 1][j], rows[r][j]); ns[r][i].add(nn); ns[r + 1][j].add(nn); ns[r][j].add(nn); }
  const put = (r: number, i: number) => { const P = rows[r][i], n = ns[r][i]; if (n.lengthSq() < 1e-12) n.set(0, 1, 0); n.normalize(); col(P, n, q, r, i); m.vert(P.x, P.y, P.z, n.x, n.y, n.z, q); };
  for (let r = 0; r < R - 1; r++) for (let i = 0; i < N; i++) { const j = (i + 1) % N; put(r, i); put(r + 1, i); put(r + 1, j); put(r, i); put(r + 1, j); put(r, j); }
}
/** Ground height above `top` at z: flat where the hero walks, gently rolling behind. */
export const roll = (x: number, z: number) => smoothstep(-z, 1, 2.4) * 0.28 * noise(x * 0.6, 7, z * 0.6);

export function island(rock: Mesher, turf: Mesher, o: Island) {
  const seed = o.seed ?? 0, step = o.step ?? 0.42, bark = o.style === 'bark', zF = o.zF ?? 2, zB = o.zB ?? -3.5, zc = (zF + zB) / 2, bottom = o.top - o.h, under = o.under ?? 4, w = o.x1 - o.x0;
  const mar = Math.min(1.6, w * 0.4), spine = (x: number) => clamp(x, o.x0 + mar, o.x1 - mar);
  const cells = (sv: number, layer: number) => { const w = 1.7 + h1(layer * 2.7 + seed) * 1.5, k = sv / w + h1(layer * 5.3) * 9 + 0.22 * noise(sv * 0.7, layer), i = Math.floor(k); return { id: h1(i * 7.7 + layer * 13.3 + seed), edge: Math.min(k - i, i + 1 - k) * w }; };
  { // rock body: courses of rounded blocks
    const ps = ring(o, step, step * 2.4), rows: THREE.Vector3[][] = [], wave = (p: RP) => (noise(p.x * 0.22 + seed, 2, p.z * 0.2) - 0.5) * (bark ? 0.15 : 0.85), meta: number[] = [];
    let y = o.top - 0.08, layer = 0;
    const put = (yy: number, l: number, inset: number) => { meta.push(l); const k = clamp((o.top - 0.08 - yy) / 0.8, 0, 1) * clamp((yy - bottom) / 0.6, 0, 1);
      rows.push(ps.map((p, i) => { const c = cells(p.s, l), side = Math.abs(p.nx) > 0.3, d = 0.05 - lerp(1, 0.3, Math.abs(p.nx)) * ((bark ? 0.05 : h1(l * 3.1 + seed) * 0.26) + c.id * (bark ? 0.06 : 0.34) + inset + (c.edge < step * 0.55 ? (bark ? 0.05 : 0.24) : 0) + 0.1 * noise(p.x * 1.6, yy * 1.6, p.z * 1.6)), jt = side ? 0 : (h1(i * 5.1 + l * 37) - 0.5) * step * 0.35;
        return V(p.x + p.nx * d - p.nz * jt, yy + wave(p) * k, p.z + p.nz * d); })); };
    while (y > bottom + 0.05) { let t = bark ? 0.27 : 0.62 + h1(layer * 4.9 + seed) * 0.6; if (y - t < bottom + (bark ? 0.1 : 0.35)) t = y - bottom; const n = bark ? 1 : t > 0.8 ? 3 : 2;
      put(y, layer, bark ? 0.09 : 0.17); for (let k = 0; k < n; k++) put(y - t * (0.14 + (0.68 * k) / Math.max(1, n - 1)), layer, 0); y -= t; if (y <= bottom + 0.05) put(bottom, layer, 0.02); layer++; }
    const K = Math.max(4, Math.round(3 + under * 0.9)), base = rows[rows.length - 1];
    for (let k = 1; k <= K; k++) { const t = k / K; meta.push(layer + Math.floor(k / 2));
      rows.push(base.map((b, i) => {
        const x = lerp(b.x, spine(b.x), Math.pow(t, 1.3)), z = lerp(b.z, zc, Math.pow(t, 1.25)), eL = o.joinL ? 1 : smoothstep(x - o.x0, -0.3, Math.min(4.5, w * 0.5)), eR = o.joinR ? 1 : smoothstep(o.x1 - x, -0.3, Math.min(4.5, w * 0.5));
        const rag = 0.4 + 0.95 * Math.pow(1 - Math.abs(2 * noise(x * Math.min(0.33, 0.5 / step) * 0.9 + seed * 1.7, 5) - 1), 1.4), D = under * eL * eR * rag * (1 - Math.pow(1 - t, 1.7));
        return V(x + (h1(i * 9.1 + k * 3) - 0.5) * step * 0.4 * (1 - t), bottom - D - noise(x * 1.5, k, z * 1.5) * 0.5 * t * Math.min(1, under * 0.4), z); })); }
    const pal = bark ? BARKS : ROCKS;
    skin(rock, rows, true, (c, nn, q, r, i) => {
      const l = meta[Math.min(r + 1, meta.length - 1)], cl = cells(ps[i].s, l);
      q.copy(pal[Math.floor(h1(l * 1.7 + seed * 0.3) * pal.length)]).lerp(pal[Math.floor(cl.id * pal.length)], 0.38).multiplyScalar(0.86 + 0.22 * cl.id + 0.08 * h1(c.x * 11 + c.y * 17)); const dn = o.top - c.y;
      if (cl.edge < step * 0.55) q.multiplyScalar(0.62);
      if (nn.y > 0.35 && dn < o.h) q.lerp(MOSS, clamp((nn.y - 0.35) * 1.6, 0, 0.8) * smoothstep(noise(c.x * 0.7, c.y, 5), 0.3, 0.6));
      q.lerp(DEEP, clamp(dn / (o.h + under * 1.1), 0, 1) * 0.72); if (dn < 1) q.multiplyScalar(bark ? 1.15 : 0.62 + dn * 0.38);
    });
  }
  { // turf cap
    const fine = o.fine ?? 0.19, ps = ring(o, fine, fine * 5), drip = o.drip ?? 1, L = ps.map(p => {
      const cw = 0.62, wob = p.s + noise(p.s * 0.5, seed) * 1.2, i = Math.floor(wob / cw), f = wob / cw - i, len = h1(i * 2.3 + seed); return (0.2 + (0.16 + len * len * 0.72) * Math.sqrt(Math.max(0, 1 - (2 * f - 1) ** 2))) * drip; });
    const rows: THREE.Vector3[][] = [], inner = (t: number) => rows.push(ps.map(p => { const px = p.x - p.nx * 0.35, pz = p.z - p.nz * 0.35, x = lerp(spine(p.x), px, t), z = lerp(zc, pz, t); return V(x, o.top + roll(x, z) * (o.zF === undefined ? 1 : 0.6), z); }));
    for (const t of [0, 0.3, 0.55, 0.8, 1]) inner(t);
    const edge = (d: number, y: (i: number) => number) => rows.push(ps.map((p, i) => V(p.x + p.nx * d, o.top + y(i), p.z + p.nz * d)));
    edge(-0.1, () => -0.025); edge(0.05, () => -0.1); edge(0.12, i => -0.12 - L[i] * 0.3); edge(0.12, i => -0.1 - L[i] * 0.75); edge(0.03, i => -0.1 - L[i]); edge(-0.18, i => -0.08 - L[i]);
    const f = o.turf ?? turfColor;
    skin(turf, rows, false, (c, _n, q, r) => { f(c.x, c.y, c.z, q); if (r === 6 || r === 7) q.lerp(MOSSL, 0.4); if (r === 9) q.multiplyScalar(0.72); if (r >= 10) q.multiplyScalar(0.4); });
  }
}

/** Tapering, optionally ridged tube through points. */
export function limb(m: Mesher, pts: THREE.Vector3[], r0: number, r1: number, seg: number, rad: number, col: THREE.ColorRepresentation | ColFn, ridge = 0.12, twist = 1.5, flare = 0) {
  const cv = new THREE.CatmullRomCurve3(pts), fr = cv.computeFrenetFrames(seg, false), rows: THREE.Vector3[][] = [], seed = pts[0].x;
  for (let i = 0; i <= seg; i++) { const t = i / seg, P = cv.getPointAt(t), r = lerp(r0, r1, Math.pow(t, 0.8)) * (1 + flare * Math.pow(1 - t, 7)), row: THREE.Vector3[] = [];
    for (let j = 0; j < rad; j++) { const a = (j / rad) * Math.PI * 2, k = r * (1 + ridge * Math.sin(a * 3 + t * twist * 6 + seed) + ridge * 0.8 * (h1(j * 3.7 + i * 1.9 + seed) - 0.5)); row.push(P.clone().addScaledVector(fr.normals[i], Math.cos(a) * k).addScaledVector(fr.binormals[i], Math.sin(a) * k)); } rows.push(row); }
  rows.push(rows[seg].map(() => cv.getPointAt(1)));
  const g = new THREE.BufferGeometry(), p: number[] = [], ix: number[] = []; rows.forEach(r => r.forEach(v => p.push(v.x, v.y, v.z)));
  for (let i = 0; i <= seg; i++) for (let j = 0; j < rad; j++) { const a = i * rad + j, b = i * rad + ((j + 1) % rad), c = a + rad, d = b + rad; ix.push(a, b, c, b, d, c); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); m.add(g, col); return cv;
}

/** A ball of leaf cards whose normals point out of the ball (and a little out of the whole crown). */
export function leafBall(m: Mesher, c: THREE.Vector3, r: number, crown: THREE.Vector3, count: number, size: number, cols: THREE.Color[], R: () => number, flat = 0.85, below = 0.5) {
  const d = V(0, 0, 0), n = V(0, 0, 0), u = V(0, 0, 0), v = V(0, 0, 0), P = V(0, 0, 0), q = new THREE.Color(), e = V(0, 0, 0);
  for (let i = 0; i < count; i++) {
    const y = 1 - 2 * ((i + 0.5) / count), a = i * 2.39996 + R() * 0.6, k = Math.sqrt(1 - y * y); d.set(Math.cos(a) * k, y, Math.sin(a) * k);
    if (y < -0.55 && R() < below) continue;
    P.copy(c).addScaledVector(d, r * (0.74 + R() * 0.34)); P.y = c.y + (P.y - c.y) * flat;
    n.copy(P).sub(crown).normalize().multiplyScalar(0.55).add(d).normalize();
    e.copy(d).add(v.set(R() - 0.5, R() - 0.5, R() - 0.5).multiplyScalar(1.5)).normalize(); u.set(R() - 0.5, R() - 0.5, R() - 0.5).cross(e).normalize(); v.crossVectors(e, u);
    const s = size * (0.7 + R() * 0.6) * 0.5, ao = clamp(0.5 + d.y * 0.42 + (P.y - crown.y) * 0.05, 0.22, 1);
    q.copy(cols[Math.floor(R() * cols.length)]).multiplyScalar(0.5 + ao * 0.62);
    const w = 0.03 + 0.02 * r;
    const put = (a1: number, b1: number) => m.vert(P.x + (u.x * a1 + v.x * b1) * s, P.y + (u.y * a1 + v.y * b1) * s, P.z + (u.z * a1 + v.z * b1) * s, n.x, n.y, n.z, q, w * (1 + b1 * 0.4), a1 * 0.5 + 0.5, b1 * 0.5 + 0.5);
    put(-1, -1); put(1, -1); put(1, 1); put(-1, -1); put(1, 1); put(-1, 1);
  }
}

/** Every soft halo in the scenery, drawn in one call. */
export class Glows {
  a: number[] = []; b: number[] = [];
  add(x: number, y: number, z: number, size: number, c: THREE.ColorRepresentation, power = 1, min = 0) { const q = C(c); this.a.push(x, y, z, size); this.b.push(q.r * power, q.g * power, q.b * power, min); }
}
