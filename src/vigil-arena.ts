/** What Old Vigil does to the floor: the soft column of his gaze, the shadow of his bill, the long place to sit beside him, and loose feathers. */
import * as THREE from 'three';
import { NIGHT_GLSL } from './art';
import { level } from './level';
import { VIGIL, type State, type VigilState } from './sim';
import { gathering } from './sim-vigil';
import { clamp, damp, smooth } from './actors-kit';
import { NOISE, TAIL, base } from './worlds/noon-kit';
import { DUSK } from './vigil-light';
import { C, Plumes, plumeMat } from './vigil-plume';

const PREMULTIPLIED = { transparent: true, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } as const;
/** Light falling from his eyes to the floor. Honey on white paper, a pale shaft inside the night. */
class Beam {
  u = { ...base(), uFrom: { value: new THREE.Vector3() }, uTo: { value: new THREE.Vector3() }, uOn: { value: 0 }, uK: DUSK }; mesh: THREE.Mesh;
  constructor() {
    const g = new THREE.CylinderGeometry(1, 1, 1, 28, 10, true); g.translate(0, 0.5, 0);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...PREMULTIPLIED, uniforms: this.u, side: THREE.DoubleSide,
      vertexShader: 'uniform vec3 uFrom, uTo; varying vec3 vW, vN; varying float vU; void main(){ float u = 1.0 - position.y; vU = u; vN = vec3(position.x, 0.0, position.z); vec3 p = mix(uFrom, uTo, u) + vec3(position.x, 0.0, position.z * 0.62) * mix(0.42, 1.32, u); vW = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }',
      fragmentShader: /* glsl */ `varying vec3 vW, vN; varying float vU; uniform float uTime, uOn, uK; ${NOISE} ${NIGHT_GLSL}
        void main(){ vec3 V = normalize(cameraPosition - vW); float f = abs(dot(normalize(vN), normalize(vec3(V.x, 0.0, V.z)))), n = night01(nightField(vW)), dust = vn(vec2(vN.x * 3.0 + uTime * 0.15, vU * 7.0 - uTime * 0.5)) * vn(vec2(vN.x * 9.0, vU * 3.0 + uTime * 0.2));
          float a = pow(f, 1.6) * smoothstep(0.0, 0.10, vU) * (0.55 + 0.45 * vU) * (0.72 + 0.8 * dust) * uOn; vec3 day = mix(vec3(1.0, 0.71, 0.26), vec3(1.0, 0.86, 0.50), smoothstep(0.2, 0.7, uK)), dark = vec3(1.0, 0.90, 0.62);
          gl_FragColor = vec4(mix(day * a * 0.42, dark * a * 0.30, n), a * mix(0.42, 0.06, n)); ${TAIL} }` })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 6;
  }
}
/** The place beside him: how round its ends are, and half the length of its straight part. Its rim is exactly the simulation's. */
const ROUND = 1.6, STRAIGHT = (VIGIL.seat[1] - VIGIL.seat[0]) / 2 - ROUND;
/** Round marks lying on the floor. `kind`: 0 where he looks, 1 his bill's shadow, 2 the place beside him. */
class Mark {
  u; mesh: THREE.Mesh;
  constructor(kind: 0 | 1 | 2, size: number, long = 0) {
    this.u = { ...base(), uOn: { value: 0 }, uR: { value: 1 }, uFill: { value: 0 }, uAim: { value: 0 }, /** half the length of its straight part */ uLong: { value: long } };
    const g = new THREE.PlaneGeometry(size + long * 2, size); g.rotateX(-Math.PI / 2);
    const paint = [
      // An eyelid of light: bright rim, a paler middle, and a wisp reaching towards the flower he is after.
      'float ring = smoothstep(0.16, 0.0, abs(r - 1.18)), in_ = smoothstep(1.25, 0.95, r), wisp = exp(-abs(p.y) * 3.2) * smoothstep(0.9, 1.6, p.x * uAim) * smoothstep(3.6, 1.4, p.x * uAim) * (0.6 + 0.4 * sin(p.x * uAim * 6.0 - uTime * 9.0)) * abs(uAim); a = (ring * 0.8 + in_ * 0.42 + wisp * 0.75) * uOn; c = mix(vec3(1.0, 0.66, 0.20), vec3(1.0, 0.90, 0.62), n); solid = mix(0.95, 0.25, n); a *= mix(1.0, 0.75, n);',
      'float s = smoothstep(uR + 0.28, uR - 0.12, r + 0.05 * sin(atan(p.y, p.x) * 5.0)), ring = smoothstep(0.11, 0.0, abs(r - uR - 0.12)), boom = smoothstep(0.30, 0.0, abs(r - uFill * 3.4)) * (1.0 - uFill) * step(0.01, uFill); a = s * uOn * mix(0.72, 0.6, n) + ring * uOn * mix(0.55, 0.95, n) + boom * 0.7; c = mix(vec3(0.10, 0.15, 0.46), vec3(0.72, 0.80, 1.25), n * clamp(ring + boom, 0.0, 1.0)); if (n > 0.5) c = mix(vec3(0.0, 0.0, 0.05), c, clamp(ring + boom, 0.0, 1.0)); c = mix(c, vec3(0.94, 0.88, 0.8), boom * (1.0 - n) * 0.8);',
      // A long pool of lamplight with an unbroken rim. Rings keep closing in on it until somebody sits down; then it fills.
      `p.x -= clamp(p.x, -uLong, uLong); p.y = vP.y; r = length(p); float beat = 0.5 + 0.5 * sin(uTime * 3.2), in_ = 1.0 - smoothstep(R - 0.03, R + 0.03, r), ring = smoothstep(0.17, 0.05, abs(r - R + 0.10)), call = fract(uTime * 0.55), wave = smoothstep(0.20, 0.0, abs(r - R * (1.0 - call))) * sin(call * 3.1416) * (1.0 - uFill), full = smoothstep(R * uFill + 0.04, R * uFill - 0.12, r) * step(0.01, uFill), halo = exp(-max(0.0, r - R) * 3.2) * (1.0 - in_);
        a = (ring * (0.90 + 0.10 * beat) + in_ * (0.26 + 0.12 * beat) + wave * 0.42 + full * 0.62 + halo * (0.16 + 0.12 * beat)) * uOn; c = mix(vec3(1.0, 0.58, 0.16), vec3(1.0, 0.82, 0.48), clamp(ring * 0.5 + full + wave * 0.5, 0.0, 1.0)) * (1.0 + 0.45 * ring + 0.25 * full); solid = mix(0.95, 0.55, n);`,
    ][kind];
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...PREMULTIPLIED, uniforms: { ...this.u, uK: DUSK }, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8,
      vertexShader: 'varying vec3 vW; varying vec2 vP; void main(){ vP = position.xz; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: /* glsl */ `varying vec3 vW; varying vec2 vP; uniform float uTime, uOn, uR, uFill, uAim, uLong, uK; const float R = ${ROUND.toFixed(2)}; ${NIGHT_GLSL}
        void main(){ vec2 p = vec2(vP.x, vP.y * 1.25); float r = length(p), n = night01(nightField(vW)), a = 0.0, solid = 1.0; vec3 c = vec3(0.0); ${paint} a = clamp(a, 0.0, 1.0); if (a < 0.003) discard; gl_FragColor = vec4(c * a, a * solid); ${TAIL} }` })); this.mesh.renderOrder = 4 + kind * 0.1;
  }
  at(x: number, y: number) { this.mesh.position.set(x, y + 0.035, -0.12); this.mesh.visible = this.u.uOn.value > 0.004 || this.u.uFill.value > 0.001; }
}

/** Lamplight standing up from the rim of the place beside him, so that it is found from anywhere in the arena. */
class Shaft {
  u = { ...base(), uOn: { value: 0 }, uFill: { value: 0 } }; mesh: THREE.Mesh;
  constructor() {
    const pos: number[] = [], nor: number[] = [], idx: number[] = [], n = 56; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, x = Math.cos(a), z = Math.sin(a), e = Math.sign(Math.round(x * 1e4)) * STRAIGHT; for (const y of [0, 0.12, 0.4, 1]) { pos.push(e + x * ROUND, y, z * ROUND); nor.push(x, 0, z); } if (i < n) for (let j = 0; j < 3; j++) { const k = i * 4 + j; idx.push(k, k + 1, k + 4, k + 1, k + 5, k + 4); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...PREMULTIPLIED, uniforms: this.u, side: THREE.DoubleSide,
      vertexShader: 'varying vec3 vW, vN; varying float vU; void main(){ vU = position.y; vN = normal; vec4 w = modelMatrix * vec4(position.x, position.y * 2.7, position.z, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: /* glsl */ `varying vec3 vW, vN; varying float vU; uniform float uTime, uOn, uFill; ${NOISE} ${NIGHT_GLSL}
        void main(){ vec3 V = normalize(cameraPosition - vW); float n = night01(nightField(vW)), end_ = smoothstep(0.05, 0.85, abs(dot(normalize(vN), normalize(vec3(V.x, 0.0, V.z))))), foot = exp(-vU * 9.0), up = pow(1.0 - vU, 2.0), motes = smoothstep(0.70, 0.95, vn(vec2(vW.x * 3.2 + 7.0 * sign(vN.z), vU * 7.0 - uTime * 0.9)));
          float a = uOn * (0.80 + 0.20 * sin(uTime * 3.2)) * (up * (0.12 + 0.16 * uFill) + foot * 0.20 + motes * up * 0.32) * end_; gl_FragColor = vec4(mix(vec3(1.0, 0.56, 0.16), vec3(1.0, 0.72, 0.34), max(uFill, foot)) * a, a * mix(0.75, 0.10, n)); ${TAIL} }` })); this.mesh.renderOrder = 6; this.mesh.frustumCulled = false; this.mesh.visible = false;
  }
}

/** Dusk drawn up out of every flower that is awake: a twisting thread of violet that leans towards the sun. The more of them, the faster they climb, as the sun sinks faster. */
class Threads {
  u = { ...base(), uK: DUSK, uAt: { value: new THREE.Vector3() }, uOn: { value: new THREE.Vector3() }, uFloor: { value: 0 }, uRise: { value: 0 }, uHaste: { value: 0 } }; mesh: THREE.Mesh; private haste = 0;
  constructor() {
    const pos: number[] = [], idx: number[] = [], n = 36; for (let k = 0; k < 6; k++) for (let i = 0; i <= n; i++) { const a = pos.length / 3; pos.push(-1, i / n, k, 1, i / n, k); if (i < n) idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...PREMULTIPLIED, uniforms: this.u, side: THREE.DoubleSide,
      vertexShader: `uniform vec3 uAt, uOn; uniform float uFloor, uRise, uTime; varying vec3 vW; varying vec2 vU; varying float vOn, vS;
        void main(){ float k = mod(position.z, 3.0), two = floor(position.z / 3.0), u = position.y, at = k < 0.5 ? uAt.x : k < 1.5 ? uAt.y : uAt.z; vOn = k < 0.5 ? uOn.x : k < 1.5 ? uOn.y : uOn.z; vS = k + two * 3.0; vU = vec2(position.x, u);
          float turn = u * 7.0 - uRise * 2.2 + two * 3.14159 + k * 1.7, wide = (0.10 + 0.34 * u) * (0.35 + 0.65 * abs(cos(turn)));
          vW = vec3(at + sin(turn) * (0.10 + 0.55 * u) + position.x * wide, uFloor + 1.9 + u * 8.5, -0.35 + cos(turn) * 0.3 - 3.4 * u * u); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
      fragmentShader: /* glsl */ `varying vec3 vW; varying vec2 vU; varying float vOn, vS; uniform float uTime, uRise, uHaste, uK; ${NOISE} ${NIGHT_GLSL}
        void main(){ float n = night01(nightField(vW)), grain = vn(vec2(vU.x * 1.6 + vS * 5.0, vU.y * 9.0 - uRise * 2.6)), pulse = smoothstep(0.62, 0.95, 0.5 + 0.5 * sin((vU.y * 2.2 - uRise * 0.55 + vS * 0.37) * 6.2832));
          float a = vOn * smoothstep(1.0, 0.35, abs(vU.x)) * smoothstep(0.0, 0.10, vU.y) * smoothstep(1.0, 0.45, vU.y) * (0.30 + 0.45 * grain + 0.55 * pulse) * (0.55 + 0.45 * uHaste); if (a < 0.004) discard;
          vec3 day = mix(vec3(0.36, 0.26, 0.74), vec3(0.20, 0.08, 0.36), smoothstep(0.3, 0.8, uK)), dark = mix(vec3(0.42, 0.34, 1.25), vec3(1.05, 0.50, 1.10), pulse); gl_FragColor = vec4(mix(day * a, dark * a * 0.85, n), a * mix(0.9, 0.10, n)); ${TAIL} }` })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 5; this.mesh.visible = false;
  }
  reset() { this.u.uOn.value.setScalar(0); this.haste = 0; this.mesh.visible = false; }
  update(s: State, v: VigilState, dt: number) {
    const a = level.boss!, fl = a.flowers!, u = this.u, on = v.mode === 'watch' || v.mode === 'tilt' || v.mode === 'stuck', rate = on ? gathering(s) : 0; this.haste = damp(this.haste, rate, 5, dt); u.uHaste.value = this.haste; u.uRise.value += dt * (0.25 + 1.5 * this.haste); u.uFloor.value = a.y; let any = 0;
    for (let i = 0; i < 3; i++) { u.uAt.value.setComponent(i, level.blooms[fl[i]].x); const k = damp(u.uOn.value.getComponent(i), on && s.glow[fl[i]] > 0 ? 1 : 0, 6, dt); u.uOn.value.setComponent(i, k); any = Math.max(any, k); }
    this.mesh.visible = any > 0.01;
  }
}

