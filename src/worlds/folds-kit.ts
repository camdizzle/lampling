/** Building blocks of the House of Folded Nights: limewashed wood drawn with an ink line, folded silk, brass and small paper labels. One material for all of it, and a joiner who only knows straight cuts and turned knobs. */
import * as THREE from 'three';
import { enliven, once } from '../art';
import { NOISE } from './noon-kit';

export const C = (c: THREE.ColorRepresentation) => new THREE.Color(c);
export const { lerp, clamp, smoothstep } = THREE.MathUtils;
export const h1 = (n: number) => { const s = Math.sin(n * 91.345 + 17.13) * 47453.5453; return s - Math.floor(s); };
/** What a surface is made of; the material draws the detail. `keep` says how much of its colour the noon leaves it. */
export const K = { wood: 0, boards: 1, silk: 2, linen: 3, label: 4, brass: 5, lamp: 6, cord: 7, wicker: 8, plaster: 9, hole: 10, /** shelves full of folded nights, all painted on one panel, for whatever stands further off */ cells: 11 } as const;
export const P = {
  lime: C(0xf4efe4), limeCool: C(0xdcdaea), limeWarm: C(0xf0dfc4), shade: C(0xb9b6d6), board: C(0xcdb79c), boardDark: C(0x9c8576), ink: C(0x1c2450), brass: C(0xe0a94a), cord: C(0xe8483a), linen: C(0xfbf7ee), lamp: C(0xffb45c), dark: C(0x2a2458), lavender: C(0xb7a3f0), wicker: C(0xc9a26a),
};
/** The silks the nights are folded in. */
export const SILKS = [0x241a52, 0x2c2a7c, 0x4a2a86, 0x15305e, 0x0f4a58, 0x5a1c44, 0x1b1c48, 0x6a4ab8, 0x17405a, 0x3a1a5c].map(C);

