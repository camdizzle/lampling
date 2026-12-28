/** Hundreds of paper kites on long lines, and the pinwheels that turn on every roof. */
import * as THREE from 'three';
import { LIFE_GLSL, rng } from '../art';
import { C } from '../scenery-kit';
import { CLOTH } from './harbor-kit';
import { NOISE, TAIL, base, fixed, inst } from './harbor-sky';

export interface Kite { ax: number; ay: number; az: number; x: number; y: number; z: number; s: number; kind: number; c: number; d: number; r: number }
/** Shared by kite, tail and line, so all three stay tied together. */
const FLY = /* glsl */ `attribute vec4 aA, aB, aK; uniform float uTime;
  vec3 kitePos(){ float t = uTime * (0.55 + aK.w * 0.25) + aK.w * 60.0, w = 0.45 + aB.w * 0.35; return aB.xyz + vec3(sin(t) * 0.55 + sin(t * 2.3) * 0.2, sin(t * 1.35 + 1.0) * 0.6 + sin(t * 3.1) * 0.14, cos(t * 0.8) * 0.4) * w; }
  float kiteTilt(){ float t = uTime * (0.55 + aK.w * 0.25) + aK.w * 60.0; return -0.62 + 0.20 * sin(t * 1.7) + 0.09 * sin(t * 4.3); }`;
const PAPER = /* glsl */ `uniform float uWake; uniform vec3 uHor; ${LIFE_GLSL}
  vec3 paperLight(vec3 c, vec2 at, float z, float shade){ float l = lifeAt(at), day = max(uDawn, uWake * 0.34); if (z > 34.0) l = max(l, 0.55); float g = dot(c, vec3(0.3, 0.59, 0.11)); vec3 a = mix(vec3(g), c, 0.25) * vec3(0.46, 0.52, 0.92);
    c = mix(a, c * mix(vec3(1.0, 0.86, 0.82), vec3(1.12, 1.06, 0.95), day), l) * shade; return mix(c, uHor * mix(vec3(0.62, 0.50, 0.84), vec3(0.95), day), 0.10 + 0.70 * smoothstep(23.0, 95.0, z)); }`;

