/** The Snoring Downs, far above the picture: the cloud that the deepest sleeper is dreaming of, and the bubble at his nose. It swells while somebody stands still on him, and with it the next breath out blows whoever stands there up to the cloud (sim-hook.ts). */
import * as THREE from 'three';
import { U, merge, rng } from '../art';
import type { Extras } from '../contracts';
import { level } from '../level';
import { hushed } from '../sim-hook';
import { glowMat, gp, mesh } from '../props-kit';

export function createDreamCloud(): Extras {
  const group = new THREE.Group(), o = level.solids.find(s => s.skin === 'dream')!, R = rng(77), out: THREE.BufferGeometry[] = [], top = o.y + o.h, pale = new THREE.Color(0xf4e6ff), low = new THREE.Color(0x8f86d8);
  const puff = (x: number, y: number, z: number, r: number, flat = 0.8) => out.push(gp(new THREE.SphereGeometry(r, 14, 10).scale(1.15, flat, 1).translate(x, y, z), (_x, py, _z, c) => c.copy(low).lerp(pale, Math.min(1, Math.max(0, (py - top + 1.9) / 1.9))), (_x, py) => 0.12 + 0.16 * Math.min(1, Math.max(0, (py - top + 1.5) / 1.5))));
  // A level back to stand on, and heaps behind and below it.
  for (let i = 0; i < 9; i++) { const x = o.x + 0.5 + (i / 8) * (o.w - 1); puff(x, top - 0.62, 0.15 + 0.2 * (i % 2), 0.8, 0.8); puff(x + 0.4 * (R() - 0.5), top - 1.05 - 0.35 * R(), 0.3, 0.75 + 0.35 * R() * Math.sin((i / 8) * Math.PI)); puff(x, top - 0.35 + 0.75 * Math.sin((i / 8) * Math.PI) * R(), -1.7 - R(), 0.8 + 0.5 * R()); }
  group.add(mesh(merge(out), glowMat({ life: false }, { roughness: 1 }), false));
  const swell = { value: 0 }, bubble = new THREE.Mesh(new THREE.SphereGeometry(1, 36, 24), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: U.uTime, uSwell: swell }, vertexShader: 'varying vec3 vN, vV; uniform float uTime, uSwell; void main(){ vec3 p = position * (1.0 + 0.035 * uSwell * sin(position.y * 5.0 + uTime * 5.0)); vN = normalize(normalMatrix * normal); vec4 m = modelViewMatrix * vec4(p, 1.0); vV = normalize(-m.xyz); gl_Position = projectionMatrix * m; }',
    fragmentShader: 'varying vec3 vN, vV; uniform float uTime; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), vV)), 2.2), s = pow(max(0.0, dot(normalize(vN), normalize(vec3(-0.5, 0.7, 0.6)))), 26.0); vec3 c = 0.6 + 0.4 * cos(6.283 * (vec3(0.0, 0.33, 0.67) + vN.y * 0.6 + uTime * 0.12)); gl_FragColor = vec4(mix(vec3(0.75, 0.85, 1.0), c, 0.45) * (0.7 + f) + s, 0.10 + 0.75 * f + s); }' })); bubble.renderOrder = 4; bubble.visible = false; group.add(bubble);
  let r = 0, side = 1;
  return {
    group, onEvent(e) { if (e.type === 'snore') r = 0; }, reset() { r = 0; },
    update(s, f) {
      const h = s.hook, want = h ? hushed(h) : 0, dt = Math.min(f.dt, 0.05); if (r < 0.02) side = s.face; r += ((want > 0 ? 0.25 + 0.85 * want : 0) - r) * (1 - Math.exp(-dt * (want > 0 ? 3 : 9)));
      bubble.visible = r > 0.02; swell.value = want; bubble.scale.setScalar(r * (1 + 0.05 * Math.sin(f.time * 4))); bubble.position.set(f.hx + side * (0.75 + r), f.hy + r * 0.95, 0.35);
    },
  };
}
