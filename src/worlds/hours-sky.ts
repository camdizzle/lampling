/** Over the dial: a sky of laid paper with a watermark, the blade of the sundial, and what the rolling night carries round with it. */
import * as THREE from 'three';
import { NIGHT_GLSL, rng } from '../art';
import { NOISE, TAIL, base, noonSky } from './noon-kit';
import { C, Card, EYE, FAR, FOOT_AT, HOURS_SKY, PAPER, TAU, cardMat, lerp, smooth } from './hours-kit';

export function sky() {
  const o = noonSky(/* glsl */ `vec3 low = vec3(0.385, 0.640, 0.600), high = vec3(0.810, 0.905, 0.745); c = mix(low, high, smoothstep(0.0, 0.30, e)); c = mix(c, vec3(0.84, 0.86, 0.68), 0.55 * smoothstep(0.22, 0.6, e));
    c = mix(c, uHor, smoothstep(0.0, 0.10, -d.y / fl)); // under the edge of the world it is only pale
    // Laid paper: fine ribs, and a wider line now and then.
    float rib = 0.5 + 0.5 * sin(d.y / fl * 1500.0), chain = smoothstep(0.0012, 0.0004, abs(fract(az * 11.0) - 0.5) / 11.0), pulp = fbm(vec2(az * 14.0, e * 22.0)) - 0.5; c *= 1.0 + 0.012 * (rib - 0.5) + 0.05 * pulp - 0.022 * chain;
    // The watermark: the other half of the dial, round the place where the sun is stuck.
    vec2 s = vec2(az - 0.05, e - 0.44); float r = length(s), a = atan(s.x, -s.y), w = 0.0015; float ring = smoothstep(w, 0.0004, abs(r - 0.235)) + smoothstep(w, 0.0004, abs(r - 0.252)) + smoothstep(w, 0.0004, abs(r - 0.33)) + 0.7 * smoothstep(w, 0.0004, abs(r - 0.415));
    float q = abs(fract(a * 24.0 / 6.28318 + 0.5) - 0.5) * 6.28318 / 24.0 * r, q5 = abs(fract(a * 120.0 / 6.28318 + 0.5) - 0.5) * 6.28318 / 120.0 * r; ring += smoothstep(0.0018, 0.0006, q) * smoothstep(0.255, 0.262, r) * smoothstep(0.415, 0.40, r) * 0.8 + smoothstep(0.0014, 0.0004, q5) * step(0.235, r) * step(r, 0.252);
    c = mix(c, vec3(0.97, 0.98, 0.90), 0.32 * clamp(ring, 0.0, 1.0)); c += vec3(0.12, 0.12, 0.06) * exp(-r * 5.0);`);
  const m = o.material as THREE.ShaderMaterial; m.fragmentShader = m.fragmentShader.replace('void main()', `${HOURS_SKY}\nvoid main()`).replace('nightSky(az, e, t), n)', 'hoursNight(az, d.y / fl, t), n)'); return o;
}

