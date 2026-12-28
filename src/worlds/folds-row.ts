/** The long row comes down: the tall cases behind it fall one into the next, and at the runner's back every night in them breaks like a wave. */
import * as THREE from 'three';
import { U } from '../art';
import { level } from '../level';
import type { State } from '../sim';
import { Bench, C, K, P, SILKS, clamp, h1, lerp, type Craft } from './folds-kit';
import { NOISE, TAIL } from './noon-kit';

/** The cases: how wide, high, deep, how far apart, and how far ahead of the wave each one goes. */
const CASE = { w: 2.5, h: 11.5, d: 1.5, step: 3.7, ahead: 8.6, z: -6.6 }, SPILL = 9;
function caseGeometry() {
  const b = new Bench(), { w, h, d } = CASE, o: Craft = { c: P.lime, seed: 2 }; b.box(-w, 0, 0, 0, h, d, { ...o }, 'fn'); b.panel([-w, 0, d], [1, 0, 0], [0, 1, 0], w, h, { k: K.cells, c: P.lime, seed: 7 }); b.box(-w - 0.1, h, -0.05, 0.1, h + 0.22, d + 0.1, { c: P.limeWarm }, 'f'); b.box(-w - 0.06, 0, d - 0.02, 0.06, 0.3, d + 0.08, { c: P.limeWarm }, 'f'); for (const x of [-w, -0.12]) b.panel([x, 0.3, d + 0.02], [1, 0, 0], [0, 1, 0], 0.12, h - 0.3, o); return b.build();
}
const WAVE_VERT = /* glsl */ `
  uniform float uTime, uTall; varying vec3 vP; varying vec2 vS; varying float vL; ${NOISE}
  // The profile of a breaker, from the heap far behind over the crest to its foot.
  vec2 prof(float s){ vec2 p[8] = vec2[8](vec2(-17.0, 0.5), vec2(-11.0, 1.7), vec2(-5.6, 3.6), vec2(-1.9, 6.3), vec2(1.2, 5.9), vec2(1.0, 4.1), vec2(-1.0, 2.2), vec2(0.7, 0.0)); float t = s * 5.0, i = min(4.0, floor(t)), f = t - i; int k = int(i); vec2 a = p[k], b = p[k + 1], c = p[k + 2], d = p[k + 3]; return 0.5 * (2.0 * b + (c - a) * f + (2.0 * a - 5.0 * b + 4.0 * c - d) * f * f + (3.0 * b - 3.0 * c + d - a) * f * f * f); }
  vec3 at(float s, float z){ vec2 q = prof(s); float n = vn(vec2(s * 9.0 - uTime * 2.6, z * 1.1 + 3.0)), m = vn(vec2(s * 23.0 - uTime * 5.2, z * 2.3)); q.y *= 0.86 + 0.34 * vn(vec2(z * 0.9 + uTime * 1.3, uTime * 0.8)); q += vec2(0.5, 0.9) * (n - 0.5) * 1.3 + (m - 0.5) * 0.5; float edge = smoothstep(0.75, 1.3, z); q.y *= 1.0 - 0.45 * edge; q.x -= edge * 1.3; return vec3(q.x * mix(0.7, 1.0, uTall), max(0.0, q.y) * uTall, z); }
  void main(){ float s = position.x, z = position.z; vec3 p = at(s, z), a = at(s + 0.012, z), b = at(s, z + 0.12), n = cross(b - p, a - p); n = dot(n, n) > 1e-9 ? normalize(n) : vec3(0.0, 1.0, 0.0); vS = vec2(s, z); vec4 w = modelMatrix * vec4(p, 1.0); vP = w.xyz; vec3 v = normalize(cameraPosition - w.xyz); if (dot(n, v) < 0.0) n = -n; vL = 0.30 + 0.70 * max(0.0, dot(n, normalize(vec3(-0.35, 0.75, 0.6)))); gl_Position = projectionMatrix * viewMatrix * w; }`;
