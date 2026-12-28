/** Everything that must be read at a glance: roads, squares, stop tiles, numbered lanterns and the arrows round the hero. Drawn clean, so that no shadow or coloured light ever dirties it. */
import * as THREE from 'three';
import { Lights } from '../map-kit';
import { C, NOISE, TAIL, V, sheet, type Ground } from './space';
import type { Cell, Dir, Node } from './web';

/** The colours of roads, squares, tiles and lanterns, as shader colours. Three in a row are: shut, open, lit. */
export interface RoadPaint {
  /** the line round everything */ ink: string; /** the band of an open road */ band: string; /** the squares */ step: [string, string, string];
  /** a stop's tile: its rim, its face, and the knob of a clear square */ rim: [string, string, string]; face: [string, string, string]; knob: [string, string, string]; /** the ink at the foot of a lit tile */ warm: string;
  /** the lantern: its paper while shut and open, and lit from the edge to the heart */ paper: [string, string]; glow: [string, string]; /** its sign while shut */ sign: string; /** hoops and cap */ brass: [string, string]; cap: string; shine: string; /** the roof of a house */ roof: [string, string, string]; /** an Old Flame that is missing, on a shut and on an open lantern, and one he has */ drop: [string, string, string];
  /** the ring round a stop that waits for him */ ring: string; /** flames and halos of lit lanterns */ flame: number; halo: number; /** the arrows */ arrow: number; arrowInk: number;
}
export const PAINT: RoadPaint = {
  ink: 'vec3(0.016, 0.022, 0.075)', band: 'vec3(1.18, 0.92, 0.62)', step: ['vec3(0.19, 0.24, 0.52)', 'vec3(1.40, 1.16, 0.88)', 'vec3(1.45, 0.66, 0.14)'],
  rim: ['vec3(0.11, 0.15, 0.38)', 'vec3(0.62, 0.70, 1.12)', 'vec3(1.30, 0.50, 0.08)'], face: ['vec3(0.25, 0.32, 0.64)', 'vec3(0.80, 0.90, 1.42)', 'vec3(1.52, 1.18, 0.68)'], knob: ['vec3(0.11, 0.15, 0.38)', 'vec3(0.95, 0.52, 0.14)', 'vec3(1.25, 0.46, 0.07)'], warm: 'vec3(0.16, 0.05, 0.05)',
  paper: ['vec3(0.20, 0.26, 0.56)', 'vec3(0.66, 0.76, 1.26)'], glow: ['vec3(1.45, 0.62, 0.12)', 'vec3(1.62, 1.22, 0.56)'], sign: 'vec3(0.80, 0.88, 1.30)', brass: ['vec3(0.30, 0.28, 0.42)', 'vec3(0.95, 0.46, 0.12)'], cap: 'vec3(0.92, 0.46, 0.13)', shine: 'vec3(0.9, 0.7, 0.4)', roof: ['vec3(0.17, 0.14, 0.40)', 'vec3(0.46, 0.22, 0.66)', 'vec3(0.62, 0.16, 0.42)'], drop: ['vec3(0.13, 0.17, 0.36)', 'vec3(0.42, 0.48, 0.78)', 'vec3(0.16, 1.55, 1.25)'],
  ring: 'vec3(0.62, 0.68, 1.15)', flame: 0xff9a3c, halo: 0xff9a40, arrow: 0xff5a3a, arrowInk: 0x171c40,
};
/** Draws a sign for a place without a number: white, about 200 across, round the middle. */
export type Emblem = (g: CanvasRenderingContext2D) => void;

