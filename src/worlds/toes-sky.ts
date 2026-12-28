/** The glare over the garden, and the garnet evening it has been waiting for. */
import * as THREE from 'three';
import { NIGHT_GLSL } from '../art';
import { NOISE, TAIL, base } from './noon-kit';

export function sky() {
  const m = new THREE.ShaderMaterial({ uniforms: base(), depthWrite: false, side: THREE.BackSide, fog: false,
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; gl_Position.z *= 0.999999; }`,
    fragmentShader: /* glsl */ `varying vec3 vD; uniform float uTime, uDawn; uniform vec3 uHor; ${NOISE} ${NIGHT_GLSL}
      vec3 dusk(float az, float e, float t){ vec3 c = mix(vec3(0.115, 0.020, 0.060), vec3(0.016, 0.006, 0.040), smoothstep(0.0, 0.62, e)); c += vec3(0.42, 0.070, 0.115) * exp(-e * 8.5) + vec3(0.35, 0.16, 0.12) * exp(-e * 26.0);
        // Long clouds, still rose from below.
        float q = fbm(vec2(az * 2.2 + t * 0.004, e * 13.0)), bank = smoothstep(0.50, 0.72, q) * exp(-pow((e - 0.24) * 4.6, 2.0)); c += bank * mix(vec3(0.42, 0.075, 0.13), vec3(0.11, 0.03, 0.11), smoothstep(0.1, 0.42, e)) * 0.55;
        for (int k = 0; k < 3; k++) { float fk = float(k); vec2 g = vec2(az, e) * (22.0 + 32.0 * fk), i = floor(g), f = fract(g) - 0.5; float h = h21(i + fk * 17.0); vec2 o = vec2(h21(i + 3.0), h21(i + 9.0)) - 0.5; float d = length(f - o * 0.8), s = smoothstep(0.075 + 0.02 * fk, 0.0, d) * step(0.66 - 0.08 * fk, h) * smoothstep(0.03, 0.25, e); c += s * (0.6 + 0.4 * sin(t * (1.0 + h * 2.0) + h * 90.0)) * (2.1 - fk * 0.6) * mix(vec3(1.0, 0.72, 0.80), vec3(1.0, 0.95, 0.86), h21(i + 5.0)); }
        // A thin moon.
        vec2 mo = vec2(az - cameraPosition.x * 0.0009 + 0.13, e - 0.47); float r = length(mo), cut = length(mo - vec2(0.020, 0.010)); c += vec3(1.5, 1.28, 1.12) * smoothstep(0.0505, 0.0490, r) * smoothstep(0.0465, 0.0490, cut) + vec3(0.30, 0.13, 0.17) * exp(-r * 15.0) * 0.6; return c; }
      void main(){ vec3 d = normalize(vD); float fl = max(0.05, length(d.xz)), az = atan(d.x, -d.z) + cameraPosition.x * 0.0009, e = max(0.0, d.y / fl); float f = nightField(cameraPosition + d * 900.0), n = night01(f);
        vec3 c = mix(vec3(1.0, 0.80, 0.56), vec3(0.42, 0.70, 0.92), smoothstep(0.0, 0.10, e)); c = mix(c, vec3(0.035, 0.27, 0.74), smoothstep(0.05, 0.34, e));
        // One round sun, so bright that it has cut a hole in the sky, and the rings of its glare.
        vec2 s = vec2(az - cameraPosition.x * 0.0009 + 0.16, e - 0.50); float r = length(s); c = mix(c, vec3(1.06, 1.05, 1.0), exp(-r * 7.0) * 0.6); for (int k = 0; k < 3; k++) { float a = 0.115 + 0.075 * float(k); c = mix(c, vec3(1.03, 1.02, 0.98), smoothstep(a + 0.0015, a - 0.0015, r) * (0.30 - 0.07 * float(k))); } c = mix(c, vec3(1.35, 1.32, 1.24), smoothstep(0.0565, 0.0550, r));
        // Flat cut clouds low down.
        float h = fbm(vec2(az * 5.0 + uTime * 0.002, 3.0)) * 0.11 + 0.01, b = smoothstep(h + 0.004, h - 0.004, abs(e - 0.17) * 2.4 + 0.02) ; c = mix(c, vec3(1.10, 1.05, 0.98), b * 0.45); c *= 1.12;
        if (n > 0.001) c = mix(c, dusk(az, e, uTime) * 0.86, n); c += rimGlow(f); gl_FragColor = vec4(c, 1.0); ${TAIL} }` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), m); o.frustumCulled = false; o.renderOrder = 100; return o;
}
