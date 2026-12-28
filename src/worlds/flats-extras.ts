/** What moves on the water of The Still Flats: rings from feet and creatures, the splash of a crossing, and the light that comes up through every pool. */
import * as THREE from 'three';
import type { Extras } from '../contracts';
import { NIGHT_GLSL } from '../art';
import { level } from '../level';
import { NOISE, base } from './noon-kit';
import { WATER, ageRings, clearRings, ring } from './flats-water';

const DROPS = 84, SPLASHES = 3;
/** Drops thrown up on this side and down on the other: the same splash, mirrored. Slots: x, z, seconds, size. */
function spray() {
  const g = new THREE.InstancedBufferGeometry(), n = DROPS * SPLASHES * 2, a = new Float32Array(n * 4), b = new Float32Array(n * 2); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  for (let i = 0; i < n; i++) { a.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4); b.set([Math.floor(i / 2 / DROPS), i % 2 ? -1 : 1], i * 2); } g.setAttribute('iA', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(b, 2)); g.instanceCount = n;
  const uSplash = { value: Array.from({ length: SPLASHES }, () => new THREE.Vector4(0, 0, 9, 1)) };
  const m = new THREE.ShaderMaterial({ uniforms: { ...base(), uSplash }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec4 iA; attribute vec2 iB; varying vec2 vQ; varying vec4 vC; uniform vec4 uSplash[${SPLASHES}]; ${NIGHT_GLSL} void main(){ vec4 s = uSplash[int(iB.x + 0.5)]; float t = s.z, a = iA.x * 6.283, rim = step(iA.w, 0.6), out0 = mix(0.5, 2.3, iA.y) * s.w, up = mix(mix(2.0, 4.8, iA.z), mix(5.0, 9.0, iA.z), 1.0 - rim) * sqrt(s.w), y = up * t - 9.5 * t * t; if (rim < 0.5) out0 *= 0.28;
      vec2 v = vec2(cos(a) * out0, up - 19.0 * t); vec3 p = vec3(s.x + cos(a) * (0.22 + out0 * t), y * iB.y, s.y + sin(a) * (0.16 + out0 * t * 0.7)); float alive = step(0.0, y) * step(t, 1.4), n = night01(nightField(p)); vQ = position.xy; vec2 d = normalize(vec2(v.x, v.y * iB.y) + 0.001), q = position.xy * vec2(0.026, 0.026 + 0.006 * length(v)) * (0.6 + iA.w) * (0.7 + 0.5 * s.w) * alive;
      vec4 m = viewMatrix * vec4(p, 1.0); m.xy += vec2(d.y, -d.x) * q.x + d * q.y; gl_Position = projectionMatrix * m; vC = mix(vec4(0.10, 0.12, 0.42, 1.0), vec4(0.26, 0.50, 0.72, 0.55), n) * smoothstep(1.2, 0.6, t); }`,
    fragmentShader: 'varying vec2 vQ; varying vec4 vC; void main(){ float d = length(vQ); if (d > 1.0) discard; gl_FragColor = vC * (0.55 + 0.45 * smoothstep(0.2, 0.7, length(vQ - vec2(-0.3, 0.3)))); }' });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 3; return { o, slots: uSplash.value };
}
/** The crown of a crossing: a thin torn sheet of water, both ways. */
function crown() {
  const g = new THREE.CylinderGeometry(1, 0.72, 1, 40, 6, true); g.translate(0, 0.5, 0); const uT = { value: 9 };
  const mat = new THREE.ShaderMaterial({ uniforms: { ...base(), uT }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vQ; varying float vN; uniform float uT; ${NIGHT_GLSL} void main(){ vQ = uv; float t = uT, r = 0.35 + 2.1 * t, h = 1.25 * sin(min(1.0, t * 2.3) * 3.1416) * (0.72 + 0.28 * sin(uv.x * 81.7)); vec4 w = modelMatrix * vec4(position.x * r * (0.8 + 0.2 * uv.y), position.y * h, position.z * r * 0.72, 1.0); vN = night01(nightField(w.xyz)); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec2 vQ; varying float vN; uniform float uT; ${NOISE} void main(){ float tear = vn(vec2(vQ.x * 40.0, vQ.y * 3.0 - uT * 6.0)), a = smoothstep(0.1 + vQ.y * 0.75, 0.35 + vQ.y * 0.75, tear + 0.25) * smoothstep(0.45, 0.1, uT) * (0.35 + 0.5 * vQ.y); gl_FragColor = vec4(mix(vec3(0.72, 0.80, 1.0), vec3(0.50, 0.90, 1.25), vN), a * 0.8); }` });
  const group = new THREE.Group(); for (const k of [1, -1]) { const o = new THREE.Mesh(g, mat); o.scale.y = k; o.frustumCulled = false; o.renderOrder = 3; group.add(o); } group.visible = false; return { group, uT };
}
/** By night noon shines up through the pools in long pale shafts; by day a little of the dark rises like breath. */
function shafts() {
  const G = level.gates ?? [], pos: number[] = [], uv: number[] = [], at: number[] = [], ix: number[] = [];
  for (const g of G) for (const [z, k] of [[-1.5, 0.86], [0.15, 1], [1.5, 0.86]]) for (const s of [1, -1]) { const b = pos.length / 3, w = g.w * k, x = g.x + (g.w - w) / 2; pos.push(x, 0, z, x + w, 0, z, x + w, 4.2 * s, z, x, 4.2 * s, z); uv.push(0, 0, 1, 0, 1, 1, 0, 1); for (let i = 0; i < 4; i++) at.push(g.x + z * 7, s); ix.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('iA', new THREE.Float32BufferAttribute(at, 2)); g.setIndex(ix);
  const m = new THREE.ShaderMaterial({ uniforms: { ...base(), ...WATER }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'attribute vec2 iA; varying vec2 vQ, vA; varying vec3 vW; void main(){ vQ = uv; vA = iA; vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vQ, vA; varying vec3 vW; uniform float uTime, uDay; ${NOISE} ${NIGHT_GLSL} void main(){ float open = abs(uDay), n = night01(nightField(vW)), e = smoothstep(0.0, 0.16, vQ.x) * smoothstep(1.0, 0.84, vQ.x), ray = 0.45 + 0.55 * vn(vec2(vQ.x * 9.0 + vA.x, uTime * 0.18)) + 0.35 * vn(vec2(vQ.x * 23.0 - uTime * 0.2, vA.x)), fall = pow(1.0 - vQ.y, 2.2);
      vec3 light = vec3(1.0, 0.80, 0.52) * e * ray * fall * 0.13; float wisp = smoothstep(0.42, 0.85, vn(vec2(vQ.x * 5.0 + vA.x + 0.4 * sin(uTime * 0.4 + vQ.y * 5.0), vQ.y * 4.2 - uTime * 0.35))) * e * pow(1.0 - vQ.y, 4.0) * 0.34;
      bool noon = (vA.y > 0.0) == (uDay > 0.0); gl_FragColor = (noon ? mix(vec4(vec3(0.16, 0.12, 0.46) * wisp, wisp), vec4(vec3(0.22, 0.50, 0.90) * wisp, 0.0), n) : vec4(light, 0.0)) * open * (vA.y > 0.0 ? 1.0 : 0.35); }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 1; return o;
}

export function createExtras(): Extras {
  const group = new THREE.Group(), drops = spray(), sheet = crown(); group.name = 'flats-extras'; group.add(drops.o, sheet.group, shafts());
  let slot = 0, stride = 0; const was = level.spawns.map(() => 0);
  const splash = (x: number, z: number, size: number) => { drops.slots[slot].set(x, z, 0, size); slot = (slot + 1) % SPLASHES; };
  return {
    group,
    update(s, f) {
      ageRings(f.dt); for (const v of drops.slots) v.z += f.dt; sheet.uT.value += f.dt; sheet.group.visible = sheet.uT.value < 0.45;
      // Every few steps on the flat leave a ring; so does standing still, now and then.
      if (s.grounded && f.hy < 0.05 && !s.won) { stride += Math.abs(s.vx) * f.dt + f.dt * 0.55; if (stride > 1.55) { stride = 0; ring(f.hx, 0.1, 0.3 + Math.min(0.35, Math.abs(s.vx) * 0.04)); } }
      for (let i = 0; i < was.length; i++) { const e = s.enemies[i]; if (level.spawns[i].kind !== 'skimmer' || !e.alive || Math.abs(e.x - f.hx) > 24 || was[i] === e.side + 1) continue; if (was[i]) { ring(e.x, 0, 0.8); splash(e.x, 0, 0.55); } was[i] = e.side + 1; }
    },
    onEvent(e) {
      if (e.type === 'cross') { ring(e.x, 0, 1.7); ring(e.x, 0, 0.9); splash(e.x, 0, 1.15); sheet.group.position.x = e.x; sheet.uT.value = 0; WATER.uCross.value.set(e.x, 0); }
      else if (e.type === 'land' && e.y < 0.05) ring(e.x, 0.1, 0.95); else if (e.type === 'jump' && e.y < 0.2) ring(e.x, 0.1, 0.6);
    },
    reset() { clearRings(); for (const v of drops.slots) v.z = 9; sheet.uT.value = 9; was.fill(0); stride = 0; },
  };
}
