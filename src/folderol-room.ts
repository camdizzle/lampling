/** Miss Folderol's own room, from the door at x 203 to the end of the sill: linen drawers to the ceiling, two airers and a brass rail on cords, one great window, and behind it the land that has not seen a night for a long time. */
import * as THREE from 'three';
import { NIGHT_GLSL, U, rng } from './art';
import { HEM, NIGHTS } from './folderol-silk';
import { ARENA } from './levels/folds-arena';
import { Bench, K, LABELS, P, SILKS, houseMat, lerp } from './worlds/folds-kit';
import { NOISE, TAIL, base } from './worlds/noon-kit';

const { x0, x1, y: Y, door: X } = ARENA, END = 232, BACK = -6, FRONT = 2.2, TOP = Y + 21, FOOT = -12;
/** The window: its middle, half its width, sill, where the arch begins. */
export const WIN = { x: (x0 + x1) / 2, w: 3.7, y0: Y + 0.9, y1: Y + 6.2, z: BACK };
const OPEN = 4.7, RAIL = 3.4;
type V3 = [number, number, number];

/** A flat ring or plate given as outline points in x and y; `hole` cut out of it. */
function plate(b: Bench, out: [number, number][], hole: [number, number][], z: number, o: Parameters<Bench['box']>[6]) {
  const s = new THREE.Shape(out.map(([x, y]) => new THREE.Vector2(x, y))); if (hole.length) s.holes.push(new THREE.Path(hole.map(([x, y]) => new THREE.Vector2(x, y))));
  const g = new THREE.ShapeGeometry(s, 24), p = g.attributes.position, ix = g.index!; for (let i = 0; i < ix.count; i++) { const k = ix.getX(i), x = p.getX(k), y = p.getY(k); b.vert([x, y, z], [0, 0, 1], x - X + 50, y + 50, 200, 200, o!); }
}
const arch = (w: number, y0: number, n = 28): [number, number][] => { const a: [number, number][] = [[WIN.x - w, y0], [WIN.x + w, y0]]; for (let i = 0; i <= n; i++) { const t = (i / n) * Math.PI; a.push([WIN.x + Math.cos(t) * w, WIN.y1 + Math.sin(t) * w]); } return a; };
/** A bent moulding round the arch, `r` from its middle, `t` wide, `d` deep. */
function bow(b: Bench, r: number, t: number, z0: number, z1: number, o: object, n = 26) {
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI, c = ((i + 1) / n) * Math.PI, at = (q: number, R: number, z: number): V3 => [WIN.x + Math.cos(q) * R, WIN.y1 + Math.sin(q) * R, z], L = r * Math.PI / n, quad = (p: V3[], m: (q: number) => V3, hh: number) => { const uv = [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]], pi = [0, 1, 2, 0, 2, 3], qa = [a, c, c, a, c, a]; pi.forEach((k, j) => b.vert(p[k], m(qa[j]), 5 + (i + uv[j][0]) * L, uv[j][1] * hh, 99, hh, o)); };
    quad([at(a, r + t, z1), at(c, r + t, z1), at(c, r, z1), at(a, r, z1)], () => [0, 0, 1], t); quad([at(a, r, z1), at(c, r, z1), at(c, r, z0), at(a, r, z0)], q => [-Math.cos(q), -Math.sin(q), 0], z1 - z0); }
}
const wood = { k: K.wood, c: P.lime }, cool = { k: K.wood, c: P.limeCool }, brass = { k: K.brass, c: P.brass }, cord = { k: K.cord, c: P.cord };
/** A drawer front in the wall at `z`: a panel in a panel, two knobs, a label now and then. */
function drawer(b: Bench, x: number, y: number, w: number, h: number, z: number, n: number, out = 0) {
  b.box(x + 0.05, y + 0.05, z, x + w - 0.05, y + h - 0.05, z + 0.13 + out, { ...(n % 3 ? wood : { k: K.wood, c: P.limeWarm }), seed: n }, 'fb');
  b.box(x + 0.2, y + 0.18, z + 0.13 + out, x + w - 0.2, y + h - 0.18, z + 0.17 + out, { ...wood, seed: n + 0.4 }, 'f'); const m = y + h / 2 - 0.02;
  for (const k of w > 1.7 ? [0.24, 0.76] : [0.5]) b.turned([x + w * k, m, z + 0.17 + out], 'z', [[0.03, 0], [0.035, 0.06], [0.085, 0.10], [0.085, 0.15], [0.03, 0.19], [0.0001, 0.19]], 10, brass);
  if (n % 4 !== 2 && w > 1.7) b.panel([x + w / 2 - 0.36, m - 0.13, z + 0.185 + out], [1, 0, 0], [0, 1, 0], 0.72, 0.26, { k: K.label, c: new THREE.Color(1, 1, 1), seed: n % LABELS.length });
  if (out > 0) { b.box(x + 0.16, y + h - 0.1, z - 0.1, x + w - 0.16, y + h + 0.02, z + 0.1 + out, { k: K.silk, c: SILKS[n % SILKS.length], seed: n, keep: 1 }, 'fb'); b.box(x + w * 0.3, y + h - 0.5, z + 0.17 + out, x + w * 0.52, y + h + 0.03, z + 0.21 + out, { k: K.silk, c: SILKS[n % SILKS.length], seed: n + 3, keep: 1 }, 'f'); }
}
/** Pigeonholes full of folded nights. */
function shelves(b: Bench, xa: number, xb: number, ya: number, yb: number, R: () => number, cw = 1.28, ch = 0.98) {
  const nx = Math.max(1, Math.round((xb - xa) / cw)), ny = Math.max(1, Math.round((yb - ya) / ch)), w = (xb - xa) / nx, h = (yb - ya) / ny, zb = BACK, zf = BACK + 1.05;
  b.panel([xa, ya, zb + 0.02], [1, 0, 0], [0, 1, 0], xb - xa, yb - ya, { k: K.hole, c: P.shade, keep: 0.4 });
  for (let j = 0; j <= ny; j++) b.box(xa, ya + j * h - 0.05, zb, xb, ya + j * h + 0.05, zf, { ...wood, seed: j + xa }, 'f'); for (let i = 0; i <= nx; i++) b.box(xa + i * w - 0.05, ya, zb, xa + i * w + 0.05, yb, zf - 0.03, { ...cool, seed: i + xa }, 'f');
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const cx = xa + (i + 0.5) * w, y = ya + j * h + 0.05; if (R() < 0.07) continue; let q = y; const n = 1 + Math.floor(R() * 3), s = Math.floor(R() * 97);
    for (let k = 0; k < n; k++) { const fh = 0.2 + R() * 0.06, fw = w * 0.38 - R() * 0.06, o = (R() - 0.5) * 0.05; if (q + fh > y + h - 0.16) break; b.box(cx - fw + o, q, zb + 0.1, cx + fw + o, q + fh, zf - 0.07 - R() * 0.1, { k: K.silk, c: SILKS[(s + k * 3) % SILKS.length], seed: s + k, keep: 1 }, 'fb'); q += fh + 0.008; }
    if (R() < 0.42) { b.panel([cx - 0.27, y - 0.16, zf + 0.012], [1, 0, 0], [0, 1, 0], 0.54, 0.19, { k: K.label, c: new THREE.Color(1, 1, 1), seed: s % LABELS.length }); }
  }
}
/** Half a window, hinged at x 0 and `w` wide, drawn towards +x. */
function casement(w: number, h: number) {
  const b = new Bench(), t = 0.17, o = wood; b.box(0, 0, -0.07, t, h, 0.07, o, ''); b.box(w - t, 0, -0.07, w, h, 0.07, o, ''); b.box(t, 0, -0.07, w - t, t, 0.07, o, 'lr'); b.box(t, h - t, -0.07, w - t, h, 0.07, o, 'lr');
  for (const y of [h / 3, (2 * h) / 3]) b.box(t, y - 0.04, -0.045, w - t, y + 0.04, 0.045, o, 'lr'); b.box(w / 2 - 0.04, t, -0.045, w / 2 + 0.04, h - t, 0.045, o, 'tb'); b.turned([w - t / 2, h * 0.44, 0.07], 'z', [[0.03, 0], [0.03, 0.09], [0.07, 0.13], [0.0001, 0.17]], 8, brass); return b.build();
}