const COUNT = 56, HIDE = new THREE.Matrix4().makeScale(0, 0, 0);
/** Down that comes loose and rocks to the ground. */
class Loose {
  mesh: THREE.InstancedMesh; private p = new Float32Array(COUNT * 3); private v = new Float32Array(COUNT * 3); private life = new Float32Array(COUNT); private size = new Float32Array(COUNT); private next = 0; private o = new THREE.Object3D();
  constructor() {
    const b = new Plumes(); b.feather(new THREE.Vector3(0, 0, -0.5), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0), 1, 0.36, { color: C(0xf7ead2), lift: 0.22, cup: 0.3, lum: C(0x8fc4ff).multiplyScalar(0.5) });
    this.mesh = new THREE.InstancedMesh(b.build(), plumeMat(), COUNT); this.mesh.frustumCulled = false; this.clear();
  }
  clear() { this.life.fill(0); for (let i = 0; i < COUNT; i++) this.mesh.setMatrixAt(i, HIDE); this.mesh.instanceMatrix.needsUpdate = true; this.mesh.visible = false; }
  shed(x: number, y: number, z: number, n: number, speed: number, spread: number, size = 0.5) {
    for (let k = 0; k < n; k++) { const i = this.next; this.next = (i + 1) % COUNT; const a = Math.random() * 6.283, s = speed * (0.4 + Math.random() * 0.8); this.p.set([x + (Math.random() - 0.5) * spread, y + (Math.random() - 0.3) * spread * 0.5, z + (Math.random() - 0.5) * spread * 0.4], i * 3); this.v.set([Math.cos(a) * s, Math.abs(Math.sin(a)) * s, Math.sin(a * 3) * s * 0.4], i * 3); this.life[i] = 3.4 + Math.random() * 2.4; this.size[i] = size * (0.6 + Math.random() * 0.8); }
  }
  update(dt: number, floor: number) {
    let any = false; const { o } = this;
    for (let i = 0; i < COUNT; i++) {
      if (this.life[i] <= 0) continue; any = true; this.life[i] -= dt; const j = i * 3, l = this.life[i], sw = Math.sin(l * 3.1 + i), dr = Math.exp(-2.4 * dt); this.v[j] *= dr; this.v[j + 1] = this.v[j + 1] * dr - 2.3 * dt; this.v[j + 2] *= dr;
      const down = this.p[j + 1] <= floor + 0.05; if (!down) { this.p[j] += (this.v[j] + sw * 0.9) * dt; this.p[j + 1] += this.v[j + 1] * dt; this.p[j + 2] += this.v[j + 2] * dt; } else this.p[j + 1] = floor + 0.05;
      o.position.set(this.p[j], this.p[j + 1], this.p[j + 2]); o.rotation.set(down ? 0 : sw * 0.7 + 0.3, i * 2.4 + (down ? 0 : Math.cos(l * 1.4 + i) * 0.8), down ? 0 : sw * 0.8); o.scale.setScalar(this.size[i] * smooth(l, 0, 0.6)); o.updateMatrix(); this.mesh.setMatrixAt(i, l <= 0 ? HIDE : o.matrix);
    }
    if (any || this.mesh.visible) this.mesh.instanceMatrix.needsUpdate = true; this.mesh.visible = any;
  }
}

