/** Her three nights: what is on them, folded into squares, let out like a sail, and dropped in a heap. Thin, dark, shining silk, and never two the same. */
import * as THREE from 'three';
import { U, rng } from './art';
import { NOISE, TAIL } from './worlds/noon-kit';

export type V3 = [number, number, number];
export const { lerp, clamp, smoothstep: smooth } = THREE.MathUtils;
/** The nights by number, in the order he pulls them: a summer night full of fireflies, a night of snow, and her longest, which she never lent to anybody. `hem`: its border. */
export const HEMS = [0x7fe0c0, 0xbfe0ff, 0xffc870];
/** `nightOf(k, p, t)`: night k at p, x and y in about -1..1 over a whole cloth, with what stands at its foot. `skyOf`: the same without a foot, for folds. Light, not paint. */
export const NIGHTS = /* glsl */ `
float starry(vec2 p, float t, float many){ vec2 i = floor(p), f = fract(p) - 0.5; float h = h21(i + 0.7); vec2 o = vec2(h21(i + 3.1), h21(i + 7.7)) - 0.5; return smoothstep(0.16, 0.0, length(f - o * 0.6)) * step(1.0 - many, h) * (0.55 + 0.45 * sin(t * (1.2 + 2.0 * h) + h * 60.0)); }
vec3 skyOf(float k, vec2 p, float t){
  if (k < 0.5) { vec3 c = mix(vec3(0.010, 0.085, 0.105), vec3(0.012, 0.030, 0.120), smoothstep(-0.7, 0.8, p.y)); c += vec3(0.02, 0.10, 0.07) * vn(p * 2.3 + 3.0); return c + vec3(0.7, 0.95, 0.9) * (starry(p * 7.0, t, 0.34) * 1.1 + starry(p * 13.0 + 4.0, t, 0.3) * 0.5); }
  if (k < 1.5) { vec3 c = mix(vec3(0.060, 0.110, 0.210), vec3(0.018, 0.040, 0.120), smoothstep(-0.8, 0.8, p.y)); c += vec3(0.05, 0.08, 0.13) * vn(p * 1.7 + vec2(t * 0.05, 0.0)); return c; }
  vec3 c = mix(vec3(0.075, 0.022, 0.150), vec3(0.014, 0.010, 0.070), smoothstep(-0.6, 0.7, p.y)); vec2 q = p * 1.1 + vec2(0.0, 0.25 * p.x); float b = exp(-pow((q.y - 0.05 - 0.2 * vn(q * 2.0)) * 3.0, 2.0)), n = fbm(q * 3.0 + 4.0);
  c += b * (vec3(0.12, 0.07, 0.28) * n + vec3(0.42, 0.16, 0.34) * smoothstep(0.45, 0.8, n) * 0.5); return c + vec3(0.95, 0.88, 1.0) * (starry(p * 6.0, t, 0.35 + 0.3 * b) * 1.5 + starry(p * 11.0 + 9.0, t, 0.4 + 0.3 * b) * 0.7);
}
vec3 flakes(vec2 p, float t, float size){ float v = 0.0; for (int i = 0; i < 3; i++) { float s = size * (1.0 + 0.6 * float(i)); vec2 q = p * s + vec2(0.35 * sin(t * 0.7 + float(i)), t * (0.55 + 0.12 * float(i)) * s * 0.34), c = floor(q); vec2 o = vec2(h21(c + 1.3), h21(c + 5.1)) - 0.5; v += smoothstep(0.15, 0.03, length(fract(q) - 0.5 - o * 0.6)) * step(0.35, h21(c + 9.0)) * (1.0 - 0.22 * float(i)); } return vec3(0.85, 0.93, 1.05) * v; }
vec3 flies(vec2 p, float t){ vec3 c = vec3(0.0); for (int i = 0; i < 11; i++) { float h = h21(vec2(float(i), 4.0)), g = h21(vec2(float(i), 9.0)); vec2 a = vec2(h * 2.0 - 1.0 + 0.10 * sin(t * (0.5 + g) + h * 30.0), -0.62 + 0.85 * g * g + 0.08 * cos(t * (0.7 + h) + g * 20.0)); float d = length((p - a) * vec2(1.5, 1.0)), on = smoothstep(-0.2, 0.7, sin(t * (1.1 + g) + h * 40.0)); c += vec3(1.0, 0.86, 0.30) * on * (0.0011 / (d * d + 0.00065)); } return c; }
vec3 nightOf(float k, vec2 p, float t){
  vec3 c = skyOf(k, p, t);
  if (k < 0.5) { float hill = -0.42 + 0.10 * sin(p.x * 2.6 + 0.6), grass = -0.70 + 0.20 * abs(fract(p.x * 13.0 + 0.6 * vn(vec2(p.x * 9.0, 1.0))) - 0.5) + 0.16 * vn(vec2(p.x * 6.0, 3.0)); c += vec3(0.05, 0.22, 0.16) * exp(-abs(p.y - hill) * 6.0) * step(hill, p.y); c = mix(vec3(0.006, 0.050, 0.052), c, smoothstep(hill - 0.01, hill + 0.012, p.y)); c = mix(vec3(0.002, 0.018, 0.024), c, smoothstep(grass - 0.02, grass + 0.02, p.y)); return c + flies(p, t); }
  if (k < 1.5) { float far = -0.30 + 0.10 * sin(p.x * 3.4 + 2.0), near = -0.55 + 0.07 * sin(p.x * 2.2 - 0.6); c = mix(vec3(0.115, 0.185, 0.330), c, smoothstep(far - 0.01, far + 0.012, p.y));
    vec2 r = p - vec2(0.34, -0.50); float house = step(abs(r.x), 0.13) * step(r.y, 0.15), roof = step(abs(r.x), 0.18 * (1.0 - (r.y - 0.15) / 0.16)) * step(0.15, r.y) * step(r.y, 0.31), win = step(abs(abs(r.x) - 0.055), 0.026) * step(abs(r.y - 0.07), 0.04);
    c = mix(c, vec3(0.012, 0.022, 0.070), house); c = mix(c, vec3(0.34, 0.45, 0.66), roof); c += vec3(1.5, 0.72, 0.22) * win + vec3(0.30, 0.13, 0.03) * exp(-length(r - vec2(0.0, 0.07)) * 9.0); c = mix(vec3(0.230, 0.320, 0.520), c, smoothstep(near - 0.012, near + 0.012, p.y)); return c + flakes(p, t, 5.0) * 0.75; }
  vec2 m = p - vec2(-0.42, 0.42); float disc = smoothstep(0.150, 0.138, length(m)), bite = smoothstep(0.140, 0.128, length(m - vec2(0.062, 0.030))); c += vec3(1.5, 1.25, 0.88) * disc * (1.0 - bite) + vec3(0.30, 0.20, 0.20) * exp(-length(m) * 5.0);
  float roofs = -0.66 + 0.10 * step(0.45, fract(p.x * 3.1)) + 0.08 * step(0.7, fract(p.x * 1.7 + 0.3)) + 0.05 * vn(vec2(p.x * 4.0, 1.0)); c = mix(vec3(0.012, 0.006, 0.040), c, smoothstep(roofs - 0.006, roofs + 0.006, p.y)); { vec2 g = p * vec2(17.0, 15.0), i = floor(g); c += vec3(1.25, 0.62, 0.22) * step(p.y, roofs - 0.05) * step(0.80, h21(i + 2.0)) * step(abs(fract(g.x) - 0.5), 0.22) * step(abs(fract(g.y) - 0.5), 0.27); }
  float s = fract(t * 0.13), a = clamp(s * 9.0, 0.0, 1.0); vec2 h0 = vec2(0.75, 0.75) + vec2(-0.75, -0.36) * a, q = p - h0, dir = normalize(vec2(-0.75, -0.36)); float along = dot(q, -dir), off = abs(q.x * dir.y - q.y * dir.x); return c + vec3(1.0, 0.95, 1.0) * smoothstep(0.010, 0.0, off) * step(0.0, along) * smoothstep(0.36, 0.0, along) * (1.0 - smoothstep(0.75, 1.0, s * 9.0)) * step(s * 9.0, 1.0);
}`;

