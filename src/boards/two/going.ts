/** Two ways in that are seen before a level begins, the first time only (docs/world2-board.md 4.6, 3 and 4): into the dark mouth of the shell, and up the rope. */
import * as THREE from 'three';
import { B, NOISE, SLOT, SPACE, TAIL, V, clamp, lerp, smoothstep } from './kit';
import { MOUTH } from './places';
import { KNOT } from './rope';
import { ASPECT } from './sky';
import type { Land, Part } from './scene';

const IN = 1.35, CLIMB = 2.9;
/** The shell's lip, which closes round the whole picture. */
function rim() {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const at = { value: new THREE.Vector2() };
  const m = new THREE.ShaderMaterial({ uniforms: { ...B, uAsp: ASPECT, uAt: at }, transparent: true, depthTest: false, depthWrite: false, fog: false, vertexShader: 'varying vec2 vU; void main(){ vU = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: /* glsl */ `varying vec2 vU; uniform float uAsp, uTime, uS[${SPACE.size}]; uniform vec2 uAt; ${NOISE} void main(){ float k = uS[${SLOT.dark}]; vec2 q = (vU - uAt) * vec2(uAsp, 1.0); float a = atan(q.y, q.x), l = length(q), wide = mix(2.6 * max(1.0, uAsp), -0.45, k * k * (3.0 - 2.0 * k)), swirl = a + k * 1.3 - l * 0.5, rib = 0.5 + 0.5 * cos(swirl * 22.0), R = wide * (1.0 + 0.045 * rib + 0.10 * cos(swirl)), d = l - R, w = 0.30 + 0.05 * rib;
      if (d < 0.0) { gl_FragColor = vec4(0.01, 0.02, 0.07, 0.62 * smoothstep(0.25, 0.9, k) * smoothstep(-1.2, 0.0, d)); }
      else { float u = d / w; vec3 c = mix(vec3(1.25, 0.72, 0.58), vec3(0.95, 0.26, 0.22), smoothstep(0.10, 0.65, u)) * (0.72 + 0.36 * rib); c = mix(c, vec3(1.4, 1.15, 0.92), smoothstep(0.13, 0.02, u)); c = mix(c, vec3(0.22, 0.05, 0.26), smoothstep(0.65, 1.05, u)); c = mix(c, vec3(0.012, 0.020, 0.070), smoothstep(1.0, 1.8, u)); c *= mix(0.55, 1.0, smoothstep(0.0, 0.08, u)); float s = vn(q * 60.0); c += vec3(0.35, 0.95, 1.1) * smoothstep(0.93, 0.99, s) * smoothstep(1.5, 2.6, u); gl_FragColor = vec4(c, 1.0); } ${TAIL} }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 60; o.visible = false; return { o, at };
}
export function buildGoing({ group }: Land): Part {
  const lip = rim(), P = V(0, 0, 0), Q = V(0, 0, 0); group.add(lip.o); let aim = 0;
  /** How far he is up: a small jump to the knot, a breath, and then away. */
  const up = (t: number) => { const k = Math.max(0, t - 0.55); return 0.9 * k * k + 0.34 * k ** 3; };
  return {
    rest() { lip.o.visible = false; },
    leave: (stop, first, calm) => (!first || calm ? 0 : stop === 'R' ? IN : stop === 'K' ? CLIMB : 0),
    update({ leaving, spot, S }) { S[SLOT.dark] = leaving >= 0 && spot === 'R' ? clamp((leaving - 0.25) / (IN - 0.3), 0, 1) : 0; S[SLOT.climb] = leaving >= 0 && spot === 'K' ? clamp(leaving / CLIMB, 0, 1) : 0; lip.o.visible = S[SLOT.dark] > 0; },
    person({ leaving, spot, at }, { hero, crumb, shadow }) {
      if (leaving < 0) return;
      if (spot === 'R') { const k = smoothstep(leaving, 0, IN * 0.72), y = 0.14 * Math.abs(Math.sin(leaving * 14)) * (1 - k); P.subVectors(MOUTH, at).multiplyScalar(k); P.y += y + 0.25 * Math.sin(k * Math.PI) - 0.35 * k; for (const o of [hero, crumb]) { o.position.add(P); } hero.scale.multiplyScalar(lerp(1, 0.42, k)); shadow.visible = k < 0.25; if (k >= 1) hero.visible = false; aim = k; return; }
      if (spot === 'K') { const j = smoothstep(leaving, 0.05, 0.42), y = up(leaving), swing = 0.10 * Math.sin(leaving * 3.2) * smoothstep(leaving, 0.5, 1); Q.copy(KNOT).sub(at); Q.y -= 0.55; P.copy(Q).multiplyScalar(j); P.y += 0.5 * Math.sin(j * Math.PI) + y; P.x += swing; for (const o of [hero, crumb]) o.position.add(P); shadow.visible = false; hero.rotation.z += swing * 0.8; }
    },
    eye({ leaving, spot }, e) {
      if (leaving < 0) return;
      if (spot === 'R') { const k = smoothstep(leaving, 0, IN); e.x = lerp(e.x, MOUTH.x, k); e.y = lerp(e.y, MOUTH.y, k); e.z = lerp(e.z, MOUTH.z, k); e.far = lerp(e.far, 6.5, k * k); // and the lip closes round his mouth of a door
        const T = Math.tan((12 * Math.PI) / 180), cp = Math.cos(e.tip), sp = Math.sin(e.tip), dx = MOUTH.x - e.x, dy = MOUTH.y - e.y, dz = MOUTH.z - e.z, away = e.far - (dy * sp + dz * cp); lip.at.value.set(dx / (away * T * ASPECT.value), (dy * cp - dz * sp) / (away * T)); void aim; return; }
      if (spot === 'K') { const k = smoothstep(leaving, 0.35, CLIMB), y = up(leaving); e.x = lerp(e.x, KNOT.x * 0.72, k * 0.55); e.y += y * (ASPECT.value > 0.8 ? 0.93 : 0.30) * smoothstep(leaving, 0.5, 1.3); e.z = lerp(e.z, KNOT.z, k * 0.4); e.far *= lerp(1, 0.94, k); e.tip = lerp(e.tip, 0.62, k * (ASPECT.value > 0.8 ? 0.55 : 0.25)); e.yaw += 0.10 * k; }
    },
  };
}