/** Before he notices anybody, his own long cobalt shadow lies over the floor and points at whoever comes. It goes when the fight begins, so that only his bill's shadow means anything. */
class Overcast {
  u = { ...base(), uOn: { value: 0 } }; mesh: THREE.Mesh;
  constructor() {
    const g = new THREE.PlaneGeometry(25.6, 11.4); g.rotateX(-Math.PI / 2);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...PREMULTIPLIED, uniforms: this.u, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: /* glsl */ `varying vec3 vW; uniform float uTime, uOn; ${NOISE} ${NIGHT_GLSL}
        float line(vec2 p, vec2 a, vec2 b, float r0, float r1){ vec2 q = b - a; float k = clamp(dot(p - a, q) / dot(q, q), 0.0, 1.0); return length(p - a - q * k) - mix(r0, r1, k); }
        void main(){ vec2 p = vec2(vW.x - 146.0, vW.z); p.x += 0.10 * sin(uTime * 0.5); float rag = 0.26 * abs(sin(p.x * 2.1 + p.y * 1.3)) + 0.12 * vn(p * 3.0);
          // Body, the long bent neck, the head, and the bill towards us.
          float d = (length((p - vec2(25.0, -6.0)) / vec2(7.6, 4.8)) - 1.0) * 4.0 - rag; d = min(d, line(p, vec2(19.5, -7.4), vec2(13.4, -6.2), 1.9, 1.15) - rag * 0.6); d = min(d, line(p, vec2(13.4, -6.2), vec2(8.6, -2.2), 1.15, 1.15) - rag * 0.6); d = min(d, (length((p - vec2(7.2, -0.7)) / vec2(2.2, 2.0)) - 1.0) * 1.8 - rag * 0.7); d = min(d, line(p, vec2(5.6, 0.2), vec2(2.7, 1.9), 0.85, 0.04));
          for (int i = 0; i < 4; i++) { float f = float(i); d = min(d, line(p, vec2(8.2, -1.0), vec2(9.6 + f * 1.1, 1.9 - f * 0.9), 0.26, 0.03)); }
          float a = smoothstep(0.10, -0.10, d) * uOn * 0.80 * (1.0 - night01(nightField(vW))); if (a < 0.004) discard; gl_FragColor = vec4(vec3(0.20, 0.31, 0.84) * a, a); ${TAIL} }` })); this.mesh.renderOrder = 3; this.mesh.visible = false;
  }
}