type V3 = [number, number, number];
export interface Craft { k?: number; c?: THREE.Color; glow?: number; keep?: number; seed?: number; /** darker towards its foot, 0..1 */ fade?: number }
/** Triangles in growing arrays: place, normal, paint, craft (kind, glow, seed, keep), and where on its panel (u, v from a corner, width and height of the panel). */
export class Bench {
  p: number[] = []; n: number[] = []; c: number[] = []; k: number[] = []; u: number[] = [];
  vert(p: V3, n: V3, u: number, v: number, w: number, h: number, o: Craft, dim = 1) {
    const c = o.c ?? P.lime; this.p.push(...p); this.n.push(...n); this.c.push(c.r * dim, c.g * dim, c.b * dim); this.k.push(o.k ?? 0, o.glow ?? 0, o.seed ?? 0, o.keep ?? 0); this.u.push(u, v, w, h);
  }
  /** A flat panel: corner `a`, and the ways u and v run, with their lengths. */
  panel(a: V3, U: V3, V: V3, w: number, h: number, o: Craft = {}) {
    const n: V3 = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]], q = (i: number, j: number) => this.vert([a[0] + U[0] * w * i + V[0] * h * j, a[1] + U[1] * w * i + V[1] * h * j, a[2] + U[2] * w * i + V[2] * h * j], n, w * i, h * j, w, h, o, 1 - (o.fade ?? 0) * (1 - j));
    q(0, 0); q(1, 0); q(1, 1); q(0, 0); q(1, 1); q(0, 1);
  }
  /** A box from corner to corner. `skip`: faces nobody sees, of l r b t n f (left, right, bottom, top, near, far). */
  box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, o: Craft = {}, skip = 'f') {
    const w = x1 - x0, h = y1 - y0, d = z1 - z0, s = (c: string) => !skip.includes(c);
    if (s('n')) this.panel([x0, y0, z1], [1, 0, 0], [0, 1, 0], w, h, o); if (s('f')) this.panel([x1, y0, z0], [-1, 0, 0], [0, 1, 0], w, h, o);
    if (s('t')) this.panel([x0, y1, z1], [1, 0, 0], [0, 0, -1], w, d, { ...o, fade: 0 }); if (s('b')) this.panel([x0, y0, z0], [1, 0, 0], [0, 0, 1], w, d, { ...o, fade: 0 });
    if (s('l')) this.panel([x0, y0, z0], [0, 0, 1], [0, 1, 0], d, h, o); if (s('r')) this.panel([x1, y0, z1], [0, 0, -1], [0, 1, 0], d, h, o);
  }
  /** Turned on a lathe round an axis through `at`: pairs of radius and place along it. */
  turned(at: V3, axis: 'x' | 'y' | 'z', prof: [number, number][], seg: number, o: Craft = {}) {
    const put = (r: number, l: number, a: number): V3 => { const s = Math.sin(a) * r, c = Math.cos(a) * r; return axis === 'x' ? [at[0] + l, at[1] + c, at[2] + s] : axis === 'y' ? [at[0] + s, at[1] + l, at[2] + c] : [at[0] + c, at[1] + s, at[2] + l]; };
    const dir = (dr: number, dl: number, a: number): V3 => { const n = Math.hypot(dr, dl) || 1, s = (Math.sin(a) * dl) / n, c = (Math.cos(a) * dl) / n, l = -dr / n; return axis === 'x' ? [l, c, s] : axis === 'y' ? [s, l, c] : [c, s, l]; };
    for (let i = 0; i < prof.length - 1; i++) { const [r0, l0] = prof[i], [r1, l1] = prof[i + 1], up = l1 >= l0 ? 1 : -1; for (let j = 0; j < seg; j++) {
      const a = (j / seg) * Math.PI * 2, b = ((j + 1) / seg) * Math.PI * 2, na = dir(r1 - r0, l1 - l0, a), nb = dir(r1 - r0, l1 - l0, b), v = (r: number, l: number, t: number, n: V3) => this.vert(put(r, l, t), n, t * 0.3, l - l0 + 0.5, 9, 9, o);
      const q = [[r0, l0, a, na], [r1, l1, a, na], [r1, l1, b, nb], [r0, l0, b, nb]] as [number, number, number, V3][], flip = up < 0; for (const t of flip ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) v(...q[t]); } }
  }
  rod(a: V3, axis: 'x' | 'y' | 'z', len: number, r: number, o: Craft = {}, seg = 8) { this.turned(a, axis, [[0.0001, 0], [r, 0], [r, len], [0.0001, len]], seg, o); }
  /** A cord that hangs between two points. */
  line(a: V3, b: V3, sag: number, r: number, o: Craft, n = 10) { let q = a; for (let i = 1; i <= n; i++) { const t = i / n, e: V3 = [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), lerp(a[2], b[2], t)]; this.stick(q, e, r, o); q = e; } }
  stick(a: V3, b: V3, r: number, o: Craft, seg = 5) {
    const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, D = d.map(v => v / l) as V3, up: V3 = Math.abs(D[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], X: V3 = [D[1] * up[2] - D[2] * up[1], D[2] * up[0] - D[0] * up[2], D[0] * up[1] - D[1] * up[0]], xl = Math.hypot(...X), x = X.map(v => v / xl) as V3, y: V3 = [x[1] * D[2] - x[2] * D[1], x[2] * D[0] - x[0] * D[2], x[0] * D[1] - x[1] * D[0]];
    for (let j = 0; j < seg; j++) { const f = (t: number): V3 => { const c = Math.cos(t), s = Math.sin(t); return [x[0] * c + y[0] * s, x[1] * c + y[1] * s, x[2] * c + y[2] * s]; }, n0 = f((j / seg) * 6.2832), n1 = f(((j + 1) / seg) * 6.2832), at = (e: V3, n: V3): V3 => [e[0] + n[0] * r, e[1] + n[1] * r, e[2] + n[2] * r];
      this.vert(at(a, n0), n0, 0, 0.5, 9, 9, o); this.vert(at(b, n1), n1, l, 0.5, 9, 9, o); this.vert(at(b, n0), n0, l, 0.5, 9, 9, o); this.vert(at(a, n0), n0, 0, 0.5, 9, 9, o); this.vert(at(a, n1), n1, 0, 0.5, 9, 9, o); this.vert(at(b, n1), n1, l, 0.5, 9, 9, o); }
  }
  build() {
    const g = new THREE.BufferGeometry(), f = (k: string, a: number[], n: number) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n)); f('position', this.p, 3); f('normal', this.n, 3); f('color', this.c, 3); f('aK', this.k, 4); f('aU', this.u, 4); return g;
  }
}
/** One bench for each stretch of the way, so that what is off the screen is not drawn. */
export class Benches {
  m = new Map<string, Bench>(); constructor(public size = 26) {}
  at(x: number, y = 0) { const k = `${Math.floor(x / this.size)},${y > 12 ? 1 : 0}`; let b = this.m.get(k); if (!b) this.m.set(k, (b = new Bench())); return b; }
  build(mat: THREE.Material, into: THREE.Object3D, shadow = true) { for (const b of this.m.values()) { const o = new THREE.Mesh(b.build(), mat); o.castShadow = shadow; o.receiveShadow = true; o.matrixAutoUpdate = false; into.add(o); } this.m.clear(); }
}

