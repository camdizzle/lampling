/** Two ways in that are seen before a level begins, the first time only (docs/world3/plan.md 4.10): down into the Deep End, where the rock closes round the picture, and after Nana Fathom, on her silver, out of it. */
import * as THREE from 'three';
import { B, NOISE, SLOT, SPACE, TAIL, V, X, base, clamp, lerp, smoothstep, seaTop } from './kit';
import { along, type ROUTES } from './guests';
import { spotOf, tall } from './clock';
import type { Land, Part } from './scene';

const DOWN = 1.35, AFTER = 2.7;
type Way = (typeof ROUTES)['walk'];
/** Where she goes on to, from where she waited: out along the lane. And he, from the seat, behind her. */
const HER: Way = [[11.75, 3.25], [12.55, 3.15], [13.25, 4.1], [13.6, 5.4], [14.5, 6.9]], HIS: Way = [[9, 4], [9.8, 4], [10.9, 4], [11.6, 3.85], [12.1, 3.7], [12.6, 3.75]];
/** What closes round the whole picture: at 8 walls of rock with small lit windows in them, at K the mother-of-pearl of her shell. */
function rim() {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const at = { value: new THREE.Vector2() }, asp = { value: 1.6 }, u = { value: new THREE.Vector2() };
  const m = new THREE.ShaderMaterial({ uniforms: { ...B, uAsp: asp, uAt: at, uK: u }, transparent: true, depthTest: false, depthWrite: false, fog: false, vertexShader: 'varying vec2 vU; void main(){ vU = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: /* glsl */ `varying vec2 vU; uniform float uAsp, uTime, uS[${SPACE.size}]; uniform vec2 uAt, uK; ${NOISE}
      void main(){ float k = uK.x, end = smoothstep(0.72, 1.0, k); vec2 q = (vU - uAt) * vec2(uAsp, 1.0); float a = atan(q.y, q.x), l = length(q), far = (uK.y < 0.5 ? 1.9 : 1.6) * max(1.0, uAsp), wide = mix(far, -0.35, k * k * (3.0 - 2.0 * k)); vec3 c; float d, al = 1.0;
        if (uK.y < 0.5) { // ledges of rock, one behind the other, each a little darker and further out
          c = vec3(0.004, 0.020, 0.030); float hit = 0.0; for (int i = 0; i < 4; i++) { float f = float(i), s = a + f * 2.1, edge = 0.55 * abs(fract(s / 6.28318 * (7.0 + f)) - 0.5) + 0.35 * abs(fract(s / 6.28318 * (12.0 + 2.0 * f) + 0.3) - 0.5) + 0.10 * (0.5 * sin(a * 9.0 + f)), R = wide + 0.55 * wide * f * 0.42 + f * 0.09 + edge * (0.34 + 0.22 * wide * 0.4); d = l - R; if (d < 0.0) { if (hit < 0.5) al = 0.0; break; } hit = 1.0; al = 1.0; float strata = 0.5 + 0.5 * sin((l * 13.0 + 1.6 * vn(vec2(sin(a) * 4.0 + f, l * 3.0 + cos(a) * 4.0))) * 2.0); c = mix(vec3(0.045, 0.30, 0.26), vec3(0.010, 0.055, 0.090), f / 3.0) * (0.45 + 0.55 * strata) * (0.75 + 0.5 * vn(vec2(sin(a) * 9.0 + f * 7.0, l * 4.0 + cos(a) * 9.0))); c += vec3(1.0, 0.44, 0.52) * exp(-d * 30.0) * 0.60 * (1.0 - f * 0.25);
            vec2 g_ = vec2(a * (5.0 + f) * 1.3, (l - wide) * 4.2 + f * 3.1), id = floor(g_), fr = fract(g_) - 0.5; float h = h21(id + f * 13.0), w = smoothstep(0.20, 0.15, abs(fr.x)) * smoothstep(0.24, 0.19, abs(fr.y)); c += step(0.80, h) * w * smoothstep(0.35, 0.8, l) * vec3(1.3, 0.72, 0.26) * smoothstep(0.10, 0.22, d); }
          if (al < 0.5) { c = vec3(0.01, 0.05, 0.08); al = 0.55 * smoothstep(0.25, 0.9, k); } c = mix(c, vec3(0.003, 0.018, 0.030), end * smoothstep(1.7, 0.1, l)); }
        else { float swirl = a - k * 1.6 - l * 0.9, rib = 0.5 + 0.5 * cos(swirl * 14.0); d = l - wide * (1.0 + 0.05 * rib); if (d < 0.0) { c = vec3(0.90, 0.96, 1.0); al = 0.30 * smoothstep(0.3, 1.0, k); } else { float t = d * 0.62 + 0.10 * rib + 0.12 * fbm(vec2(swirl * 2.0, d * 2.0)); c = (0.62 + 0.38 * cos(6.28318 * (t + vec3(0.02, 0.36, 0.64)))) * (0.50 + 0.55 * rib); c = mix(c, vec3(0.05, 0.05, 0.20), smoothstep(0.9, 1.0, 1.0 - rib) * 0.7); c = mix(vec3(1.35), c, smoothstep(0.0, 0.07, d)); c = mix(c, c * vec3(0.30, 0.34, 0.75), smoothstep(0.3, 1.9, d) * 0.85); } c = mix(c, vec3(1.0, 0.98, 0.95), end * smoothstep(0.9, 0.0, l)); }
        gl_FragColor = vec4(c, 1.0); ${TAIL} gl_FragColor.a = al; }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 60; o.visible = false; o.name = 'rim'; return { o, at, asp, u };
}
export function build({ group, guests, spray }: Land): Part {
  const lip = rim(), GAP = spotOf('8', 0, 0.10, 0.12), P = V(0, 0, 0), H = V(0, 0, 0), Q = V(0, 0, 0); group.add(lip.o); let foam = 0;
  /** Where the middle of the closing lies on the screen, for a point of the board. */
  const aim = (e: { x: number; y: number; z: number; far: number; tip: number }, to: THREE.Vector3) => { const asp = innerWidth / innerHeight, T = Math.tan((12 * Math.PI) / 180), cp = Math.cos(e.tip), sp = Math.sin(e.tip), dx = to.x - e.x, dy = to.y - e.y, dz = to.z - e.z, away = e.far - (dy * sp + dz * cp); lip.asp.value = asp; lip.at.value.set(clamp(dx / (away * T * asp), -0.9, 0.9), clamp((dy * cp - dz * sp) / (away * T), -0.9, 0.9)); };
  return {
    rest() { lip.o.visible = false; },
    leave: (stop, first, calm) => (!first || calm ? 0 : stop === '8' ? DOWN : stop === 'K' ? AFTER : 0),
    update({ leaving, spot, S, dt }) {
      const a = leaving >= 0 && spot === '8', b = leaving >= 0 && spot === 'K'; S[SLOT.dark] = a ? clamp((leaving - 0.2) / (DOWN - 0.3), 0, 1) : 0; S[SLOT.carry] = b ? clamp(leaving / AFTER, 0, 1) : 0; const k = a ? S[SLOT.dark] : b ? clamp((leaving - 1.15) / (AFTER - 1.25), 0, 1) : 0; lip.o.visible = k > 0; lip.u.value.set(k, b ? 1 : 0);
      if (b) { const u = smoothstep(leaving, -0.6, AFTER + 0.3), g = guests.nana.group; along(HER, u, P, H); g.position.x = P.x; g.position.z = P.z; const go = Math.atan2(-H.z, H.x), t = smoothstep(leaving, 0, 0.7); g.rotation.y = lerp(g.rotation.y, go, t); g.updateMatrixWorld(); if ((foam -= dt) < 0) { foam = 0.3; spray.ring(P.x, P.z, 0.5, 1.4, 1.8, 0.6); } }
    },
    person({ leaving, spot, at }, { hero, crumb, shadow }) {
      if (leaving < 0) return;
      if (spot === '8') { const k = smoothstep(leaving, 0, DOWN * 0.72), y = 0.24 * Math.abs(Math.sin(leaving * 14)) * (1 - k); P.subVectors(GAP, at).multiplyScalar(k); P.y += y - 0.35 * k * k; for (const o of [hero, crumb]) o.position.add(P); hero.scale.multiplyScalar(lerp(1, 0.38, k)); shadow.visible = k < 0.2; if (k >= 1) hero.visible = crumb.visible = false; return; }
      if (spot === 'K') { // the silver carries him: he does nothing, and leans a little into it
        const u = smoothstep(leaving, 0.15, AFTER + 0.7); along(HIS, u, P, H); const wet = smoothstep(P.x, X(11.3), X(12.0)); Q.set(P.x - at.x, 0, P.z - at.z); Q.y = lerp(base(P.z + 5.5) + 0.05, seaTop(P.x, P.z) + 0.10, wet) - at.y; if (u <= 0) Q.set(0, 0, 0); for (const o of [hero, crumb]) o.position.add(Q); shadow.visible = false; hero.rotation.y = lerp(hero.rotation.y, Math.atan2(H.x, H.z), smoothstep(leaving, 0.1, 0.5)); hero.rotation.z -= 0.12 * Math.sin(Math.min(1, u * 5) * Math.PI); }
    },
    eye({ leaving, spot }, e) {
      if (leaving < 0) return; const t = tall();
      if (spot === '8') { const k = smoothstep(leaving, 0, DOWN); e.x = lerp(e.x, GAP.x, k); e.y = lerp(e.y, GAP.y + 0.15, k); e.z = lerp(e.z, GAP.z, k); e.far = lerp(e.far, 7, k * k); aim(e, GAP); }
      if (spot === 'K') { const k = smoothstep(leaving, 0.1, 1.5), u = smoothstep(leaving, 0.15, AFTER + 0.7); along(HIS, Math.min(1, u + 0.18), P, H); P.y = base(P.z + 5.5) + 0.45; e.x = lerp(e.x, P.x, k); e.y = lerp(e.y, P.y, k); e.z = lerp(e.z, P.z, k); e.far *= lerp(1, lerp(0.36, 0.55, t), k); e.tip = lerp(e.tip, 0.62, k * 0.7); aim(e, P); }
    },
  };
}
