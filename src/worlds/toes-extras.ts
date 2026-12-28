/** What moves in The Garden of Short Shadows: the shadows on their doorsteps, their feet, the cart, the gates tied to their toes, and the evening they have all been waiting for. */
import * as THREE from 'three';
import type { Extras } from '../contracts';
import { NIGHT_GLSL, rng } from '../art';
import { level } from '../level';
import { SHADE, heldFor, moodOf, rootOf } from '../sim-shade';
import type { State } from '../sim';
import { NOISE, TAIL, base } from './noon-kit';
import { HUE, Heap, K, TAU, ball, box, clamp, clipMat, lerp, limb, pen, smooth, type P3 } from './toes-kit';
import { WELL, shades } from './toes-land';
import { Shade } from './toes-shade';
import { clipped, forget, tub } from './toes-topiary';

/** Who lives at whose foot. A swan has a cat; the cat has a heron. */
const WHO = [4, 0, 1, 5, 6, 3, 2, 5, 1], STEP = 0.42, INK = new THREE.Color(0.026, 0.042, 0.27), WALL = -0.90;
const ROSE = HUE.rose, white = { c: HUE.white, k: K.paint, glow: 0.10 };

/** The thread from a gate to the toes that hold it: over the hedge on small white hoops. It sags as soon as nobody pulls. */
class Thread {
  mesh: THREE.Mesh; u = { uTight: { value: 0 }, uPluck: { value: 0 } };
  constructor(x0: number, x1: number, into: THREE.Object3D, h: Heap) {
    const n = Math.max(2, Math.round((x1 - x0 - 0.6) / 2.2)), y = 1.42, z = -1.42, g = new THREE.CylinderGeometry(1, 1, 1, 5, 60, true), m = clipMat({ key: 'thread' + x0, head: 'uniform float uTight, uPluck;', place: /* glsl */ `{ float f = position.y + 0.5, at = f * ${(n + 0.35).toFixed(2)}, k = fract(at), sag = (1.0 - uTight) * 0.20 * 4.0 * k * (1.0 - k); vec3 c;
      if (at < 0.35) { float q = at / 0.35; c = mix(vec3(${(x0).toFixed(2)}, 0.62, -0.36), vec3(${(x0 + 0.35).toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)}), q); sag *= 0.0; } else { float q = (at - 0.35) / ${n.toFixed(1)}; k = fract(q * ${n.toFixed(1)}); sag = (1.0 - uTight) * 0.20 * 4.0 * k * (1.0 - k); c = vec3(mix(${(x0 + 0.35).toFixed(2)}, ${x1.toFixed(2)}, q), ${y.toFixed(2)} - sag, ${z.toFixed(2)}); }
      c.y += uPluck * 0.05 * sin(uTime * 60.0 + c.x * 3.0); transformed = c + vec3(0.0, position.x, position.z) * 0.032; }` }), prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r); Object.assign(sh.uniforms, this.u); }; paintAll(g, ROSE, 0.9); this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; into.add(this.mesh);
    for (let i = 0; i <= n; i++) { const x = lerp(x0 + 0.35, x1, i / n); limb(h, [[x, 0.9, z], [x, y - 0.1, z]], () => 0.035, white, 1, 5); limb(h, Array.from({ length: 9 }, (_, j) => [x, y + Math.cos((j / 8) * TAU) * -0.1, z + Math.sin((j / 8) * TAU) * 0.1] as P3), () => 0.024, white, 10, 5); }
  }
}
function paintAll(g: THREE.BufferGeometry, c: THREE.Color, glow: number) { const n = g.attributes.position.count, a = new Float32Array(n * 3), b = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a.set([c.r, c.g, c.b], i * 3); b.set([glow, 0, K.paint * 16], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.setAttribute('aLit', new THREE.BufferAttribute(b, 3)); }
/** A bow, tied round both ankles. */
function bow(h: Heap, x: number, y: number, z: number, s = 1) {
  for (const k of [-1, 1]) { h.sheet(6, 10, (u, v, p) => { const a = v * TAU, r = 0.21 * s; p.set(x + k * (0.03 + (1 - Math.cos(a)) * r * 0.62), y + Math.sin(a) * r * 0.62 + 0.03 * (1 - Math.cos(a)), z + (u - 0.5) * 0.10 * s); }, pen({ c: ROSE, k: K.paint, glow: 0.7 })); h.sheet(2, 5, (u, v, p) => { const w = (0.5 - u) * (0.07 + 0.05 * v) * s; p.set(x + k * (0.05 + 0.16 * v) * s + w, y - 0.30 * v * s, z + 0.04 + 0.03 * Math.sin(v * 5)); }, pen({ c: ROSE, k: K.paint, glow: 0.7 })); }
  ball(h, x, y, z + 0.02, 0.055 * s, { c: ROSE, k: K.paint, glow: 0.7 }, 8);
}
/** Two ink feet that hang over the doorstep and lie on the gravel, just where he will tread. */
function feet() {
  const h = new Heap(), ink = pen({ c: HUE.cobalt, k: K.paint });
  for (const s of [-1, 1]) { const x = s * 0.36;
    // Ankle on the step, instep down its front, sole out on the gravel.
    h.sheet(8, 14, (u, v, p) => { const l = v * 1.18, w = 0.10 + 0.17 * smooth(v, 0.25, 0.92), a = (u - 0.5) * 2, r = Math.sqrt(Math.max(0, 1 - a * a)) * 0.05; if (l < 0.2) p.set(x + a * w, STEP + 0.01 + r, -0.64 + l); else if (l < 0.62) p.set(x + a * w, STEP - (l - 0.2), -0.43 + r); else p.set(x + a * w, 0.012 + r, -0.42 + (l - 0.62)); }, ink);
    for (let i = 0; i < 4; i++) { const t = (i ? -0.045 + (i - 1) * 0.125 : -0.20) * s, r = i ? 0.078 - i * 0.004 : 0.105; h.sheet(10, 6, (u, v, p) => { const f = u * TAU, q = (v - 0.5) * Math.PI; p.set(x + t + Math.cos(f) * Math.cos(q) * r, 0.065 + Math.sin(q) * r * 0.95, 0.17 - i * 0.030 + Math.sin(f) * Math.cos(q) * r * 1.5); }, ink, true); } }
  return h.geometry();
}
/** Drops of ink. */
class Drops {
  mesh: THREE.InstancedMesh; private p = Array.from({ length: 48 }, () => ({ x: 0, y: 0, z: 0, u: 0, v: 0, w: 0, t: 9, life: 1, r: 0 })); private n = 0; private m = new THREE.Matrix4(); private R = rng(9);
  constructor(mat: THREE.Material) { this.mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), mat, 48); this.mesh.frustumCulled = false; this.reset(); }
  add(x: number, y: number, z: number, u: number, v: number, r: number, life = 0.5) { const q = this.p[this.n++ % 48]; Object.assign(q, { x, y, z, u, v, w: (this.R() - 0.3) * 1.2, t: 0, life, r }); }
  spray(n: number, x: number, y: number, dir: number, power: number) { for (let i = 0; i < n; i++) this.add(x + (this.R() - 0.5) * 0.7, y + this.R() * 0.2, -0.45 + this.R() * 0.4, dir * power * this.R() + (this.R() - 0.5) * 2, 1.2 + 2.4 * this.R(), 0.035 + 0.055 * this.R(), 0.35 + 0.3 * this.R()); }
  update(dt: number) { this.p.forEach((q, i) => { q.t += dt; q.v -= 11 * dt; q.x += q.u * dt; q.y = Math.max(0.03, q.y + q.v * dt); q.z += q.w * dt; const s = q.r * Math.max(0, 1 - q.t / q.life); this.m.makeScale(s * 1.2, s * (q.y < 0.04 ? 0.3 : 1), s); this.m.setPosition(q.x, q.y, q.z); this.mesh.setMatrixAt(i, this.m); }); this.mesh.instanceMatrix.needsUpdate = true; }
  reset() { for (const q of this.p) q.t = 9; this.update(0); }
}
/** Water of light: in the night the dry fountain remembers. */
function water() {
  const h = new Heap(), { x, z } = WELL, arc = (r0: number, y0: number, r1: number, y1: number, up: number, n: number, w: number, off: number) => { for (let i = 0; i < n; i++) { const a = ((i + off) / n) * TAU; h.sheet(2, 14, (u, v, p) => { const r = lerp(r0, r1, v), y = lerp(y0, y1, v) + up * 4 * v * (1 - v), b = (u - 0.5) * w * (0.6 + 0.8 * v); p.set(x + Math.sin(a) * r + Math.cos(a) * b, y, z + Math.cos(a) * r - Math.sin(a) * b); }, (u, v, _p, d) => { d.c.set(0xffffff); d.glow = v; d.tip = u; d.sway = 0; d.grain = i % 7; }); } };
  arc(0.02, 4.75, 1.0, 4.0, 1.25, 10, 0.13, 0); arc(1.25, 4.05, 1.95, 2.65, 0.25, 16, 0.16, 0.5); arc(2.35, 2.72, 3.25, 0.7, 0.35, 26, 0.18, 0);
  const g = h.geometry(), m = new THREE.ShaderMaterial({ uniforms: base(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    vertexShader: `attribute vec3 aLit; varying vec3 vL, vWP; void main(){ vL = aLit; vWP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec3 vL, vWP; uniform float uTime, uDawn; ${NOISE} ${NIGHT_GLSL} void main(){ float f = nightField(vWP), open = smoothstep(-0.4, -5.5, f), seed = floor(vL.z / 16.0), v = vL.x; if (open < 0.01) discard; float grow = smoothstep(v - 0.1, v + 0.1, open * 1.5), e = 1.0 - pow(abs(vL.y * 2.0 - 1.0), 2.0), s = v * 5.0 - uTime * 2.3 + seed * 0.37, drop = 0.25 + 0.75 * smoothstep(0.35, 0.9, vn(vec2(s * 1.7, seed * 3.0 + vL.y * 2.0))); gl_FragColor = vec4(mix(vec3(1.0, 0.52, 0.58), vec3(1.0, 0.90, 0.84), drop) * e * drop * grow * night01(f) * 0.62, 1.0); ${TAIL} }` });
  const o = new THREE.Mesh(g, m); o.renderOrder = 4; return o;
}
/** White butterflies over the hedges by day; by night the same ones are rose. And a few petals on the air wherever it is dark. */
function flutter() {
  const n = 44, g = new THREE.InstancedBufferGeometry(), R = rng(31), at = new Float32Array(n * 4); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, -0.12, 0.17, 0, -0.16, 0.15, 0, 0.02, 0, 0, 0.02, 0.12, 0, 0.15, 0, 0, 0.10, 0, 0, -0.12, -0.17, 0, -0.16, -0.15, 0, 0.02, 0, 0, 0.02, -0.12, 0, 0.15, 0, 0, 0.10]), 3)); g.setIndex([0, 1, 2, 0, 2, 3, 3, 2, 4, 3, 4, 5, 6, 8, 7, 6, 9, 8, 9, 10, 8, 9, 11, 10]);
  const spots = [24, 41, 53, 61, 74, 87, 92, 112, 118, 131, 146, 153, 163, 192, 197, 209, 222, 236, 250]; for (let i = 0; i < n; i++) { const x = spots[i % spots.length] + (R() - 0.5) * 7; at.set([x, 1.7 + R() * 2.2, -1.6 - R() * 4.5, R()], i * 4); } g.setAttribute('aAt', new THREE.InstancedBufferAttribute(at, 4)); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ uniforms: base(), side: THREE.DoubleSide, fog: false, vertexShader: /* glsl */ `attribute vec4 aAt; varying vec3 vWP; varying float vF; uniform float uTime; void main(){ float s = aAt.w, t = uTime * (0.5 + 0.3 * s) + s * 90.0, rest = smoothstep(0.75, 0.9, sin(t * 0.31 + s * 7.0)), a = 0.25 + 1.05 * abs(sin(uTime * (11.0 + 5.0 * s) + s * 50.0)) * (1.0 - rest) + rest * (0.9 + 0.2 * sin(uTime * 2.0)); vec3 c = aAt.xyz + (1.0 - rest * 0.0) * vec3(1.5 * sin(t) + 0.6 * sin(t * 2.3), 0.45 * sin(t * 1.7) + 0.10 * sin(uTime * 9.0 + s * 20.0) * (1.0 - rest), 0.7 * cos(t * 0.8));
      float h = atan(cos(t) * 1.5, -0.7 * 0.8 * sin(t * 0.8)); vec3 p = position * (0.85 + 0.5 * s); p = vec3(p.x * cos(a), abs(p.x) * sin(a), p.z); p = vec3(p.x, p.y * 0.88 - p.z * 0.45, p.z * 0.88 + p.y * 0.45); p = vec3(p.x * cos(h) + p.z * sin(h), p.y, -p.x * sin(h) + p.z * cos(h)); vF = a; vWP = c + p; gl_Position = projectionMatrix * viewMatrix * vec4(vWP, 1.0); }`,
    fragmentShader: `varying vec3 vWP; varying float vF; uniform float uTime, uDawn; ${NIGHT_GLSL} void main(){ float n = night01(nightField(vWP)); gl_FragColor = vec4(mix(mix(vec3(0.44, 0.56, 1.0), vec3(1.25), smoothstep(0.35, 0.9, vF)), mix(vec3(0.9, 0.22, 0.36), vec3(1.25, 0.85, 0.85), smoothstep(0.35, 1.1, vF)), n), 1.0); ${TAIL} }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
}
function petals() {
  const n = 110, g = new THREE.InstancedBufferGeometry(), R = rng(12), at = new Float32Array(n * 4); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -0.7, 0, 1, -0.5, 0, 0.8, 0.7, 0.3, -0.9, 0.6, 0.2]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (let i = 0; i < n; i++) at.set([R(), R(), R(), R()], i * 4); g.setAttribute('aAt', new THREE.InstancedBufferAttribute(at, 4)); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ uniforms: base(), side: THREE.DoubleSide, fog: false, vertexShader: /* glsl */ `attribute vec4 aAt; varying vec3 vWP; varying float vS; uniform float uTime; void main(){ vec3 box = vec3(34.0, 13.0, 9.0), c = aAt.xyz * box + vec3(uTime * (0.45 + 0.4 * aAt.w), -uTime * (0.32 + 0.25 * aAt.w), 0.0); vec3 o = vec3(cameraPosition.x - 17.0, cameraPosition.y - 8.0, -7.0); c = o + mod(c - o, box); c.x += 0.5 * sin(uTime * 0.9 + aAt.w * 40.0); c.y += 0.2 * sin(uTime * 1.3 + aAt.x * 50.0);
      float a = uTime * (0.8 + aAt.w) + aAt.y * 40.0, b = uTime * 0.7 + aAt.z * 30.0; vec3 p = position * 0.065 * (0.7 + 0.8 * aAt.w); p = vec3(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a), p.z); p = vec3(p.x, p.y * cos(b) - p.z * sin(b), p.y * sin(b) + p.z * cos(b)); vS = aAt.w; vWP = c + p; gl_Position = projectionMatrix * viewMatrix * vec4(vWP, 1.0); }`,
    fragmentShader: `varying vec3 vWP; varying float vS; uniform float uTime, uDawn; ${NIGHT_GLSL} void main(){ float n = night01(nightField(vWP)); if (n < 0.5) discard; gl_FragColor = vec4(mix(vec3(1.0, 0.36, 0.48), vec3(1.1, 0.88, 0.82), step(0.5, vS)), 1.0); ${TAIL} }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
}

