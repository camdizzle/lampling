/** What the captain leaves behind him: the shadow of his falling hat, his dripping wax, the steps it sets into, and every puff and splash. */
import * as THREE from 'three';
import { U } from '../art';
import { level } from '../level';
import { TALLOW } from '../sim';
import type { TallowState } from '../sim-tallow';
import { DK, NOISE, Soup, TAIL, at, clamp, h1, noise, shipMat, C } from './hauler-kit';
import { card, fixed } from './harbor-sky';
import { build } from './hauler-sails';

const smooth = THREE.MathUtils.smoothstep, SOFT = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } as const;

/** Dust, steam and drops of glowing wax. A fixed number of cards, used in turn. */
export class Puffs {
  static N = 120; mesh: THREE.Mesh; private a: THREE.InstancedBufferAttribute; private b: THREE.InstancedBufferAttribute; private c: THREE.InstancedBufferAttribute; private i = 0;
  constructor() {
    const g = card(), at4 = (k: string) => { const q = new THREE.InstancedBufferAttribute(new Float32Array(Puffs.N * 4), 4); q.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, q); return q; }; g.instanceCount = Puffs.N; this.a = at4('aA'); this.b = at4('aB'); this.c = at4('aC'); this.reset();
    this.mesh = fixed(g, new THREE.ShaderMaterial({ ...SOFT, uniforms: { uTime: U.uTime },
      vertexShader: `attribute vec4 aA, aB, aC; uniform float uTime; varying vec2 vU; varying float vT, vK, vS; void main(){ float t = (uTime - aA.w) / aC.x; vU = position.xy; vT = t; vK = aC.z; vS = fract(aA.w * 7.31 + aA.x * 3.1); if (t < 0.0 || t > 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        float s = uTime - aA.w, slow = aC.z < 0.5 ? (1.0 - exp(-3.0 * s)) / 3.0 : s; vec3 p = aA.xyz + aB.xyz * slow; p.y += 0.5 * aB.w * s * s; vec4 mv = viewMatrix * vec4(p, 1.0); float r = aC.y * (aC.z < 0.5 ? 0.45 + 1.1 * sqrt(t) : 1.0 - 0.5 * t); vec2 q = position.xy; if (aC.z > 0.5) { vec2 v = normalize((viewMatrix * vec4(aB.xy + vec2(0.0, aB.w * s), 0.0, 0.0)).xy + 1e-4); q = vec2(-v.y, v.x) * q.x + v * q.y * 1.7; } mv.xy += q * r; mv.z += 0.1; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying vec2 vU; varying float vT, vK, vS; ${NOISE} void main(){ float r = length(vU); if (r > 1.0) discard; if (vK > 0.5) { float a = smoothstep(1.0, 0.35, r), h = smoothstep(0.55, 0.1, r); gl_FragColor = vec4(mix(vec3(1.0, 0.34, 0.06), vec3(2.2, 1.35, 0.55), h) * a * (1.0 - vT * vT * 0.7), a * 0.85); }
        else { float n = vn(vU * 2.4 + vS * 20.0 + vT), a = smoothstep(1.0, 0.25, r + (n - 0.5) * 0.7) * (1.0 - vT) * (1.0 - vT) * 0.62; vec3 c = mix(vec3(0.42, 0.30, 0.52), vec3(1.0, 0.86, 0.72), clamp(0.55 + vU.y * 0.5 + (n - 0.5), 0.0, 1.0)); gl_FragColor = vec4(c * a, a); } ${TAIL} }` }), 9);
  }
  add(x: number, y: number, z: number, vx: number, vy: number, vz: number, g: number, life: number, size: number, hot = false) { const i = this.i; this.i = (i + 1) % Puffs.N; this.a.setXYZW(i, x, y, z, U.uTime.value); this.b.setXYZW(i, vx, vy, vz, g); this.c.setXYZW(i, life, size, hot ? 1 : 0, 0); this.a.needsUpdate = this.b.needsUpdate = this.c.needsUpdate = true; }
  /** A ring of dust along the floor. */
  ring(x: number, y: number, n: number, v: number, size: number) { for (let i = 0; i < n; i++) { const a = ((i + Math.random() * 0.6) / n) * 6.283; this.add(x + Math.cos(a) * 1.1, y + 0.15, 0.1 + Math.sin(a) * 0.9, Math.cos(a) * v, 0.8 + Math.random() * 1.6, Math.sin(a) * v * 0.7, 0, 0.6 + Math.random() * 0.4, size * (0.8 + Math.random() * 0.5)); } }
  splash(x: number, y: number, n: number, v: number, size = 0.12) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, k = 0.4 + Math.random() * 0.6; this.add(x, y, 0.4, Math.cos(a) * v * k, v * (0.7 + Math.random() * 0.7), Math.sin(a) * v * k * 0.5, -17, 0.5 + Math.random() * 0.3, size * (0.7 + Math.random() * 0.7), true); } }
  reset() { for (let i = 0; i < Puffs.N; i++) { this.a.setXYZW(i, 0, 0, 0, -99); this.c.setXYZW(i, 1, 0, 0, 0); } this.a.needsUpdate = this.c.needsUpdate = true; }
}