/* ------------------------------------------------------------------ labels */

/** Sixteen small labels in a neat hand: what is folded away behind them. */
export const LABELS = ['The 3rd of June. Hardly worn.', 'Fireflies. Do not iron.', 'One with snow in it.', 'For best.', 'A harbour, in the rain.', 'Short ones. For summer.', 'Too good to use.', 'Very long. December.', 'Smells of hay.', 'The one with the train.', 'Fireworks. Keep flat.', 'For best.', 'Has a small hole. Star.', 'Northern. Handle with gloves.', 'New Moon. Looks empty. Is not.', 'For best. Really.'];
const labelTexture = once(() => {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const g = c.getContext('2d')!; g.fillStyle = '#fff8e8'; g.fillRect(0, 0, 1024, 1024); g.textAlign = 'center'; g.textBaseline = 'middle';
  LABELS.forEach((t, i) => {
    const x = (i % 2) * 512, y = Math.floor(i / 2) * 128; g.strokeStyle = '#6c5cb8'; g.lineWidth = 5; g.strokeRect(x + 12, y + 12, 488, 104); g.lineWidth = 2; g.strokeRect(x + 21, y + 21, 470, 86);
    g.fillStyle = '#241f55'; let size = 50; do { g.font = `italic 600 ${--size}px "Snell Roundhand", "Segoe Script", "Palatino Linotype", Georgia, "DejaVu Serif", serif`; } while (g.measureText(t).width > 440); g.fillText(t, x + 256, y + 66);
  });
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t;
});

/* ------------------------------------------------------------------ the material */

/** The nights that hang open just now light the room: middle x, middle y, half width, strength; and half height; and their colour. */
export const HANG = { uHang: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, -99, 1, 0)) }, uHangH: { value: [1, 1, 1, 1] }, uHangC: { value: Array.from({ length: 4 }, () => new THREE.Color(0)) } };
/** Noon between the slats of the shutters, which are behind whoever looks: how much of it falls on a place. The windows stand 14 apart, and the sun is high on the left. */
export const BLADES = /* glsl */ `
float blades(vec3 p){ float k = 9.0 - p.z; vec2 q = vec2(p.x - k * 0.62, p.y + k * 0.86 + 0.16 * p.x - 0.0992 * k); float up = q.y - 0.16 * p.x, id = floor(q.x / 14.0), u = q.x - id * 14.0 - 4.4 - 2.2 * h21(vec2(id, 4.0)); 
  float inx = smoothstep(0.0, 0.10, u) * smoothstep(3.9, 3.8, u) * smoothstep(0.05, 0.12, abs(u - 1.95)), s = fract(q.y / 0.74), f = 0.05 + k * 0.004;
  return inx * smoothstep(0.0, f, s - 0.22) * smoothstep(0.0, f, 0.80 - s) * step(0.12, h21(vec2(floor(q.y / 0.74), id))); }`;

