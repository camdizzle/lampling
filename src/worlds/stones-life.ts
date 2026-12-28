/** Small things of the plain: what the far heaps were once, drawn thin into any night that opens over them; snails with pebbles for houses; dust that falls from a rising stone, and sparks. */
import * as THREE from 'three';
import { NIGHT_GLSL, U, rng } from '../art';
import type { Frame } from '../contracts';
import { NOISE, TAIL } from './noon-kit';
import { BEND, C, Card, EYE, HUE, TAU, boulder, clamp, lerp, stoneMat } from './stones-kit';
import { landY } from './stones-land';

type P = [number, number];
const arc = (x: number, y: number, r: number, a0: number, a1: number, k = 1, n = 14): P[] => Array.from({ length: n }, (_, i) => { const a = lerp(a0, a1, i / (n - 1)) * TAU; return [x + Math.cos(a) * r, y + Math.sin(a) * r * k]; });
/** Each about one unit wide and standing on 0. The first line is gold, straight, and has the stars. */
const THINGS: Record<string, P[][]> = {
  umbrella: [[[-0.50, 0.62], [-0.25, 0.92], [0, 1.0], [0.25, 0.92], [0.50, 0.62], [0, 0.66], [0, 0.10]], arc(0, 0.60, 0.50, 0.5, 0, 0.8), arc(-0.33, 0.62, 0.165, 0.5, 0, 0.5, 8), arc(0, 0.62, 0.165, 0.5, 0, 0.5, 8), arc(0.33, 0.62, 0.165, 0.5, 0, 0.5, 8), arc(-0.09, 0.10, 0.09, 0, -0.5, 1, 8)],
  cup: [[[-0.32, 0.55], [-0.24, 0.12], [0.24, 0.12], [0.32, 0.55]], arc(0, 0.55, 0.33, 0, 1, 0.22, 22), arc(0.33, 0.36, 0.14, -0.22, 0.27, 1, 10), arc(0, 0.09, 0.48, 0.45, 1.05, 0.16, 18), [[-0.1, 0.70], [-0.15, 0.80], [-0.05, 0.90], [-0.10, 1.02]], [[0.1, 0.70], [0.05, 0.82], [0.15, 0.92], [0.09, 1.06]]],
  key: [[[-0.34, 0.50], [0.0, 0.50], [0.30, 0.50], [0.52, 0.50], [0.52, 0.30]], arc(-0.34, 0.50, 0.21, 0, 1, 1, 22), arc(-0.34, 0.50, 0.11, 0, 1, 1, 14), [[-0.13, 0.54], [0.56, 0.54], [0.56, 0.30], [0.47, 0.30], [0.47, 0.44], [0.40, 0.44], [0.40, 0.34], [0.32, 0.34], [0.32, 0.46], [-0.13, 0.46]]],
  fish: [[[-0.55, 0.72], [-0.30, 0.50], [0.10, 0.68], [0.48, 0.50], [0.10, 0.30], [-0.30, 0.50], [-0.55, 0.28]], [...arc(0.08, 0.22, 0.50, 0.40, 0.09, 1, 12)], [...arc(0.08, 0.78, 0.50, 0.60, 0.91, 1, 12)], [[-0.30, 0.51], [-0.55, 0.75], [-0.48, 0.5], [-0.55, 0.25], [-0.30, 0.49]], arc(0.30, 0.55, 0.035, 0, 1, 1, 9), arc(0.02, 0.50, 0.14, 0.75, 1.25, 1, 8), arc(-0.12, 0.50, 0.12, 0.75, 1.25, 1, 8)],
  chair: [[[-0.26, 1.02], [-0.24, 0.46], [0.24, 0.46], [0.27, 0.02], [0.24, 0.46], [-0.24, 0.46], [-0.27, 0.02]], [[-0.31, 1.0], [-0.29, 0.50], [0.30, 0.50], [0.30, 0.42], [-0.29, 0.42]], [[-0.10, 0.50], [-0.13, 1.0], [-0.31, 1.0]], [[-0.27, 0.86], [-0.13, 0.86]], [[-0.26, 0.70], [-0.12, 0.70]], [[-0.10, 0.42], [-0.11, 0.10]], [[0.12, 0.42], [0.13, 0.10]]],
  kettle: [[[-0.34, 0.12], [-0.30, 0.50], [0, 0.66], [0.30, 0.50], [0.34, 0.12], [-0.34, 0.12]], arc(0, 0.12, 0.36, 0.5, 0, 1.45, 18), arc(0, 0.60, 0.30, 0.45, 0.05, 1.2, 14), [[0.33, 0.26], [0.48, 0.36], [0.54, 0.56], [0.60, 0.55]], arc(0, 0.68, 0.045, 0, 1, 1, 10), [[0.60, 0.66], [0.66, 0.76], [0.60, 0.86], [0.68, 0.98]]],
  boot: [[[-0.24, 0.98], [-0.22, 0.10], [0.42, 0.10], [0.38, 0.30], [0.06, 0.42], [0.08, 0.98], [-0.24, 0.98]], [[-0.28, 1.0], [0.12, 1.0], [0.12, 0.88], [-0.28, 0.88], [-0.28, 1.0]], [[-0.26, 0.06], [-0.10, 0.06], [-0.08, 0.11], [0.46, 0.11]], [[0.04, 0.72], [-0.05, 0.70]], [[0.04, 0.60], [-0.05, 0.58]], [[0.05, 0.48], [-0.05, 0.46]]],
};
/** Over which heap each hangs: x, z, how big, how it leans. None near the first flower: nothing hangs over that one, and that is the riddle. */
const WHERE: [string, number, number, number, number][] = [['cup', 46.5, -12, 2.6, 0.12], ['umbrella', 60, -17, 4.2, -0.18], ['key', 97, -14, 3.4, 0.32], ['fish', 112, -21, 4.8, 0.10], ['chair', 131, -13, 2.8, -0.14], ['kettle', 147, -22, 4.6, 0.06], ['boot', 211.5, -17, 3.6, -0.10], ['key', 223, -14, 3.4, 0.30], ['umbrella', 238, -24, 5.4, 0.22]];

