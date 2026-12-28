/** Dear Night: birds folded from letters. They circle round the rocks, and some sit at the stops until he comes near; then they open and fly off. All in one call. */
import * as THREE from 'three';
import { U, rng } from '../art';
import type { Frame } from '../contracts';
import { LETTERS_AT } from '../levels/letters';
import { C } from './letters-look';

/** Half a unit long. aW: how far out on a wing. */
function shape() {
  const p: number[] = [], w: number[] = [], tri = (a: number[], b: number[], c: number[], q: number[]) => { p.push(...a, ...b, ...c); w.push(...q); };
  for (const e of [1, -1]) { // each side: breast, neck, wing in two folds, tail
    const f = (a: number[], b: number[], c: number[], q: number[]) => (e > 0 ? tri(a, b, c, q) : tri(b, a, c, [q[1], q[0], q[2]])), s = (x: number, y: number, z: number) => [x, y, z * e];
    f(s(-0.2, 0.08, 0), s(0.22, 0.1, 0), s(0, -0.12, 0.05), [0, 0, 0]); f(s(0.12, 0.08, 0.02), s(0.2, 0, 0.02), s(0.42, 0.24, 0), [0, 0, 0]); f(s(0.42, 0.24, 0), s(0.36, 0.17, 0.02), s(0.54, 0.16, 0), [0, 0, 0]);
    f(s(-0.17, 0.07, 0.02), s(-0.05, 0.06, 0.4), s(0.18, 0.08, 0.02), [0, 0.4, 0]); f(s(-0.05, 0.06, 0.4), s(-0.12, 0.05, 0.86), s(0.18, 0.08, 0.02), [0.4, 0.86, 0]); f(s(-0.1, 0.02, 0.02), s(-0.52, 0.2, 0.06), s(-0.2, 0.1, 0), [0, 0, 0]);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aW', new THREE.Float32BufferAttribute(w, 1)); g.computeVertexNormals(); return g;
}
/** `iB`: how far its wings are open, and a number of its own. */
function skin() {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.DoubleSide, emissive: 0xffffff, emissiveIntensity: 0.16 });
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = U.uTime;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aW; attribute vec2 iB; uniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      { float glide = smoothstep(0.1, 0.7, sin(uTime * 0.55 + iB.y * 5.0)), beat = sin(uTime * (7.0 + iB.y) + iB.y * 9.0) * (1.0 - 0.85 * glide), a = mix(1.35, 0.10 + 0.62 * beat, iB.x); transformed.y += aW * sin(a); transformed.z = sign(position.z) * (abs(position.z) - aW * (1.0 - cos(a))); }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vColor.rgb;');
  };
  m.customProgramCacheKey = () => 'letters-birds'; return m;
}
const PERCH = LETTERS_AT.birds;
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), c = new THREE.Color();

export function createBirds() {
  const r = rng(41), round = Array.from({ length: 22 }, (_, i) => ({ x: i * 9.6 + r() * 6, y: 4 + i * 1.75 + r() * 5, z: -6 - r() * 15, a: 5 + r() * 8, v: (0.16 + r() * 0.14) * (r() < 0.5 ? 1 : -1), at: r() * 6.28, s: 0.7 + r() * 0.5, who: i })), all = round.length + PERCH.length;
  const g = shape(), b = new THREE.InstancedBufferAttribute(new Float32Array(all * 2), 2); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iB', b); const mesh = new THREE.InstancedMesh(g, skin(), all); mesh.frustumCulled = false; mesh.setColorAt(0, c.set(0xffffff)); mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); const off = PERCH.map(() => -1);
  let n = 0; const put = (x: number, y: number, z: number, ry: number, rx: number, rz: number, s: number, open: number, who: number) => { mesh.setMatrixAt(n, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.setScalar(s))); mesh.setColorAt(n, c.set(C.paper[who % 3])); b.setXY(n++, open, (who * 0.37) % 1); };
  return {
    mesh, reset() { off.fill(-1); },
    update(f: Frame) {
      n = 0;
      for (const o of round) { if (Math.abs(o.x - f.hx) > 34) continue; const a = o.at + f.time * o.v, w = Math.sign(o.v); put(o.x + Math.cos(a) * o.a, o.y + 0.9 * Math.sin(a * 1.7 + o.at), o.z + Math.sin(a) * o.a * 0.55, -a - (w * Math.PI) / 2, -0.35 * w * 0.6, 0.12 * Math.cos(a * 1.7 + o.at) * w, o.s * 1.15, 1, o.who); }
      PERCH.forEach(([x, y, z], i) => {
        if (off[i] < 0 && Math.abs(f.hx - x) < 2.3 && Math.abs(f.hy - y) < 3) off[i] = 0; const t = off[i]; if (Math.abs(x - f.hx) > 34 || t > 9) return; const face = i % 2 ? 1 : -1;
        if (t < 0) { const look = 0.35 * Math.sign(Math.sin(f.time * 0.5 + i * 3)); put(x, y + 0.17, z, (face > 0 ? 0 : Math.PI) + look, 0, 0.04 * Math.sin(f.time * 2.1 + i), 0.72, 0.03, i); return; }
        off[i] = t + f.dt; const d = t * t * 0.8 / (1 + t * 0.16); put(x + face * (d * 1.1 + 0.4 * t), y + 0.17 + d * 0.9 + 0.5 * t, z - d * 0.7, face > 0 ? 0.5 : Math.PI - 0.5, 0, 0.3, 0.72 + Math.min(0.4, t * 0.4), Math.min(1, t * 5), i);
      });
      mesh.count = n; mesh.visible = n > 0; mesh.instanceMatrix.needsUpdate = b.needsUpdate = true; mesh.instanceColor!.needsUpdate = true;
    },
  };
}