/** Where the hat will come down: a dark round on the boards, a gold ring that closes on it, and a shaft of shade above. */
export class Shade {
  group = new THREE.Group(); private u = { uTime: U.uTime, uK: { value: 0 }, uHold: { value: 0 }, uA: { value: 0 } }; private floor: THREE.Mesh; private shaft: THREE.Mesh;
  constructor() {
    const T = TALLOW; this.floor = new THREE.Mesh(new THREE.PlaneGeometry(6, 6).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ ...SOFT, uniforms: this.u, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, vertexShader: 'varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 vP; uniform float uTime, uK, uHold, uA; void main(){ vec2 p = vP * vec2(1.0, 0.95); float r = length(p), R = ${T.hit.toFixed(2)}, a = atan(p.y, p.x); float dark = smoothstep(R * mix(1.05, 1.0, uHold), R * mix(0.6, 0.86, max(uK * 0.7, uHold)), r) * mix(0.74, 0.86, uHold) * uA;
        float q = mix(2.7, R, max(uK * uK, uHold)), w = mix(0.07, 0.10, uHold), ring = smoothstep(w, w * 0.4, abs(r - q)) * (uHold > 0.5 ? 1.0 : step(0.35, fract(a * 2.5465 + uTime * 0.5))); vec3 gold = mix(vec3(0.85, 0.50, 0.22), vec3(2.3, 1.25, 0.42), uHold); ring *= uA * mix(0.75, 1.0, max(uK, uHold)); gl_FragColor = vec4(vec3(0.035, 0.012, 0.09) * dark * (1.0 - ring) + gold * ring, max(dark, ring)); ${TAIL} }` }));
    this.shaft = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), new THREE.ShaderMaterial({ ...SOFT, uniforms: this.u, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 vU; uniform float uTime, uK, uHold, uA; void main(){ float x = abs(vU.x - 0.5) * 2.0, in_ = smoothstep(1.0, 0.86, x), a = in_ * mix(0.10, 0.34, max(uK * 0.5, uHold)) * uA * smoothstep(1.0, 0.45, vU.y); float edge = smoothstep(0.05, 0.0, abs(x - 0.93)) * uHold * uA * (0.35 + 0.65 * step(0.4, fract(vU.y * 9.0 + uTime * 3.0))) * smoothstep(0.95, 0.3, vU.y); gl_FragColor = vec4(vec3(0.05, 0.02, 0.12) * a + vec3(1.9, 1.0, 0.36) * edge * 0.6, max(a, edge * 0.6)); ${TAIL} }` }));
    this.shaft.scale.set(TALLOW.hit * 2.15, 10, 1); this.shaft.position.z = -0.95; this.floor.position.z = 0.1; this.floor.renderOrder = 4; this.shaft.renderOrder = 4; this.group.add(this.floor, this.shaft); this.group.visible = false;
  }
  update(b: TallowState, dt: number) {
    const T = TALLOW, r = clamp(3 - b.hp, 0, 2), on = b.mode === 'aim' || b.mode === 'slam', u = this.u; u.uA.value += ((on ? 1 : 0) - u.uA.value) * (1 - Math.exp(-(on ? 14 : 20) * dt)); this.group.visible = u.uA.value > 0.02; if (!on) return;
    /* there from the first moment, and darker the nearer it is to stopping */ u.uK.value = b.mode === 'slam' ? 1 : Math.min(1, 0.4 + 0.6 * b.t / T.aim[r]); const h = b.still || b.mode === 'slam' ? 1 : 0; u.uHold.value += (h - u.uHold.value) * (1 - Math.exp(-(h ? 30 : 60) * dt)); this.group.position.set(b.bx, b.by + 0.025, 0); const lone = b.by > level.boss!.y + 0.1 ? 0.42 : 1; this.floor.scale.set(1, 1, lone);
  }
}