const FRAG = /* glsl */ `
  varying vec4 vK, vU; uniform float uTime; uniform sampler2D uLabels; vec3 gGlow; float gGloss, gKeep; uniform vec4 uHang[4]; uniform float uHangH[4]; uniform vec3 uHangC[4]; ${NOISE} ${BLADES}
  const vec3 SILK[10] = vec3[10](${SILKS.map(q => `vec3(${q.r.toFixed(4)}, ${q.g.toFixed(4)}, ${q.b.toFixed(4)})`).join(', ')});`;
/** Runs on the plain paint, before the noon takes the colour out. */
const CRAFT = /* glsl */ `
  { int kd = int(vK.x + 0.5); float sd = floor(vK.z * 73.1 + 0.5) * 0.1; vec3 q = diffuseColor.rgb; vec2 m = vec2(min(vU.x, vU.z - vU.x), min(vU.y, vU.w - vU.y)); float e = min(m.x, m.y), px = fwidth(vU.x) + fwidth(vU.y); gKeep = vK.w; gGloss = 0.0; gGlow = q * vK.y;
    bool flatWay = vU.z > vU.w; vec2 g = flatWay ? vU.xy : vU.yx; float ink = 0.0;
    if (kd == 0 || kd == 9) {
      float s = vn(vec2(g.x * 0.55 + sd, g.y * 9.0 + sd * 1.7)), fine = vn(vec2(g.x * 1.3 + sd, g.y * 38.0)); q *= 0.90 + 0.10 * s + 0.05 * fine;
      ink = smoothstep(0.62, 0.80, vn(vec2(g.x * 0.42 + sd * 1.3, g.y * 17.0 + 0.5 * vn(g * 1.1)))) * 0.20 * smoothstep(0.05, 0.012, px * 0.5);
      if (kd == 9) ink = smoothstep(0.55, 0.9, fbm(vU.xy * vec2(0.5, 0.25) + sd)) * 0.12; }
    else if (kd == 1) {
      float row = floor(vU.y / 0.62), f = fract(vU.y / 0.62), at = vU.x + 3.7 * h21(vec2(row, sd)), len = 4.4, id = h21(vec2(floor(at / len), row + sd)), j = min(min(f, 1.0 - f) * 0.62, min(fract(at / len), 1.0 - fract(at / len)) * len);
      q *= 0.80 + 0.26 * id + 0.12 * vn(vec2(vU.x * 0.7 + id * 40.0, vU.y * 22.0)); ink = max(smoothstep(0.035, 0.008, j) * 0.75, 0.0); gGloss = 0.55; }
    else if (kd == 2) {
      // Folded silk: the edge shows its layers, and a few stars have come through.
      float lay = abs(fract(vU.y / max(0.02, vU.w) * 4.0) - 0.5) * 2.0; q *= 0.62 + 0.75 * lay; vec2 c = vWP.xy * 6.0 + sd, i = floor(c); float st = smoothstep(0.24, 0.0, length(fract(c) - 0.5 - 0.5 * (vec2(h21(i + 1.3), h21(i + 8.1)) - 0.5))) * step(0.86, h21(i));
      gGlow = q * 0.35 + vec3(0.7, 0.8, 1.0) * st * 1.1 + vec3(0.34, 0.28, 0.80) * pow(lay, 8.0) * 0.20; q += vec3(0.62, 0.66, 0.9) * st * 0.5; gGloss = 0.8; e = 9.0; }
    else if (kd == 3) { float cr = min(abs(fract(vU.x * 1.1) - 0.5), abs(fract(vU.y * 1.1) - 0.5)); q *= 0.94 + 0.06 * vn(vU.xy * 30.0); ink = smoothstep(0.03, 0.0, cr) * 0.14; }
    else if (kd == 4) { float i = floor(vK.z + 0.5); vec2 t = vec2(mod(i, 2.0), floor(i / 2.0)), w = vU.xy / vU.zw; q *= texture2D(uLabels, vec2((t.x + w.x) / 2.0, 1.0 - (t.y + 1.0 - w.y) / 8.0)).rgb; gKeep = 0.9; gGlow *= 0.25; }
    else if (kd == 5) { gGloss = 1.0; e = 9.0; }
    else if (kd == 6) { e = 9.0; }
    else if (kd == 7) { q *= 0.75 + 0.35 * step(0.5, fract(vU.x * 7.0 + vU.y * 1.5)); e = 9.0; }
    else if (kd == 8) { vec2 w = vU.xy * vec2(7.0, 9.0); float a = sin(w.x * 3.1416 + 3.1416 * floor(w.y)) * 0.5 + 0.5; q *= 0.55 + 0.55 * a * (0.6 + 0.4 * sin(fract(w.y) * 3.1416)); ink = smoothstep(0.25, 0.0, a) * 0.5; }
    else if (kd == 10) { q *= 0.75 + 0.3 * vn(vU.xy * 2.0); e = 9.0; }
    else if (kd == 11) {
      vec2 cs = vec2(1.18, 1.24), id = floor(vU.xy / cs), f = fract(vU.xy / cs) * cs; float hh = h21(id + sd), far = smoothstep(0.05, 0.16, px), y = f.y - 0.10, n = floor(2.0 + 4.9 * hh), lh = 0.155, li = floor(y / lh), hl = h21(vec2(li + id.x * 7.0, id.y + sd)), inx = min(f.x - 0.15 - 0.09 * hl, cs.x - 0.07 - 0.07 * h21(vec2(hl, 2.0)) - f.x);
      if (f.x < 0.09 || y < 0.0) { ink = max(smoothstep(0.02 + px, 0.0, abs(f.x - 0.09)), smoothstep(0.02 + px, 0.0, abs(y))) * 0.6; q *= y < 0.0 && f.x > 0.09 ? 1.0 : 0.94; }
      else if (inx > 0.0 && li < n && hh > 0.09) { float fy = fract(y / lh), lay = abs(fract(fy * 2.0) - 0.5) * 2.0; q = SILK[int(h21(vec2(li + 3.0 * id.y, id.x + sd)) * 9.99)] * (0.65 + 0.95 * lay * smoothstep(0.0, 0.05, inx)) * smoothstep(0.0, 0.18, fy + 0.05); gKeep = 0.92; gGlow = q * 0.45; gGloss = 0.35; }
      else { q = mix(vec3(0.40, 0.37, 0.58), vec3(0.62, 0.58, 0.72), smoothstep(cs.y, 0.2, f.y)); ink = smoothstep(0.12, 0.0, cs.y - f.y) * 0.35; }
      // From afar it is only a grey of many blues.
      q = mix(q, vec3(0.27, 0.25, 0.48), far * 0.75); ink *= 1.0 - far; gKeep *= 1.0 - far * 0.5; e = 9.0; }
    // The pen: a line along every edge, pressed a little harder here and there.
    float wide = 0.026 * (0.6 + 0.8 * vn(vU.xy * 1.7 + sd)) + px * 0.35; ink = max(ink, smoothstep(wide + px, wide * 0.4, e) * 0.86);
    gGloss *= 1.0 - ink; q = mix(q, vec3(0.055, 0.075, 0.235), ink); gGlow *= 1.0 - ink * 0.8; diffuseColor.rgb = q; }`;