const WAVE_FRAG = /* glsl */ `
  varying vec3 vP; varying vec2 vS; varying float vL; uniform float uTime; ${NOISE}
  const vec3 SILK[10] = vec3[10](${SILKS.map(q => `vec3(${q.r.toFixed(4)}, ${q.g.toFixed(4)}, ${q.b.toFixed(4)})`).join(', ')});
  void main(){ float s = vS.x * 17.0 - uTime * 3.4 + 1.6 * vn(vec2(vS.y * 0.9, vS.x * 7.0 - uTime)) + vS.y * 0.55, id = floor(s), f = fract(s), px = fwidth(s) + 1e-4; float h = h21(vec2(id, 3.0));
    vec3 c = SILK[int(h21(vec2(id, 9.0)) * 9.99)] * 1.5 + vec3(0.02, 0.015, 0.06); c *= vL * (0.55 + 0.75 * f); c += vec3(0.09, 0.08, 0.30) * pow(max(vL, 0.0), 4.0) * 0.6;
    // Every one of them has its hem, and its stars.
    float hem = smoothstep(0.90 - px, 0.90 + px, f); c = mix(c, vec3(0.40, 0.30, 0.78) * (0.25 + 0.8 * vL), hem * step(px, 0.6)); c = mix(c, vec3(1.0, 0.70, 0.30) * vL, smoothstep(0.03 + px, 0.0, abs(f - 0.90)) * 0.7);
    vec2 g = vec2(vS.y * 3.6 + h * 9.0, s * 2.2), i = floor(g); float st = smoothstep(0.26, 0.0, length(fract(g) - 0.5 - 0.5 * (vec2(h21(i), h21(i + 4.0)) - 0.5))) * step(0.70, h21(i + 1.7)); c += vec3(0.8, 0.88, 1.0) * st * (1.0 - hem) * (1.2 + sin(uTime * 7.0 + h21(i) * 6.28));
    gl_FragColor = vec4(c, 1.0); ${TAIL} }`;