export function createExtras(): Extras {
  const group = new THREE.Group(), mat = clipMat({ key: 'x' }), still = new Heap(), inky = new THREE.MeshBasicMaterial({ color: INK, side: THREE.DoubleSide }), foot = feet();
  const step = (() => { const h = new Heap(); box(h, [-0.92, 0, -1.0], [0.92, STEP, -0.46], { c: HUE.white, k: K.stone }, 0.05, 'bk', 2); box(h, [-1.04, 0, -1.0], [1.04, 0.10, -0.34], { c: HUE.white, k: K.stone }, 0.04, 'bk', 2); return h.geometry(); })();
  const add = (g: THREE.BufferGeometry, m: THREE.Material = mat, cast = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; group.add(o); return o; };
  const all = shades().map(({ sp, i }, k) => { const it = new Shade(WHO[k], k * 0.37); it.mesh.position.set(sp.x, sp.y, WALL); group.add(it.mesh); return { sp, i, k, step: add(step), it, f: add(foot, inky, false), out: 0, up: 0, wake: 0, gone: 0, soft: 0, look: new THREE.Vector2(1, 0), side: 1 }; });
  // The cart: a white tub on wheels that runs behind the hedge, and a pole with a ribbon at either end of what it can reach.
  const cart = all.find(o => o.sp.cart)!, cartBox = (() => { const h = new Heap(); box(h, [-1.1, 0.34, -2.95], [1.1, 0.5, -1.95], { c: HUE.white, k: K.paint, glow: 0.08 }, 0.04, 'k', 3); tub(h, 0, 0.48, -2.45, 1.05, 0.95); clipped(h, 'pot', 0, 1.40, -2.45, 1.12);
    const r = cart.sp.range; limb(h, [[-r, 1.36, -1.92], [r, 1.36, -1.92]], () => 0.055, white, 6, 7); for (const s of [-1, 1]) { ball(h, s * r, 1.36, -1.92, 0.11, white, 10); limb(h, [[s * r, 1.36, -1.92], [s * r, 1.38, -0.94]], () => 0.04, white, 1, 6); limb(h, [[s * 0.8, 0.5, -1.95], [s * 1.6, 1.33, -1.92]], () => 0.035, white, 1, 5);
      h.sheet(3, 12, (u, v, p) => p.set(s * r + (0.5 - u) * (0.34 - 0.04 * Math.sin(v * 9)) + 0.05 * Math.sin(v * 7), 1.38 - v * 1.28, -0.93 + 0.03 * Math.sin(v * 11)), pen({ c: ROSE, k: K.paint, glow: 0.7 })); } return h.geometry(); })();
  const cartMesh = add(cartBox); cartMesh.position.x = cart.sp.x; const wheels = [-0.75, 0.75].map(x => { const h = new Heap(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; limb(h, [[0, 0, 0], [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0]], () => 0.025, white, 1, 4); } limb(h, Array.from({ length: 17 }, (_, i) => [Math.cos((i / 16) * TAU) * 0.32, Math.sin((i / 16) * TAU) * 0.32, 0] as P3), () => 0.045, white, 20, 6); const o = add(h.geometry()); o.position.set(cart.sp.x + x, 0.36, -1.9); return { o, x }; });
  // Gates: a white lattice that goes up into the clipped wall, as long as somebody pulls.
  const gates = level.solids.flatMap((o, n) => o.kind !== 'hatch' ? [] : [(() => { const h = new Heap(), y = o.h; for (const z of [-1.0, -0.05, 0.86]) box(h, [0.02, 0, z - 0.07], [o.w - 0.02, y, z + 0.07], white, 0.03, 'k', 3); for (let i = 0; i <= 5; i++) box(h, [0.05, (i / 5) * (y - 0.12), -1.0], [o.w - 0.05, (i / 5) * (y - 0.12) + 0.12, 0.9], white, 0.03, 'k', 3);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) limb(h, [[s < 0 ? 0.10 : 0.30, 0.1 + i * (y - 0.1) / 5, s * 0.45 - 0.5], [s < 0 ? 0.10 : 0.30, 0.1 + (i + 1) * (y - 0.1) / 5, s * -0.45 + 0.4]], () => 0.03, white, 1, 4); box(h, [0.0, y * 0.46, 0.80], [o.w, y * 0.46 + 0.16, 0.97], { c: ROSE, k: K.paint, glow: 0.6 }, 0.03, 'k', 2); bow(h, o.w / 2, y * 0.5, 1.02, 1.15);
    const mesh = add(h.geometry()); mesh.position.set(o.x, o.y, 0); const own = all.find(q => q.i === o.held)!; bow(still, own.sp.x, 0.30, -0.38, 0.95); return { o, n, mesh, own, up: 0, thread: new Thread(own.sp.x, o.x + 0.2, group, still) }; })()]);
  forget(); add(still.geometry()); const drops = new Drops(inky), wet = water(); group.add(drops.mesh, wet, flutter(), petals());
  // The hands of the clipped clock stand at noon until the bell.
  const clock = all[8].sp, hands = [0.62, 0.86].map((l, i) => { const h = new Heap(); h.sheet(2, 4, (u, v, p) => { const w = [0.05, 0.05, 0.09, 0.05, 0.004][Math.round(v * 4)] * (i ? 0.8 : 1.1); p.set((u - 0.5) * 2 * w, v * l, 0); }, pen({ c: HUE.cobalt, k: K.paint, glow: 0.5 })); const o = add(h.geometry(), clipMat({ key: 'x', side: THREE.DoubleSide }), false); o.position.set(clock.x, 5.65, -3.2 + 0.90 + i * 0.02); return o; });
  let won = -1, rolled = 0, lastCart = cart.sp.x; const slack = new THREE.Vector2();
  const free = (o: typeof all[number], t: number, f: { dt: number }) => { // Evening: up, a stretch, and away over the lawns.
    const u = o.it.u, wait = 0.45 + o.k * 0.22, q = t - wait, far = Math.abs(o.sp.x - level.goal.x) > 26, m = o.it.mesh; u.uGone.value = 0; u.uSoft.value = 0.25; m.visible = true;
    if (q < 0) { if (far) m.visible = false; return; }
    if (!far && q < 1.0) { u.uOut.value = 0; u.uWake.value = 1; u.uUp.value = smooth(q, 0, 0.35); u.uTall.value = 1.0 + 0.4 * Math.sin(smooth(q, 0.2, 0.95) * Math.PI); u.uShake.value = 0; u.uRun.value = 0; u.uLook.value.set(0, 1); return; }
    const r = far ? q : q - 1.0, z = lerp(WALL - 1.5, -9 - (o.k % 4) * 3.2, smooth(r, 0, 3.4)), v = 6.2 + (o.k % 3) * 0.7; u.uRun.value = 1; u.uUp.value = 1; u.uDir.value = 1; u.uGait.value = r * (9.5 + (o.k % 3)); u.uLook.value.set(1, 0.1 * Math.sin(r * 3)); m.position.set((far ? level.goal.x - 14 - (o.k % 5) * 1.7 : o.sp.x) + r * v, Math.max(0, 0.18 * Math.sin(r * 9.5)), z); m.scale.setScalar(1.12 + 0.14 * (o.k % 3)); if (m.position.x > level.goal.x + 60) m.visible = false; void f; };
  return {
    group,
    reset() { won = -1; drops.reset(); for (const o of all) { o.out = o.up = o.wake = o.gone = o.soft = 0; o.it.u.uRun.value = 0; o.it.mesh.scale.setScalar(1); o.it.mesh.position.set(o.sp.x, o.sp.y, WALL); o.f.visible = true; } for (const g of gates) g.up = 0; },
    onEvent(e) { const o = all.find(q => q.i === e.i); if (!o) return; const x = o.it.mesh.position.x; if (e.type === 'lunge') drops.spray(9, x, o.sp.y + 0.3, o.it.u.uDir.value, 7); if (e.type === 'tread') drops.spray(7, x, o.sp.y + 0.05, 0, 0); if (e.type === 'let-go') drops.spray(4, x, o.sp.y + 0.4, 0, 0); },
    update(s: State, f) {
      const ease = (a: number, b: number, q: number) => lerp(a, b, 1 - Math.exp(-q * f.dt)); won = s.won ? (won < 0 ? 0 : won + f.dt) : -1;
      for (const o of all) { const e = s.enemies[o.i], x = rootOf(o.sp, e), u = o.it.u, m = moodOf(o.sp, e); o.step.position.set(x, o.sp.y, 0); o.f.position.set(x, o.sp.y, 0);
        if (won >= 0) { o.f.visible = won < 0.45 + o.k * 0.22 && !!o.f.visible; free(o, won, f); continue; }
        o.it.mesh.position.set(x, o.sp.y, WALL); o.it.mesh.scale.setScalar(1); u.uRun.value = 0;
        const near = Math.abs(f.hx - x), dir = m.is === 'curled' || m.is === 'held' ? (near < 9 ? (f.hx < x ? -1 : 1) : o.side) : e.vx < 0 ? -1 : 1; if (o.out < 0.3) o.side = dir; u.uDir.value = o.side;
        const out = m.is === 'spring' || m.is === 'hold' || m.is === 'back' ? Math.abs(e.x - x) : 0; o.out = out < o.out - 0.6 ? ease(o.out, out, 26) : out; o.up = ease(o.up, m.is === 'held' ? 1 : 0, m.is === 'held' ? 20 : 12); o.wake = ease(o.wake, m.is === 'curled' ? (near < 11 && near > 0 ? 0.0 : 0) : 1, m.is === 'crouch' ? 26 : 5); o.gone = clamp(o.gone + (m.is === 'gone' ? f.dt : -f.dt) * 1.5, 0, 1); o.soft = ease(o.soft, m.is === 'back' || m.is === 'rest' ? 1 : m.is === 'held' ? 0.28 : 0, 12);
        u.uOut.value = o.out; u.uUp.value = o.up; u.uTall.value = (0.5 + 0.5 * smooth(m.is === 'held' ? m.k : 1, 0, 0.5)) * (o.k === 0 ? 0.42 : o.k === 1 ? 0.24 : 1); u.uWake.value = o.wake; u.uGone.value = o.gone; u.uSoft.value = o.soft; u.uShake.value = m.is === 'held' ? 0.4 + 0.6 * (1 - smooth(m.k, 0.1, 0.5)) * 2 : m.is === 'crouch' ? m.k : 0;
        const dx = (f.hx - x) * o.side - (o.out > 0.5 ? o.out : 0), dy = f.hy + 0.5 - (o.sp.y + 0.8), l = Math.hypot(dx, dy) || 1; if (m.is === 'held') slack.set(0.25 * Math.sin(f.time * 9), -0.9); else slack.set(dx / l, dy / l); o.look.lerp(slack, 1 - Math.exp(-14 * f.dt)); u.uLook.value.copy(o.look); o.it.mesh.visible = o.gone < 0.999; o.f.visible = o.gone < 0.55; o.f.scale.y = ease(o.f.scale.y, m.is === 'held' && (e.stood ?? 0) > 0 ? 0.35 : 1, 25); }
      const cx = rootOf(cart.sp, s.enemies[cart.i]); cartMesh.position.x = cx; rolled += (cx - lastCart) / 0.34; lastCart = cx; for (const w of wheels) { w.o.position.x = cx + w.x; w.o.rotation.z = -rolled; }
      for (const g of gates) { const h = heldFor(s, g.o.held!), want = h > 0 ? 1.32 + (g.o.h - 1.40) * smooth(h / (SHADE.least + SHADE.more), 0.02, 0.62) : 0; g.up = want > g.up ? ease(g.up, want, 16) : want > 0 ? want : Math.max(0, g.up - f.dt * 9); if (won >= 0) g.up = ease(g.up, g.o.h - 0.1, 3); g.mesh.position.y = g.o.y + g.up; const t = g.thread.u; t.uTight.value = ease(t.uTight.value, h > 0 ? smooth(h, 0, 0.7) : 0, 14); t.uPluck.value = h > 0 ? 0.35 + 0.65 * smooth(0.9 - h, 0, 0.5) : ease(t.uPluck.value, 0, 5); }
      if (won >= 0) { const t = smooth(won, 0.2, 3.2) * TAU * 6; hands[0].rotation.z = -t / 12; hands[1].rotation.z = -t; } else hands[0].rotation.z = hands[1].rotation.z = 0;
      drops.update(f.dt);
    },
  };
}