/** After it: light paint is limewash in the shade of a house, dark paint is ink, and silk keeps what it is. */
const BLEACH = /* glsl */ `
  if (gLife < 0.999) { float l = dot(raw, vec3(0.3, 0.59, 0.11)); vec3 day = mix(vec3(0.075, 0.105, 0.320), vec3(0.82, 0.785, 0.735), smoothstep(0.01, 0.62, l)); diffuseColor.rgb = mix(mix(day, raw, max(0.16, gKeep)), diffuseColor.rgb, gLife); }
  float air = 0.82 * (1.0 - exp(-max(0.0, -vWP.z - 3.4) * 0.042)); roughnessFactor = mix(roughnessFactor, 0.36, gGloss); if (vK.x > 4.5 && vK.x < 5.5) metalnessFactor = 0.75;`;
const SHINE = /* glsl */ `
  if (vK.x > 5.5 && vK.x < 6.5) { if (vWP.z < -20.0) { gGlow *= vec3(0.05, 0.08, 0.26); diffuseColor.rgb *= mix(vec3(1.0), vec3(0.25, 0.32, 0.8), gLife); } else gGlow *= vec3(1.3, 0.85, 0.45); }
  totalEmissiveRadiance += (gGlow * 1.9 + raw * vec3(0.060, 0.040, 0.120)) * gLife * (1.0 - 0.6 * air); if (vK.x > 5.5 && vK.x < 6.5) totalEmissiveRadiance += raw * vK.y * (1.0 - gLife) * 0.45;
  // Indoors every plane is a tone of its own: tops are paper, fronts are cool, what looks down is cobalt.
  { vec3 wn = inverseTransformDirection(normal, viewMatrix); float t = smoothstep(-0.8, 0.8, wn.y * 0.9 - 0.45 * wn.x); diffuseColor.rgb *= mix(mix(vec3(0.42, 0.47, 0.82), vec3(1.10, 1.02, 0.92), t), vec3(1.0), max(gLife, gKeep));
    // It is dim in here; the noon is a ladder of light, and any night that hangs open pours its own over the wood.
    vec3 lit = diffuseColor.rgb, pour = vec3(0.0); float near = 0.0; for (int i = 0; i < 4; i++) { vec4 h = uHang[i]; if (h.w < 0.01) continue; vec2 d = max(abs(vWP.xy - h.xy) - vec2(h.z, uHangH[i]), 0.0); float f = h.w / (1.0 + dot(d, d) * 0.30) * smoothstep(9.0, 3.0, length(d)) * (0.55 + 0.45 * smoothstep(-0.7, 0.8, dot(wn, normalize(vec3(h.xy - vWP.xy, -1.15 - vWP.z) + 1e-3)) )); f *= smoothstep(-24.0, -5.0, vWP.z); pour += uHangC[i] * f; near = max(near, f); }
    float b = blades(vWP) * smoothstep(-0.25, 0.45, dot(wn, vec3(-0.46, 0.64, 0.62))) * (1.0 - gLife) * (1.0 - 0.75 * min(1.0, near)) * (1.0 - air);
    diffuseColor.rgb *= mix(mix(vec3(0.50, 0.485, 0.74), vec3(0.34, 0.34, 0.62), min(1.0, near)), vec3(0.34, 0.30, 0.62), gLife);
    totalEmissiveRadiance += lit * vec3(1.0, 0.82, 0.56) * b * (vK.x > 3.5 && vK.x < 4.5 ? 0.45 : 1.15) + mix(lit, raw * 0.48, gLife) * pour; }`;
export function houseMat(p: THREE.MeshStandardMaterialParameters = {}, rim = 0.14) {
  const m = enliven(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, ...p }), { rim }), prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    prev.call(m, sh, r); sh.uniforms.uLabels = { value: labelTexture() }; Object.assign(sh.uniforms, HANG);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aK, aU; varying vec4 vK, vU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvK = aK; vU = aU;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + FRAG).replace('gLife = lifeAt(vWP.xy);', CRAFT + '\nvec3 raw = diffuseColor.rgb; gLife = 0.0;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>' + BLEACH)
      .replace('#include <lights_physical_fragment>', SHINE + '\n#include <lights_physical_fragment>')
      .replace('#include <opaque_fragment>', 'outgoingLight = min(mix(outgoingLight, mix(vec3(0.45, 0.41, 0.66), vec3(0.030, 0.026, 0.110), gLife), air), vec3(5.0));\n#include <opaque_fragment>');
  };
  const key = 'folds' + rim; m.customProgramCacheKey = () => key; return m;
}