const SPOT = { y: 0.36, tilt: -0.62 }, SIDE = (n: Node) => n.sign ?? [0, 0.68];
/** Where a lantern swings to when he stands at its stop. */
const swing = (g: Ground, i: string) => `vec3(0.62, 0.0, 0.16) * vec3(${g.web.nodes.flatMap((n, k) => (n.left ? [`${i} == ${k}`] : [])).join(' || ') || 'false'} ? -1.0 : 1.0, 1.0, 1.0)`;
/** Stops that are hidden until they can be reached grow out of nothing. Shader text; empty for a board without any. */
const grows = (g: Ground) => { const at = g.web.nodes.flatMap((n, k) => (n.hidden ? [`i == ${k + g.SLOT.st}`] : [])); return at.length ? `if (aI.x > 0.5) { int i = int(aI.y + 0.5); if (${at.join(' || ')}) d *= smoothstep(0.0, 1.0, v); }` : ''; };
/** A road as a smooth line of points with rounded corners. `len` is its length in squares. */
export interface Line { pts: THREE.Vector3[]; at: number[]; len: number }
const smooth = (g: Ground, p: Cell[]): Line => {
  const q = p.map(a => V(g.X(a[0]), 0, g.Z(a[1]))), o = [q[0]], R = 0.3; for (let i = 1; i < q.length - 1; i++) { const a = q[i].clone().lerp(q[i - 1], R), b = q[i].clone().lerp(q[i + 1], R); if (a.distanceTo(b) > R * 1.9) { o.push(q[i]); continue; } for (let k = 0; k <= 6; k++) { const t = k / 6; o.push(a.clone().multiplyScalar((1 - t) ** 2).addScaledVector(q[i], 2 * t * (1 - t)).addScaledVector(b, t * t)); } } o.push(q[q.length - 1]);
  const at = [0]; for (let i = 1; i < o.length; i++) at.push(at[i - 1] + o[i].distanceTo(o[i - 1])); o.forEach(v => { v.y = g.base(g.row(v.z)); }); return { pts: o, at, len: at[at.length - 1] };
};
export const roadLines = (g: Ground) => g.web.roads.map(r => smooth(g, g.web.cells(r)));
/** The point `s` along a road, and the way it runs there. */
export function along(l: Line, s: number, p: THREE.Vector3, h: THREE.Vector3) { let i = 1; while (i < l.at.length - 1 && l.at[i] < s) i++; const a = l.pts[i - 1], b = l.pts[i], t = Math.max(0, Math.min(1, (s - l.at[i - 1]) / (l.at[i] - l.at[i - 1]))); p.lerpVectors(a, b, t); h.subVectors(b, a).normalize(); }
const place = (g: Ground, l: Line, c: Cell) => { let best = 9, s = 0; const p = V(0, 0, 0), h = V(0, 0, 0); for (let k = 0; k <= l.len; k += 0.05) { along(l, k, p, h); const d = Math.hypot(p.x - g.X(c[0]), p.z - g.Z(c[1])); if (d < best) { best = d; s = k; } } return s; };

const JOIN = /* glsl */ `float joined(float v, float s){ float a = min(abs(v), 1.0) * 1.02; return v >= 0.0 ? a - s : a - 1.0 + s; } float walkedTo(float v, float s){ float a = (abs(v) - 1.0) * 1.02; return v >= 0.0 ? a - s : a - 1.0 + s; }`;

