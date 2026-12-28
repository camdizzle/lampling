/** The Rattling Market: what answers him. Every landing goes through the street like a drum beat, cloth gives way under his feet, umbrellas tip, the white hill makes the water jump; and when the bell rings all the china hops in at the shop and back on its hooks. */
import * as THREE from 'three';
import { U } from '../art';
import type { Extras } from '../contracts';
import { level } from '../level';
import { AWNINGS, M, UMBRELLAS } from '../levels/market';
import { HOOKS } from './market-near';
import { createUmbrellas, parade } from './market-crowd';
import { hushed, thump, uFoot } from './market-kit';
import { C } from './market-look';

/** Drops of the golden sea, thrown up where the boom goes by. */
function drops() {
  const N = 90, g = new THREE.InstancedBufferGeometry(), P = new THREE.PlaneGeometry(2, 2); g.index = P.index; g.setAttribute('position', P.attributes.position); const at = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4), how = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); for (let i = 0; i < N; i++) how.setXYZW(i, 0, 0, -99, 0); g.setAttribute('aP', at); g.setAttribute('aH', how); g.instanceCount = N; let n = 0;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: U.uTime }, vertexShader: 'attribute vec4 aP, aH; uniform float uTime; varying vec2 u; varying float a; void main(){ u = position.xy; float t = uTime - aH.z, L = aH.w; a = step(0.0, t) * step(t, L) * smoothstep(L, L * 0.6, t); vec3 p = aP.xyz + vec3(aH.x * t, aH.y * t - 7.0 * t * t, 0.0); vec4 q = viewMatrix * vec4(p, 1.0); q.xy += position.xy * aP.w * (a > 0.0 ? 1.0 : 0.0); gl_Position = projectionMatrix * q; }', fragmentShader: 'varying vec2 u; varying float a; void main(){ float r = length(u), k = smoothstep(1.0, 0.55, r); if (k * a < 0.01) discard; gl_FragColor = vec4(mix(vec3(1.0, 0.62, 0.12), vec3(1.0, 0.95, 0.72), smoothstep(0.8, 0.0, length(u - vec2(-0.25, 0.3)))) * 1.1, k * a * 0.9); }' })); m.frustumCulled = false; m.renderOrder = 5;
  return { mesh: m, drop(x: number, y: number, z: number, vx: number, vy: number, wait: number, s: number) { const i = n++ % N; at.setXYZW(i, x, y, z, s); how.setXYZW(i, vx, vy, U.uTime.value + wait, vy / 7 * 1.1); at.needsUpdate = how.needsUpdate = true; }, clear() { for (let i = 0; i < N; i++) how.setZ(i, -99); how.needsUpdate = true; } };
}

export function createExtras(): Extras {
  const group = new THREE.Group(), shades = createUmbrellas([C.umbrellas[5], C.umbrellas[3], 0x6a48c8, C.umbrellas[5], 0x1a7a9a]), wet = drops(), home = parade(HOOKS); group.name = 'market extras'; group.add(shades.mesh, wet.mesh, home.mesh); let foot = 0, footV = 0, on = -1, cloth = -1;
  const clothAt = (x: number, y: number) => AWNINGS.findIndex(([a, b, h]) => x > a - 0.3 && x < b + 0.3 && Math.abs(y - h) < 0.12), shadeAt = (x: number, y: number) => UMBRELLAS.findIndex(([a, h]) => Math.abs(x - a) < 1.85 && Math.abs(y - h) < 0.12);
  return {
    group,
    reset() { hushed(); shades.still(); wet.clear(); home.stop(); foot = footV = 0; on = cloth = -1; },
    onEvent(e) {
      if (e.type === 'boom') { thump(e.x, 1.35, 90); for (let i = 0; i < 80; i++) { const d = ((i * 0.618) % 1) * 2 - 1, x = e.x + d * 15; wet.drop(x, M.sea, 1.7 + (i % 5) * 0.12, d * 0.6, 3.2 + (i % 7) * 0.7, 0.05 + Math.abs(d) * 0.5, 0.05 + (i % 4) * 0.02); } }
      else if (e.type === 'land') { const u = shadeAt(e.x, e.y), c = clothAt(e.x, e.y); if (u >= 0) shades.push(u, 2.4); if (c >= 0) footV += 3; thump(e.x, u >= 0 || c >= 0 ? 0.45 : 0.72, 11); }
      else if (e.type === 'stomp') thump(e.x, 1, 13); else if (e.type === 'win') { thump(e.x, 1.2, 60); home.go(e.x); }
    },
    update(s, f) {
      const dt = Math.min(f.dt, 0.04), c = s.grounded ? clothAt(f.hx, f.hy) : -1; on = s.grounded ? shadeAt(f.hx, f.hy) : -1; if (c >= 0) cloth = c; footV += ((c >= 0 ? 0.13 : 0) - foot) * 190 * dt - footV * 9 * dt; foot += footV * dt; if (cloth >= 0) uFoot.value.set(f.hx, AWNINGS[cloth][2], foot, 0);
      shades.update(f.time, dt, on, f.hx); home.update(f.time); void level;
    },
  };
}