export class Row {
  group = new THREE.Group(); private n: number; private at: number[] = []; private t: number[] = []; private a: number[] = []; private cases: THREE.InstancedMesh; private spill: THREE.InstancedMesh; private foam: THREE.InstancedMesh; private wave: THREE.Mesh; private u = { uTime: U.uTime, uTall: { value: 0 } }; private x = 0; private lead = -1e9; private D = new THREE.Object3D(); private asleep = false;
  constructor(mat: THREE.Material, pad: THREE.BufferGeometry) {
    const r = level.rush!; for (let x = r.x0 - 4.6; x < r.x1 + 0.6; x += CASE.step) { this.at.push(x); this.t.push(-1); this.a.push(0); } this.n = this.at.length; const N = this.n;
    this.cases = new THREE.InstancedMesh(caseGeometry(), mat, N); this.spill = new THREE.InstancedMesh(pad, mat, N * SPILL); this.foam = new THREE.InstancedMesh(pad, mat, 44);
    for (const [m, k] of [[this.spill, 3.1], [this.foam, 7.7]] as [THREE.InstancedMesh, number][]) for (let i = 0; i < m.count; i++) m.setColorAt(i, SILKS[Math.floor(h1(i * k) * 10)]); for (let i = 0; i < N; i++) this.cases.setColorAt(i, C(0xffffff).multiplyScalar(0.86 + 0.14 * h1(i)));
    for (const m of [this.cases, this.spill, this.foam]) { m.castShadow = m === this.cases; m.receiveShadow = true; m.frustumCulled = false; this.group.add(m); }
    const g = new THREE.PlaneGeometry(1, 1, 90, 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + 0.5, 0, lerp(-3.6, 1.3, p.getY(i) + 0.5)); g.deleteAttribute('normal'); g.deleteAttribute('uv');
    this.wave = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: WAVE_VERT, fragmentShader: WAVE_FRAG, side: THREE.DoubleSide })); this.wave.frustumCulled = false; this.group.add(this.wave); this.reset();
  }
  reset() { this.t.fill(-1); this.a.fill(0); this.u.uTall.value = 0; this.asleep = false; }
  update(s: State, dt: number, time: number, hx: number) {
    const r = level.rush!, q = s.noon!.rush!, on = q.x !== null, near = hx > r.x0 - 30 && hx < r.x1 + 26; this.group.visible = near; if (!near && !on) return; if (on) this.x = q.x!; if (on) this.lead = Math.max(this.lead, q.x! + CASE.ahead, Math.min(hx - 0.8, q.x! + 14)); else this.lead = -1e9; const front = on ? this.lead : q.over ? 1e9 : -1e9;
    let moving = on; const D = this.D, N = this.n;
    for (let i = 0; i < N; i++) {
      if (front > this.at[i]) { if (this.t[i] < 0) this.t[i] = q.over ? 9 : 0; this.t[i] += dt; } else if (this.t[i] >= 0) { this.t[i] = -1; }
      // Falls onto the next one, bounces once, and is carried down with it. Stood up again it comes back by itself.
      const t = this.t[i], rest = i === N - 1 ? 0.55 : 0.93, to = t < 0 ? 0 : rest * (t < 0.85 ? Math.pow(t / 0.85, 2.4) : 1 - 0.10 * Math.abs(Math.sin((t - 0.85) * 7)) * Math.exp(-(t - 0.85) * 4)); if (t < 0) this.a[i] += (0 - this.a[i]) * Math.min(1, dt * 5); else this.a[i] = to; if (t >= 0 ? t < 4 : this.a[i] > 0.002) moving = true;
      D.position.set(this.at[i], 0, CASE.z); D.rotation.set(0, 0, -this.a[i]); D.scale.set(1, 1 + 0.10 * (h1(i * 3.3) - 0.5), 1); D.updateMatrix(); this.cases.setMatrixAt(i, D.matrix);
      for (let k = 0; k < SPILL; k++) {
        const j = i * SPILL + k, sd = j * 1.37, t0 = 0.28 + 0.6 * h1(sd), f = t - t0; if (t < 0 || f < 0) { D.scale.setScalar(0); D.updateMatrix(); this.spill.setMatrixAt(j, D.matrix); continue; }
        const y0 = 3.5 + 7.5 * h1(sd + 1), a0 = 0.3, px = this.at[i] - 1.2 + Math.sin(a0) * y0, vy = 1.5 + 3 * h1(sd + 2), vx = 3 + 5 * h1(sd + 3), floor = 0.02 + 0.14 * Math.floor(h1(sd + 4) * 4), land = (vy + Math.sqrt(vy * vy + 2 * 24 * Math.max(0, y0 - floor))) / 24, g = Math.min(f, land), down = f >= land, z = lerp(CASE.z + CASE.d, -3.4 + 1.1 * h1(sd + 5), g / land), y = Math.max(floor, y0 + vy * g - 12 * g * g);
        D.position.set(px + vx * g, y, z); D.rotation.set(down ? 0 : f * (5 + 6 * h1(sd + 6)), h1(sd + 7) * 0.8 - 0.4, down ? 0 : -f * (4 + 7 * h1(sd + 8))); D.scale.set(1.15, 0.16, 0.85); D.updateMatrix(); this.spill.setMatrixAt(j, D.matrix);
      }
    }
    const k = this.u.uTall, was = k.value; k.value = clamp(was + (on ? dt * 2.4 : -dt * 1.1), 0, 1); this.wave.visible = this.foam.visible = k.value > 0.01; this.wave.position.x = this.x - 0.4;
    if (this.foam.visible) { for (let i = 0; i < this.foam.count; i++) { const sd = i * 2.13, T = 0.75 + 0.5 * h1(sd), c = time / T + h1(sd + 1), n = Math.floor(c), f = c - n, a = h1(sd + n * 7.1), v = 5 + 6 * h1(sd + n * 3.3); D.position.set(this.x - 2.4 + 2.4 * a + v * f * 0.62, (4.6 + 1.8 * a + 5.2 * f - 11.5 * f * f) * k.value, -2.6 + 3.4 * h1(sd + n * 1.9)); D.rotation.set(f * 7, a * 6, -f * 9); const w = (0.45 + 0.5 * h1(sd + 5)) * Math.min(1, f * 6) * k.value; D.scale.set(w * 1.1, 0.13, w * 0.9); D.updateMatrix(); this.foam.setMatrixAt(i, D.matrix); } this.foam.instanceMatrix.needsUpdate = true; moving = true; }
    if (moving || !this.asleep) { this.cases.instanceMatrix.needsUpdate = this.spill.instanceMatrix.needsUpdate = true; } this.asleep = !moving;
  }
}