function bands(sp: Ground, lines: Line[], P: RoadPaint) {
  const { SLOT, B, web } = sp;
  const p: number[] = [], k: number[] = [], ix: number[] = [], W = 0.2; let n = 0;
  lines.forEach((l, i) => { if (web.roads[i].bare) return; const N = Math.ceil(l.len / 0.09), a = V(0, 0, 0), h = V(0, 0, 0); for (let j = 0; j <= N; j++) { const s = (j / N) * l.len; along(l, s, a, h); for (const e of [-1, 1]) { p.push(a.x - h.z * W * e, a.y + 0.035, a.z + h.x * W * e); k.push(e, s / l.len, SLOT.road + i, s); } if (j) ix.push(n + j * 2 - 2, n + j * 2 - 1, n + j * 2, n + j * 2 - 1, n + j * 2 + 1, n + j * 2); } n += (N + 1) * 2; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(k, 4)); g.setIndex(ix);
  const m = new THREE.ShaderMaterial({ uniforms: B, side: THREE.DoubleSide, transparent: true, vertexShader: `attribute vec4 aK; varying vec4 vK; uniform float uS[${sp.size}]; varying float vV; varying vec3 vP; void main(){ vK = aK; vP = position; vV = uS[int(aK.z + 0.5)]; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec4 vK; varying float vV; varying vec3 vP; uniform float uDay; ${JOIN} ${NOISE} void main(){ if (joined(vV, vK.y) < 0.0) discard; float u = abs(vK.x), px = fwidth(vK.x), ink = max(0.36, 2.2 * px), a = smoothstep(1.0, 1.0 - 1.4 * px, u);
      vec3 c = ${P.band} * (0.92 + 0.12 * vn(vP.xz * 9.0)) * (1.0 - 0.16 * smoothstep(1.0 - ink - 0.25, 1.0 - ink, u)); c = mix(c, ${P.ink}, smoothstep(1.0 - ink - px * 0.7, 1.0 - ink + px * 0.7, u)); gl_FragColor = vec4(c, a); ${TAIL} }` });
  const o = new THREE.Mesh(g, m); o.renderOrder = 2; return o;
}

/** Collects the parts of squares, tiles and lanterns. kind: 0 step square, 1 stop tile, 2 lantern. part: see the shader. */
class Signs {
  p: number[] = []; n: number[] = []; c: number[] = []; i: number[] = []; l: number[] = [];
  add(g0: THREE.BufferGeometry, m: THREE.Matrix4 | null, centre: THREE.Vector3, kind: number, slot: number, part: number, k: number, hull = 0) {
    const g = g0.index ? g0.toNonIndexed() : g0; if (!g.attributes.normal) g.computeVertexNormals(); const P = g.attributes.position, N = g.attributes.normal, v = V(0, 0, 0), q = V(0, 0, 0), nm = new THREE.Matrix3(); if (m) nm.getNormalMatrix(m);
    for (let t = 0; t < P.count; t += 3) for (const j of hull ? [t, t + 2, t + 1] : [t, t + 1, t + 2]) { v.fromBufferAttribute(P, j); q.fromBufferAttribute(N, j); this.l.push(v.x, v.y, v.z); if (hull) v.addScaledVector(q, hull); if (m) { v.applyMatrix4(m); q.applyMatrix3(nm).normalize(); } this.p.push(v.x, v.y, v.z); this.n.push(q.x, q.y, q.z); this.c.push(centre.x, centre.y, centre.z); this.i.push(kind, slot, part, k); }
  }
  build() { const g = new THREE.BufferGeometry(), f = (k: string, a: number[], n: number) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); f('position', this.p, 3); f('normal', this.n, 3); f('aC', this.c, 3); f('aI', this.i, 4); f('aL', this.l, 3); return g; }
}
const slab = (w: number, h: number, r: number, bevel = 0) => { const s = new THREE.Shape(), a = w / 2 - bevel; s.moveTo(-a + r, -a); s.lineTo(a - r, -a); s.quadraticCurveTo(a, -a, a, -a + r); s.lineTo(a, a - r); s.quadraticCurveTo(a, a, a - r, a); s.lineTo(-a + r, a); s.quadraticCurveTo(-a, a, -a, a - r); s.lineTo(-a, -a + r); s.quadraticCurveTo(-a, -a, -a + r, -a); const g = new THREE.ExtrudeGeometry(s, { depth: h - bevel, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments: 3 }); g.rotateX(-Math.PI / 2); return g; };
const lathe = (p: [number, number][], n: number) => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(q[0], q[1])), n);