export function kites(list: Kite[]) {
  const group = new THREE.Group(), A = list.flatMap(k => [k.ax, k.ay, k.az, 0]), B = list.flatMap(k => [k.x, k.y, k.z, k.s]), K = list.flatMap(k => [k.kind, k.c, k.d, k.r]);
  const pal = CLOTH.map(c => `vec3(${c.r.toFixed(3)}, ${c.g.toFixed(3)}, ${c.b.toFixed(3)})`), PICK = `vec3 dye(float i){ ${pal.map((p, i) => `if (i < ${i}.5) return ${p};`).join(' ')} return ${pal[0]}; }`;
  const make = (g: THREE.InstancedBufferGeometry) => { inst(g, 'aA', A, 4); inst(g, 'aB', B, 4); inst(g, 'aK', K, 4); return g; };
  { // The sail: one bowed grid that three outlines are cut from.
    const g = new THREE.InstancedBufferGeometry(), p: number[] = [], ix: number[] = [], N = 8; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) p.push((i / N) * 2 - 1, (j / N) * 2 - 1, 0); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; ix.push(a, a + 1, a + N + 2, a, a + N + 2, a + N + 1); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); make(g);
    group.add(fixed(g, new THREE.ShaderMaterial({ uniforms: base(), side: THREE.DoubleSide,
      vertexShader: `${FLY} ${PICK} varying vec2 vU; varying vec3 vA, vB; varying float vZ, vKind, vS; varying vec2 vP;
        void main(){ vKind = aK.x; float v = position.y, u = position.x, wide; if (vKind < 0.5) wide = v > 0.35 ? (1.0 - v) / 0.65 : (v + 1.0) / 1.35; else if (vKind < 1.5) wide = (1.0 - v) * 0.62; else wide = 0.62; vU = vec2(u, v); u *= wide;
          float t = uTime * 7.0 + aK.w * 40.0, flut = sin(t + u * 4.0 + v * 3.0) * 0.05; vec3 q = vec3(u * 0.78, v * (vKind > 1.5 ? 0.62 : 1.0) * (vKind > 0.5 && vKind < 1.5 ? 0.72 : 1.0), -0.30 * u * u + flut * abs(u)); float a = kiteTilt(), ca = cos(a), sa = sin(a);
          q.yz = mat2(cos(0.45), sin(0.45), -sin(0.45), cos(0.45)) * q.yz; q.xy = mat2(ca, sa, -sa, ca) * q.xy; vS = 0.84 + 0.30 * smoothstep(-0.5, 0.5, u * 0.7 + 0.4 * v) + flut * 2.0;
          vec3 w = kitePos() + q * aB.w; vP = w.xy; vA = dye(aK.y); vB = dye(aK.z); vec4 mv = viewMatrix * vec4(w, 1.0); vZ = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying vec2 vU; varying vec3 vA, vB; varying float vZ, vKind, vS; varying vec2 vP; ${PAPER}
        void main(){ vec2 u = vU; float e = 1.0 - abs(u.x); vec3 c = vA; if (vKind < 0.5) { c = (u.x > 0.0) == (u.y > 0.35) ? vA : vB; } else if (vKind < 1.5) { c = abs(fract(u.y * 2.0 + abs(u.x) * 1.2) - 0.5) < 0.22 ? vB : vA; } else { c = abs(u.y) < 0.3 ? vB : vA; if (length(u * vec2(0.62, 0.62)) < 0.24) c = vec3(0.98, 0.9, 0.74); }
          float spar = smoothstep(0.05, 0.02, abs(u.x)); if (vKind < 0.5) spar = max(spar, smoothstep(0.035, 0.015, abs(u.y - 0.35))); c = mix(c, vec3(0.32, 0.17, 0.16), spar * 0.75); c = mix(c, vec3(0.98, 0.90, 0.74), smoothstep(0.10, 0.06, e) * 0.8);
          gl_FragColor = vec4(paperLight(c, vP, vZ, vS), 1.0); ${TAIL} }` }), 0));
  }
  { // The tail: a ribbon with bows.
    const g = new THREE.InstancedBufferGeometry(), p: number[] = [], ix: number[] = [], N = 26; for (let i = 0; i <= N; i++) p.push(-1, i / N, 0, 1, i / N, 0); for (let i = 0; i < N; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); make(g);
    group.add(fixed(g, new THREE.ShaderMaterial({ uniforms: base(), side: THREE.DoubleSide,
      vertexShader: `${FLY} ${PICK} varying vec3 vC; varying float vZ, vS; varying vec2 vP; void main(){ float k = position.y, a = kiteTilt(), t = uTime * 5.0 + aK.w * 50.0, L = aB.w * (aK.x > 1.5 ? 2.2 : 3.1); vec3 o = kitePos() + vec3(sin(a), -cos(a), 0.0) * aB.w * (aK.x > 0.5 ? 0.62 : 0.88);
          o += vec3(k * L * 0.86, -k * L * (0.55 - 0.42 * k) + sin(t - k * 9.0) * 0.17 * k * L * 0.6, cos(t * 0.7 - k * 6.0) * 0.12 * L * k); float bow = pow(abs(sin(k * 3.14159 * 5.0)), 3.0); float w = aB.w * mix(0.022, 0.13, bow) * (k < 0.03 ? 0.2 : 1.0); vS = 0.8 + 0.35 * sin(t - k * 9.0 + 1.0) * k; vC = mix(vec3(0.95, 0.8, 0.62), mod(floor(k * 5.0), 2.0) < 0.5 ? dye(aK.z) : dye(aK.y), step(0.2, bow)); vP = o.xy;
          vec4 mv = viewMatrix * vec4(o, 1.0); mv.xy += position.x * w * normalize(vec2(0.45, 1.0)); vZ = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying vec3 vC; varying float vZ, vS; varying vec2 vP; ${PAPER} void main(){ gl_FragColor = vec4(paperLight(vC, vP, vZ, vS), 1.0); ${TAIL} }` }), 0));
  }
  { // The line, never thinner than a pixel or so.
    const g = new THREE.InstancedBufferGeometry(), p: number[] = [], ix: number[] = [], N = 16; for (let i = 0; i <= N; i++) p.push(-1, i / N, 0, 1, i / N, 0); for (let i = 0; i < N; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2);
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); make(g);
    group.add(fixed(g, new THREE.ShaderMaterial({ uniforms: base(), side: THREE.DoubleSide, transparent: true, depthWrite: false,
      vertexShader: `${FLY} varying float vZ; varying vec2 vP; void main(){ float k = position.y; vec3 e = kitePos(), o = mix(aA.xyz, e, k); float L = distance(aA.xyz, e); o.y -= L * 0.13 * 4.0 * k * (1.0 - k) * 0.7; o.x += L * 0.05 * sin(k * 3.14159); vec2 d = normalize((viewMatrix * vec4(e - aA.xyz, 0.0)).xy + 0.001); vP = o.xy; vec4 mv = viewMatrix * vec4(o, 1.0); vZ = -mv.z; mv.xy += vec2(-d.y, d.x) * position.x * max(0.011, vZ * 0.00050); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying float vZ; varying vec2 vP; ${PAPER} void main(){ gl_FragColor = vec4(paperLight(vec3(0.95, 0.82, 0.64), vP, vZ, 1.0), 0.75 * (1.0 - 0.6 * smoothstep(30.0, 110.0, vZ))); ${TAIL} }` }), 1));
  }
  return group;
}

