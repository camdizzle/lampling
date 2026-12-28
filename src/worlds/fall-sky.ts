/** Behind the Falling Wood: a deep blue dusk with a great honey moon, far trees as sheets of blue paper, mist, and thousands of falling leaves. */
import * as THREE from 'three';
import { LIFE_GLSL, U, rng } from '../art';
import { HAZE, h1, lerp } from '../scenery-kit';
import { NOISE, TAIL, leafGeometry } from './fall-kit';

const uni = () => ({ uTime: U.uTime, uDawn: U.uDawn, uLife: U.uLife, uHor: HAZE });
const fixed = (g: THREE.BufferGeometry, m: THREE.Material, order: number) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = order; return o; };
const card = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
const inst = (g: THREE.InstancedBufferGeometry, k: string, a: number[], n: number) => { g.instanceCount = a.length / n; g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(a), n)); };
/** Where the moon stands: to the side, and over the horizon. */
const MOON = `vec2 moonAt(){ return vec2(0.150 - cameraPosition.x * 0.0008, 0.078); }
vec3 moonFace(vec2 mp, float ml, float dawn){ float sea = smoothstep(0.42, 0.66, fbm(mp * 34.0 + 4.0)); return mix(mix(vec3(1.75, 1.20, 0.50), vec3(1.15, 0.64, 0.22), sea * 0.75) * mix(1.0, 0.86, smoothstep(0.050, 0.066, ml)), vec3(1.05, 0.76, 0.40), dawn); }`;

/** Where a flower is awake, what lies far behind it warms too: life is read where the line of sight crosses his path. Not at dawn, which has colours of its own. */
const FAR_LIFE = `${LIFE_GLSL} float farLife(vec3 w){ return smoothstep(0.05, 0.9, lifeAt(mix(cameraPosition, w, cameraPosition.z / (cameraPosition.z - w.z)).xy)) * (1.0 - uDawn); }`;

export function sky() {
  return fixed(new THREE.SphereGeometry(1, 32, 24), new THREE.ShaderMaterial({
    uniforms: uni(), depthWrite: false, side: THREE.BackSide, fog: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; gl_Position.z *= 0.999999; }',
    fragmentShader: /* glsl */ `varying vec3 vD; uniform float uTime, uDawn; uniform vec3 uHor; ${NOISE} ${MOON}
      void main(){ vec3 d = normalize(vD); float fl = max(0.05, length(d.xz)), az = atan(d.x, -d.z), e = d.y / fl; vec2 mp = vec2(az, e) - moonAt(); float ml = length(mp);
        vec3 dusk = mix(uHor * 1.05, vec3(0.055, 0.17, 0.44), smoothstep(-0.02, 0.10, e)); dusk = mix(dusk, vec3(0.018, 0.062, 0.215), smoothstep(0.06, 0.24, e)); dusk = mix(dusk, vec3(0.006, 0.020, 0.095), smoothstep(0.2, 0.6, e));
        vec3 dawn = mix(uHor * 1.02, vec3(0.88, 0.50, 0.26), smoothstep(-0.02, 0.09, e)); dawn = mix(dawn, vec3(0.42, 0.42, 0.52), smoothstep(0.05, 0.22, e)); dawn = mix(dawn, vec3(0.13, 0.27, 0.50), smoothstep(0.18, 0.6, e));
        vec3 col = mix(dusk, dawn, uDawn); float night = 1.0 - uDawn;
        for (int k = 0; k < 2; k++) { vec2 g = vec2(az, e) * (k == 0 ? 46.0 : 92.0), i = floor(g), f = fract(g) - 0.5; float h = h21(i + float(k) * 17.0); vec2 o = vec2(h21(i + 3.0), h21(i + 9.0)) - 0.5;
          col += smoothstep(k == 0 ? 0.08 : 0.10, 0.0, length(f - o * 0.8)) * step(0.74, h) * night * smoothstep(0.03, 0.2, e) * (0.55 + 0.45 * sin(uTime * (1.0 + h * 2.0) + h * 90.0)) * (k == 0 ? 1.2 : 0.55) * vec3(0.75, 0.88, 1.0); }
        // long torn banks of cloud, lit by the moon from behind
        vec2 q = vec2(az * 4.2 - uTime * 0.003, e * 19.0); q += 0.6 * vec2(vn(q * 1.7), vn(q * 1.3 + 8.0)); float n = fbm(q), cov = smoothstep(0.50, 0.70, n) * smoothstep(-0.02, 0.05, e) * (1.0 - 0.7 * smoothstep(0.16, 0.4, e));
        vec3 cl = mix(mix(vec3(0.035, 0.095, 0.27), vec3(0.80, 0.56, 0.32), exp(-ml * 7.5) * smoothstep(0.80, 0.52, n)), mix(vec3(0.80, 0.44, 0.34), vec3(1.05, 0.72, 0.42), smoothstep(0.8, 0.5, n)), uDawn);
        // the moon, big and near, with a cut paper edge
        float disc = smoothstep(0.0668, 0.0655, ml);
        vec3 face = moonFace(mp, ml, uDawn) * mix(0.60, 1.0, uDawn);
        col += mix(vec3(0.20, 0.25, 0.36), vec3(0.62, 0.34, 0.13), uDawn) * exp(-ml * 9.0) * 0.85 + mix(vec3(0.62, 0.38, 0.14), vec3(0.45, 0.24, 0.08), uDawn) * exp(-ml * 17.0);
        col = mix(col, face, disc); col = mix(col, cl, cov * mix(0.82, 0.30, disc)); gl_FragColor = vec4(mix(uHor, col, smoothstep(-0.05, 0.02, e)), 1.0); ${TAIL} }`,
  }), 100);
}

