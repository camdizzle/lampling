/** Fishermen's glass floats: the lights of World 3's sea. Balls of coloured glass in a net of cord, each with a little light in it, and they lie on the surface wherever it is, bob, turn, and drift aside for him. docs/world3/plan.md 5.
 * One draw call for all of them. The group belongs into a level's scenery or extras, which calls `update` once a frame. */
import * as THREE from 'three';
import { merge } from './art';
import { at, clamp } from './actors-kit';
import type { Frame } from './contracts';
import { gp } from './props-kit';
import { seaTop } from './sea';

export const GLASS = [0xee3c26, 0xffa81c, 0x20c0a0, 0x3a70ff, 0xf05a9a, 0xffd890, 0x8a50e0, 0x60d040];
export interface Ball { x: number; z: number; /** how large (0.4) */ r?: number; /** colour; without it, one of `GLASS` by its place */ c?: number; /** how high the ground or the roof under it is: at low water it lies there */ bed?: number; /** it hangs or lies still at this height and never swims */ still?: number }
export interface Floats { group: THREE.Group; put(b: Ball): void; update(f: Frame): void }
function ballGeometry(fine: boolean) {
  const all: THREE.BufferGeometry[] = [], add = (g: THREE.BufferGeometry, c: number, glass: number) => { const n = gp(g, c); n.deleteAttribute('glow'); n.setAttribute('aG', new THREE.BufferAttribute(new Float32Array(n.attributes.position.count).fill(glass), 1)); all.push(n); }, rope = 0xe0b070;
  add(new THREE.SphereGeometry(1, fine ? 24 : 12, fine ? 16 : 8), 0xffffff, 1); if (fine) { for (let i = 0; i < 3; i++) add(at(new THREE.TorusGeometry(1.01, 0.034, 4, 28), 0, 0, 0, 1, 1, 1, 0, (i * Math.PI) / 3, 0), rope, 0); for (const h of [-0.42, 0.42]) add(at(new THREE.TorusGeometry(Math.sqrt(1 - h * h) + 0.012, 0.034, 4, 24), 0, h, 0, 1, 1, 1, Math.PI / 2), rope, 0); }
  add(at(new THREE.TorusGeometry(0.13, 0.05, 5, 12), 0, 1.13, 0), rope, 0); add(at(new THREE.SphereGeometry(0.17, 8, 5), 0, 1.0, 0, 1, 0.5, 1), 0xb0702c, 0); return merge(all);
}
function glass() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.16, envMapIntensity: 1.4 });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aG; attribute vec3 iC; varying float vG; varying float vH;').replace('#include <color_vertex>', '#include <color_vertex>\nvG = aG; vH = position.y; if (aG > 0.5) vColor.rgb = iC;');
    // Glass is lit from within: a warm heart low down, its own colour round it, deep at the edge, and a pale skin of light on the outside.
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vG; varying float vH;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      if (vG > 0.5) { float f = abs(dot(normalize(normal), normalize(vViewPosition))), heart = smoothstep(0.55, 1.0, f) * smoothstep(0.75, -0.5, vH); totalEmissiveRadiance += vColor.rgb * (0.32 + 0.5 * f * f) + mix(vColor.rgb, vec3(1.0, 0.82, 0.5), 0.6) * heart * 0.95 + mix(vColor.rgb, vec3(1.0), 0.5) * pow(1.0 - f, 4.0) * 0.6; diffuseColor.rgb *= 0.35; }
      else totalEmissiveRadiance += diffuseColor.rgb * 0.12;`);
  };
  m.customProgramCacheKey = () => 'floats'; return m;
}
/** `far`: only for balls a long way behind: plainer, without a net. */
export function createFloats(max = 48, far = false): Floats {
  const group = new THREE.Group(), geo = ballGeometry(!far), C = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3), m = new THREE.InstancedMesh(geo, glass(), max), c = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(); geo.setAttribute('iC', C); m.count = 0; m.frustumCulled = false; group.add(m); group.name = 'floats';
  const all: { b: Ball; dx: number; v: number; y: number; vy: number; spin: number }[] = [], reach = far ? 160 : 34;
  return {
    group,
    put(b) { all.push({ b, dx: 0, v: 0, y: NaN, vy: 0, spin: (b.x * 1.7 + b.z) % 6 }); },
    update(f) {
      let n = 0; const dt = Math.min(f.dt, 0.04); for (const o of all) {
        const { b } = o; if (n >= max || Math.abs(b.x - f.hx) > reach + Math.max(0, -b.z)) continue; const r = b.r ?? 0.4, x = b.x + o.dx, top = b.still ?? seaTop(x, b.z) + r * 0.3, lies = b.still === undefined && b.bed !== undefined && top < b.bed + r, to = lies ? b.bed! + r : top;
        // He is a small wave to them.
        if (b.still === undefined && !lies && Math.abs(b.z) < 2.4) { const d = x - f.hx, near = Math.max(0, 1 - Math.hypot(d, (o.y || to) - f.hy - 0.5) / (1.1 + r)); o.v += (Math.sign(d) || 1) * near * 16 * dt; } o.v -= o.dx * 1.1 * dt; o.v *= Math.exp(-1.3 * dt); o.dx = clamp(o.dx + o.v * dt, -2.2, 2.2);
        if (Number.isNaN(o.y)) o.y = to; o.vy += ((to - o.y) * 70 - o.vy * 6) * dt; o.y += o.vy * dt; if (Math.abs(to - o.y) > 3) { o.y = to; o.vy = 0; } if (lies && o.y < b.bed! + r) { o.y = b.bed! + r; o.vy = Math.abs(o.vy) * 0.35; }
        const sway = b.still === undefined && !lies ? 1 : 0.15, t = f.time + b.x; m.setMatrixAt(n, M.compose(P.set(x, o.y, b.z), Q.setFromEuler(E.set(Math.sin(t * 0.9 + b.z) * 0.22 * sway, o.spin + t * 0.06 * sway, Math.sin(t * 0.7) * 0.25 * sway - o.dx * 0.5)), S.setScalar(r))); c.set(b.c ?? GLASS[Math.abs(Math.round(b.x * 3 + b.z * 5)) % GLASS.length]).toArray(C.array, n * 3); n++;
      }
      m.count = n; m.visible = n > 0; if (n) { m.instanceMatrix.needsUpdate = true; C.needsUpdate = true; }
    },
  };
}