export interface Pin { x: number; y: number; z: number; s: number; c: number; d: number; v: number }
/** Paper pinwheel: six folded sails round a brass pin. Faces +z, one unit in radius. */
export function pinGeometry(blades = 6) {
  const p: number[] = [], k: number[] = [];
  for (let i = 0; i < blades; i++) { const a = (i / blades) * 6.2832, w = 6.2832 / blades, P = (an: number, r: number, z: number) => [Math.cos(an) * r, Math.sin(an) * r, z], o = P(a, 0.03, 0.05), t = P(a + w * 0.1, 1, 0), f = P(a + w * 0.92, 0.66, 0.24), h = P(a + w * 0.62, 0.32, 0.2), t2 = P(a + w * 0.75, 0.9, 0.05);
    for (const [v, q] of [[o, 0], [t, 0], [t2, 0], [o, 0], [t2, 0], [h, 0], [h, 1], [t2, 1], [f, 1]] as const) { p.push(...v); k.push(q); } }
  for (let i = 0; i < 8; i++) for (const [r, z, an] of [[0, 0.32, 0], [0.11, 0.26, i], [0.11, 0.26, i + 1]]) { p.push(Math.cos((an / 8) * 6.2832) * r, Math.sin((an / 8) * 6.2832) * r, z); k.push(2); }
  return { p, k };
}
export function pinwheels(list: Pin[]) {
  const g = new THREE.InstancedBufferGeometry(), { p, k } = pinGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aKind', new THREE.Float32BufferAttribute(k, 1)); g.computeVertexNormals();
  inst(g, 'aP', list.flatMap(q => [q.x, q.y, q.z, q.s]), 4); inst(g, 'aC', list.flatMap(q => [...C(CLOTH[q.c]).toArray(), q.v]), 4); inst(g, 'aD', list.flatMap(q => C(CLOTH[q.d]).toArray()), 3);
  return fixed(g, new THREE.ShaderMaterial({ uniforms: base(), side: THREE.DoubleSide,
    vertexShader: `attribute float aKind; attribute vec4 aP, aC; attribute vec3 aD; uniform float uTime; varying vec3 vC; varying float vZ, vS; varying vec2 vP; ${NOISE} void main(){ float a = -uTime * aC.w - 2.5 * vn(vec2(uTime * 0.3 + aP.x * 0.1, aP.y)), c = cos(a), s = sin(a); vec3 q = position; q.xy = mat2(c, s, -s, c) * q.xy; vec3 n = normal; n.xy = mat2(c, s, -s, c) * n.xy; float y = 0.55; q.xz = mat2(cos(y), -sin(y), sin(y), cos(y)) * q.xz;
      vS = 0.72 + 0.42 * abs(dot(normalize(n), normalize(vec3(-0.5, 0.6, 0.6)))); vC = aKind < 0.5 ? aC.rgb : aKind < 1.5 ? aD : vec3(0.95, 0.72, 0.32); vec3 w = aP.xyz + q * aP.w; vP = w.xy; vec4 mv = viewMatrix * vec4(w, 1.0); vZ = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec3 vC; varying float vZ, vS; varying vec2 vP; ${PAPER} void main(){ gl_FragColor = vec4(paperLight(vC, vP, vZ, vS), 1.0); ${TAIL} }` }), 0);
}
/** Scatter kites downwind of an anchor. */
export function flock(out: Kite[], x: number, y: number, z: number, n: number, reach: number, size: number, seed: number) {
  const R = rng(seed * 313 + 5); for (let i = 0; i < n; i++) { const l = reach * (0.45 + R() * 0.75), a = 0.42 + R() * 0.75, c = Math.floor(R() * 6); out.push({ ax: x + (R() - 0.5) * 1.5, ay: y, az: z, x: x + Math.cos(a) * l, y: y + Math.sin(a) * l, z: z + (R() - 0.6) * reach * 0.5, s: size * (0.7 + R() * 0.7), kind: R() < 0.55 ? 0 : R() < 0.6 ? 1 : 2, c, d: (c + 1 + Math.floor(R() * 4)) % 6, r: R() }); }
}