/** Flat shapes for the paper trees: x, y, z, and shade from 0 (body) to 1 (the lit cut edge). */
class Paper {
  private m = new Map<number, { p: number[]; s: number[] }>(); private o = { p: [] as number[], s: [] as number[] };
  /** What follows belongs to the stretch round x. */
  near(x: number) { const k = Math.floor(x / 60); let v = this.m.get(k); if (!v) this.m.set(k, (v = { p: [], s: [] })); this.o = v; }
  build(m: THREE.Material) { return [...this.m.values()].map(v => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v.p, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(v.s, 2)); const o = new THREE.Mesh(g, m); o.renderOrder = 40; return o; }); }
  tri(a: number[], b: number[], c: number[], z: number, s: number, l: number) { for (const q of [a, b, c]) { this.o.p.push(q[0], q[1], z); this.o.s.push(s, l); } }
  /** Each sheet is laid twice, the lower one a little up and towards the moon, which gives it a lit edge. */
  both(l: number, z: number, e: number, f: (dx: number, dy: number, z: number, s: number) => void) { f(e * 0.75, e, z - 0.05, 1); f(0, 0, z, 0); }
  limb(pts: [number, number][], w0: number, w1: number, z: number, l: number, e: number) {
    this.both(l, z, e, (dx, dy, Z, s) => { let pa: number[] | null = null, pb: number[] | null = null; const n = 10, at = (t: number): [number, number] => { const k = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(k)), f = k - i, a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)], g = (m: 0 | 1) => 0.5 * (2 * b[m] + (c[m] - a[m]) * f + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * f * f + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * f * f * f); return [g(0), g(1)]; };
      for (let i = 0; i <= n; i++) { const t = i / n, [x, y] = at(t), [x2, y2] = at(Math.min(1, t + 0.02)), [x1, y1] = at(Math.max(0, t - 0.02)), L = Math.hypot(x2 - x1, y2 - y1) || 1, w = lerp(w0, w1, Math.pow(t, 0.7)) * (1 + 0.5 * Math.pow(1 - t, 8)) * 0.5, a = [x - ((y2 - y1) / L) * w + dx, y + ((x2 - x1) / L) * w + dy], b = [x + ((y2 - y1) / L) * w + dx, y - ((x2 - x1) / L) * w + dy]; if (pa && pb) { this.tri(pa, pb, a, Z, s, l); this.tri(pb, b, a, Z, s, l); } pa = a; pb = b; } });
  }
  /** A crown cut in scallops, with leaf points along its lower edge. */
  crown(x: number, y: number, rx: number, ry: number, z: number, l: number, e: number, seed: number) {
    this.both(l, z, e, (dx, dy, Z, s) => { const N = 44, at = (i: number) => { const a = (i / N) * Math.PI * 2, k = 1 + 0.13 * Math.abs(Math.sin(a * 5.5 + seed)) + 0.07 * Math.abs(Math.sin(a * 13 + seed * 2)) + (i % 2 ? 0.06 : 0); return [x + Math.cos(a) * rx * k + dx, y + Math.sin(a) * ry * k + dy]; }; for (let i = 0; i < N; i++) this.tri([x + dx, y + dy], at(i), at(i + 1), Z, s, l); });
  }
}
/** Where forks stand among the open crossings: the nearer sheets gather behind them, and leave the sky between them to the moon. */
const SEATS = [44, 74, 109, 152];
/** Four ranges of giant trees, each a sheet of paper paler than the one before it, with windows here and there. */
export function paperTrees(feet: [number, number, number, number][]) {
  const P = new Paper(), R = rng(77), win: number[] = [], Z = [-118, -86, -60, -40], step = [28, 27, 27, 34];
  Z.forEach((z, l) => { const half = 62 - z * 0.45, k = 0.75 - z * 0.011, e = 0.05 - z * 0.0016;
    for (let X = -half; X < 194 + half; X += step[l] * (0.72 + R() * 0.56)) { const seat = SEATS.reduce((m, q) => Math.min(m, Math.abs(X - q)), 99), keep = R(); if (X > 44 && X < 150 && seat > [15, 15, 13, 10][l] && keep < [0.45, 0.75, 0.9, 0.95][l]) continue;
      P.near(X); const w = (3.4 + R() * 2.6) * k * (l === 3 ? 0.85 : 1), lean = (R() - 0.5) * 9, y0 = -34; if (l > 1 && X > 42 && X < 152) feet.push([X + lean * 0.2, l === 3 ? 13.9 : 15.5, z + 1.5, w * 1.5 + 2.5]); const H = 21 + R() * 9, Zz = z - R() * 3, tx = X + lean;
      const arms = 3 + Math.floor(R() * 2); for (let a = 0; a < arms; a++) { const d = a % 2 ? 1 : -1, r = 7 + R() * 9, h = H + (R() - 0.3) * 6, by = h + 9 + R() * 9; P.limb([[tx, h - 7], [tx + d * r * 0.35, h], [tx + d * r * 0.8, h + 4], [tx + d * r * 1.15, by]], w * 0.42, w * 0.1, Zz, l, e); const rx = (5 + R() * 4) * k, ry = rx * (0.5 + R() * 0.2); P.crown(tx + d * r * 1.15, by + ry * 0.5, rx, ry, Zz + 0.5, l, e, R() * 9); if (R() < 0.6) P.crown(tx + d * r * 0.6, by + ry * 1.3, rx * 0.8, ry * 0.8, Zz + 0.3, l, e, R() * 9); }
      P.limb([[X, y0], [X + lean * 0.3, 2], [tx, H - 4], [tx + lean * 0.3, H + 13]], w, w * 0.45, Zz + 0.1, l, e); P.crown(tx + lean * 0.3, H + 18, 8 * k, 5 * k, Zz + 0.8, l, e, R() * 9);
      for (let i = 0; i < 4; i++) if (R() < 0.8) { const y = -4 + R() * (H + 2), t = (y - y0) / (H - y0), cx = lerp(X, tx, Math.pow(Math.max(0, t), 1.6)); win.push(cx + (R() - 0.5) * w * 0.45, y, Zz + 0.3, 0.26 + R() * 0.24 - z * 0.0022); }
      // dangling sprays below the crowns
      for (let i = 0; i < 3; i++) { const x = tx + (R() - 0.5) * 22, y = H + 8 + R() * 8, L = 3 + R() * 5; for (let q = 0; q < 9; q++) { const Y = y - L * q * 0.12, d = q % 2 ? 1 : -1, g = 1.1 - q * 0.05; P.tri([x, Y + 0.3], [x + d * g, Y - 0.1], [x + d * 0.35, Y - 0.75 * g], Zz - 0.2, 0, l); P.tri([x - 0.06, Y + 0.3], [x + 0.06, Y + 0.3], [x, Y - 1], Zz - 0.2, 0, l); } }
    } });
  const paper = P.build(new THREE.ShaderMaterial({ uniforms: uni(), side: THREE.DoubleSide,
    vertexShader: 'attribute vec2 aS; varying vec2 vS; varying vec3 vW; void main(){ vS = aS; vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `varying vec2 vS; varying vec3 vW; uniform float uTime; uniform vec3 uHor; ${NOISE} ${MOON} ${FAR_LIFE}
      void main(){ float l = vS.y, warm = farLife(vW); vec3 a = l < 0.5 ? vec3(0.050, 0.142, 0.335) : l < 1.5 ? vec3(0.040, 0.118, 0.300) : l < 2.5 ? vec3(0.022, 0.072, 0.212) : vec3(0.012, 0.040, 0.140);
        vec3 w = l < 0.5 ? vec3(0.86, 0.50, 0.27) : l < 1.5 ? vec3(0.70, 0.35, 0.21) : l < 2.5 ? vec3(0.48, 0.22, 0.19) : vec3(0.27, 0.12, 0.17);
        vec3 d = normalize(vW - cameraPosition); vec2 s = vec2(atan(d.x, -d.z), d.y / max(0.05, length(d.xz))); vec2 mp = s - moonAt(); float ml = length(mp), grain = vn(vW.xy * 2.2) * 0.5 + vn(vW.xy * 7.0) * 0.5;
        a = mix(a, l < 0.5 ? vec3(0.135, 0.150, 0.350) : l < 1.5 ? vec3(0.150, 0.118, 0.310) : l < 2.5 ? vec3(0.112, 0.064, 0.225) : vec3(0.072, 0.034, 0.150), warm); vec3 c = mix(a, w, uDawn) * (0.90 + 0.18 * grain); c += mix(vec3(0.075, 0.075, 0.075), vec3(0.4, 0.2, 0.08), uDawn) * exp(-ml * 8.0) * (1.1 - l * 0.24);
        c = mix(c, mix(c * 1.35 + vec3(0.008, 0.016, 0.03), vec3(0.95, 0.72, 0.42), max(exp(-ml * 7.0) * 0.8, warm * 0.42)), vS.x * smoothstep(0.30, 0.62, vn(vW.xy * 0.42 + l * 7.0)) * smoothstep(0.066, 0.090, ml));
        float thin = l < 0.5 ? 0.66 : l < 1.5 ? 0.44 : l < 2.5 ? 0.24 : 0.10; c = mix(c, moonFace(mp, ml, uDawn) * vec3(1.6, 1.2, 0.62) * (l < 0.5 ? 0.58 : 1.0), smoothstep(0.0668, 0.0650, ml) * thin * (0.85 + 0.15 * grain)); c += vec3(0.42, 0.30, 0.15) * exp(-ml * 20.0) * thin * 0.7;
        c = mix(c, uHor * (l > 2.5 ? 0.72 : 0.95), smoothstep(26.0 - l * 4.0, -8.0, vW.y) * (0.92 - l * 0.09)); gl_FragColor = vec4(c, 1.0); ${TAIL} }`,
  }));
  const wg = card(); inst(wg, 'aP', win, 4);
  const windows = fixed(wg, new THREE.ShaderMaterial({ uniforms: uni(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute vec4 aP; varying vec2 vU; varying float vK; uniform float uTime; void main(){ vU = position.xy; vK = (0.75 + 0.25 * sin(uTime * 0.9 + aP.x)) * step(0.1, fract(aP.x * 3.7)); gl_Position = projectionMatrix * viewMatrix * vec4(aP.xyz + position * aP.w * 3.2, 1.0); }',
    fragmentShader: `varying vec2 vU; varying float vK; void main(){ float r = length(vU), pane = smoothstep(0.31, 0.28, r) * (1.0 - 0.75 * max(smoothstep(0.035, 0.02, abs(vU.x)), smoothstep(0.035, 0.02, abs(vU.y)))); gl_FragColor = vec4((vec3(1.0, 0.60, 0.20) * pane * 1.1 + vec3(1.0, 0.45, 0.12) * pow(max(0.0, 1.0 - r), 3.0) * 0.30) * vK, 1.0); ${TAIL} }` }), 41);
  return [...paper, windows, wisps(feet)];
}

/** The mist the crossings hang over. It lies high under the open sky and far down behind the forest floor. */
export function mist() {
  const NX = 102, NZ = 46, p: number[] = [], ix: number[] = []; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) p.push(i - NX / 2, 0, 5 - 165 * Math.pow(j / NZ, 1.75));
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix);
  return fixed(g, new THREE.ShaderMaterial({ uniforms: uni(), transparent: true,
    vertexShader: /* glsl */ `varying vec3 vW, vN; varying float vH, vZ; uniform float uTime; ${NOISE}
      float puff(vec2 p){ vec2 i = floor(p), f = fract(p); float m = 0.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), o = vec2(h21(i + g), h21(i + g + 31.0)) * 0.8; float r = 0.65 + 0.45 * h21(i + g + 7.0); vec2 d = (g + o - f) / r; m = max(m, r * sqrt(max(0.0, 1.0 - dot(d, d)))); } return m; }
      float H(vec2 p){ p += vec2(uTime * 0.25, 0.0); return puff(p * 0.11) * 2.1 + puff(p * 0.29 + 5.0) * 0.8 + vn(p * 0.05) * 1.6; }
      void main(){ float s = max(0.52, (30.0 - position.z) * 0.0162); vec2 w = vec2((floor(cameraPosition.x / s) + position.x) * s, position.z); float h = H(w), k = 0.28 + s * 0.5; vN = normalize(vec3(h - H(w + vec2(k, 0.0)), k, h - H(w + vec2(0.0, k)))); vH = h;
        float low = smoothstep(150.0, 166.0, w.x + 11.0 * smoothstep(-16.0, -7.0, w.y)); vW = vec3(w.x, mix(9.6, -9.0, low) + h * mix(smoothstep(2.0, -14.0, w.y) * 0.75 + 0.25, 1.0, low), w.y); vec4 mv = viewMatrix * vec4(vW, 1.0); vZ = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `varying vec3 vW, vN; varying float vH, vZ; uniform float uTime; uniform vec3 uHor; ${NOISE} ${MOON} ${FAR_LIFE}
      void main(){ if (vW.x > 153.0 && vW.z > 1.5) discard; float warm = farLife(vW); vec3 n = normalize(vN), v = normalize(cameraPosition - vW); float det = fbm(vW.xz * 0.5 + vec2(uTime * 0.12, vW.y * 0.6)), crest = clamp(vH / 4.0 + (det - 0.5) * 0.55, 0.0, 1.0), rim = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.4), back = clamp(dot(n, normalize(vec3(0.2, 0.55, -0.8))) * 0.5 + 0.5, 0.0, 1.0);
        vec2 s = vec2(atan(-v.x, v.z), -v.y / max(0.05, length(v.xz))) - moonAt(); float glade = exp(-abs(s.x) * 5.5);
        vec3 c = mix(mix(vec3(0.012, 0.036, 0.125), vec3(0.32, 0.17, 0.24), uDawn), mix(vec3(0.042, 0.120, 0.300), vec3(0.72, 0.40, 0.30), uDawn), smoothstep(0.1, 0.8, crest));
        c = mix(c, mix(mix(vec3(0.13, 0.28, 0.52), vec3(0.90, 0.62, 0.40), glade * 0.62), vec3(1.0, 0.70, 0.42), uDawn), clamp(back * back * smoothstep(0.3, 1.0, crest) * 0.65 + rim * 0.45, 0.0, 1.0)); c = mix(c, mix(vec3(0.115, 0.060, 0.170), vec3(0.62, 0.36, 0.34), smoothstep(0.15, 0.95, crest)), warm * 0.62); gl_FragColor = vec4(mix(c, uHor, smoothstep(34.0, 140.0, vZ)), smoothstep(-6.0, -1.0, -vW.z + vH - 2.0) * (vW.x > 153.0 ? smoothstep(1.5, -3.0, vW.z) : 1.0) ); ${TAIL} }`,
  }), 50);
}

