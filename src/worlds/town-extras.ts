/** The Town That Slept Through: what moves. Fires that light with their flowers, the draughts one can see, smoke, and the manners of the sea: on every step of its way up it draws back a hand's breadth, as if it had come in without knocking. */
import * as THREE from 'three';
import { U } from '../art';
import type { Extras } from '../contracts';
import { level } from '../level';
import { SEA } from '../sea';
import { FIRES, SMOKE } from './town-near';
import { glows } from './town-kit-things';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v)), COL = (h: number) => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(3)}, ${c.g.toFixed(3)}, ${c.b.toFixed(3)})`; };

/** All fires as one mesh: a card for each, which shows embers when it is out only where somebody has already lit it once. */
function fires() {
  const n = FIRES.length, g = new THREE.InstancedBufferGeometry(), P = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0); g.index = P.index; g.setAttribute('position', P.attributes.position); g.setAttribute('uv', P.attributes.uv); g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(FIRES.flatMap(f => [f.x, f.y, f.z + 0.02, f.w])), 4)); const a = new THREE.InstancedBufferAttribute(new Float32Array(FIRES.flatMap(f => [f.h, 0])), 2); g.setAttribute('aH', a); g.instanceCount = n;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: U.uTime }, vertexShader: 'attribute vec4 aP; attribute vec2 aH; varying vec2 u; varying float on, sd; void main(){ u = uv; on = aH.y; sd = aP.x; gl_Position = projectionMatrix * viewMatrix * vec4(aP.x + position.x * aP.w, aP.y + position.y * aH.x, aP.z, 1.0); }',
    fragmentShader: `varying vec2 u; varying float on, sd; uniform float uTime; float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); } float v(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main(){ float t = uTime * 1.5 + sd * 7.0, x = u.x * 2.0 - 1.0, n = v(vec2(x * 2.4 + 3.0, u.y * 2.2 - t * 1.5)) * 0.65 + v(vec2(x * 5.0, u.y * 4.0 - t * 2.6)) * 0.35, top = (0.35 + 0.75 * n) * (1.0 - 0.55 * x * x) * mix(0.18, 1.0, on), f = smoothstep(0.0, 0.32, top - u.y), core = smoothstep(0.15, 0.6, top - u.y);
        vec3 c = mix(${COL(0xff5a10)}, ${COL(0xffb840)}, f) + ${COL(0xffe8a0)} * core * 0.7; float bed = smoothstep(0.16, 0.0, u.y) * (0.6 + 0.4 * v(vec2(x * 7.0, t * 0.5))); c = mix(c, ${COL(0xff4a10)}, bed * 0.6); gl_FragColor = vec4(c * (0.5 + 1.15 * on), clamp(f + bed, 0.0, 1.0) * smoothstep(0.02, 0.3, on)); }` })); m.frustumCulled = false; m.renderOrder = 2;
  return { mesh: m, on(i: number, k: number) { if (a.getY(i) !== k) { a.setY(i, k); a.needsUpdate = true; } } };
}
/** The draughts: threads of mother-of-pearl that run the way the water goes. One is seen as soon as its stove burns and the sea is in. */
function draughts() {
  const W = level.winds, per = 9, seg = 14, p: number[] = [], ix: number[] = []; for (let i = 0; i <= seg; i++) p.push(i / seg, -1, 0, i / seg, 1, 0); for (let i = 0; i < seg; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  const g = new THREE.InstancedBufferGeometry(); g.setIndex(ix); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const box: number[] = [], how: number[] = [], on = new Float32Array(W.length * per), a = new THREE.InstancedBufferAttribute(on, 1); a.setUsage(THREE.DynamicDrawUsage);
  W.forEach((w, k) => { for (let i = 0; i < per; i++) { box.push(w.x, w.y, w.w, w.h); how.push(w.vx ?? 0, w.vy ?? 0, (i + 0.5) / per, (k * 0.37 + i * 0.618) % 1); } }); g.setAttribute('aB', new THREE.InstancedBufferAttribute(new Float32Array(box), 4)); g.setAttribute('aV', new THREE.InstancedBufferAttribute(new Float32Array(how), 4)); g.setAttribute('aO', a); g.instanceCount = W.length * per;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uSea: SEA.uSea }, vertexShader: `attribute vec4 aB, aV; attribute float aO; uniform float uTime; uniform vec4 uSea[11]; varying float s, w, on; void main(){ s = position.x; w = position.y; on = aO; bool up = abs(aV.y) > abs(aV.x); float L = up ? aB.w : aB.z, C = up ? aB.z : aB.w, v = up ? aV.y : aV.x, len = min(1.0, 2.6 / L) * (0.7 + 0.6 * aV.w), t = fract(uTime * abs(v) * 0.42 / L * (0.8 + 0.4 * aV.w) + aV.w * 7.0), q = t * (1.0 + len) - len * (1.0 - s); on *= step(0.0, q) * step(q, 1.0) * smoothstep(0.0, 0.1, q) * smoothstep(1.0, 0.88, q);
      float al = v > 0.0 ? q * L : L - q * L, ac = C * (0.12 + 0.76 * aV.z) + 0.10 * sin(q * L * 1.7 + aV.w * 20.0 + uTime) , wd = 0.036 * (0.35 + sin(s * 3.1416)); vec3 P = up ? vec3(aB.x + ac + w * wd, aB.y + al, 0.62 - 1.7 * aV.w) : vec3(aB.x + al, aB.y + ac + w * wd, 0.62 - 1.7 * aV.w); on *= smoothstep(0.05, -0.25, P.y - uSea[0].x); gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0); }`,
    fragmentShader: `varying float s, w, on; void main(){ float a = (1.0 - w * w) * sin(s * 3.1416) * on; gl_FragColor = vec4(mix(${COL(0xffb070)}, ${COL(0xfff4e0)}, s) * a * 0.95, 1.0); }` })); m.frustumCulled = false; m.renderOrder = 5;
  return { mesh: m, on(k: number, v: number) { if (on[k * per] !== v) { for (let i = 0; i < per; i++) on[k * per + i] = v; a.needsUpdate = true; } } };
}
/** Smoke of the lit chimneys: round puffs, lit from below, one after the other; a big one when he comes out with it. Every fourth is a ring. */
function smoke() {
  const N = 72, g = new THREE.InstancedBufferGeometry(), P = new THREE.PlaneGeometry(2, 2); g.index = P.index; g.setAttribute('position', P.attributes.position); const at = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4), k = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); at.setUsage(THREE.DynamicDrawUsage); k.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aP', at); g.setAttribute('aK', k); g.instanceCount = N;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: {}, vertexShader: 'attribute vec4 aP; attribute vec3 aK; varying vec2 u; varying vec3 q; void main(){ u = position.xy; q = aK; vec4 m = viewMatrix * vec4(aP.xyz, 1.0); m.xy += position.xy * aP.w; gl_Position = projectionMatrix * m; }',
    fragmentShader: `varying vec2 u; varying vec3 q; void main(){ float r = length(u), a = q.y < 0.5 ? smoothstep(1.0, 0.1, r) : smoothstep(0.26, 0.0, abs(r - 0.68)) * 0.8; vec3 c = mix(${COL(0xffc090)}, ${COL(0xf4e8d8)}, smoothstep(-0.7, 0.6, u.y)); c = mix(c * 0.8, ${COL(0xff9a50)}, q.z * smoothstep(0.4, -0.9, u.y)); if (q.y > 1.5) { a = smoothstep(1.0, 0.0, r); c = ${COL(0xffc060)} * 1.6; } a *= q.x; if (a < 0.004) discard; gl_FragColor = vec4(c, a); }` })); m.frustumCulled = false; m.renderOrder = 4;
  const ps = Array.from({ length: N }, () => ({ x: 0, y: -99, z: 0, vx: 0, vy: 0, t: 9, life: 1, s: 1, kind: 0, a: 0 })); let next = 0;
  const puff = (x: number, y: number, z: number, vx: number, vy: number, s: number, life: number, kind = 0, a = 0.5) => { Object.assign(ps[next++ % N], { x, y, z, vx, vy, s, life, kind, a, t: 0 }); };
  return { mesh: m, puff, clear() { for (const p of ps) p.t = 9; }, update(dt: number) { ps.forEach((p, i) => { p.t += dt; const u = p.t / p.life; if (u >= 1) { at.setXYZW(i, 0, -99, 0, 0); k.setXYZ(i, 0, 0, 0); return; } p.x += p.vx * dt; p.y += p.vy * dt; p.vx += (0.35 - p.vx) * dt * 0.6; p.vy *= 1 - dt * (p.kind === 2 ? 0.9 : 0.5); at.setXYZW(i, p.x, p.y, p.z, p.kind === 2 ? p.s * (1 - u) : p.s * (0.45 + 1.1 * Math.sqrt(u))); k.setXYZ(i, p.a * Math.min(1, u * 8) * (1 - u) ** 1.2, p.kind, 1 - u); }); at.needsUpdate = k.needsUpdate = true; } };
}

export function createExtras(): Extras {
  const group = new THREE.Group(), F = fires(), D = draughts(), Q = smoke(), lit = glows(FIRES.map(f => ({ x: f.x, y: f.y + 0.3, z: f.z + 0.4, s: 2.8, c: 0xff7a24, a: 0.62, wake: true }))); group.name = 'town extras'; group.add(F.mesh, D.mesh, Q.mesh, lit.mesh);
  const burn = FIRES.map(() => 0), pull = level.winds.map(() => 0), due = SMOKE.map((_, i) => i * 0.7), many = SMOKE.map(() => 0); let sea: THREE.Object3D | null = null, shy = 0, away = 0;
  return {
    group,
    reset() { burn.fill(0); pull.fill(0); Q.clear(); shy = away = 0; },
    onEvent(e) {
      if (e.type === 'tide-step') shy = 0.0001;
      if (e.type === 'chimney') { for (let i = 0; i < 9; i++) Q.puff(e.x + (i - 4) * 0.22, e.y + 0.2, -0.9 + (i % 3) * 0.3, (i - 4) * 0.55, 2.6 + (i % 4) * 0.5, 0.55 + (i % 3) * 0.2, 1.5 + (i % 3) * 0.3, 0, 0.6); Q.puff(e.x, e.y + 0.6, -0.4, 0, 3.4, 1.5, 1.6, 1, 0.8); for (let i = 0; i < 12; i++) Q.puff(e.x + Math.sin(i * 2.4) * 0.7, e.y, 0.3, Math.sin(i * 2.4) * 2.2, 4 + (i % 5), 0.12, 1.1 + (i % 4) * 0.2, 2, 1); }
      if (e.type === 'draw') for (let i = 0; i < 6; i++) Q.puff(e.x, e.y, 0.2, Math.sin(i * 1.9) * 1.6, 1.4 + (i % 3) * 0.7, 0.11, 1, 2, 1);
    },
    update(s, f) {
      const dt = Math.min(f.dt, 0.05), t = s.noon?.tide; sea ??= group.parent?.children.find(o => o.name === 'sea') ?? null;
      FIRES.forEach((q, i) => { const to = q.wake === undefined || s.glow[q.wake] > 0 ? 1 : 0; burn[i] += (to - burn[i]) * (1 - Math.exp(-dt * (to ? 2.4 : 1))); if (Math.abs(burn[i] - to) < 0.004) burn[i] = to; F.on(i, burn[i]); lit.on(i, burn[i] * (0.9 + 0.1 * Math.sin(f.time * 9 + i * 3))); });
      level.winds.forEach((w, k) => { const to = w.wake === undefined || s.glow[w.wake] > 0 ? 1 : 0; pull[k] += (to - pull[k]) * (1 - Math.exp(-dt * 1.8)); if (Math.abs(pull[k] - to) < 0.004) pull[k] = to; D.on(k, pull[k]); });
      SMOKE.forEach((q, i) => { if (Math.abs(q.x - f.hx) > 34 || !(q.wake === undefined || s.glow[q.wake] > 0)) return; due[i] -= dt; if (due[i] < 0) { due[i] = 1.15 + 0.35 * Math.sin(i * 5 + many[i] * 2.3); many[i]++; const ring = many[i] % 4 === 0; Q.puff(q.x + ((many[i] % 3) - 1) * 0.6, q.y, q.z, 0.12, ring ? 1.5 : 1.05, ring ? 0.7 : 0.85, ring ? 4.2 : 5, ring ? 1 : 0, ring ? 0.7 : 0.42); } });
      Q.update(dt);
      // Shy: while it rests on a step it goes back a little and comes again. Only the picture does this; what is wet stays what it is.
      if (t && shy > 0) { if (t.rest > 0) shy = Math.min(1, shy + dt / 0.5); else shy = 0; } const to = shy > 0 ? -0.42 * Math.sin(clamp01(shy) * Math.PI) : 0; away += (to - away) * (1 - Math.exp(-dt * 16)); if (Math.abs(away) > 0.001 && sea) { SEA.uSea.value[0] += away; } if (sea) sea.position.y = Math.abs(away) > 0.001 ? away : 0;
    },
  };
}
