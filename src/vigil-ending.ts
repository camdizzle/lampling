/** The closing scene. He is asleep over the land he was holding awake, and everyone the lantern ever found is sitting along his back. */
import * as THREE from 'three';
import { enliven, lathe, merge, noise, paint, rng } from './art';
import { SEATED, indexOfLevel, level, levels } from './level';
import { at, clamp, smooth } from './actors-kit';
import { createFolderol, folderolPose } from './folderol';
import { TAIL } from './worlds/noon-kit';
import { U } from './art';
import type { Sleepy } from './vigil-bird';
import { BODY, chickGeometry } from './vigil-build';
import { plumeMat, type V3 } from './vigil-plume';

/** Seconds. The scene is over at END; everything else happens inside it. */
const END = 38.5, LIFT = 1.4, TUCK = 2.6, POP = 7.6, PEEK = 13.2, SHUT = 17.0, LIGHT = 19.2;
export const LINES: [number, string][] = [[30.6, 'The dark was never the trouble. Somebody only had to sit up with it.']];
/** [second, camera, what it looks at]. The first is wherever the game left it. */
const SHOTS: [number, V3, V3][] = [
  [0, [0, 0, 0], [0, 0, 0]], [4.5, [164.5, 42.6, 31], [166.6, 38.2, -6]], [10.4, [167.5, 43.2, 24], [168.8, 39.6, -9]], [13.6, [163.6, 38.4, 14], [164.6, 37.2, -5]], [17.2, [163.5, 38.3, 13], [164.7, 37.2, -5]],
  [21.5, [167.5, 45.8, 14.5], [169.6, 41.4, -12]], [25.6, [171.5, 46.4, 17], [171.6, 41.4, -12]], [31.5, [169, 49.5, 44], [169, 41.8, -13]], [38.5, [162, 54, 68], [166.5, 44.5, -14]], [60, [159, 56, 75], [166, 45, -14]],
];
/** One seat for every Old Flame in the game. */
const N = SEATED.reduce((n, id) => n + levels[indexOfLevel(id)].relics.length, 0), SIZE = 1.5, D = new THREE.Object3D(), A = new THREE.Vector3(), B = new THREE.Vector3();
const seatY = (x: number, z: number) => BODY[1] * Math.sqrt(Math.max(0, 1 - (x / BODY[0]) ** 2 - (z / BODY[2]) ** 2)) + 0.2;

