/** Shared by the three places of The Long Noon: a white sky with night poured into it, and materials. */
import * as THREE from 'three';
import type { Look } from '../contracts';
import { NIGHT_GLSL, U } from '../art';

export const NOISE = /* glsl */ `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= 0.5; } return s; }`;
export const TAIL = `\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n`;
export const HORIZON = { value: new THREE.Color(0xf6dfc0) };
/** Uniforms for any shader that includes NIGHT_GLSL. */
export const base = () => ({ uTime: U.uTime, uDawn: U.uDawn, uNoon: U.uNoon, uMirror: U.uMirror, uNights: U.uNights, uInk: U.uInk, uHor: HORIZON, uHero: U.uHero });
/** Light of the long noon: a warm white sun, cobalt shade. The second colour of each pair is the night the bell brings. */
export const NOON: Partial<Look> = { key: [0xfff0d6, 0x9fb4ff], keyPower: [3.9, 0.9], back: [0xffe2b8, 0x6f7dff], backPower: [0.9, 1.0], sky: [0x6f95ff, 0x3a4fae], ground: [0xf2d9b8, 0x2a2456], hemiPower: [1.25, 0.8], fog: [34, 150], bloom: 0.5, exposure: 0.98, bloomAt: 1.25, corners: 0.86 };

/** Stars, the band of a galaxy and a deep ink sky. `e` is height over the horizon, about 0..1. */
export const NIGHT_SKY = /* glsl */ `
vec3 nightSky(float az, float e, float t){ vec3 c = mix(vec3(0.030, 0.075, 0.20), vec3(0.006, 0.012, 0.065), smoothstep(0.0, 0.45, e)); c += vec3(0.02, 0.16, 0.20) * exp(-e * 11.0);
  vec2 q = vec2(az * 3.0 + e * 2.2, e * 3.4 - az * 1.1); float b = exp(-pow((q.y - 0.55 - 0.18 * vn(q * 2.0)) * 2.6, 2.0)), n = fbm(q * 3.2 + 4.0);
  c += b * (vec3(0.10, 0.09, 0.30) * n + vec3(0.34, 0.10, 0.30) * smoothstep(0.45, 0.8, n) * 0.6 + vec3(0.02, 0.18, 0.24) * smoothstep(0.35, 0.7, fbm(q * 5.0 - 3.0)));
  for (int k = 0; k < 3; k++) { float fk = float(k); vec2 g = vec2(az, e) * (26.0 + 34.0 * fk), i = floor(g), f = fract(g) - 0.5; float h = h21(i + fk * 17.0); vec2 o = vec2(h21(i + 3.0), h21(i + 9.0)) - 0.5;
    float d = length(f - o * 0.8), s = smoothstep(0.075 + 0.02 * fk, 0.0, d) * step(0.62 - 0.08 * fk, h); c += s * (0.6 + 0.4 * sin(t * (1.0 + h * 2.0) + h * 90.0)) * (2.4 - fk * 0.7) * mix(vec3(0.6, 0.9, 1.0), vec3(1.0, 0.8, 0.6), h21(i + 5.0)); }
  return c; }`;
/** `day` returns the noon sky as GLSL: it sees az, e and t and must set `c`. */
export function noonSky(day = 'c = mix(uHor, vec3(0.80, 0.82, 0.86), smoothstep(0.0, 0.5, e)); c = mix(c, vec3(1.0, 0.97, 0.90), 0.45);') {
  const m = new THREE.ShaderMaterial({
    uniforms: base(), depthWrite: false, side: THREE.BackSide, fog: false,
    vertexShader: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; gl_Position.z *= 0.999999; }`,
    fragmentShader: /* glsl */ `varying vec3 vD; uniform float uTime, uDawn; uniform vec3 uHor; ${NOISE} ${NIGHT_GLSL} ${NIGHT_SKY}
      void main(){ vec3 d = normalize(vD); float fl = max(0.05, length(d.xz)), az = atan(d.x, -d.z) + cameraPosition.x * 0.0009, e = d.y / fl, t = uTime;
        // Under the horizon a mirror level sees its other sky.
        bool below = uMirror > 0.5 && d.y < 0.0; vec3 far = cameraPosition + d * 900.0; float f = nightField(far), n = night01(f); if (below) e = -e; e = max(0.0, e);
        vec3 c = uHor; { ${day} } if (n > 0.001) c = mix(c, nightSky(az, e, t), n); c += rimGlow(f); gl_FragColor = vec4(c, 1.0); ${TAIL} }`,
  });
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), m); o.frustumCulled = false; o.renderOrder = 100; return o;
}
