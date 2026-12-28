/** The dusk that the ship tows, the sunrise that opens under it strip by strip, and the clouds streaming past. All drawn on the graphics card. */
import * as THREE from 'three';
import { LIFE_GLSL, rng } from '../art';
import { NOISE, SHIP, TAIL, base } from './hauler-kit';
import { card, fixed, inst } from './harbor-sky';

/** Height of the hem of the dusk over the horizon, 0.. (as the sky shader measures it). */
export const LID = { value: 0.1 };
const sky_ = () => ({ ...base(), uLid: LID, uFlame: SHIP.flame });

/** The sky: a low curtain of night with a ragged, glowing hem. Every sail that rolls up draws it a little higher. */
export function sky() {
  const m = new THREE.ShaderMaterial({ uniforms: sky_(), depthWrite: false, side: THREE.BackSide, fog: false,
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; gl_Position.z *= 0.999999; }`,
    fragmentShader: /* glsl */ `varying vec3 vD; uniform float uTime, uDawn, uLid, uLift, uEve; uniform vec3 uHor; ${NOISE}
      void main(){
        vec3 d = normalize(vD); float fl = max(0.05, length(d.xz)), az = atan(d.x, -d.z) + cameraPosition.x * 0.0011, e = d.y / fl + (cameraPosition.y + 9.0) / 230.0;
        float open = smoothstep(0.09, 0.30, uLid), up = smoothstep(-0.02, 0.05, e);
        // the hem: long swags of cloud, like a cloth taken up in gathers
        float sw = az * 5.2 + 0.7 * vn(vec2(az * 2.0, 4.0)), gather = abs(sin(sw)), fine = fbm(vec2(az * 11.0 - uTime * 0.006, 3.0));
        float hem = uLid + 0.030 * (1.0 - gather) - 0.012 + 0.040 * (fine - 0.5) + 0.010 * sin(az * 31.0 + fine * 8.0), h = e - hem;
        // sunrise under it
        float k = clamp(e / clamp(hem, 0.03, 0.30), 0.0, 1.0);
        float flood = 0.35 * uDawn; vec3 low = mix(uHor, mix(vec3(1.10, 0.58, 0.22), vec3(0.96, 0.44, 0.24), uDawn), 0.55), mid = mix(vec3(0.80, 0.24, 0.20), vec3(0.90, 0.36, 0.22), open + flood), top = mix(vec3(0.42, 0.09, 0.30), vec3(0.56, 0.17, 0.36), open + flood);
        vec3 s = mix(low, mid, smoothstep(0.02, 0.40, k)); s = mix(s, top, smoothstep(0.34, 0.95, k)); s = mix(s, mix(vec3(0.16, 0.26, 0.62), vec3(0.78, 0.34, 0.42), smoothstep(0.30, 0.04, e)), smoothstep(0.35, 0.9, uDawn) * smoothstep(0.03, 0.22, e));
        // light behind the horizon
        vec2 sp = vec2(az - 0.05, e - mix(0.02, 0.13, uDawn)); float sl = length(sp * vec2(0.8, 1.2)), an = atan(sp.y, sp.x);
        s += vec3(1.0, 0.62, 0.26) * (exp(-sl * 9.0) * 0.45 + exp(-sl * 3.2) * 0.13 * (0.6 + 0.4 * vn(vec2(an * 8.0, uTime * 0.07)))) * (0.35 + 0.65 * open); s += uDawn * vec3(2.4, 1.8, 1.0) * smoothstep(0.047, 0.041, length(sp));
        // thin gold bars of cloud lying in the light
        vec2 q = vec2(az * 3.6 - uTime * 0.003, e * 24.0); q.x += 0.6 * vn(q * vec2(1.0, 0.5)); float n = fbm(q), n2 = fbm(q + vec2(0.05, -0.55)), bar = smoothstep(0.44, 0.60, n) * smoothstep(0.0, 0.05, e), rim = clamp((n - n2) * 4.2 + 0.40, 0.0, 1.0);
        s = mix(s, mix(mix(vec3(0.46, 0.13, 0.30), vec3(0.30, 0.10, 0.34), smoothstep(0.05, 0.26, e)), mix(vec3(1.30, 0.74, 0.32), vec3(1.05, 0.44, 0.40), smoothstep(0.08, 0.30, e)), rim), bar * mix(0.78, 0.55, uDawn));
        // night over it
        vec3 night = mix(vec3(0.115, 0.055, 0.21), vec3(0.020, 0.030, 0.105), smoothstep(0.0, 0.22, h)); vec2 c2 = vec2(az * 4.0 - uTime * 0.004, e * 11.0); c2 += 0.5 * vec2(vn(c2 * 1.6), vn(c2 * 1.4 + 8.0)); float nc = fbm(c2), nl = clamp((nc - fbm(c2 + vec2(0.06, -0.36))) * 3.4 + 0.35, 0.0, 1.0);
        night = mix(night, mix(vec3(0.050, 0.030, 0.13), vec3(0.24, 0.12, 0.33), nl), smoothstep(0.42, 0.62, nc) * 0.75);
        for (int i = 0; i < 2; i++) { vec2 g = vec2(az, e) * (i == 0 ? 42.0 : 85.0), id = floor(g), f = fract(g) - 0.5; float hh = h21(id + float(i) * 17.0); vec2 o = vec2(h21(id + 3.0), h21(id + 9.0)) - 0.5; night += smoothstep(i == 0 ? 0.075 : 0.10, 0.0, length(f - o * 0.8)) * step(0.74, hh) * smoothstep(0.03, 0.16, h) * (0.6 + 0.4 * sin(uTime * (1.0 + hh * 2.0) + hh * 90.0)) * (i == 0 ? 1.4 : 0.7) * mix(vec3(0.7, 0.85, 1.0), vec3(1.0, 0.86, 0.7), h21(id + 5.0)); }
        // its underside takes the light
        float puff = vn(vec2(az * 46.0, e * 80.0)) * 0.6 + vn(vec2(az * 21.0, e * 34.0)) * 0.4, lit = exp(-max(0.0, h) * mix(38.0, 22.0, open));
        night += (vec3(0.95, 0.30, 0.22) * lit * lit + vec3(0.42, 0.09, 0.24) * lit) * (0.55 + 0.75 * puff) * mix(0.75, 1.0, open);
        vec3 col = mix(s, night, smoothstep(-0.003, 0.005, h)); col += vec3(1.0, 0.55, 0.25) * exp(-abs(h) * 260.0) * 0.35;
        col = mix(mix(uHor, low, 0.4), col, up); gl_FragColor = vec4(col * mix(vec3(1.0 - 0.14 * uDawn), vec3(0.38, 0.30, 0.48), uEve), 1.0); ${TAIL} }` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), m); o.frustumCulled = false; o.renderOrder = 100; return o;
}

/** Banks of cloud that slide past below and behind the ship: she is under way. */
export function wake() {
  const R = rng(17), L: number[][] = [], g = card();
  for (let i = 0; i < 64; i++) { const z = -9 - Math.pow(R(), 1.5) * 70, s = 5 + R() * 6 - z * 0.10; L.push([R() * 200, -12.5 + R() * 4.5 + z * 0.02, z, s, R() * 40, 0.42 + R() * 0.4]); }
  for (let i = 0; i < 9; i++) L.push([R() * 200, -10.5 - R() * 2, 3 + R() * 3, 6 + R() * 3, R() * 40, 0.34]);
  L.sort((a, b) => a[2] - b[2]); inst(g, 'aP', L.flatMap(l => l.slice(0, 4)), 4); inst(g, 'aS', L.flatMap(l => l.slice(4)), 2);
  return fixed(g, new THREE.ShaderMaterial({ uniforms: sky_(), transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 aP; attribute vec2 aS; varying vec2 vU, vS; varying float vZ, vX; uniform float uTime; void main(){ vU = position.xy; vS = aS; float w = 90.0 - aP.z * 1.2, x = cameraPosition.x + mod(aP.x * w / 200.0 - uTime * (1.5 + aS.y) - cameraPosition.x, w) - w * 0.5; vec4 mv = viewMatrix * vec4(x, aP.yz, 1.0); mv.xy += position.xy * vec2(1.0, 0.34) * aP.w; vZ = -mv.z; vX = smoothstep(0.5, 0.40, abs(x - cameraPosition.x) / w); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vU, vS; varying float vZ, vX; uniform float uTime, uDawn, uLid, uEve; uniform vec3 uHor; ${NOISE}
      void main(){ float r = 1.0 - dot(vU, vU); if (r <= 0.0) discard; float n = fbm(vU * vec2(2.6, 1.2) + vS.x + vec2(uTime * 0.05, 0.0)), a = smoothstep(0.25, 0.95, r * 0.75 + n * 0.8 - 0.18) * r * vS.y * vX, open = smoothstep(0.09, 0.30, uLid);
        vec3 lo = mix(vec3(0.13, 0.10, 0.27), vec3(0.42, 0.22, 0.36), open * 0.7 + uDawn * 0.3), hi = mix(vec3(0.62, 0.30, 0.42), vec3(1.0, 0.62, 0.44), open * 0.7 + uDawn * 0.3); vec3 c = mix(lo, hi, smoothstep(-0.35, 0.65, vU.y + (n - 0.5) * 1.3)); gl_FragColor = vec4(mix(c, uHor, smoothstep(30.0, 150.0, vZ)) * mix(vec3(1.0), vec3(0.42, 0.34, 0.50), uEve), a * (1.0 - 0.62 * uDawn)); ${TAIL} }` }), 3);
}

