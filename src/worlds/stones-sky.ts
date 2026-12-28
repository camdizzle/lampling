/** Over the plain: a plaster sky with the empty sockets of its stars, and at night the dark they left. */
import * as THREE from 'three';
import { noonSky } from './noon-kit';
import { BACK, EDGE, SKY } from './stones-kit';

export function sky() {
  const o = noonSky(/* glsl */ `float raw = d.y / fl, h2; c = mix(vec3(0.92, 0.38, 0.46), vec3(0.20, 0.13, 0.52), smoothstep(-0.05, 0.30, raw)); c = mix(c, vec3(1.0, 0.60, 0.30), 0.85 * exp(-max(0.0, raw - uEdge) * 9.0));
    float pl = fbm(vec2(az * 5.0, raw * 9.0)); c *= 0.965 + 0.07 * pl; float pw = fwidth(raw);
    for (int k = 0; k < 3; k++) { float fk = float(k); vec2 v = socket(vec2(az, raw), fk, h2); float r = length(v), on = step(0.60 - 0.10 * fk, h2), w = pw * (17.0 + 21.0 * fk), R = 0.105 - 0.012 * fk, in0 = smoothstep(R + w, R - w, r), sh = smoothstep(-0.02, 0.075, dot(v, vec2(-0.55, 0.83))), li = smoothstep(R + 0.03 + w, R, r) * (1.0 - in0) * smoothstep(0.02, -0.06, dot(v, vec2(-0.55, 0.83))); c = mix(c, vec3(0.36, 0.44, 0.76), on * in0 * (0.18 + 0.62 * sh) * (0.85 - 0.18 * fk)); c += on * li * 0.09; }`);
  const m = o.material as THREE.ShaderMaterial; Object.assign(m.uniforms, { uEdge: EDGE, uBack: BACK });
  m.fragmentShader = m.fragmentShader.replace('void main()', `${SKY}\nvoid main()`).replace('nightSky(az, e, t), n)', 'stonesNight(az, d.y / fl, t), n)'); return o;
}