/** A paper lampling sitting down, about 1 tall. `part`: 0 paper, 1 brass and boots, 2 eyes, 3 the arm that waves. */
function lamplingGeometry() {
  const out: THREE.BufferGeometry[] = [], add = (g: THREE.BufferGeometry, c: number, part: number) => { const n = paint(g, c); n.setAttribute('part', new THREE.BufferAttribute(new Float32Array(n.attributes.position.count).fill(part), 1)); out.push(n); };
  const pts: [number, number][] = []; for (let i = 0; i <= 28; i++) { const t = i / 28, k = (t * 7) % 1; pts.push([0.15 + 0.225 * Math.pow(Math.sin(Math.PI * Math.pow(t, 1.25)), 0.68) - 0.012 * Math.pow(Math.abs(2 * k - 1), 2.2), 0.05 + t * 0.66]); }
  add(lathe(pts, 18), 0xe0813c, 0); add(lathe([[0.001, 0.0], [0.17, 0.0], [0.19, 0.04], [0.15, 0.07]], 14), 0x8f5a26, 1); add(lathe([[0.16, 0.70], [0.21, 0.71], [0.18, 0.75], [0.1, 0.80], [0.04, 0.82], [0.001, 0.84]], 14), 0xd89a45, 1); add(at(new THREE.TorusGeometry(0.055, 0.016, 6, 14), 0, 0.88, 0), 0xf0bd68, 1);
  for (const s of [1, -1]) {
    add(at(new THREE.CylinderGeometry(0.045, 0.045, 0.24, 7), s * 0.11, 0.05, 0.24, 1, 1, 1, Math.PI / 2 - 0.2), 0x3a2a4c, 1); add(at(new THREE.SphereGeometry(1, 9, 7), s * 0.115, 0.04, 0.40, 0.078, 0.10, 0.085, -0.3), 0x7a3226, 1);
    add(at(new THREE.SphereGeometry(1, 10, 8), s * 0.115, 0.47, 0.335, 0.05, 0.085, 0.022, -0.04, s * 0.32), 0x150b1c, 2); add(at(new THREE.SphereGeometry(1, 6, 5), s * 0.115 + 0.015, 0.505, 0.355, 0.016, 0.022, 0.01), 0xfff6e2, 2);
  }
  add(at(new THREE.CylinderGeometry(0.035, 0.035, 0.2, 7), 0.36, 0.20, 0.06, 1, 1, 1, 0, 0, 0.35), 0x3a2a4c, 1); add(at(new THREE.SphereGeometry(0.065, 9, 7), 0.41, 0.10, 0.08), 0xe0463a, 1);
  add(at(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 7), -0.32, 0.22, 0.05), 0x3a2a4c, 3); add(at(new THREE.SphereGeometry(0.07, 9, 7), -0.32, 0.09, 0.05), 0xe0463a, 3);
  return merge(out);
}
const lamplingMat = () => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = U.uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float part; attribute vec2 lit; varying float vPart, vLit, vY; uniform float uTime;')
      .replace('#include <begin_vertex>', /* glsl */ `#include <begin_vertex>
        vPart = part; vLit = lit.x; vY = position.y; float ph = lit.y * 6.28318;
        if (part > 2.5) { float a = -(2.45 + 0.34 * sin(uTime * (6.0 + lit.y * 1.6) + ph)) * smoothstep(0.35, 1.0, lit.x); vec2 q = transformed.xy - vec2(-0.32, 0.34); transformed.xy = vec2(-0.32, 0.34) + mat2(cos(a), sin(a), -sin(a), cos(a)) * q; }
        else if (part > 1.5) { float shut = max(1.0 - smoothstep(0.2, 0.6, lit.x), smoothstep(0.975, 1.0, sin(uTime * 1.1 + ph))); transformed.y = 0.47 + (transformed.y - 0.47) * mix(1.0, 0.14, shut) - 0.02 * shut; }
        { float r = 0.075 * lit.x * sin(uTime * 2.1 + ph); transformed.x += transformed.y * r; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vPart, vLit, vY; uniform float uTime;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nif (vPart < 0.5) diffuseColor.rgb = mix(vec3(0.42, 0.45, 0.66), diffuseColor.rgb * 0.3, vLit); else if (vPart < 1.5 || vPart > 2.5) diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(0.4))) * vec3(0.8, 0.9, 1.4), diffuseColor.rgb, 0.25 + 0.75 * vLit);')
      .replace('#include <emissivemap_fragment>', /* glsl */ `#include <emissivemap_fragment>
        { float f = abs(dot(normalize(normal), normalize(vViewPosition))); if (vPart < 0.5) { float h = (vY - 0.30) / 0.3, core = exp(-h * h * 1.6) * smoothstep(0.35, 1.0, f), rib = 1.0 - 0.32 * smoothstep(0.75, 1.0, abs(fract((vY - 0.05) / 0.66 * 7.0) - 0.5) * 2.0);
          vec3 warm = mix(vec3(0.95, 0.16, 0.03), vec3(1.0, 0.46, 0.09), smoothstep(0.1, 0.9, f)); warm = mix(warm, vec3(1.10, 0.62, 0.20), core); totalEmissiveRadiance += warm * rib * (0.80 + 0.08 * sin(uTime * 9.0 + vY)) * vLit + vec3(0.05, 0.06, 0.13) * (1.0 - vLit); }
          else if (vPart < 1.5 || vPart > 2.5) totalEmissiveRadiance += diffuseColor.rgb * vec3(0.5, 0.28, 0.14) * vLit + diffuseColor.rgb * 0.10; }`);
  };
  m.customProgramCacheKey = () => 'vigillampling'; return m;
};
/** Round warm lights drawn as points: the lamplings' glow, and the windows of the land below. `clear`: how far, per unit of size, a light stands clear of what is just before it, so that no hill cuts it. */
function glows(n: number, clear = 0) {
  const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), col = new Float32Array(n * 3), size = new Float32Array(n); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('size', new THREE.BufferAttribute(size, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uOn: { value: 1 } },
    vertexShader: `attribute vec3 color; attribute float size; varying vec3 vC; uniform float uTime, uOn; void main(){ vec4 p = viewMatrix * modelMatrix * vec4(position, 1.0); vC = color * uOn * (0.9 + 0.1 * sin(uTime * 2.3 + position.x * 9.0)); gl_Position = projectionMatrix * p; { vec4 q = projectionMatrix * vec4(p.xy, min(-1.0, p.z + size * ${clear.toFixed(1)}), 1.0); gl_Position.z = q.z / q.w * gl_Position.w; } gl_PointSize = size * projectionMatrix[1][1] * 360.0 / max(1.0, -p.z); }`,
    fragmentShader: `varying vec3 vC; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0, k = pow(max(0.0, 1.0 - d), 2.4); if (k < 0.004) discard; gl_FragColor = vec4(vC * k, 1.0); ${TAIL} }` });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 7; return { o, pos, col, size, on: m.uniforms.uOn, touch() { for (const k of ['position', 'color', 'size']) g.attributes[k].needsUpdate = true; } };
}
/** What was under the clouds all along: dark hills, sleeping windows, and the Great Lamps he has lit, small and steady. */
function land() {
  const g = new THREE.PlaneGeometry(520, 300, 130, 74); g.rotateX(-Math.PI / 2); g.translate(150, 0, -75); const p = g.attributes.position, high = (x: number, z: number) => 1 + 13 * noise(x * 0.028 + 3, z * 0.034) + 4 * noise(x * 0.09, z * 0.1 + 7) - 10 * Math.exp(-(((x - 160) / 60) ** 2) - ((z / 60) ** 2));
  for (let i = 0; i < p.count; i++) p.setY(i, high(p.getX(i), p.getZ(i))); g.computeVertexNormals(); const col = new THREE.Color();
  const hills = new THREE.Mesh(paint(g, (x, y, z, c) => c.set(0x7a86d8).lerp(col.set(0xb06ad0), noise(x * 0.03, z * 0.03) * 0.9).multiplyScalar(0.45 + 0.05 * y)), enliven(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), { rim: 0.25 }));
  const lamps: V3[] = [[84, 0, -112], [118, 0, -138], [206, 0, -140], [250, 0, -108], [101, 0, -131], [229, 0, -128], [139, 0, -146], [184, 0, -147]], n = 300, l = glows(n + lamps.length * 2, 2.2), R = rng(40), town: [number, number][] = Array.from({ length: 17 }, () => [40 + R() * 230, 10 - R() * 135]);
  for (let i = 0; i < n; i++) { const [tx, tz] = town[i % town.length], a = R() * 6.283, r = Math.pow(R(), 0.7) * 9, x = tx + Math.cos(a) * r * 1.5, z = tz + Math.sin(a) * r; l.pos.set([x, high(x, z) + 0.6, z], i * 3); const k = 0.5 + R() * 0.8; l.col.set([1.0 * k, 0.50 * k, 0.16 * k], i * 3); l.size[i] = 0.85 + R() * 0.7; }
  lamps.forEach(([x, , z], i) => { for (let q = 0; q < 2; q++) { const j = n + i * 2 + q; l.pos.set([x, high(x, z) + 5, z], j * 3); l.col.set(q ? [0.5, 0.2, 0.06] : [2.6, 1.7, 0.75], j * 3); l.size[j] = q ? 17 : 4; } });
  return { hills, lights: l, /** the first `k` burn */ burn(k: number) { lamps.forEach((_, i) => { for (let q = 0; q < 2; q++) l.col.set(i >= k ? [0, 0, 0] : q ? [0.5, 0.2, 0.06] : [2.6, 1.7, 0.75], (n + i * 2 + q) * 3); }); l.touch(); } };
}

export class Ending {
  /** stands in the world */ group = new THREE.Group(); /** rides on his back */ back = new THREE.Group(); z: Sleepy = { tuck: 0, lift: 0, peek: 0, find: 0, deep: 0 }; /** the scene has begun and the level has not been reset */ on = false; t = 0;
  private camera: THREE.PerspectiveCamera | null = null; private fresh = false; private from = new THREE.Vector3(); private aim = new THREE.Vector3(); private flames: boolean[] = [];
  private kin: THREE.InstancedMesh; private lit: THREE.InstancedBufferAttribute; private halos = glows(N); private chicks: THREE.InstancedMesh; private low = land(); private seats: V3[] = []; private guest = createFolderol(); private nap = folderolPose();
  constructor() {
    const g = lamplingGeometry(); this.lit = new THREE.InstancedBufferAttribute(new Float32Array(N * 2), 2); g.setAttribute('lit', this.lit); this.kin = new THREE.InstancedMesh(g, lamplingMat(), N); this.kin.frustumCulled = false; this.back.add(this.kin, this.halos.o);
    // Two staggered rows, from the root of his neck to the root of his tail, where they sit up on the quills of his folded wings.
    for (let i = 0; i < N; i++) { const near = i % 2, z = 4.3 - (10.12 * i) / (N - 1), x = near ? 2.45 : 0.3; this.seats.push([x, seatY(x, z) + (near ? 0.85 * smooth(-z, 1.5, 6.2) + 0.15 * smooth(-z, -2.5, 0.5) : 0.3 * smooth(-z, -2, 1) + 1.0 * smooth(-z, 1, 6)), z]); }
    this.chicks = new THREE.InstancedMesh(chickGeometry(), plumeMat(), CHICKS.length); this.chicks.frustumCulled = false; this.group.add(this.chicks, this.low.hills, this.low.lights.o, this.guest.group); this.guest.group.scale.setScalar(1.35); this.reset();
  }
  reset() { this.on = false; this.t = 0; this.camera = null; Object.assign(this.z, { tuck: 0, lift: 0, peek: 0, find: 0, deep: 0 }); this.group.visible = this.back.visible = false; }
  start(flames: boolean[], great = 8) { this.reset(); this.low.burn(great); this.on = true; this.fresh = true; this.flames = flames; this.group.visible = this.back.visible = true; for (let i = 0; i < N; i++) { this.lit.setXY(i, 0, (i * 0.618) % 1); } this.pose(0); }
  /** Runs the scene and holds the camera. True once it is over. */
  step(dt: number, camera: THREE.PerspectiveCamera) { this.fly(dt, camera); return this.t >= END; }
  /** After the scene, or if it was skipped, the picture stays on the sleeping bird behind the end card. */
  hold(dt: number) { if (!this.camera) return; if (this.t < END - 6) this.t = END - 6; this.fly(dt, this.camera); }
  private fly(dt: number, camera: THREE.PerspectiveCamera) {
    this.camera = camera; if (this.fresh) { this.fresh = false; this.from.copy(camera.position); camera.getWorldDirection(A); this.aim.copy(camera.position).addScaledVector(A, camera.position.z / Math.max(0.2, -A.z)); }
    this.t += dt; const t = Math.min(this.t, 59), z = this.z; let i = 0; while (i < SHOTS.length - 2 && SHOTS[i + 1][0] <= t) i++;
    const key = (q: number, w: 1 | 2, k: number) => { const s = SHOTS[clamp(q, 0, SHOTS.length - 1)]; return s[0] ? s[w][k] : (w === 1 ? this.from : this.aim).getComponent(k); }, when = (q: number) => SHOTS[clamp(q, 0, SHOTS.length - 1)][0], h = when(i + 1) - when(i), u = (t - when(i)) / h;
    for (const [w, out] of [[1, A], [2, B]] as const) for (let k = 0; k < 3; k++) { // one smooth curve through every shot, still at both ends
      const a = key(i, w, k), b = key(i + 1, w, k), ma = i ? ((b - key(i - 1, w, k)) / (when(i + 1) - when(i - 1))) * h : 0, mb = i < SHOTS.length - 2 ? ((key(i + 2, w, k) - a) / (when(i + 2) - when(i))) * h : 0, flat = (a - key(i - 1, w, k)) * (b - a) <= 0 && i ? 0 : 1, flatB = (b - a) * (key(i + 2, w, k) - b) <= 0 ? 0 : 1, u2 = u * u, u3 = u2 * u;
      out.setComponent(k, (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * ma * flat + (3 * u2 - 2 * u3) * b + (u3 - u2) * mb * flatB);
    }
    // A tall screen stands further back, but not so far at the end that the air hides him.
    const wide = 1 + (clamp(1.55 / camera.aspect, 1, 2.3) - 1) * (1 - 0.72 * smooth(t, 25, 37)); A.sub(B).multiplyScalar(1 + (wide - 1) * smooth(t, 0, 4)).add(B); A.y += 0.12 * Math.sin(t * 0.5); 
    // On a low, wide screen the words take up more of the sky, so he lies lower in the picture.
    const low = 5.2 * clamp((560 - innerHeight) / 170, 0, 1) * smooth(t, 26, 32); A.y += low; B.y += low; camera.position.copy(A); camera.lookAt(B);
    z.lift = smooth(t, LIFT, LIFT + 1.7) * (1 - 0.72 * smooth(t, 5.0, 7.0)); z.tuck = smooth(t, TUCK, 6.2); z.deep = smooth(t, 4, 9);
    z.peek = smooth(t, PEEK, PEEK + 0.5) * (1 - smooth(t, SHUT - 0.9, SHUT)); z.find = smooth(t, PEEK + 0.9, PEEK + 1.4); this.pose(t);
  }
  private pose(t: number) {
    const y0 = level.boss!.y, turn = 1.33;
    for (let i = 0; i < N; i++) {
      const [x, y, z] = this.seats[i], q = clamp((t - POP - i * 0.17) / 0.75, 0, 1), up = q === 0 ? 0 : 1 + Math.pow(2, -9 * q) * Math.sin((q * 9 - 0.75) * 2.094) * (q < 1 ? 1 : 0), won = !!this.flames[i], k = won ? smooth(t, LIGHT + i * 0.19, LIGHT + 0.55 + i * 0.19) : 0; D.position.set(x, y - 0.5 * (1 - q), z); D.rotation.set(0, turn + 0.28 * Math.sin(i * 2.4), 0.05 * Math.sin(i * 4.1)); D.scale.setScalar(Math.max(0.0001, SIZE * up)); D.updateMatrix(); this.kin.setMatrixAt(i, D.matrix);
      this.lit.setX(i, k); const glow = k * (1 + 1.6 * Math.exp(-Math.max(0, t - LIGHT - 0.4 - i * 0.19) * 3)); this.halos.pos.set([x + 0.35, y + 0.55, z], i * 3); this.halos.col.set([0.34 * glow, 0.13 * glow, 0.03 * glow], i * 3); this.halos.size[i] = 4.4 * q;
    }
    this.kin.instanceMatrix.needsUpdate = true; this.lit.needsUpdate = true; this.halos.touch();
    CHICKS.forEach(([x, z, size, turnTo], i) => { // half asleep already, they hop in and sink against him
      const q = clamp((t - 4.2 - i * 0.5) / 2.3, 0, 1), e = q * q * (3 - 2 * q), hop = Math.abs(Math.sin(e * Math.PI * 5)) * 0.42 * (1 - smooth(q, 0.92, 1)), rest = smooth(t, 6.6 + i * 0.5, 7.6 + i * 0.5), br = 0.02 * Math.sin(t * 1.9 + i * 2); D.position.set(x + (1 - e) * 9, y0 + hop - 0.05, z + (1 - e) * 1.6); D.rotation.set(0.10 * rest, turnTo * e - (1 - e) * 1.2, (i % 2 ? 0.16 : -0.14) * rest); D.scale.set(size * (1 + 0.12 * rest - br), size * (1 - 0.16 * rest + br * 1.6) * (q > 0 ? 1 : 0.0001), size * (1 + 0.08 * rest)); D.updateMatrix(); this.chicks.setMatrixAt(i, D.matrix);
    }); this.chicks.instanceMatrix.needsUpdate = true;
    { // Miss Folderol comes in last, on tiptoe, and is asleep under the edge of his wing before anybody can ask her to tidy up.
      const q = clamp((t - 6.0) / 3.0, 0, 1), e = 1 - (1 - q) * (1 - q), p = this.nap, g = this.guest.group; g.visible = q > 0; g.position.set(GUEST[0] + (1 - e) * 7, y0 - 0.03, GUEST[1] + (1 - e) * 1.2); p.step = e * 7 * 1.9; p.walk = 0.8 * (1 - smooth(q, 0.80, 1)); p.turn = -0.95 + 0.80 * smooth(t, 8.6, 9.4); p.sit = smooth(t, 9.1, 9.6); p.asleep = smooth(t, 9.8, 11.4); p.ease = 1; p.up = 0.5 * smooth(q, 0.6, 0.9) * (1 - p.asleep); this.guest.pose(t, p); }
    this.low.lights.on.value = smooth(t, 17, 27); this.low.hills.position.y = -16 * (1 - smooth(t, 0, 3));
  }
}
/** Where Miss Folderol sleeps. */
const GUEST: [number, number] = [172.1, -5.2];
/** [x, z, size, turned to] */
const CHICKS: [number, number, number, number][] = [[166.3, -4.7, 1.25, -0.3], [167.5, -4.2, 1.05, 0.25], [168.6, -4.9, 1.35, -0.1], [169.8, -4.3, 1.0, 0.4], [170.8, -4.9, 1.2, -0.35], [168.1, -3.3, 0.85, 0.1], [162.6, -4.6, 0.95, 0.35]];