/** Stops whose lantern carries a sign: numbers first, then the others, houses last. */
const signed = (g: Ground) => { const all = g.web.nodes.filter(n => n.kind !== 'square' && n.kind !== 'start'), rank = (n: Node) => (n.kind === 'house' ? 2 : /^\d+$/.test(n.id) ? 0 : 1); return all.sort((a, b) => rank(a) - rank(b) || (rank(a) ? 0 : +a.id - +b.id)); };
/** Numbers in the game's own hand, and small signs for the places without one. White on black, four in a row. */
function atlas(all: Node[], emblems: Record<string, Emblem>) {
  const c = document.createElement('canvas'), S = 256, rows = Math.ceil(all.length / 4); c.width = S * 4; c.height = S * rows; const g = c.getContext('2d')!, t = sheet(new THREE.CanvasTexture(c)); t.anisotropy = 4;
  const draw = () => { g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); all.forEach(({ id }, i) => { g.save(); g.translate((i % 4) * S + S / 2, Math.floor(i / 4) * S + S / 2); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round';
    if (emblems[id]) emblems[id](g); else { g.font = `${id.length > 1 ? 160 : 212}px Kavoon, "Chalkboard SE", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const m = g.measureText(id); g.fillText(id, (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); }
    g.restore(); }); t.needsUpdate = true; };
  draw(); void document.fonts?.load('40px Kavoon').then(draw).catch(() => {}); return { map: t, rows };
}

function signs(sp: Ground, lines: Line[], P: RoadPaint, emblems: Record<string, Emblem>, glow: Lights) {
  const { web, SLOT, B, X, Z, base, st } = sp, { nodes: NODES, roads: ROADS } = web, SIGNS = signed(sp), sheet = atlas(SIGNS, emblems), HOUSE = 64;
  const s = new Signs(), q = new THREE.Matrix4();
  // step squares
  ROADS.forEach((r, i) => { if (r.bare) return; for (const c of r.via) { const o = V(X(c[0]), base(c[1]), Z(c[1])), k = place(sp, lines[i], c) / lines[i].len, put = (g: THREE.BufferGeometry, y: number, part: number) => s.add(g, q.makeTranslation(o.x, o.y + y, o.z), o, 0, SLOT.road + i, part, k); put(slab(0.41, 0.075, 0.09), 0.012, 0); put(slab(0.30, 0.035, 0.06), 0.07, 1); } });
  // stop tiles
  for (const n of NODES) { const o = V(X(n.x), base(n.y), Z(n.y)), k = n.kind === 'square' ? 0.70 : 0.88, put = (g: THREE.BufferGeometry, y: number, part: number, z = 0) => s.add(g, q.makeTranslation(o.x, o.y + y, o.z + z), o, 1, st(n.id), part, 0); const cut = (w: number, h: number, r: number) => (n.kind === 'house' ? new THREE.CylinderGeometry(w * 0.53, w * 0.53, h, 30).translate(0, h / 2, 0) : slab(w, h, r)); put(cut(k, 0.13, 0.13), -0.01, 0); put(cut(k - 0.09, 0.05, 0.1), 0.10, 1); put(cut(k - 0.24, 0.03, 0.08), 0.135, 2); if (n.kind === 'square') put(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 18), 0.172, 3); }
  // lanterns
  const body = (): [number, number][] => [[0.15, -0.25], [0.255, -0.17], [0.305, -0.06], [0.305, 0.06], [0.255, 0.17], [0.15, 0.25]], drop = (): [number, number][] => [[0.001, -0.085], [0.05, -0.07], [0.068, -0.03], [0.05, 0.02], [0.02, 0.07], [0.001, 0.115]], INK = 0.03;
  for (const n of NODES) {
    const cell = SIGNS.indexOf(n); if (cell < 0) continue; const house = n.kind === 'house', id = cell + (house ? HOUSE : 0), size = house ? 0.92 : 1, [dx, dz] = SIDE(n), o = V(X(n.x) + dx, base(n.y) + 0.02, Z(n.y) + dz), M = new THREE.Matrix4().makeRotationX(SPOT.tilt).premultiply(q.makeScale(size, size, size)).premultiply(q.makeTranslation(o.x, o.y + SPOT.y * size + 0.02, o.z));
    const put = (g: () => THREE.BufferGeometry, part: number, k = id, line = INK) => { s.add(g(), M, o, 2, st(n.id), part, k); s.add(g(), M, o, 2, st(n.id), part === 3 ? 8 : part === 4 ? 9 : 7, k, line); };
    if (house) {
      // a small lit house, not a lantern: square walls, a pointed plum roof, and a chimney for its flame
      const both = (g: () => THREE.BufferGeometry, fat: () => THREE.BufferGeometry, part: number) => { s.add(g(), M, o, 2, st(n.id), part, id); s.add(fat(), M, o, 2, st(n.id), 7, id, 0.0001); }, brick = (w: number, h: number, d: number, x: number, y: number) => () => new THREE.BoxGeometry(w, h, d).translate(x, y, 0);
      const roof = (e: number) => () => { const q = new THREE.Shape([new THREE.Vector2(-0.37 - e * 1.9, 0.15 - e), new THREE.Vector2(0.37 + e * 1.9, 0.15 - e), new THREE.Vector2(0, 0.52 + e * 1.4)]); return new THREE.ExtrudeGeometry(q, { depth: 0.42 + e * 2, bevelEnabled: false }).translate(0, 0, -0.21 - e); };
      both(brick(0.52, 0.46, 0.34, 0, -0.06), brick(0.52 + INK * 2, 0.46 + INK * 2, 0.34 + INK * 2, 0, -0.06), 1); both(roof(0), roof(INK), 5); both(brick(0.11, 0.26, 0.11, 0.19, 0.42), brick(0.11 + INK * 2, 0.26 + INK * 2, 0.11 + INK * 2, 0.19, 0.42), 2); both(brick(0.60, 0.06, 0.40, 0, -0.31), brick(0.60 + INK * 2, 0.06 + INK * 2, 0.40 + INK * 2, 0, -0.31), 2);
      glow.flame(V(0.19, 0.56, 0).applyMatrix4(M), 0.13, P.flame, SLOT.lit + NODES.indexOf(n)); glow.halo(V(0, 0.05, -0.36).applyMatrix4(M), 1.0, P.halo, 0.6, SLOT.lit + NODES.indexOf(n)); continue;
    }
    put(() => lathe(body(), 18), 1); for (const y of [0.255, -0.305]) put(() => lathe([[0, 0], [0.165, 0], [0.175, 0.025], [0.165, 0.055], [0, 0.055]], 10).translate(0, y, 0), 2);
    put(() => lathe([[0.335, 0.215], [0.325, 0.245], [0.2, 0.30], [0.10, 0.40], [0.045, 0.52], [0.001, 0.60]], 14), 3);
    for (let k = 0; k < 3; k++) put(() => lathe(drop(), 7).translate((k - 1) * 0.185, k === 1 ? -0.47 : -0.435, 0.02), 4, k, 0.026);
    const top = V(0, 0.33, 0).applyMatrix4(M); glow.flame(top, 0.19 * size, P.flame, SLOT.lit + NODES.indexOf(n)); glow.halo(V(0, 0.05, -0.36).applyMatrix4(M), 1.05 * size, P.halo, 0.6, SLOT.lit + NODES.indexOf(n));
  }
  const m = new THREE.ShaderMaterial({ uniforms: { ...B, uAtlas: { value: sheet.map } },
    vertexShader: /* glsl */ `attribute vec3 aC, aL; attribute vec4 aI; varying vec3 vN, vL, vW; varying float vV; flat varying vec4 vI; uniform float uS[${sp.size}], uTime, uSign, uAside[${NODES.length}]; ${JOIN}
      void main(){ vI = aI; vN = normal; vL = aL; float v = uS[int(aI.y + 0.5)]; vec3 p = position, d = p - aC; float s = 1.0;
        if (aI.x < 0.5) { float j = clamp(joined(v, aI.w) * 7.0, 0.0, 1.0); s = mix(0.72, 1.0, j) + 0.35 * sin(j * 3.1416) * j; d.xz *= s; vV = j + clamp(walkedTo(v, aI.w) * 7.0, 0.0, 1.0); }
        else if (aI.x < 1.5) { vV = v; d *= 0.90 + 0.10 * min(v, 1.0); }
        else { float side = uAside[int(aI.y + 0.5)]; vV = v; float u = uSign; if (aI.z > 2.5 && aI.z < 3.5 || aI.z > 7.5 && aI.z < 8.5) { float off = clamp(v, 0.0, 1.0); vec3 up = vec3(0.0, 0.814, -0.581), c = vec3(0.0, 0.60, -0.15); d = c + (d - c) * (1.0 - off * off) + up * off * 0.55; } d = d * u * (0.92 + 0.08 * min(v, 1.0)) * (1.0 - 0.12 * side) + ${swing(sp, 'int(aI.y + 0.5)')} * side; }
        ${grows(sp)}
        vW = aC + d; vec4 e = viewMatrix * vec4(vW, 1.0); gl_Position = projectionMatrix * e;
        // a number is never hidden: it is weighed as if it hung a little nearer than it does
        if (aI.x > 1.5) { vec4 q = projectionMatrix * (e + vec4(0.0, 0.0, 1.3, 0.0)); gl_Position.z = q.z / q.w * gl_Position.w; } }`,
    fragmentShader: /* glsl */ `varying vec3 vN, vL, vW; varying float vV; flat varying vec4 vI; uniform sampler2D uAtlas; uniform float uTime, uDay, uRelic[${NODES.length}]; ${NOISE}
      const vec3 INK = ${P.ink};
      void main(){ vec3 n = normalize(vN), c; float up = smoothstep(0.55, 0.95, n.y), l = 0.70 + 0.34 * max(0.0, dot(n, normalize(vec3(-0.45, 0.75, 0.5)))), v = vV, open = clamp(v, 0.0, 1.0), won = clamp(v - 1.0, 0.0, 1.0), g = 0.94 + 0.10 * vn(vW.xz * 13.0);
        if (vI.x < 0.5) { if (vI.z < 0.5) c = INK; else { c = mix(${P.step[0]}, ${P.step[1]}, open); c = mix(c, ${P.step[2]}, won); c *= mix(0.55, 1.0, up) * g; } }
        else if (vI.x < 1.5) { if (vI.z < 0.5) c = mix(INK, ${P.warm}, won * 0.6 * (1.0 - up)); else if (vI.z < 1.5) c = mix(mix(${P.rim[0]}, ${P.rim[1]}, open), ${P.rim[2]}, won) * mix(0.55, 1.0, up); else if (vI.z < 2.5) { c = mix(mix(${P.face[0]}, ${P.face[1]}, open), ${P.face[2]}, won) * mix(0.6, 1.0, up) * g; } else c = mix(mix(${P.knob[0]}, ${P.knob[1]}, open), ${P.knob[2]}, won) * mix(0.6, 1.0, up); }
        else { float part = vI.z; if (part > 6.5) c = INK;
          else if (part < 1.5) { float y = vL.y / 0.25; c = mix(mix(${P.paper[0]}, ${P.paper[1]}, open), mix(${P.glow[0]}, ${P.glow[1]}, smoothstep(-1.0, 0.3, -abs(y + 0.15))), won) * mix(l, 1.0, won * 0.6); c *= 1.0 - 0.13 * smoothstep(0.10, 0.0, abs(fract(vL.y * 11.0) - 0.5)) ;
            if (vL.z > 0.0) { float house = step(${HOUSE}.0 - 0.5, vI.w); vec2 a = (house > 0.5 ? vec2(vL.x, vL.y + 0.075) / 0.40 : vec2(vL.x, vL.y) / 0.54) + 0.5; if (a.x > 0.0 && a.x < 1.0 && a.y > 0.0 && a.y < 1.0) { float cell = vI.w - house * ${HOUSE}.0; vec2 id = vec2(mod(cell, 4.0), floor(cell / 4.0 + 0.01)), uv = vec2((id.x + a.x) / 4.0, 1.0 - (id.y + 1.0 - a.y) / ${sheet.rows}.0); float k = texture2D(uAtlas, uv).r; k = smoothstep(0.35, 0.65, k); c = mix(c, mix(${P.sign}, INK, open), k); } } }
          else if (part < 2.5) c = mix(${P.brass[0]}, ${P.brass[1]}, 0.35 + 0.65 * open) * l; else if (part < 3.5) c = ${P.cap} * (0.45 + 0.75 * max(0.0, dot(n, normalize(vec3(-0.5, 0.6, 0.6))))) + ${P.shine} * pow(max(0.0, dot(n, normalize(vec3(-0.45, 0.75, 0.55)))), 18.0);
          else if (part > 4.5) c = mix(mix(${P.roof[0]}, ${P.roof[1]}, open), ${P.roof[2]}, won) * (0.80 + 0.35 * step(0.5, fract(vL.y * 7.0)) * 0.5) * mix(l, 1.0, 0.5);
          else { float have = step(vI.w + 0.5, uRelic[int(vI.y + 0.5)]); c = mix(mix(${P.drop[0]}, ${P.drop[1]}, open), ${P.drop[2]}, have) * mix(l, 1.0, have); } }
        gl_FragColor = vec4(c, 1.0); ${TAIL} }` });
  const o = new THREE.Mesh(s.build(), m); o.frustumCulled = false; o.renderOrder = 3; return o;
}

/** A soft ring round each stop that waits for him. */
function rings(sp: Ground, P: RoadPaint) {
  const { web, B, X, Z, base, st } = sp;
  const p: number[] = [], k: number[] = []; for (const n of web.nodes) if (n.kind !== 'square' && n.kind !== 'start') for (const [x, z] of [[-1, -1], [-1, 1], [1, 1], [-1, -1], [1, 1], [1, -1]]) { p.push(X(n.x) + x * 1.1, base(n.y) + 0.03, Z(n.y) + z * 1.1); k.push(x, z, st(n.id), n.kind === 'house' ? 0.40 : 0.12); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(k, 4));
  const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: B, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `attribute vec4 aK; varying vec2 vU; varying float vV, vR; uniform float uS[${sp.size}]; void main(){ vU = aK.xy * 1.1; vR = aK.w; float v = uS[int(aK.z + 0.5)]; vV = smoothstep(0.6, 1.0, v) * smoothstep(1.4, 1.0, v); gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec2 vU; varying float vV, vR; uniform float uTime; void main(){ if (vV < 0.01) discard; vec2 q = abs(vU) - 0.44 + vR; float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - vR, t = fract(uTime / 2.4), a = 0.55 * smoothstep(0.05, 0.0, abs(d - 0.02 - 0.5 * t)) * (1.0 - t) + 0.42 * exp(-max(d, 0.0) * 9.0); gl_FragColor = vec4(${P.ring} * a * vV, 1.0); ${TAIL} }` })); o.renderOrder = 2; return o;
}

/** Coral arrows, one for every way that works now. */
export class Arrows {
  group = new THREE.Group(); private at: Record<Dir, THREE.Mesh>; private near: Record<Dir, number> = { up: 0, right: 0, down: 0, left: 0 }; private o = V(0, 0, 0);
  constructor(P: RoadPaint) {
    const s = new THREE.Shape([new THREE.Vector2(0.23, 0), new THREE.Vector2(-0.13, 0.2), new THREE.Vector2(-0.05, 0), new THREE.Vector2(-0.13, -0.2)]), big = new THREE.Shape([new THREE.Vector2(0.315, 0), new THREE.Vector2(-0.20, 0.285), new THREE.Vector2(-0.10, 0), new THREE.Vector2(-0.20, -0.285)]), a = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, 0.05, 0), b = new THREE.ExtrudeGeometry(big, { depth: 0.05, bevelEnabled: false }).rotateX(-Math.PI / 2);
    const coral = new THREE.MeshBasicMaterial({ color: C(P.arrow).multiplyScalar(1.5) }), ink = new THREE.MeshBasicMaterial({ color: P.arrowInk }), turnOf: Record<Dir, number> = { right: 0, up: Math.PI / 2, left: Math.PI, down: -Math.PI / 2 };
    this.at = Object.fromEntries((Object.keys(turnOf) as Dir[]).map(d => { const o = new THREE.Mesh(b, ink), i = new THREE.Mesh(a, coral); o.add(i); o.rotation.y = turnOf[d]; o.renderOrder = i.renderOrder = 6; o.visible = false; this.group.add(o); return [d, o]; })) as unknown as Record<Dir, THREE.Mesh>;
  }
  update(x: number, y: number, z: number, dirs: Dir[], time: number, dt: number, size: number) {
    for (const d of Object.keys(this.at) as Dir[]) { const on = dirs.includes(d), k = (this.near[d] += ((on ? 1 : 0) - this.near[d]) * (1 - Math.exp(-(on ? 9 : 22) * dt))), o = this.at[d]; o.visible = k > 0.03; if (!o.visible) continue; const r = 0.80 + 0.05 * Math.sin(time * 4.2); this.o.set(d === 'right' ? r : d === 'left' ? -r : 0, 0, d === 'up' ? /* past his head */ -r - 0.55 : d === 'down' ? r * 1.0 : 0); o.position.set(x + this.o.x, y + 0.2 + this.o.z * -0.055, z + this.o.z); o.scale.setScalar(size * k); }
  }
}

/** Roads, tiles and lanterns, with lights that swing aside together with their lanterns. */
export function buildRoads(sp: Ground, lines: Line[], P: RoadPaint, emblems: Record<string, Emblem>, group: THREE.Group) {
  const glow = new Lights(), own = new THREE.Group(); group.add(bands(sp, lines, P), rings(sp, P), signs(sp, lines, P, emblems, glow), own); glow.build(own, sp.B);
  own.traverse(o => { const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if (m) m.vertexShader = m.vertexShader.replace('void main(){', `uniform float uAside[${sp.web.nodes.length}]; void main(){`).replace('vec4(aP.xyz, 1.0)', `vec4(aP.xyz + ${swing(sp, `int(aC.w - ${sp.SLOT.lit}.0 + 0.5)`)} * uAside[int(aC.w - ${sp.SLOT.lit}.0 + 0.5)], 1.0)`).replace('mv.z += 0.05; gl_Position = vL < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mv;', 'mv.z += 0.05; gl_Position = vL < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mv; if (vL > 0.01) { vec4 q = projectionMatrix * (mv + vec4(0.0, 0.0, 1.4, 0.0)); gl_Position.z = q.z / q.w * gl_Position.w; }'); });
}