/** What is outside: hills of white paper in a noon without end, until a night opens over them. `uA` the first night (how far open), `uB` the last. */
function outside() {
  const u = { ...base(), uA: { value: 0 }, uB: { value: 0 } }, m = new THREE.ShaderMaterial({ uniforms: u, fog: false,
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `varying vec3 vW; uniform float uTime, uA, uB, uDawn; uniform vec3 uHor; ${NOISE} ${NIGHT_GLSL} ${NIGHTS} ${HEM}
      const vec2 C = vec2(${WIN.x.toFixed(1)}, ${(Y + 5.4).toFixed(1)});
      vec2 at(float far){ return (vW.xy - C - (cameraPosition.xy - C - vec2(0.0, 1.0)) * far) / 5.0; }
      float hill(float x, float k){ return 0.16 * sin(x * (1.3 + 0.5 * k) + k * 2.7) + 0.09 * sin(x * (2.9 + k) + k * 5.0) + 0.05 * vn(vec2(x * 3.0, k * 7.0)); }
      // Small white houses with a pitched roof, in a row on a hill. x: is it house, y: is it a window.
      vec3 houses(vec2 p, float k, float size){ float s = size, i = floor(p.x / s), h = h21(vec2(i, k)); if (h < 0.45) return vec3(0.0); float cx = (i + 0.5) * s, g = -0.22 - 0.20 * k + hill(cx, k) - 0.004; vec2 q = (p - vec2(cx, g)) / (s * (0.20 + 0.14 * h)); float body = step(abs(q.x), 1.0) * step(-1.5, q.y) * step(q.y, 1.3), roof = step(1.3, q.y) * step(abs(q.x), 1.25 * (2.6 - q.y) / 1.3); return vec3(body, roof, step(abs(abs(q.x) - 0.45), 0.2) * step(abs(q.y - 0.65), 0.27) * body); }
      void main(){ if (vW.x < 211.0 && cameraPosition.x < 205.0 && vW.x < cameraPosition.x + (203.0 - cameraPosition.x) * 1.36) discard;
        vec2 s = at(0.94); float r1 = length((s - vec2(0.10, 0.34)) * vec2(1.0, 1.05)) - uA * 0.62 * (1.0 + 0.012 * sin(atan(s.y - 0.34, s.x - 0.10) * 5.0 + uTime)), r2 = length(s - vec2(0.0, 0.2)) - uB * 9.0, w = uA > 0.003 ? smoothstep(0.012, -0.012, r1) : 0.0, all = uB > 0.003 ? smoothstep(0.02, -0.02, r2) : 0.0; all = max(all, night01(nightField(cameraPosition + (vW - cameraPosition) * 30.0)));
        float dark = max(w, all); vec3 day = mix(vec3(1.10, 0.74, 0.40), vec3(1.02, 0.92, 0.72), smoothstep(-0.38, 0.10, s.y)); day = mix(day, vec3(0.55, 0.72, 1.02), smoothstep(0.1, 1.5, s.y)); day = mix(day, vec3(1.10, 1.02, 0.92), 0.75 * smoothstep(0.50, 0.66, fbm(s * vec2(1.3, 4.2) + vec2(uTime * 0.008, 0.0))));
        vec3 dusk = skyOf(0.0, s, uTime) * 1.25 + vec3(0.03, 0.16, 0.14) * exp(-max(0.0, s.y + 0.3) * 3.0), big = nightOf(2.0, s * 0.62 + vec2(-0.02, 0.10), uTime); if (s.y < -0.55) big = skyOf(2.0, s * 0.62, uTime); big = big * 1.35 + vec3(0.20, 0.07, 0.24) * exp(-max(0.0, s.y + 0.25) * 3.2);
        vec3 night = mix(dusk, big, all), c = mix(day, night, dark);
        // The nearer of two colossal legs, far off and pale: he keeps the noon awake from up there.
        { vec2 q = at(0.90) - vec2(0.80, 0.0); float x = q.x + 0.05 * sin(q.y * 1.4), wd = 0.034 + 0.026 * exp(-pow((q.y - 0.55) * 6.0, 2.0)), l = smoothstep(wd, wd - 0.010, abs(x)); vec3 leg = mix(vec3(0.50, 0.56, 0.90), vec3(1.05, 0.86, 0.66), smoothstep(-wd, wd, -x)); leg *= 1.0 - 0.16 * smoothstep(0.36, 0.5, abs(fract(q.y * 11.0) - 0.5)); c = mix(c, mix(leg, vec3(0.10, 0.07, 0.24) + vec3(0.25, 0.2, 0.5) * smoothstep(0.4 * wd, wd, abs(x)), dark), l * 0.9); }
        for (int i = 0; i < 4; i++) { float k = float(i), far = 0.86 - 0.14 * k; vec2 p = at(far); p.x += k * 1.7; float top = -0.22 - 0.20 * k + hill(p.x, k), d = p.y - top, a = smoothstep(0.004, -0.004, d), slope = (hill(p.x + 0.03, k) - hill(p.x - 0.03, k)) / 0.06; vec3 h = houses(p, k, 0.115 + 0.055 * k);
          // White hills, lit from the left, cobalt where they turn away, with the furrows of a pen.
          float shade = clamp(0.30 - 1.15 * slope + 0.55 * smoothstep(0.0, -0.55, d) + 0.30 * (vn(vec2(p.x * 3.0 + k, p.y * 5.0)) - 0.5), 0.0, 1.0), furrow = smoothstep(0.80, 0.95, abs(fract((d + 0.10 * slope) * (13.0 - 2.0 * k) + 0.5 * vn(vec2(p.x * 3.0, k))) * 2.0 - 1.0)) * 0.22 * smoothstep(0.0, -0.05, d); vec3 paper = mix(vec3(1.04, 0.84, 0.60), vec3(0.20, 0.30, 0.74), min(1.0, shade * 0.95 + furrow)); paper = mix(paper, vec3(1.02, 0.76, 0.52), 0.36 - 0.12 * k); paper = mix(paper, vec3(0.16, 0.20, 0.48), smoothstep(0.010, 0.004, abs(d + 0.004)) * (0.25 + 0.12 * k));
          vec3 ink = mix(vec3(0.030, 0.085, 0.115), vec3(0.070, 0.040, 0.170), all) * (1.0 - 0.17 * k) + mix(vec3(0.02, 0.10, 0.10), vec3(0.13, 0.07, 0.24), all) * smoothstep(-0.16, 0.0, d) * (0.7 - 0.12 * k); vec3 col = mix(paper, ink, dark);
          vec3 wall = mix(mix(vec3(1.12, 1.02, 0.88), day, 0.2), ink * 0.55, dark), roofC = mix(mix(vec3(0.93, 0.36, 0.26), vec3(0.30, 0.38, 0.80), step(0.5, h21(vec2(floor(p.x / (0.115 + 0.055 * k)), k + 5.0)))), ink * 1.5 + vec3(0.03, 0.02, 0.06), dark); c = mix(c, wall, h.x); c = mix(c, roofC, h.y); c = mix(c, mix(vec3(0.20, 0.27, 0.60), vec3(2.2, 1.15, 0.36), dark), h.z); c = mix(c, col, a); }
        if (dark > 0.0) c += flies(at(0.55) * vec2(0.75, 0.9) + vec2(0.0, 0.10), uTime) * w * (1.0 - all) * 1.2;
        // Every night has a thin rim of sunset where it meets the noon.
        if (uA > 0.003) c += (vec3(1.0, 0.34, 0.10) * exp(-r1 * r1 * 9000.0) * 1.6 + vec3(0.9, 0.30, 0.14) * exp(-abs(r1) * 26.0) * 0.5) * (1.0 - all) * min(1.0, uA * 3.0);
        if (uB > 0.003 && uB < 0.98) c += vec3(1.0, 0.45, 0.12) * exp(-r2 * r2 * 900.0) * 1.6; gl_FragColor = vec4(c, 1.0); ${TAIL} }` });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(78.5, 64), m); o.position.set(241.25, Y + 6, -15); o.matrixAutoUpdate = false; o.updateMatrix(); return { o, u };
}
/** Sun through the window: the light in the dust, and the patch it throws on the boards. */
function sunbeams() {
  const u = { uTime: U.uTime, uDay: { value: 1 } }, on = `float glassAt(vec2 g){ vec2 q = g; float inA = step(abs(q.x), 1.0) * step(0.0, q.y) * step(q.y, q.x * q.x < 1.0 ? 0.66 + 0.34 * sqrt(1.0 - q.x * q.x) : 0.0); float bar = min(abs(q.x), min(abs(abs(q.x) - 0.5), min(abs(q.y - 0.22), min(abs(q.y - 0.44), abs(q.y - 0.66))))); return inA * smoothstep(0.012, 0.03, bar); }`;
  const patch = new THREE.Mesh(new THREE.PlaneGeometry(12, 6.6), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, vertexShader: 'varying vec2 vS; void main(){ vS = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `varying vec2 vS; uniform float uDay; ${on} void main(){ vec2 p = vec2((vS.x - 0.5) * 12.0 + vS.y * 1.8 - 1.6, vS.y); float g = 0.0; for (int i = 0; i < 4; i++) g += glassAt(vec2(p.x / 3.6 + 0.006 * float(i), (1.0 - p.y) * 1.08 - 0.03 + 0.01 * float(i))) * 0.25; gl_FragColor = vec4(vec3(1.0, 0.80, 0.48) * g * 0.40 * uDay, 1.0); }` }));
  patch.rotation.x = -Math.PI / 2; patch.position.set(WIN.x, Y + 0.015, -2.6);
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(13, 12), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 vS; varying vec3 vW; void main(){ vS = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: `varying vec2 vS; varying vec3 vW; uniform float uTime, uDay; ${NOISE}
    void main(){ float x = (vS.x - 0.5) * 13.0 - (1.0 - vS.y) * 2.4, a = smoothstep(4.0, 3.0, abs(x)); float bars = 0.55 + 0.45 * smoothstep(0.1, 0.35, abs(fract(x / 1.8) - 0.5)); a *= bars * smoothstep(0.0, 0.2, vS.y) * smoothstep(0.75, 0.30, vS.y); a *= 0.7 + 0.5 * vn(vec2(x * 0.8 + uTime * 0.05, vS.y * 3.0 - uTime * 0.04));
      vec2 q = vW.xy * 2.6 + vec2(sin(uTime * 0.21) * 0.8 + uTime * 0.10, uTime * 0.13), i = floor(q); float d = smoothstep(0.075, 0.02, length(fract(q) - 0.5 - 0.7 * (vec2(h21(i + 1.0), h21(i + 6.0)) - 0.5))) * step(0.62, h21(i)) * (0.4 + 0.6 * sin(uTime * 1.3 + h21(i + 2.0) * 30.0)); gl_FragColor = vec4(vec3(1.0, 0.84, 0.56) * (a * 0.17 + max(0.0, d) * a * 1.5) * uDay, 1.0); }` }));
  beam.position.set(WIN.x, Y + 5, -3.2); beam.renderOrder = 3; patch.renderOrder = 2; return { patch, beam, u };
}