/** Silk that holds a night. By day a cool sheen lies on it; the night in it gives its own light. Attributes: `at2` where on its night a point lies, `hue` which night, or -1 for some night nobody has opened yet, and a seed. */
const SHEEN = /* glsl */ `
vec3 silk(vec3 sky, vec3 n, vec3 v, float lit){ float f = pow(1.0 - abs(dot(n, v)), 2.6); vec3 h = normalize(v + normalize(vec3(-0.35, 0.75, 0.55))); float g = pow(max(0.0, dot(n, h)), 22.0); return sky * (0.95 + 0.25 * n.y) + mix(vec3(0.30, 0.34, 0.72), vec3(0.62, 0.50, 0.92), 0.5 + 0.5 * n.y) * (f * (0.30 - 0.20 * max(0.0, n.y)) + g * 0.34) * lit + vec3(0.018, 0.018, 0.055) * lit * max(0.0, n.y); }`;
export const HEM = /* glsl */ `vec3 hemOf(float k){ return k < 0.5 ? vec3(0.21, 0.74, 0.53) : k < 1.5 ? vec3(0.52, 0.74, 1.0) : vec3(1.0, 0.57, 0.16); }`;
export interface Silk { mat: THREE.ShaderMaterial; /** 0..1: how strongly its lowest edge calls to be pulled */ call: { value: number }; /** 0..1: how light it is about it */ lit: { value: number }; /** how high the corners lift as it scurries, and the step they are at */ gait: { value: THREE.Vector2 } }
export function silkMat(): Silk {
  const call = { value: 0 }, lit = { value: 1 }, gait = { value: new THREE.Vector2() }, mat = new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, uCall: call, uLit: lit, uGait: gait },
    vertexShader: /* glsl */ `attribute vec2 at2; attribute vec3 hue; uniform vec2 uGait; varying vec2 vP; varying vec3 vHue, vN, vV, vO; void main(){ vP = at2; vHue = hue; vO = position; vec4 p = vec4(position, 1.0); vec3 n = normal; { float e = clamp(abs(p.x) - 0.25, 0.0, 1.0); p.y += uGait.x * e * e * max(0.0, sin(uGait.y + (p.x > 0.0 ? 0.0 : 3.1416) + (p.z > 0.0 ? 0.0 : 1.2))); }
      #ifdef USE_INSTANCING
        p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
        #ifdef USE_INSTANCING_COLOR
          vHue = instanceColor;
        #endif
      #endif
      vec4 w = modelMatrix * p; vN = normalize(mat3(modelMatrix) * n); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `varying vec2 vP; varying vec3 vHue, vN, vV, vO; uniform float uTime, uCall, uLit; ${NOISE} ${NIGHTS} ${SHEEN} ${HEM}
      void main(){ vec3 v = normalize(vV), n = normalize(vN); if (!gl_FrontFacing) n = -n; float seed = vHue.y; vec2 p = vP + v.xy * 0.12 + seed * 7.0; vec3 sky, hem;
        if (vHue.x < -0.5) { vec3 a = mix(vec3(0.040, 0.050, 0.200), vec3(0.120, 0.035, 0.200), fract(seed * 3.7)); a = mix(a, vec3(0.012, 0.110, 0.150), smoothstep(0.6, 0.9, fract(seed * 5.3))); sky = a * (0.55 + 0.6 * vn(p * 2.0)) + vec3(0.75, 0.80, 1.0) * starry(p * 7.0, uTime, 0.35) * 0.9; hem = mix(vec3(0.42, 0.40, 0.75), vec3(0.80, 0.56, 0.36), step(0.72, fract(seed * 9.1))); }
        else { sky = skyOf(vHue.x, vP * 0.9 + v.xy * 0.12, uTime); hem = hemOf(vHue.x); if (vHue.x < 0.5) sky += flies(vP * vec2(0.8, 0.6), uTime) * 0.6; else if (vHue.x < 1.5) sky += flakes(vP, uTime, 4.0) * 0.5; }
        vec3 c = silk(sky, n, v, uLit); float line = smoothstep(0.50, 0.66, vHue.z), edge = smoothstep(0.0, 0.5, vHue.z); c *= 1.0 - 0.55 * smoothstep(0.55, 0.0, abs(n.y)) * (1.0 - edge); c = mix(c, hem * (0.42 + 0.30 * uLit), line);
        c += hem * uCall * (line * (1.0 + 0.7 * sin(uTime * 11.0)) + edge * 0.40 + 0.10); gl_FragColor = vec4(min(c, vec3(5.0)), 1.0); ${TAIL} }` });
  return { mat, call, lit, gait };
}

/** One night folded square: soft layers with round backs, their open edges to one side. Its foot is at 0, it is 1 high; w and d are its width and depth. Hems run along the edges. */
export function foldGeometry(w: number, d: number, k: number, seed: number, layers = 4, slump = 0): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], at2: number[] = [], hue: number[] = [], ix: number[] = [], R = rng(seed * 91 + 7), H = 1 / layers; let n = 0;
  for (let l = 0; l < layers; l++) {
    const ox = (R() - 0.5) * 0.07, oz = (R() - 0.5) * 0.06, hw = w / 2 - R() * 0.05, hd = d / 2 - R() * 0.03, y0 = l * H, turn = (R() - 0.5) * 0.03;
    // A pillow with a rounded square outline: `a` runs round it, `b` from the middle of its underside over the edge to the middle of its top.
    const NA = 56, prof: [number, number, number, number, number][] = [[0, 0.02, 0, -1, 0], [0.90, 0.02, 0, -1, 0], [0.965, 0.12, 0.7, -0.7, 0], [1, 0.36, 1, -0.15, 0], [1, 0.64, 1, 0.15, 1], [0.965, 0.9, 0.7, 0.7, 1], [0.88, 1, 0.12, 0.99, 0], [0.4, 1.03, 0, 1, 0], [0, 1.0, 0, 1, 0]], from = n;
    for (const [q, h, out, up, hem] of prof) for (let i = 0; i <= NA; i++) {
      const a = (i / NA) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), e = 0.24, cx = Math.sign(c) * Math.pow(Math.abs(c), e), sz = Math.sign(s) * Math.pow(Math.abs(s), e), wave = 1 + 0.012 * Math.sin(a * 5 + l * 2.1 + seed), droop = slump * 0.10 * Math.pow(Math.abs(cx * q), 4) * (l + 1) / layers;
      const x = cx * hw * q * wave + ox, z = sz * hd * q * wave + oz; pos.push(x * Math.cos(turn) - z * Math.sin(turn), y0 + h * H - droop, z * Math.cos(turn) + x * Math.sin(turn)); const ax = Math.abs(c) > Math.abs(s) ? 1 : 0.25, az = Math.abs(c) > Math.abs(s) ? 0.25 : 1, m = Math.hypot(cx * ax * out, up, sz * az * out) || 1; nor.push((cx * ax * out) / m, up / m, (sz * az * out) / m);
      at2.push(x / 1.1, (y0 + h * H) * 0.9 - 0.4 + z * 0.25); hue.push(k, seed * 0.137 + l * 0.01, hem * (l % 2 ? 1 : 0.42)); n++;
    }
    for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < NA; i++) { const a = from + j * (NA + 1) + i, b = a + NA + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
  }
  return geo(pos, nor, at2, hue, ix);
}
function geo(pos: number[], nor: number[] | null, at2: number[], hue: number[], ix: number[]) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (nor) g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('at2', new THREE.Float32BufferAttribute(at2, 2)); g.setAttribute('hue', new THREE.Float32BufferAttribute(hue, 3)); g.setIndex(ix); if (!nor) g.computeVertexNormals(); return g;
}
/** The second night as it lies: a soft heap `w` wide and 1 high, fallen round and round in three loose turns, flat enough on top to stand on, with one corner run out over the floor. */
export function heapGeometry(w: number, d: number, k: number): THREE.BufferGeometry {
  const NR = 60, NA = 96, TURNS = 2.6, pos: number[] = [], at2: number[] = [], hue: number[] = [], ix: number[] = [];
  for (let j = 0; j <= NR; j++) for (let i = 0; i <= NA; i++) {
    const a = (i / NA) * Math.PI * 2, u = j / NR, c = Math.cos(a), s = Math.sin(a), e = 0.62, sx = Math.sign(c) * Math.pow(Math.abs(c), e), sz = Math.sign(s) * Math.pow(Math.abs(s), e);
    // The top, then down the side turn under turn, each bulging over the next, and out along the floor.
    const side = clamp((u - 0.22) / 0.63, 0, 1), run = clamp((u - 0.85) / 0.15, 0, 1), th = side * TURNS + (0.42 * Math.sin(a + 0.4) + 0.20 * Math.sin(a * 2 + 2) + 0.07 * Math.sin(a * 5 + 1)) * (0.35 + 0.65 * smooth(side, 0, 0.3)), f = th - Math.floor(th), bulge = Math.sqrt(Math.max(0, 1 - (2 * f - 1) ** 2)), pleat = Math.sin(a * 9 + 2.2 * Math.sin(a * 2 + Math.floor(th) * 2)) * 0.6 + 0.4 * Math.sin(a * 17 + Math.floor(th) * 3), corner = Math.pow(Math.max(0, Math.cos(a - 0.45)), 16) * 0.42 + Math.pow(Math.max(0, Math.cos(a - 2.6)), 20) * 0.30;
    const r = u < 0.22 ? 0.78 * (u / 0.22) : lerp(0.78, 0.92, side) + ((0.085 + 0.055 * Math.sin(a * 3 + Math.floor(th) * 2.3)) * bulge + 0.030 * pleat * bulge) * (side < 1 ? 1 : 1 - run) * smooth(side, 0, 0.06) + (0.10 + corner) * run, sink = 0.035 * Math.exp(-(((u - 0.15) / 0.05) ** 2)) * (0.5 + 0.5 * Math.sin(a * 4)), y = 1 - sink - 0.93 * side - 0.055 * run + 0.018 * pleat * run * (1 - run) * 4;
    pos.push(sx * r * w / 2, Math.max(0.012, y), sz * r * d / 2 + run * 0.18 * Math.max(0, s)); at2.push(c * (0.2 + u) * 0.9, s * u * 0.6 + 0.5 - u * 0.9); const lip = Math.exp(-(((f - 0.70) / 0.10) ** 2)) * (side > 0.04 && side < 0.98 ? 1 : 0); hue.push(k, 0.3, Math.max(u > 0.97 ? 0.9 : 0, lip * 0.74));
  }
  for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + NA + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = geo(pos, null, at2, hue, ix), N = g.attributes.normal; for (let j = 0; j <= NR; j++) { const a = j * (NA + 1), b = a + NA, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } return g;
}

/** A night let out: a cloth that comes out of its fold, fills like a sail and flies. Everything about its flight is in a few numbers that the arena sets each frame. */
export class Sail {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  u = { uTime: U.uTime, uAt: { value: new THREE.Vector3() }, uSize: { value: new THREE.Vector2(6, 4) }, /** 0 still in its fold, 1 wide open */ uOpen: { value: 0 }, /** leaning, and turned away from us */ uTurn: { value: new THREE.Vector2() }, /** wind in it, and which way it streams */ uWind: { value: 1 }, uPull: { value: new THREE.Vector2() }, uFade: { value: 1 }, uK: { value: 0 }, /** gathered in one point below, as a sail that carries somebody */ uKnot: { value: 0 }, /** held by one end: -1 or 1 is the way it streams, 0 is a whole cloth */ uFlag: { value: 0 }, uCall: { value: 0 } };
  constructor(k: number) {
    this.u.uK.value = k;
    const g = new THREE.PlaneGeometry(2, 2, 40, 26), m = new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.DoubleSide, transparent: true,
      vertexShader: /* glsl */ `uniform vec3 uAt; uniform vec2 uSize, uTurn, uPull; uniform float uTime, uOpen, uWind, uKnot, uFlag; varying vec2 vS; varying vec3 vW; ${NOISE}
        void main(){ vec2 s = position.xy; vS = s; float o = uOpen, late = clamp(o * 1.6 - 0.6 * abs(s.x), 0.0, 1.0); late = late * late * (3.0 - 2.0 * late);
          vec3 p = vec3(s.x * uSize.x * 0.5 * mix(0.30, 1.0, late), s.y * uSize.y * 0.5 * mix(0.07, 1.0, late), 0.0);
          // Creases while it opens, then long waves that run out to its hems.
          float t = uTime * 2.2, amp = uWind * late; p.z += amp * (0.42 * sin(s.x * 2.4 - t) + 0.24 * sin(s.x * 4.6 + s.y * 2.8 - t * 1.7) + 0.13 * sin(s.y * 5.2 + t * 1.3)) + (1.0 - late) * 0.10 * sin(s.x * 24.0) * step(0.02, o);
          p.z -= 0.55 * uSize.y * 0.25 * (1.0 - s.x * s.x) * (1.0 - s.y * s.y) * amp; p.y += amp * 0.16 * sin(s.x * 3.1 + t * 1.2) - 0.10 * uSize.y * s.x * s.x * late; p.x += amp * 0.12 * sin(s.y * 3.4 - t);
          p.xy += uPull * (0.5 - 0.5 * s.y) * late;
          { float k = uKnot * smoothstep(0.35, -1.0, s.y); p.x *= 1.0 - 0.94 * k; p.z *= 1.0 - 0.8 * k; p.y += uKnot * 0.16 * uSize.y * (1.0 - s.x * s.x) * smoothstep(0.0, 1.0, s.y); }
          if (uFlag != 0.0) { float a = s.x * 0.5 + 0.5, w = smoothstep(0.0, 0.35, a); p = vec3(a * uSize.x * uFlag, s.y * uSize.y * 0.5 * mix(0.22, 1.0, w) + uPull.y * a * a + 0.10 * a * sin(a * 7.0 - t * 2.4) * uWind, 0.16 * a * sin(a * 8.0 + s.y * 2.0 - t * 2.0) * (0.4 + uWind) + 0.05 * (1.0 - w) * sin(s.y * 14.0)); p.x += uPull.x * a * a; }
          float c = cos(uTurn.x), q = sin(uTurn.x); p.xy = mat2(c, q, -q, c) * p.xy; c = cos(uTurn.y); q = sin(uTurn.y); p.xz = mat2(c, q, -q, c) * p.xz; vW = p + uAt; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
      fragmentShader: /* glsl */ `uniform float uTime, uFade, uK, uOpen, uCall, uFlag; varying vec2 vS; varying vec3 vW; ${NOISE} ${NIGHTS} ${SHEEN} ${HEM}
        void main(){ vec3 n = normalize(cross(dFdx(vW), dFdy(vW))), v = normalize(cameraPosition - vW); if (dot(n, v) < 0.0) n = -n; vec3 c = nightOf(uK, vS * vec2(1.0, 0.95), uTime); c = silk(c, n, v, 0.8) * (0.78 + 0.5 * max(0.0, n.z) * uOpen);
          float e = max(abs(vS.x), abs(vS.y)), wide = uFlag != 0.0 ? 0.80 : 0.945, hem = smoothstep(wide, wide + 0.013, e), line = smoothstep(0.012, 0.0, abs(e - wide + 0.03)); c = mix(c, hemOf(uK) * 0.9, max(hem, line * 0.7)); c += hemOf(uK) * uCall * (0.12 + hem * (0.9 + 0.7 * sin(uTime * 11.0))); float melt = vn(vS * 4.0 + 2.0) * 0.6 + 0.4 * (1.0 - e); float a = smoothstep(melt * 0.8 - 0.02, melt * 0.8 + 0.12, uFade); c += hemOf(uK) * (1.0 - a) * 1.6; if (a < 0.02) discard; gl_FragColor = vec4(min(c, vec3(4.0)), a); ${TAIL} }` });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 4;
  }
}