export class ArenaMarks {
  group = new THREE.Group(); loose = new Loose(); private threads = new Threads(); private beam = new Beam(); private gaze = new Mark(0, 9); private bill = new Mark(1, 9); private seat = new Mark(2, 6, STRAIGHT); private shaft = new Shaft(); private shade = new Overcast(); private boom = 0; private boomX = 0; private x = 0; private far = true;
  constructor() { this.group.add(this.beam.mesh, this.gaze.mesh, this.bill.mesh, this.seat.mesh, this.shaft.mesh, this.shade.mesh, this.threads.mesh, this.loose.mesh); this.reset(); }
  reset() { this.boom = 0; this.far = true; this.loose.clear(); this.threads.reset(); for (const m of [this.gaze, this.bill, this.seat]) { m.u.uOn.value = m.u.uFill.value = 0; m.mesh.visible = false; } this.beam.u.uOn.value = 0; this.beam.mesh.visible = this.shaft.mesh.visible = this.shade.mesh.visible = false; this.shade.u.uOn.value = 0; }
  strike(x: number) { this.boom = 0.001; this.boomX = x; }
  update(game: State, v: VigilState, dt: number, from: THREE.Vector3) {
    this.threads.update(game, v, dt); const a = level.boss!, mid = (a.x0 + a.x1) / 2, seeing = v.mode === 'watch' || v.mode === 'tilt' || v.mode === 'stuck', on = seeing && v.blink <= 0 ? (v.mode === 'watch' ? 1 : 0.35) * (v.target < 0 ? 0.35 : 1) : 0, b = this.beam;
    this.x = this.far ? v.gaze : damp(this.x, v.gaze, 30, dt); this.far = false; b.u.uOn.value = damp(b.u.uOn.value, on, v.blink > 0 ? 24 : 7, dt); b.mesh.visible = b.u.uOn.value > 0.01; b.u.uFrom.value.copy(from); b.u.uTo.value.set(this.x, a.y + 0.02, -0.12);
    const g = this.gaze; g.u.uOn.value = b.u.uOn.value; const goal = v.target >= 0 ? level.blooms[v.target].x - v.gaze : 0; g.u.uAim.value = damp(g.u.uAim.value, clamp(goal, -1, 1), 8, dt); g.at(this.x, a.y);
    // The shadow gathers from wide and faint to tight and dark; when it is as wide as his reach, he strikes.
    const s = this.bill, t = v.mode === 'tilt' ? clamp(v.t / VIGIL.tilt, 0, 1) : 0; if (this.boom > 0) { this.boom += dt / 0.55; if (this.boom >= 1) this.boom = 0; }
    s.u.uOn.value = v.mode === 'tilt' ? 0.35 + 0.65 * t : damp(s.u.uOn.value, 0, v.mode === 'stuck' ? 5 : 14, dt); if (v.mode === 'tilt') s.u.uR.value = VIGIL.reach * (1.75 - 0.75 * smooth(t, 0, 0.85)); s.u.uFill.value = this.boom; s.at(v.mode === 'tilt' || v.mode === 'stuck' ? v.px : this.boomX, a.y);
    const q = this.seat; q.u.uOn.value = damp(q.u.uOn.value, v.mode === 'yawn' && v.t > 0.45 ? 1 : 0, 9, dt); q.u.uFill.value = v.mode === 'yawn' ? clamp(v.beside / VIGIL.sit, 0, 1) : damp(q.u.uFill.value, 0, 4, dt); q.at(mid + (VIGIL.seat[0] + VIGIL.seat[1]) / 2, a.y);
    const p = this.shaft; p.u.uOn.value = q.u.uOn.value; p.u.uFill.value = q.u.uFill.value; p.mesh.position.copy(q.mesh.position); p.mesh.visible = q.mesh.visible;
    const o = this.shade; o.u.uOn.value = damp(o.u.uOn.value, v.mode === 'sleep' ? 1 : 0, v.mode === 'sleep' ? 3 : 2.4, dt); o.mesh.visible = o.u.uOn.value > 0.01; o.mesh.position.set((145 + a.x1) / 2 + 0.2, a.y + 0.02, -3.1);
    this.loose.update(dt, a.y);
  }
}
