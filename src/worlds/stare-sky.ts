/** Over the field: a high ivory noon that everybody looks up to, and at night hardly a star, so that nothing is brighter than he is. */
import { noonSky } from './noon-kit';

export function sky() {
  const o = noonSky(/* glsl */ `float h = max(d.y / fl, 0.0); c = mix(uHor * 1.1, vec3(1.0, 0.86, 0.66), smoothstep(0.0, 0.06, h)); c = mix(c, vec3(0.30, 0.58, 1.0), smoothstep(0.04, 0.17, h)); c = mix(c, vec3(0.07, 0.24, 0.86), smoothstep(0.12, 0.32, h));
    // The place where the sun is stuck: high to the left, out of the picture. Only its rays come down.
    vec2 s = vec2(az + 0.42, h - 0.62); float r = length(s), a = atan(s.x, -s.y); float ray = 0.5 + 0.5 * sin(a * 34.0 + 2.0 * vn(vec2(a * 6.0, 1.0))), broad = 0.5 + 0.5 * sin(a * 11.0 + 1.0); c += vec3(0.20, 0.18, 0.12) * exp(-r * 2.6) ; c = mix(c, vec3(1.0, 0.985, 0.93), 0.16 * ray * broad * smoothstep(0.75, 0.25, r) );
    c *= 1.0 + 0.030 * (fbm(vec2(az * 16.0, h * 30.0)) - 0.5);`);
  const m = o.material as unknown as { fragmentShader: string };
  // A sky of its own: violet black, a thin veil, a handful of small stars.
  m.fragmentShader = m.fragmentShader.replace('nightSky(az, e, t)', 'fieldNight(az, e, t)').replace('void main(){', /* glsl */ `vec3 fieldNight(float az, float e, float t){ vec3 c = mix(vec3(0.050, 0.022, 0.105), vec3(0.012, 0.005, 0.034), smoothstep(0.0, 0.40, e)); float v = fbm(vec2(az * 3.0 + 2.0, e * 5.0 - az)); c += vec3(0.050, 0.020, 0.090) * smoothstep(0.45, 0.85, v) * smoothstep(0.5, 0.05, e);
        for (int k = 0; k < 2; k++) { float fk = float(k); vec2 g = vec2(az, e) * (22.0 + 26.0 * fk), i = floor(g), f = fract(g) - 0.5; float h = h21(i + fk * 17.0); vec2 o = vec2(h21(i + 3.0), h21(i + 9.0)) - 0.5; float s = smoothstep(0.055, 0.0, length(f - o * 0.8)) * step(0.74, h); c += s * (0.55 + 0.45 * sin(t * (0.7 + h * 1.6) + h * 90.0)) * vec3(0.95, 0.86, 1.0) * (1.1 - 0.4 * fk); }
        return c; }
      void main(){`);
  return o;
}