/** Loose shreds of mist before the feet of the far boughs, so that nothing ends in a hard line. x, y, z, half width. */
function wisps(at: [number, number, number, number][]) {
  const g = card(); inst(g, 'aP', at.flat(), 4);
  return fixed(g, new THREE.ShaderMaterial({ uniforms: uni(), transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 aP; varying vec2 vU; varying float vS; varying vec3 vW; void main(){ vU = position.xy; vS = aP.x; vW = aP.xyz + vec3(position.x * aP.w, position.y * aP.w * 0.42, 0.0); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec2 vU; varying float vS; varying vec3 vW; uniform float uTime, uDawn; uniform vec3 uHor; ${NOISE} ${MOON}
      void main(){ vec3 d = normalize(vW - cameraPosition); float glade = exp(-abs(atan(d.x, -d.z) - moonAt().x) * 5.5), n = fbm(vU * vec2(2.4, 1.5) + vec2(vS - uTime * 0.05, uTime * 0.03)), a = smoothstep(0.30, 0.75, n + 0.55 * (1.0 - length(vU * vec2(1.0, 1.05))) ) * smoothstep(1.0, 0.55, length(vU));
        vec3 c = mix(mix(vec3(0.055, 0.145, 0.345), vec3(0.27, 0.25, 0.34), glade * 0.75), vec3(0.80, 0.48, 0.32), uDawn) * (0.75 + 0.5 * n); gl_FragColor = vec4(c, a); ${TAIL} }` }), 51);
}

/** Leaves falling at every depth, thousands of them. Pale and cool over sleeping wood; where it is awake each is lit from inside. */
export function fallingLeaves(n = 1750) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', leafGeometry().attributes.position); const R = rng(31), a: number[] = []; for (let i = 0; i < n * 4; i++) a.push(R()); inst(g, 'aR', a, 4);
  return fixed(g, new THREE.ShaderMaterial({ uniforms: uni(), side: THREE.DoubleSide,
    vertexShader: /* glsl */ `attribute vec4 aR; varying vec3 vC; varying float vF; uniform float uTime; ${LIFE_GLSL}
      void main(){ float z = -2.4 - 9.0 * aR.z - 52.0 * aR.z * aR.z, t = uTime, k = 0.75 + aR.w * 0.7, far = -z; vec3 box = vec3(30.0 + far * 1.15, 17.0 + far * 0.72, 1.0);
        vec3 p = vec3(aR.x * box.x * 7.0 - t * (0.25 + 0.3 * aR.w) + sin(t * k * 1.1 + aR.x * 60.0) * 0.8, aR.y * box.y * 5.0 - t * (1.1 + 0.9 * aR.w), z), c = vec3(cameraPosition.xy + vec2(0.0, -2.1 - far * 0.09), 0.0); p.xy = c.xy + mod(p.xy - c.xy, box.xy) - 0.5 * box.xy;
        float r = sin(t * k * 1.1 + aR.x * 60.0) * 0.9, q = t * k * 1.7 + aR.y * 40.0, s = (0.15 + 0.17 * aR.w * aR.w) * (1.0 + far * 0.012); vec3 v = position * s; v = vec3(v.x * cos(q) - v.z * sin(q), v.y, v.x * sin(q) + v.z * cos(q)); v.yz = mat2(cos(r + 0.7), sin(r + 0.7), -sin(r + 0.7), cos(r + 0.7)) * v.yz; v.xy = mat2(cos(r), sin(r), -sin(r), cos(r)) * v.xy;
        float l = lifeAt(p.xy) * smoothstep(34.0, 8.0, far), lit = 0.55 + 0.45 * abs(sin(q + r)); vec3 gold = aR.w < 0.34 ? vec3(1.0, 0.46, 0.06) : aR.w < 0.7 ? vec3(1.0, 0.66, 0.16) : vec3(0.86, 0.25, 0.06);
        vC = mix(mix(gold, vec3(0.24, 0.42, 0.80), 0.60) * 0.36, gold * 1.25, l) * lit; vF = smoothstep(6.0, 60.0, far) * 0.80; gl_Position = projectionMatrix * viewMatrix * vec4(p + v, 1.0); }`,
    fragmentShader: `varying vec3 vC; varying float vF; uniform float uDawn; uniform vec3 uHor; void main(){ gl_FragColor = vec4(mix(vC, mix(vec3(0.10, 0.25, 0.52), uHor, uDawn), vF), 1.0); ${TAIL} }` }), 8);
}

/** Slanting moonlight. x, y of the foot, z, length, strength. */
export function beams(at: [number, number, number, number, number][]) {
  const g = card(); inst(g, 'aP', at.flatMap(a => a.slice(0, 4)), 4); inst(g, 'aS', at.flatMap((a, i) => [h1(i) * 20, a[4]]), 2);
  return fixed(g, new THREE.ShaderMaterial({ uniforms: uni(), transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 aP; attribute vec2 aS; varying vec2 vU; varying float vL, vS; ${LIFE_GLSL} void main(){ vU = position.xy; vS = aS.x; float t = position.y * 0.5 + 0.5; vec3 p = aP.xyz + vec3(position.x * mix(1.9, 0.9, t) + t * aP.w * 0.36, t * aP.w, 0.0); vL = aS.y * mix(0.7, 1.0, lifeAt(aP.xy)); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `varying vec2 vU; varying float vL, vS; uniform float uTime, uDawn; ${NOISE} void main(){ float e = 1.0 - vU.x * vU.x, s = vn(vec2(vU.x * 3.0 + vS, uTime * 0.12 + vS)) * 0.7 + vn(vec2(vU.x * 9.0 - vS, uTime * 0.2)) * 0.3, v = smoothstep(-1.0, 0.1, vU.y) * smoothstep(1.0, 0.4, vU.y); gl_FragColor = vec4(mix(vec3(0.62, 0.72, 0.95), vec3(1.0, 0.72, 0.38), max(uDawn, 0.45)) * e * e * s * v * vL * 0.26, 1.0); ${TAIL} }` }), 6);
}