/** Sparks from the lanterns, drawn off along the deck by the wind. */
export function sparks() {
  const g = card(), R = rng(21); inst(g, 'aR', Array.from({ length: 150 * 4 }, R), 4);
  return fixed(g, new THREE.ShaderMaterial({ uniforms: { ...base(), uTrav: SHIP.trav }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 aR; uniform float uTime, uTrav, uDawn; vec3 bx(vec3 p, vec3 s, vec3 c){ return c + mod(p - c, s) - 0.5 * s; } ${LIFE_GLSL.replace(' uniform float uDawn;', '')} varying vec2 vU; varying vec3 vC;
      void main(){ vU = position.xy; float t = uTime * (0.4 + aR.w * 0.5) + aR.x * 60.0; vec3 p = bx(aR.xyz * vec3(34.0, 17.0, 11.0) + vec3(sin(t) * 0.9 + uTime * (0.35 + aR.y * 0.4) + uTrav * (0.5 + 0.4 * aR.z), sin(t * 0.8 + 2.0) * 0.8 + uTime * 0.12, cos(t * 0.6)), vec3(34.0, 17.0, 11.0), vec3(cameraPosition.x, cameraPosition.y - 1.5, -4.0));
      float l = lifeAt(p.xy), b = pow(0.5 + 0.5 * sin(t * 2.3 + aR.y * 40.0), 3.0) * mix(0.25, 1.0, l) * (1.0 - uDawn * 0.5); vC = mix(vec3(0.42, 0.55, 1.0), aR.w > 0.75 ? vec3(1.0, 0.45, 0.55) : vec3(1.0, 0.70, 0.28), l) * b * 2.3;
      vec4 mv = viewMatrix * vec4(p, 1.0); mv.xy += position.xy * (0.08 + aR.z * 0.10); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vU; varying vec3 vC; void main(){ float a = max(0.0, 1.0 - length(vU)); gl_FragColor = vec4(vC * (a * a * 0.35 + smoothstep(0.62, 0.8, a)), 1.0); ${TAIL} }` }), 7);
}
