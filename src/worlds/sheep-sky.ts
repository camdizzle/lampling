/** The sky over the counting: milk and powder blue with fleecy clouds in it; at night the same clouds before a moon. */
import * as THREE from 'three';
import { NIGHT_GLSL, rng } from '../art';
import { NOISE, TAIL, base, noonSky } from './noon-kit';
import { SHEEP_SKY } from './sheep-kit';

export function sky() {
  const o = noonSky(/* glsl */ `vec3 low = vec3(0.200, 0.520, 0.960), high = vec3(0.030, 0.170, 0.640); c = mix(uHor, low, smoothstep(0.0, 0.10, e)); c = mix(c, high, smoothstep(0.02, 0.42, e) * 0.92);
    // A flock of small clouds from one side of the sky to the other.
    { vec2 p = vec2(az * 0.9 + 3.0, e * 1.05); float where = smoothstep(0.28, 0.55, vn(vec2(az * 1.7 + 1.0 + t * 0.002, e * 6.0 + 0.6))) * smoothstep(0.02, 0.07, e), a = fleece(p, t), b = fleece(p + vec2(-0.006, 0.010), t); c = mix(c, vec3(1.25, 1.27, 1.30), a * where); c = mix(c, vec3(0.70, 0.79, 0.93), clamp(a - b, 0.0, 1.0) * where * 0.55); }
    c = mix(c, vec3(1.0, 0.99, 0.96), 0.55 * exp(-length(vec2(az + 0.34, e - 0.42)) * 5.5));`);
  const m = o.material as THREE.ShaderMaterial; m.fragmentShader = m.fragmentShader.replace('void main()', `${SHEEP_SKY}\nvoid main()`).replace('nightSky(az, e, t), n)', 'sheepNight(az, d.y / fl, t), n)'); return o;
}
/** Wool on the wind: a few tufts that somebody lost, some near, some far. */
export function fluff() {
  const n = 110, a = new Float32Array(n * 4), r = rng(5), at = { value: new THREE.Vector2() }, g = new THREE.InstancedBufferGeometry(); for (let i = 0; i < n; i++) a.set([r() * 44, r() * 12, 3.4 - 17 * r() * r(), r()], i * 4);
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aS', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...base(), uAt: at },
    vertexShader: `uniform float uTime; uniform vec2 uAt; attribute vec4 aS; varying vec2 vQ; varying vec3 vC; ${NOISE} ${NIGHT_GLSL} void main(){ float t = uTime, k = aS.w; vec3 w = aS.xyz; w.x = mod(w.x + t * (0.30 + 0.45 * k) - uAt.x, 44.0) - 22.0 + uAt.x; w.y = -1.2 + mod(w.y - t * (0.05 + 0.06 * fract(k * 7.0)), 12.0) + 0.5 * sin(t * 0.5 + k * 60.0); float a = t * (0.3 + k) + k * 40.0, s = 0.035 + 0.055 * k * k; vQ = position.xy; vC = vec3(night01(nightField(w)), k, smoothstep(-1.2, 0.0, w.y) * smoothstep(10.8, 9.5, w.y)); vec4 mv = viewMatrix * vec4(w, 1.0); vec2 p = position.xy * vec2(1.25, 0.95); mv.xy += mat2(cos(a), sin(a), -sin(a), cos(a)) * p * s; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 vQ; varying vec3 vC; void main(){ float a = atan(vQ.y, vQ.x), d = length(vQ) + 0.16 * sin(a * 5.0 + vC.y * 30.0) * 0.6, k = smoothstep(0.95, 0.35, d); vec3 day = mix(vec3(0.62, 0.72, 0.90), vec3(1.0, 0.99, 0.95), smoothstep(-0.4, 0.5, vQ.y)), night = vec3(0.42, 0.58, 0.76); gl_FragColor = vec4(mix(day, night, vC.x), k * vC.z * 0.85); ${TAIL} }` })); m.frustumCulled = false; m.renderOrder = 101; m.name = 'fluff';
  return { mesh: m, update(c: THREE.Camera) { at.value.set(c.position.x, c.position.y); } };
}