/** Where the blade stands, and its shape: 46 high, thin, leaning over the path, with an eye near its tip. Its left side is x = 252, flush with the foot. */
const SIDE = 252, TALL = 46, DOCK = 62, EDGE = -(DOCK - 26.4), LEAN = (t: number) => -11 * Math.pow(t, 1.7) + 1.2 * Math.sin(t * 3.1) * t;
const NAVY = C(0x7d93d6);
function bladeGeometry() {
  const h = new Card(), { ivory, pale } = PAPER, thick = (t: number) => 1.75 * Math.pow(1 - t, 0.62) + 0.10, long = (t: number) => 15 * Math.pow(1 - t, 0.85) + 0.3, front = (t: number) => -7 * t * t, y = (v: number) => TALL * v - 1, rows = 40, eye = 0.86, foot = (v: number) => 0.55 * Math.exp(-v * 26);
  const mark = (v: number) => (Math.round(v * rows) % 4 === 1 && v < 0.8 ? 0.62 : 0);
  h.sheet(3, rows, (u, v, p) => p.set(LEAN(v) + u * thick(v) + (u * 2 - 1) * foot(v), y(v), front(v) + foot(v)), (_u, v, _p, d) => { d.c.copy(ivory); d.a = 0.28 + 0.5 * v; d.b = 1; d.d = mark(v) * 0.6; });
  h.sheet(6, rows, (u, v, p) => p.set(LEAN(v) - foot(v), y(v), front(v) - (1 - u) * long(v)), (u, v, _p, d) => { d.c.copy(NAVY); d.d = 0.42 + 0.16 * (1 - u) + 0.14 * v; d.e = 8; });
  h.sheet(6, rows, (u, v, p) => p.set(LEAN(v) + thick(v), y(v), front(v) - u * long(v)), (_u, _v, _p, d) => { d.c.copy(pale); d.a = 0.1; d.d = 0.2; });
  // The eye, through which the sun once told the hour.
  h.sheet(28, 8, (u, v, p) => { const a = u * TAU, b = v * TAU, R = 1.35, r = 0.24; p.set(LEAN(eye) + 0.3 + Math.cos(a) * (R + r * Math.cos(b)), y(eye) + Math.sin(a) * (R + r * Math.cos(b)), front(eye) + r * Math.sin(b)); }, (_u, _v, _p, d) => { d.c.copy(ivory); d.a = 1.4; d.b = 1; d.d = 0.15; });
  return h.geometry();
}
/** At the end of the path the foot itself comes down to the edge of the dial, rising away from us into the blade. */
function rootGeometry() {
  const h = new Card(), { ivory } = PAPER, low = -0.9, z0 = 1.3, top = (k: number) => 14 + 13 * k * k + 1.5 * Math.sin(k * 3.1), flare = (y: number) => 0.9 * Math.exp(-(y - low) * 0.9), lean = (y: number, k: number) => 0.05 * Math.max(0, y - 6) * (1 - k);
  h.sheet(24, 18, (u, v, p) => { const k = 1 - u, y = lerp(low, top(k), v); p.set(SIDE - flare(y) - lean(y, k) + LEAN((y + 1) / TALL) * k, y, lerp(z0 + flare(y) * 0.5, EDGE, k)); }, (_u, v, _p, d) => { d.c.copy(NAVY); d.d = 0.26 + 0.24 * v; d.e = 8; });
  h.sheet(6, 24, (u, v, p) => { const y = lerp(low, top(0), v); p.set(lerp(SIDE - flare(y) - lean(y, 0), 254.4 + flare(y), u), y, z0 + flare(y) * 0.5); }, (_u, _v, _p, d) => { d.c.copy(ivory); d.d = 0.03; d.e = 8; });
  h.sheet(4, 14, (u, v, p) => { const y = top(v); p.set(lerp(SIDE - lean(y, v) + LEAN((y + 1) / TALL) * v, 254.4, u), y, lerp(z0, EDGE, v)); }, (_u, _v, _p, d) => { d.c.copy(ivory); d.a = 0.3; d.b = 1; }); return h.geometry();
}
/** The blade is always in the picture: far off at first, and nearer faster than you run, until it stands on its foot. */
export function gnomon() {
  const group = new THREE.Group(), blade = new THREE.Mesh(bladeGeometry(), cardMat({ cut: 'paper', side: THREE.DoubleSide, air: 0.10, clear: true })), root = new THREE.Mesh(rootGeometry(), cardMat({ cut: 'paper', side: THREE.DoubleSide })); blade.frustumCulled = false; blade.castShadow = false; root.castShadow = root.receiveShadow = true; root.matrixAutoUpdate = false; group.add(blade, root);
  return { group, update(c: THREE.PerspectiveCamera, dawn: number) {
    const R = Math.max(1, SIDE - c.position.x), t = lerp(0.95, 0.74, smooth(R, 32, 110)) * 0.2867 * c.aspect, dist = Math.max(DOCK, R / Math.min(t, 0.60)) + Math.max(0, c.position.z - 26.4), k = Math.min(1, 330 / dist), grow = 1 + 1.15 * smooth(dist, 90, 420), z = c.position.z - dist; FAR.value.set(253, Math.min(-320, z)); FOOT_AT.value.set(SIDE + 0.8, z, dawn);
    blade.position.set(lerp(c.position.x, SIDE + 0.3, k), lerp(c.position.y, 0, k), lerp(c.position.z, z, k)); blade.scale.setScalar(k * grow); blade.rotation.y = (0.17 - Math.atan2(R, dist)) * smooth(dist, DOCK + 2, 110); EYE.value.copy(c.position);
  } };
}

/** Soft points on small cards, seen only in the night. `place` sets vec3 w, float s and vec4 vC. */
function cards(n: number, attrs: Record<string, [Float32Array, number]>, head: string, place: string, uniforms: Record<string, THREE.IUniform>) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (const k in attrs) g.setAttribute(k, new THREE.InstancedBufferAttribute(...attrs[k])); g.instanceCount = n;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...base(), ...uniforms },
    vertexShader: `uniform float uTime; varying vec2 vQ; varying vec4 vC; ${head} ${NOISE} ${NIGHT_GLSL} void main(){ vec3 w; float s = 1.0; vC = vec4(1.0); vQ = position.xy; ${place} vC.a *= night01(nightField(w) + 0.12); if (vC.a < 0.004) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } vec4 mv = viewMatrix * vec4(w, 1.0); mv.xy += position.xy * s; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vQ; varying vec4 vC; void main(){ float d = length(vQ), k = smoothstep(1.0, 0.0, d); vec2 a = abs(vQ); k = k * k * 0.45 + smoothstep(0.42, 0.18, d); gl_FragColor = vec4(vC.rgb * vC.a * k, 1.0); ${TAIL} }` })); m.frustumCulled = false; m.renderOrder = 101; return m;
}
/** Seeds of light that have come off the clocks. */
export function seeds() {
  const n = 190, a = new Float32Array(n * 4), r = rng(3); for (let i = 0; i < n; i++) a.set([r() * 40, r() * 13, lerp(3.2, -15, r()), r()], i * 4); const eye = { value: new THREE.Vector2() };
  const mesh = cards(n, { aS: [a, 4] }, 'attribute vec4 aS; uniform vec2 uAway;', `float t = uTime; w = aS.xyz; w.x += t * (0.35 + 0.5 * aS.w) + sin(t * 0.31 + aS.w * 40.0) * 0.8; w.x = mod(w.x - uAway.x, 40.0) - 20.0 + uAway.x; w.y = 0.4 + mod(w.y + t * (0.10 + 0.12 * aS.w), 13.0) + 0.35 * sin(t * 0.7 + aS.w * 70.0); s = 0.035 + 0.05 * aS.w * aS.w; vC = vec4(mix(vec3(0.25, 0.95, 0.72), vec3(0.85, 1.0, 1.0), step(0.55, fract(aS.w * 7.0))), 0.30 + 0.9 * pow(0.5 + 0.5 * sin(t * (0.6 + aS.w) + aS.w * 90.0), 2.0));`, { uAway: eye });
  return { mesh, update(c: THREE.Camera) { eye.value.set(c.position.x, c.position.y); } };
}