/** The wood of the house, but out on the sill the noon falls on everything alike. */
function roomMat() {
  const m = houseMat(), before = m.onBeforeCompile, out = `vWP.x > ${(x1 + 0.98).toFixed(2)}`; m.onBeforeCompile = (sh, r) => { before.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('float b = blades(vWP)', `float b = (${out} ? 0.0 : 1.0) * blades(vWP)`).replace('vec3(0.50, 0.485, 0.74)', `(${out} ? vec3(1.0, 0.97, 0.98) : vec3(0.50, 0.485, 0.74))`); };
  m.customProgramCacheKey = () => 'folderol-room'; return m;
}
export interface Room { group: THREE.Group; /** 0..1 each */ set(o: { /** the two leaves of the window */ window: number; /** the blind in the door he came by, down */ blind: number; /** the shutters to the sill, open */ out: number; first: number; last: number; day: number }): void }
export function createRoom(): Room {
  const group = new THREE.Group(), mat = roomMat(), b = new Bench(), R = rng(63), still = (g: THREE.BufferGeometry, at?: V3) => { const o = new THREE.Mesh(g, mat); o.castShadow = o.receiveShadow = true; if (at) o.position.set(...at); group.add(o); return o; };
  // The floor, and under it the drawers, all the way down.
  // Her floor stands further out than that of the shop before it: its cheek closes the step.
  b.panel([X, FOOT, 0], [0, 0, 1], [0, 1, 0], FRONT + 0.04, Y - FOOT, wood);
  b.panel([X, Y, FRONT], [1, 0, 0], [0, 0, -1], 17, FRONT - BACK, { k: K.boards, c: P.board, seed: 5 }); b.box(X, Y - 0.34, FRONT, X + 17, Y + 0.02, FRONT + 0.2, { ...wood, seed: 2 }, 'fl');
  b.panel([X, FOOT, FRONT], [1, 0, 0], [0, 1, 0], 17, Y - FOOT - 0.3, { ...cool, k: K.hole, c: P.shade }); let n = 0;
  for (let row = 0; row < 13; row++) for (let i = 0; i < 7; i++) { const w = 17 / 7, y = Y - 0.36 - (row + 1) * 1.3; n++; drawer(b, X + i * w, y, w, 1.3, FRONT, n * 7 + row, (n * 5) % 11 === 3 ? 0.42 : 0); }
  // The back wall round the window, its frame, and the light above it.
  plate(b, [[X, Y], [X + 17, Y], [X + 17, TOP], [X, TOP]], arch(WIN.w, WIN.y0), BACK, { k: K.plaster, c: new THREE.Color(0x9f98c8) });
  const f = { ...wood, seed: 9 }; for (const s of [-1, 1]) { const x = WIN.x + s * WIN.w; b.box(Math.min(x, x + s * 0.34), WIN.y0 - 0.1, BACK - 0.5, Math.max(x, x + s * 0.34), WIN.y1, BACK + 0.22, f, 'f'); b.box(Math.min(x - s * 0.1, x + s * 0.5), WIN.y1 - 0.12, BACK - 0.5, Math.max(x - s * 0.1, x + s * 0.5), WIN.y1 + 0.2, BACK + 0.34, f, 'f'); }
  bow(b, WIN.w, 0.36, BACK - 0.5, BACK + 0.22, f); b.box(WIN.x - WIN.w - 0.55, WIN.y0 - 0.26, BACK - 0.5, WIN.x + WIN.w + 0.55, WIN.y0, BACK + 0.75, f, 'f'); b.box(WIN.x - WIN.w, WIN.y1 - 0.1, BACK - 0.3, WIN.x + WIN.w, WIN.y1 + 0.1, BACK + 0.05, f, 'flr');
  bow(b, WIN.w * 0.42, 0.1, BACK - 0.25, BACK - 0.05, f, 14); for (let i = 1; i < 6; i++) { const a = (i / 6) * Math.PI, c = Math.cos(a), s = Math.sin(a); b.stick([WIN.x + c * WIN.w * 0.45, WIN.y1 + s * WIN.w * 0.45, BACK - 0.15], [WIN.x + c * WIN.w, WIN.y1 + s * WIN.w, BACK - 0.15], 0.05, { ...f, k: K.linen }, 4); }
  { const y = WIN.y1 + WIN.w + 0.36; b.box(WIN.x - 0.34, y - 0.62, BACK, WIN.x + 0.34, y + 0.16, BACK + 0.42, f, 'f'); }
  // Shelves for the nights she has saved. Low down the wall stays bare, so that her pile stands clear of it.
  const L0 = X + 0.6, L1 = WIN.x - WIN.w - 0.62, R0 = WIN.x + WIN.w + 0.62, R1 = x1 + 0.2; shelves(b, L0, L1, Y + 4.5, Y + 10.4, R); shelves(b, R0, R1, Y + 4.5, Y + 10.4, R); shelves(b, L0, R1, Y + 10.9, Y + 17.8, R, 1.32); b.box(L0, Y + 10.4, BACK, L1 + 0.3, Y + 10.62, BACK + 1.3, wood, 'f'); b.box(R0 - 0.3, Y + 10.4, BACK, R1, Y + 10.62, BACK + 1.3, wood, 'f'); b.box(L0, Y + 10.72, BACK, R1, Y + 10.95, BACK + 1.25, wood, 'f');
  for (const [xa, xb] of [[L0, L1], [R0, R1]]) { b.box(xa, Y + 4.28, BACK, xb, Y + 4.5, BACK + 1.25, wood, 'f'); b.box(xa, Y, BACK, xb, Y + 0.4, BACK + 0.12, wood, 'fb'); const w = (xb - xa) / 2; for (let i = 0; i < 2; i++) { b.box(xa + i * w + 0.14, Y + 0.6, BACK, xa + (i + 1) * w - 0.14, Y + 2.5, BACK + 0.06, { ...wood, seed: i + xa }, 'f'); b.box(xa + i * w + 0.32, Y + 0.78, BACK + 0.06, xa + (i + 1) * w - 0.32, Y + 2.32, BACK + 0.09, { k: K.plaster, c: P.limeWarm, seed: i }, 'f'); }
    b.box(xa + 0.1, Y + 2.9, BACK, xb - 0.1, Y + 3.1, BACK + 0.12, wood, 'fb'); for (let i = 0; i < 5; i++) b.turned([lerp(xa + 0.4, xb - 0.4, i / 4), Y + 3.0, BACK + 0.12], 'z', [[0.03, 0], [0.03, 0.2], [0.06, 0.24], [0.0001, 0.3]], 7, { ...wood, c: P.limeWarm }); }
  // On her pegs: a brush, a dustpan, a feather duster, and a tape measure.
  { const pegs = (xa: number, xb: number, i: number) => lerp(xa + 0.4, xb - 0.4, i / 4), z = BACK + 0.3, y = Y + 3.0; let x = pegs(L0, L1, 1); b.stick([x, y, z], [x, y - 1.35, z], 0.035, { ...wood, c: P.boardDark }); b.box(x - 0.26, y - 1.62, z - 0.08, x + 0.26, y - 1.35, z + 0.08, { k: K.wicker, c: P.wicker, keep: 0.5 }, '');
    x = pegs(R0, R1, 3); b.stick([x, y, z], [x, y - 0.8, z], 0.03, { ...wood, c: P.boardDark }); for (let i = 0; i < 9; i++) { const a = -1 + i / 4; b.stick([x, y - 0.75, z], [x + a * 0.24, y - 1.42 + 0.10 * a * a, z + 0.05], 0.045, { k: K.linen, c: P.lavender, keep: 0.6 }); } x = pegs(R0, R1, 1); b.line([x - 0.02, y, z], [x + 0.05, y, z], 0.62, 0.028, { k: K.cord, c: P.lamp, keep: 0.6 }, 14); }
  // The two walls with their doors.
  for (const [xa, xb] of [[X, X + 0.6], [x1 + 0.2, x1 + 1]]) { b.box(xa, Y + OPEN, BACK, xb, TOP, FRONT, { ...wood, seed: xa }, 'f'); b.box(xa, Y, BACK, xb, Y + OPEN, BACK + 2.2, { ...wood, seed: xa + 1 }, 'f'); b.box(xa - 0.12, Y + OPEN - 0.06, BACK + 2, xb + 0.12, Y + OPEN + 0.3, FRONT + 0.14, { ...wood, seed: xa + 2 }, 'f'); b.box(xa, Y + OPEN + 1.1, FRONT, xb, Y + OPEN + 1.2, FRONT + 0.06, brass, 'f'); }
  // The airers she hangs small things on, and the rail, all on red cords.
  for (const [xa, xb] of [[x0 + 3.2, x0 + 6], [x0 + 9, x0 + 11.8]]) { const y = Y + 2.5; for (let i = 0; i < 5; i++) b.box(xa, y - 0.1, -1.05 + i * 0.44, xb, y, -0.75 + i * 0.44, { ...wood, c: P.limeWarm, seed: i + xa }, ''); for (const x of [xa + 0.18, xb - 0.3]) b.box(x, y - 0.3, -1.1, x + 0.12, y - 0.1, 1.1, wood, ''); b.box(xa, y - 0.24, 1.0, xb, y, 1.12, { ...wood, seed: xa }, ''); b.box(xa, y - 0.24, -1.2, xb, y, -1.08, wood, '');
    for (const x of [xa + 0.14, xb - 0.14]) for (const z of [-1.14, 1.06]) { b.stick([x, y, z], [x, Y + 9.6, z * 0.2 - 0.6], 0.026, cord, 5); b.turned([x, y - 0.32, z], 'y', [[0.0001, 0], [0.06, 0.04], [0.05, 0.10], [0.0001, 0.12]], 8, brass); }
    // A few things to air: socks no longer than a finger.
    for (let i = 0; i < 3; i++) { const x = xa + 0.7 + i * 0.6, c = [P.lavender, P.linen, P.cord][(i + (xa > 210 ? 1 : 0)) % 3]; b.box(x, y - 0.72, 1.13, x + 0.17, y - 0.26, 1.18, { k: K.linen, c, keep: 0.5 }, ''); b.box(x, y - 0.80, 1.13, x + 0.32, y - 0.64, 1.18, { k: K.linen, c, keep: 0.5 }, ''); b.box(x + 0.05, y - 0.34, 1.12, x + 0.11, y - 0.16, 1.2, { k: K.wood, c: P.boardDark }, ''); } }
  { const y = Y + RAIL - 0.07, a = x0 + 1.3, e = x1 - 1.3; b.rod([a, y, 0], 'x', e - a, 0.075, brass, 10); for (const x of [a, e]) b.turned([x + (x === a ? -0.22 : -0.02), y, 0], 'x', [[0.0001, 0], [0.12, 0.05], [0.15, 0.12], [0.12, 0.19], [0.0001, 0.24]], 10, brass); for (const x of [a + 0.5, WIN.x, e - 0.5]) { b.turned([x, y - 0.12, 0], 'y', [[0.0001, 0], [0.1, 0.03], [0.1, 0.12], [0.0001, 0.14]], 8, brass); b.stick([x, y, -0.09], [x, Y + 10.8, -0.7], 0.028, cord, 5); } }
  // The sill outside: a small balcony at the corner of the house, and the corner post.
  b.panel([X + 17, Y, FRONT], [1, 0, 0], [0, 0, -1], END - X - 17, FRONT - BACK, { k: K.boards, c: P.board, seed: 8 }); b.box(X + 17, Y - 0.4, FRONT, END, Y + 0.02, FRONT + 0.26, { ...wood, seed: 4 }, 'f'); b.panel([X + 17, FOOT, FRONT], [1, 0, 0], [0, 1, 0], END - X - 17, Y - FOOT - 0.4, { k: K.plaster, c: P.lime, seed: 3 });
  for (let i = 0; i < 5; i++) { const x = X + 18.2 + i * 2.5; b.box(x, Y - 1.5, FRONT, x + 0.34, Y - 0.4, FRONT + 0.8, { ...wood, seed: i }, 'f'); b.box(x, Y - 2.1, FRONT, x + 0.34, Y - 1.5, FRONT + 0.4, { ...wood, seed: i }, 'f'); }
  for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) { const x = X + 19.6 + i * 5, y = Y - 6.4 - j * 5.4; { const lit = (i * 2 + j) % 3 !== 1; b.box(x, y, FRONT, x + 2.4, y + 3.2, FRONT + 0.1, lit ? { k: K.lamp, c: P.lamp, glow: 0.75 } : { k: K.hole, c: P.dark }, 'f'); b.box(x + 1.15, y, FRONT + 0.1, x + 1.25, y + 3.2, FRONT + 0.15, wood, 'f'); b.box(x, y + 1.9, FRONT + 0.1, x + 2.4, y + 2.0, FRONT + 0.15, wood, 'f'); } for (const s of [-0.95, 2.45]) { b.box(x + s, y - 0.1, FRONT, x + s + 0.9, y + 3.3, FRONT + 0.22, { ...cool, c: P.lavender, seed: i + s }, 'f'); } b.box(x - 0.1, y - 0.3, FRONT, x + 2.5, y, FRONT + 0.4, wood, 'f'); }
  for (let i = 0; i <= 22; i++) b.turned([X + 17.4 + i * 0.52, Y, BACK + 0.3], 'y', [[0.10, 0], [0.10, 0.1], [0.05, 0.18], [0.10, 0.42], [0.04, 0.72], [0.08, 0.84], [0.08, 0.9]], 7, wood); b.box(X + 17, Y + 0.88, BACK + 0.14, END, Y + 1.05, BACK + 0.46, wood, 'f');
  b.box(END, FOOT, BACK, END + 2, Y + 14, FRONT + 0.1, { ...wood, seed: 12 }, 'f'); for (const y of [Y + 0.6, Y + 5, Y + 13.4]) b.box(END - 0.18, y, BACK, END + 2.18, y + 0.34, FRONT + 0.26, { ...wood, seed: y }, 'f'); b.box(END - 0.3, Y + 14, BACK - 0.2, END + 2.3, Y + 14.5, FRONT + 0.4, wood, 'f');
  // On the ledge before the drawers: what she mends with.
  { const y = Y - 2.1, z = FRONT + 0.2; b.box(X + 5.2, y - 0.16, FRONT, X + 11.8, y, FRONT + 1.5, { ...wood, c: P.limeWarm, seed: 31 }, 'f'); for (const x of [X + 5.6, X + 11.2]) b.box(x, y - 0.8, FRONT, x + 0.2, y - 0.16, FRONT + 1.1, wood, 'f');
    b.turned([X + 6.7, y, z + 0.6], 'y', [[0.42, 0], [0.56, 0.5], [0.6, 0.54], [0.52, 0.56], [0.0001, 0.5]], 16, { k: K.wicker, c: P.wicker, keep: 0.6 }); [[-0.2, 0.62, P.cord], [0.18, 0.60, P.lavender], [0.0, 0.72, P.lamp]].forEach(([dx, h, c], i) => b.turned([X + 6.7 + (dx as number), y + (h as number) - 0.2, z + 0.62 + 0.1 * i], 'y', [[0.0001, -0.2], [0.14, -0.14], [0.2, 0], [0.14, 0.14], [0.0001, 0.2]], 12, { k: K.cord, c: c as THREE.Color, keep: 0.8 }));
    [2, 6, 4].forEach((c, i) => b.box(X + 8.0 + i * 0.03, y + i * 0.24, z + 0.1, X + 9.4 - i * 0.05, y + 0.23 + i * 0.24, z + 1.0, { k: K.silk, c: SILKS[c], seed: 40 + i, keep: 1 }, 'b')); for (const [x, c] of [[10.0, P.lavender], [10.55, P.cord], [11.1, P.lamp]] as const) { b.turned([X + x, y, z + 0.6], 'y', [[0.15, 0], [0.15, 0.06], [0.09, 0.07], [0.09, 0.4], [0.15, 0.41], [0.15, 0.47], [0.0001, 0.47]], 12, wood); b.turned([X + x, y + 0.07, z + 0.6], 'y', [[0.12, 0], [0.13, 0.16], [0.12, 0.33]], 12, { k: K.cord, c, keep: 0.8 }); } }
  still(b.build()).matrixAutoUpdate = false;

  const leaf = casement(WIN.w, WIN.y1 - WIN.y0 - 0.1), left = still(leaf, [WIN.x - WIN.w, WIN.y0, BACK - 0.2]), right = still(leaf, [WIN.x + WIN.w, WIN.y0, BACK - 0.2]); right.scale.x = -1;
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(WIN.w - 0.3, WIN.y1 - WIN.y0 - 0.4).translate(WIN.w / 2, (WIN.y1 - WIN.y0) / 2, 0), new THREE.MeshBasicMaterial({ color: 0xfff4dc, transparent: true, opacity: 0.10, depthWrite: false, side: THREE.DoubleSide, fog: false })); left.add(glass); right.add(glass.clone());
  const blindB = new Bench(); for (let i = 0; i < 9; i++) blindB.box(-0.05, i * 0.52, -4, 0.05, i * 0.52 + 0.5, 2, { k: K.linen, c: P.linen, seed: i, keep: 0.2 }, ''); blindB.box(-0.09, -0.1, -4, 0.09, 0.02, 2.05, brass, ''); blindB.stick([0, -0.1, 1.9], [0, -0.55, 1.9], 0.03, cord); const blind = still(blindB.build(), [X + 0.3, Y, 0]);
  const shutB = new Bench(); shutB.box(-0.06, 0, 0, 0.06, OPEN - 0.1, 2.0, { ...wood, seed: 21 }, ''); for (let i = 0; i < 9; i++) shutB.box(-0.09, 0.35 + i * 0.44, 0.18, 0.09, 0.42 + i * 0.44, 1.82, { ...cool, seed: i }, ''); const sg = shutB.build(), sa = still(sg, [x1 + 0.6, Y, FRONT - 2.05]), sb = still(sg, [x1 + 0.6, Y, FRONT - 4.1]); 
  const view = outside(), sun = sunbeams(); group.add(view.o, sun.patch, sun.beam);
  return { group, set(o) {
    left.rotation.y = 1.95 * o.window; right.rotation.y = -1.95 * o.window; blind.position.y = Y + (OPEN + 0.2) * (1 - o.blind); blind.visible = o.blind > 0.01;
    // The shutters go up into the wall.
    sa.position.y = sb.position.y = Y + (OPEN - 0.12) * o.out;
    view.u.uA.value = o.first; view.u.uB.value = o.last; sun.u.uDay.value = o.day;
  } };
}