function ghosts() {
  const pos: number[] = [], side: number[] = [], line: number[] = [], index: number[] = [], put = (x: number, y: number, z: number, a: number, b: number, e: number, w: number, kind: number, seed: number) => { pos.push(x, y, z); side.push(a, b); line.push(e, w, kind, seed); return pos.length / 3 - 1; };
  WHERE.forEach(([name, x0, z, size, lean], k) => {
    const y0 = (landY(x0, z) ?? 0) + size * 0.42 + 1.1, co = Math.cos(lean), si = Math.sin(lean), at = ([x, y]: P): P => [x0 + (x * co - (y - 0.5) * si) * size, y0 + (x * si + (y - 0.5) * co + 0.5) * size];
    THINGS[name].forEach((raw, j) => {
      const p = raw.map(at); let last = -1; p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = j ? 0.042 : 0.026, v = put(q[0], q[1], z, -dy / l, dx / l, 1, w, j ? 0 : 1, k + i * 0.01); put(q[0], q[1], z, dy / l, -dx / l, -1, w, j ? 0 : 1, k + i * 0.01); if (last >= 0) index.push(last, last + 1, v, v, last + 1, v + 1); last = v; });
      if (!j) for (const [i, q] of p.entries()) { const v = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => put(q[0], q[1], z + 0.02, a, b, 0, 0.30 + 0.07 * (i % 3), 2, k + i * 0.13)); index.push(v[0], v[1], v[2], v[0], v[2], v[3]); }
    });
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aSide', new THREE.Float32BufferAttribute(side, 2)); g.setAttribute('aLine', new THREE.Float32BufferAttribute(line, 4)); g.setIndex(index);
  const quiet = { value: 1 }, m = new THREE.ShaderMaterial({
    uniforms: { ...U, uEye: EYE, uQuiet: quiet }, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec2 aSide; attribute vec4 aLine; varying vec4 vLine; varying vec2 vQ; varying vec3 vWP; ${BEND} void main(){ vLine = aLine; vQ = aSide; vec3 p = position; p.xy += aSide * aLine.y; p = bend(p); vWP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec4 vLine; varying vec2 vQ; varying vec3 vWP; uniform float uTime, uQuiet; ${NOISE} ${NIGHT_GLSL}
      void main(){ float f = nightField(vWP), n = smoothstep(0.0, -2.2, f) * uQuiet; if (n < 0.004) discard; vec3 c; float w = fwidth(vLine.x), e = smoothstep(1.0, 1.0 - w * 1.5, abs(vLine.x)), wink = 0.7 + 0.3 * sin(uTime * 1.6 + vLine.w * 40.0);
        if (vLine.z < 0.5) c = vec3(0.42, 0.50, 0.95) * 1.15 * e; else if (vLine.z < 1.5) c = vec3(1.0, 0.70, 0.30) * 0.75 * e; else { float r = length(vQ); vec2 q = abs(vQ); c = vec3(1.0, 0.86, 0.60) * (exp(-r * r * 60.0) * 2.0 + 0.5 * (exp(-q.y * 40.0) * exp(-q.x * 6.0) + exp(-q.x * 40.0) * exp(-q.y * 6.0))) * wink * smoothstep(1.0, 0.7, r); }
        gl_FragColor = vec4(c * n, 1.0); ${TAIL} }`,
  });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 105; return { mesh: o, quiet };
}

/** Where a snail lives, x and z, how large its pebble is, and how far it goes. */
const HOMES: [number, number, number, number][] = [[4.5, -2.5, 0.25, 1.4], [13.6, -3.1, 0.30, 1.2], [44, -2.4, 0.24, 1.6], [61.5, -2.9, 0.31, 1.5], [107.5, -2.4, 0.26, 1.4], [115.5, -3.2, 0.33, 1.7], [133.5, -2.5, 0.24, 1.0], [154.6, -2.7, 0.27, 0.9], [205.8, -2.6, 0.26, 1.2], [221.5, -2.4, 0.31, 1.6], [234, -3.0, 0.27, 1.3]];
function snails() {
  const h = new Card(), value = HOMES.map(() => new THREE.Vector4()), pale = C(0xc6c4d4);
  HOMES.forEach(([x, z, r, _far], n) => {
    const y = landY(x, z) ?? 0, soft = (_p: THREE.Vector3, d: { c: THREE.Color; a: number; b: number; d: number }) => { d.c.copy(pale); d.a = n; d.b = 0; d.d = n; }, hard = (p: THREE.Vector3, d: { c: THREE.Color; a: number; b: number; d: number }) => { const w = Math.sin(Math.atan2(p.y - y - r * 0.9, p.x - x + 0.1 * r) * 1 + Math.hypot(p.x - x + 0.1 * r, p.y - y - r * 0.9) / r * 11); d.c.copy(HUE.stone).multiplyScalar(w > 0.45 ? 0.62 : 1); d.a = n; d.b = 1; d.d = n * 0.7; };
    boulder(h, x - 0.1 * r, y + r * 0.92, z, r * 0.92, r * 0.86, r * 0.62, n, hard, 18, 11); h.sheet(12, 6, (u, v, p) => { const a = (v - 0.5) * Math.PI, t = u, w = 0.30 * r * Math.pow(Math.sin(Math.PI * clamp(0.06 + 0.90 * t, 0, 1)), 0.6) * (0.75 + 0.35 * t); p.set(x + lerp(-1.5, 1.45, t) * r, y + 0.02 + Math.cos(a) * w * (0.75 + 0.6 * t) + 0.42 * r * Math.max(0, t - 0.78) * 3.4, z + Math.sin(a) * w); }, (_u, _v, p, d) => soft(p, d));
    for (const s of [-1, 1]) h.sheet(5, 5, (u, v, p) => { const a = u * TAU, w = r * (v > 0.8 ? 0.085 : 0.045); p.set(x + r * (1.18 + 0.42 * v) + Math.cos(a) * w, y + r * (0.62 + 0.62 * v) + (v > 0.8 ? r * 0.05 : 0), z + s * r * (0.10 + 0.12 * v) + Math.sin(a) * w); }, (_u, _v, p, d) => soft(p, d));
  });
  const m = new THREE.Mesh(h.geometry(), stoneMat({ cut: 'rock', stones: { value }, side: THREE.DoubleSide })); m.frustumCulled = false; m.receiveShadow = true;
  const go = HOMES.map((_, i) => i * 1.7), face = HOMES.map(() => 1);
  return { mesh: m, update(f: Frame, dt: number) { HOMES.forEach(([x, z, r, far], i) => {
    const old = value[i].x, shy = Math.abs(f.hx - x - old) < 1.3 && f.hy < (landY(x, z) ?? 0) + 2 ? 0 : 1; go[i] += dt * shy * 0.16 / far * (0.75 + 0.45 * Math.sin(f.time * 2.6 + i)); const t = go[i] % 4, u = t < 1 ? t : t < 2 ? 1 : t < 3 ? 3 - t : 0, want = t < 1.6 || t > 3.6 ? 1 : -1; face[i] += (want - face[i]) * (1 - Math.exp(-2.2 * dt)); const dx = lerp(-far, far, u); value[i].set(dx, (landY(x + dx, z) ?? 0) - (landY(x, z) ?? 0) + r * 0.02 * Math.sin(f.time * 2.6 + i), x, Math.abs(face[i]) < 0.12 ? 0.12 * Math.sign(face[i] || 1) : face[i]);
  }); } };
}

const MOST = 260;
/** Sparks (gold, they glow and drift) and crumbs of dust (grey, they fall and roll out). */
function crumbs() {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const at = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 3), 3), how = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 3), 3); at.setUsage(THREE.DynamicDrawUsage); how.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iAt', at); g.setAttribute('iHow', how); g.instanceCount = 0;
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec3 iAt, iHow; varying vec2 vQ; varying vec3 vWP, vHow; void main(){ vQ = position.xy; vHow = iHow; vec4 p = viewMatrix * vec4(iAt, 1.0); vWP = iAt; p.xy += position.xy * iHow.x; gl_Position = projectionMatrix * p; }`,
    fragmentShader: /* glsl */ `varying vec2 vQ; varying vec3 vWP, vHow; ${NIGHT_GLSL} void main(){ float r = length(vQ), n = night01(nightField(vWP)); vec4 c;
      if (vHow.z > 0.5) { vec2 q = abs(vQ); float s = exp(-r * r * 14.0) * 1.4 + 0.7 * (exp(-q.y * 16.0) * exp(-q.x * 3.0) + exp(-q.x * 16.0) * exp(-q.y * 3.0)); c = vec4(vec3(1.0, 0.72, 0.30) * s * smoothstep(1.0, 0.6, r) * vHow.y * 1.5, 0.35 * exp(-r * r * 9.0) * vHow.y * (1.0 - n)); }
      else { float a = smoothstep(1.0, 0.1, r) * vHow.y * 0.55; c = vec4(mix(vec3(0.62, 0.64, 0.74), vec3(0.030, 0.042, 0.10), n) * a, a); } if (c.a + c.r < 0.003) discard; gl_FragColor = c; ${TAIL} }` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 110; const v = new Float32Array(MOST * 3), left = new Float32Array(MOST), life = new Float32Array(MOST), size = new Float32Array(MOST), kind = new Float32Array(MOST), p = new Float32Array(MOST * 3), r = rng(77); let next = 0;
  return {
    mesh, r,
    put(x: number, y: number, z: number, vx: number, vy: number, vz: number, s: number, secs: number, gold: boolean) { const i = next; next = (next + 1) % MOST; p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z; v[i * 3] = vx; v[i * 3 + 1] = vy; v[i * 3 + 2] = vz; size[i] = s; life[i] = left[i] = secs; kind[i] = gold ? 1 : 0; },
    update(dt: number) {
      let n = 0; for (let i = 0; i < MOST; i++) { if (left[i] <= 0) continue; left[i] -= dt; const k = i * 3, gold = kind[i] > 0.5, t = 1 - left[i] / life[i], drag = Math.exp(-(gold ? 1.6 : 2.6) * dt); v[k] *= drag; v[k + 2] *= drag; v[k + 1] = v[k + 1] * drag - (gold ? 1.2 : 5) * dt; p[k] += v[k] * dt; p[k + 1] += v[k + 1] * dt; p[k + 2] += v[k + 2] * dt; at.setXYZ(n, p[k], p[k + 1], p[k + 2]); how.setXYZ(n, size[i] * (gold ? 1 - 0.5 * t : 0.7 + 1.6 * t), Math.max(0, (1 - t) * Math.min(1, t * 12)), kind[i]); n++; }
      g.instanceCount = n; mesh.visible = n > 0; at.needsUpdate = how.needsUpdate = true;
    },
    clear() { left.fill(0); },
  };
}
export const createLife = () => ({ ghosts: ghosts(), snails: snails(), crumbs: crumbs() });