/** One step of set wax: its top flat at 0, w wide, drawn out into a few thin tears behind, so that one plainly walks before it and under it. */
function stepGeo(w: number, drop: number, seed: number) {
  const s = new Soup(), h = w / 2, col = (x: number, y: number, z: number, o: THREE.Color) => { o.set(0xc98a80).lerp(C(0xeec49a), clamp((y + 0.5) / 0.45, 0, 1)).multiplyScalar(0.92 + 0.12 * noise(x * 2, y * 3, z * 2)); }, g = new THREE.BoxGeometry(w, 0.3, 1.75, 16, 3, 8), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), low = clamp(0.5 - y / 0.3, 0, 1), e = Math.max(Math.abs(x) / h, Math.abs(z) / 0.875), k = 1 - 0.13 * low * smooth(e, 0.6, 1) - 0.02 * low; P.setXYZ(i, x * k, y - low * (0.02 + 0.13 * noise(x * 2.2 + seed, z * 2.4) * (1 - 0.8 * smooth(e, 0.75, 1))), z * k); } g.computeVertexNormals(); s.add(g, col, at(0, -0.15, 0.1));
  // a rounded, pale lip along the walked edge, and short tears under it
  const lip = new THREE.CapsuleGeometry(0.105, w - 0.21, 4, 10); lip.rotateZ(Math.PI / 2); s.add(lip, C(0xfff6de), at(0, -0.105, 0.93)); for (const e of [-1, 1]) { const q = new THREE.CapsuleGeometry(0.10, 1.4, 4, 8); q.rotateX(Math.PI / 2); s.add(q, C(0xfff0d2), at(e * (h - 0.10), -0.105, 0.12)); }
  const n = Math.round(w / 0.21); for (let i = 0; i < n; i++) { const x = -h + 0.14 + (i * (w - 0.28)) / (n - 1), l = 0.06 + 0.30 * Math.pow(h1(i * 3.7 + seed), 2), r = 0.075 + 0.035 * h1(i + seed); s.add(new THREE.CapsuleGeometry(r, l, 3, 7), col, at(x, -0.18 - l / 2, 0.90 - 0.05 * h1(i * 9), [1, 1, 0.8])); if (l > 0.17) s.add(new THREE.SphereGeometry(r * 1.2, 7, 6), DK.wax, at(x, -0.2 - l, 0.9, [1, 1.25, 0.85])); }
  // behind: long tears that ran down to the boards and stood
  const back = (x: number, y: number, z: number, o: THREE.Color) => { const u = clamp(1 + y / drop, 0, 1); o.set(0xb0708c).lerp(C(0xe8bc98), u).multiplyScalar(0.86 + 0.14 * noise(x * 3, y * 2, z * 3)); };
  const H = drop - 0.18, col_ = (x: number, z: number, top: number, bot: number, r: number, i: number, pin: boolean) => { const L = top - bot, c = new THREE.CylinderGeometry(1, 1, L, 8, 9), Q = c.attributes.position; for (let k = 0; k < Q.count; k++) { const u = clamp(Q.getY(k) / L + 0.5, 0, 1), R = r * (pin ? 0.30 + 1.5 * Math.pow(u, 2.2) + 0.12 * Math.sin(u * 11 + i) : 0.72 + 1.1 * Math.pow(u, 4) + 0.9 * Math.pow(1 - u, 5) + 0.14 * Math.sin(u * 14 + i * 2)); Q.setX(k, Q.getX(k) * R + 0.04 * Math.sin(u * 5 + i)); Q.setZ(k, Q.getZ(k) * R); } c.computeVertexNormals(); s.add(c, back, at(x, (top + bot) / 2, z)); };
  for (let i = 0; i < 6; i++) { const x = (i / 5 - 0.5) * (w * 0.80) + 0.10 * (h1(i + seed) - 0.5), r = 0.07 + 0.045 * h1(i * 5 + seed), z = -0.74 - 0.16 * h1(i * 7 + seed), whole = i === 1 || i === 4; if (whole) col_(x, z, -0.18, -drop, r, i, false); else { const l = H * (0.22 + 0.34 * h1(i * 3 + seed)); col_(x, z, -0.18, -0.18 - l, r, i, true); s.add(new THREE.SphereGeometry(r * 0.6, 7, 6), back, at(x + 0.02, -0.2 - l, z, [1, 1.4, 1])); s.add(new THREE.SphereGeometry(1, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2), back, at(x, -drop, z, [r * 1.7, H * 0.09, r * 1.5])); } }
  s.add(new THREE.SphereGeometry(1, 18, 6, 0, Math.PI * 2, 0, Math.PI / 2), C(0xc08a98), at(0, -drop, -0.75, [w * 0.42, 0.06, 0.36])); return build(s);
}
/** The captain's wax: a drop, a pool, a scalding fountain, and then a step for good. */
export class Wax {
  group = new THREE.Group(); private list: { step: THREE.Mesh; mat: THREE.MeshStandardMaterial; hot: THREE.Mesh; pool: THREE.Mesh; u: { uQ: { value: number } }; since: number; x: number; top: number }[] = [];
  constructor(private puffs: Puffs) {
    const a = level.boss!, tube = new THREE.CylinderGeometry(1, 1, 1, 40, 22, true).translate(0, 0.5, 0), lid = new THREE.SphereGeometry(1, 28, 8, 0, Math.PI * 2, 0, Math.PI / 2), disc = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
    a.wax!.forEach((w, k) => {
      const W = w.x1 - w.x0, x = (w.x0 + w.x1) / 2, mat = shipMat({ wake: 0.8, wax: true, rim: 0.35, min: 0.5 }, { roughness: 0.92 }); mat.emissive.set(0xff6a1c); mat.emissiveIntensity = 0; const step = new THREE.Mesh(stepGeo(W, w.top - a.y, k * 7), mat); step.castShadow = step.receiveShadow = true; step.position.set(x, w.top, 0);
      const u = { uTime: U.uTime, uQ: { value: 0 }, uH: { value: w.top - a.y }, uW: { value: W / 2 + 0.2 }, uS: { value: k * 3.7 } };
      const hot = new THREE.Mesh(tube, new THREE.ShaderMaterial({ uniforms: u, vertexShader: /* glsl */ `uniform float uTime, uQ, uH, uW, uS; varying vec3 vP; varying float vF; ${NOISE}
          void main(){ float a = atan(position.z, position.x), y = position.y, up = smoothstep(${(TALLOW.hot - 0.24).toFixed(2)}, ${TALLOW.hot.toFixed(2)}, uQ), c = cos(a), s = sin(a), e = pow(pow(abs(c), 5.0) + pow(abs(s), 5.0), -0.2); vec2 r = vec2(c * e * uW, s * e * 0.80); float lob = vn(vec2(a * 4.0 + uS, y * uH * 0.8 + uTime * 1.9)), foot = pow(1.0 - y, 6.0); r *= 0.90 + 0.12 * lob + 0.10 * foot; float Y = y * uH * up + y * 0.10 * sin(a * 5.0 + uTime * 9.0) * step(0.9, y);
            vP = vec3(a, y * uH, lob); vec3 p = vec3(r.x, Y, r.y + 0.1); vec4 mv = modelViewMatrix * vec4(p, 1.0); vF = s; gl_Position = projectionMatrix * mv; }`,
        fragmentShader: /* glsl */ `uniform float uTime, uQ, uH, uS; varying vec3 vP; varying float vF; ${NOISE} void main(){ vec2 q = vec2(vP.x * 3.2 + uS, vP.y * 1.1 + uTime * 2.4); q.x += 0.5 * vn(q * 0.7); float n = fbm(q), veins = smoothstep(0.35, 0.75, n), set = smoothstep(1.55, ${TALLOW.set.toFixed(2)}, uQ); vec3 c = mix(vec3(0.62, 0.07, 0.02), vec3(1.25, 0.46, 0.08), veins); c += vec3(1.0, 0.65, 0.2) * smoothstep(0.62, 0.85, n); c *= 0.75 + 0.35 * abs(vF); c += vec3(1.0, 0.5, 0.15) * smoothstep(0.14, 0.0, uH - vP.y) * 1.2; float crust = smoothstep(0.30, 0.55, vn(q * vec2(0.8, 0.5) + 7.0) + set - 0.62); c = mix(c, vec3(0.92, 0.66, 0.44) * (0.65 + 0.35 * abs(vF)), crust * set * 0.45); gl_FragColor = vec4(c, 1.0); ${TAIL} }` })); hot.position.set(x, a.y, 0); hot.frustumCulled = false;
      const cap = new THREE.Mesh(lid, new THREE.MeshBasicMaterial({ color: 0xffb040, toneMapped: false })); cap.name = 'cap'; hot.add(cap);
      const pool = new THREE.Mesh(disc, new THREE.ShaderMaterial({ ...SOFT, uniforms: u, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, vertexShader: `uniform float uW; varying vec2 vU; void main(){ vU = position.xz * 1.35; gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x * uW * 1.35, 0.0, position.z * 1.45, 1.0); }`,
        fragmentShader: `uniform float uTime, uQ, uS, uW; varying vec2 vU; ${NOISE} void main(){ float n = vn(vU * 2.6 + uS), a = atan(vU.y, vU.x), g = smoothstep(0.0, 0.62, uQ), r = length(vU) - 0.16 * (n - 0.5) - 0.06 * sin(a * 7.0 + uS), body = smoothstep(g, g - 0.08, r), glow = exp(-max(0.0, r - g) * 5.0) * g * 0.5, bub = smoothstep(0.74, 0.8, vn(vU * vec2(9.0, 6.0) + vec2(0.0, uTime * 2.0))); vec3 c = mix(vec3(0.95, 0.26, 0.04), vec3(1.8, 0.95, 0.28), 0.5 + 0.5 * sin(uTime * 9.0) * 0.4 + bub * 0.5); gl_FragColor = vec4(c * body + vec3(1.0, 0.36, 0.08) * glow * (1.0 - body), body); ${TAIL} }` })); pool.position.set(x, a.y + 0.03, 0.1); pool.renderOrder = 5;
      this.group.add(step, hot, pool); this.list.push({ step, mat, hot, pool, u, since: 9, x, top: w.top });
    });
  }
  update(b: TallowState, dt: number, time: number) {
    const T = TALLOW, a = level.boss!; this.list.forEach((o, k) => { const q = b.wax[k], set = q >= T.set, w = a.wax![k], cap = o.hot.children[0]; o.u.uQ.value = q; o.step.visible = set; o.pool.visible = q > 0 && !set; o.hot.visible = q > T.hot - 0.24 && !set;
      if (o.hot.visible) { const up = smooth(q, T.hot - 0.24, T.hot), wide = (w.x1 - w.x0) / 2 + 0.2; cap.position.set(0, (w.top - a.y) * up - 0.04, 0.1); cap.scale.set(wide * 0.93, 0.16 + 0.05 * Math.sin(time * 11 + k), 0.76); if (Math.random() < dt * 16) this.puffs.splash(o.x + (Math.random() - 0.5) * wide * 1.4, w.top, 1, 2.6, 0.11); }
      o.since = set ? o.since + dt : 0; const cool = Math.exp(-o.since * 1.5); o.mat.emissiveIntensity = 0.55 * cool; const squash = Math.exp(-o.since * 6) * Math.sin(o.since * 22); o.step.scale.set(1 + 0.02 * squash, 1, 1 + 0.03 * squash); });
  }
  onDrip(k: number) { const o = this.list[k]; this.puffs.splash(o.x, level.boss!.y + 0.2, 9, 3.6, 0.15); }
  onSet(k: number) { const o = this.list[k], W = level.boss!.wax![k].x1 - level.boss!.wax![k].x0; for (let i = 0; i < 12; i++) this.puffs.add(o.x + (Math.random() - 0.5) * W, level.boss!.y + Math.random() * (o.top - level.boss!.y), 0.5, (Math.random() - 0.5) * 2, 0.8 + Math.random() * 1.4, 0.6, 0.6, 0.8 + Math.random() * 0.5, 0.35 + Math.random() * 0.25); }
  reset() { for (const o of this.list) o.since = 9; }
}
