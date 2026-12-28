/** The loft behind the tall house. Somebody sits up here at night to look at the day: a thread of noon comes up through the pool, a glass float catches it, and on the dark wall stands a round picture of
 * the other side, with Old Vigil in it, who cannot sleep either. Nothing in the game speaks of this room. */
import * as THREE from 'three';
import { LOFT } from '../levels/flats';
import { HULLS, K, P, h1, lerp, place, tint, type P3 } from './flats-kit';
import { at, float, halo, hull, lights, type Half } from './flats-house';
import { NOISE, base } from './noon-kit';

const BACK = -2.5, FRONT = 0.62;
/** Where the thread leaves the water, where the glass hangs, and the picture. */
const FOOT: P3 = [139.7, 0, -0.9], GLASS: P3 = [135.65, 9.15, -1.0], PIC = { x: 132.5, y: 8.5, z: BACK + 0.13, r: 1.02 };

export function loft(h: Half) {
  const { x0, x1, y, top } = LOFT, c = at(h, x0 + 2), w = x1 - x0, wall = x1 - 0.4;
  // floor, joists, and the struts that hold it to the house
  const n = 7; for (let i = 0; i < n; i++) { const d = (FRONT - BACK) / n, r = h1(i + 3); c.as(K.wood, i).box(w, 0.13, d - 0.02, tint(P.timberPale, r, 0.3), (x0 + x1) / 2, y - 0.065, FRONT - (i + 0.5) * d, 0.02); }
  c.as(K.wood, 2).box(w, 0.2, 0.12, P.cream, (x0 + x1) / 2, y - 0.16, FRONT - 0.04, 0.02); for (let i = 0; i < 5; i++) c.box(0.14, 0.16, FRONT - BACK - 0.2, P.timberDark, x0 + 0.3 + i * 1.3, y - 0.21, (FRONT + BACK) / 2, 0.02);
  for (const z of [0.25, -2.2]) { c.as(K.wood, z).pipe([[x1 - 1.1, y - 0.25, z], [x0 + 2.1, y - 1.5, z], [x0 + 0.02, y - 3.5, z]], [0.1, 0.11, 0.12], P.timberDark, 6); }
  lights(h, c, [x0 + 0.1, y - 0.28, FRONT + 0.05], [x1 - 0.1, y - 0.28, FRONT + 0.05], 0.1, 0.6, P.warm, 0.042);
  // the back wall: old boards painted over and over, dark, so that the picture can be seen
  const m = 15, dark = P.indigo.clone().lerp(P.ink, 0.55); for (let i = 0; i < m; i++) c.as(K.wood, i + 20).box((wall - x0) / m - 0.012, top - 0.4 - y, 0.08, tint(dark, h1(i * 1.7), 0.4), x0 + ((i + 0.5) / m) * (wall - x0), (y + top - 0.4) / 2, BACK, 0.012);
  c.as(K.wood, 4).box(wall - x0, 0.2, 0.12, P.timberDark, (x0 + wall) / 2, y + 0.1, BACK + 0.07, 0.02); c.box(0.2, top - 0.4 - y, 0.2, P.timber, wall - 0.06, (y + top - 0.4) / 2, BACK + 0.08, 0.03);
  // the ceiling, and a boat over it
  c.as(K.wood, 5).box(wall - x0, 0.14, FRONT - BACK, P.timberDark, (x0 + wall) / 2, top - 0.33, (FRONT + BACK) / 2, 0.02); for (let i = 0; i < 5; i++) c.box(0.13, 0.16, FRONT - BACK - 0.1, P.timber, x0 + 0.25 + i * 1.2, top - 0.45, (FRONT + BACK) / 2, 0.02);
  hull(h, c, (x0 + wall) / 2 + 0.1, top - 0.2, -0.95, 3.0, 1.75, 1.15, 57, { strakes: 5, runs: 10, ports: 0, droop: 0.2, paint: HULLS[1] });
  // a hoop round the picture, and what somebody pinned beside it
  c.as(K.wood, 6).pipe(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return [PIC.x + Math.cos(a) * (PIC.r + 0.05), PIC.y + Math.sin(a) * (PIC.r + 0.05), PIC.z + 0.02] as P3; }), 0.05, P.timberPale, 5);
  for (const [x, v, a, k] of [[134.05, 9.2, 0.08, 0], [134.55, 9.02, -0.07, 1], [134.1, 8.6, -0.1, 2], [134.6, 8.42, 0.09, 3]] as const) { c.as(K.plain, k).box(0.36, 0.44, 0.02, P.cream, x, v, BACK + 0.07, 0, 0, 0, a); c.as(K.plain, 9); /* one bird, drawn four times, its eye a little further shut each time */ c.ball(0.1, P.indigo, x - 0.02, v - 0.06, BACK + 0.06, 0.8); c.box(0.09, 0.05 - k * 0.012, 0.03, P.ink, x + 0.03, v - 0.02, BACK + 0.165, 0, 0, 0, a); c.ball(0.045, P.lamp, x + 0.1, v + 0.13, BACK + 0.06, 1); }
  // a chair drawn up, a blanket left on it, and a cup that is still warm
  { const e = at(h, x0 + 2, place(134.35, y, -1.35, 0, 0.95)), s = 0.5; e.as(K.wood, 7); for (const q of [-1, 1]) { e.box(0.07, s, 0.07, P.timber, q * 0.27, s / 2, -0.24); e.beam([q * 0.29, 0, 0.27], [q * 0.25, 1.15, 0.38], 0.042, P.timber, 5); } e.box(0.66, 0.08, 0.62, P.timberPale, 0, s, 0, 0.02); for (const v of [0.7, 0.87, 1.04]) e.box(0.54, 0.09, 0.05, P.timberPale, 0, v, 0.33 + (v - 0.7) * 0.1, 0.015);
    const rows: P3[][] = [0, 1, 2, 3, 4].map(r => Array.from({ length: 6 }, (_, i) => [-0.24 + i * 0.1 + r * 0.012, 1.17 - [0.1, -0.02, 0.2, 0.42, 0.6][r] - (r > 2 ? 0.03 * Math.sin(i * 2.1) : 0), [0.3, 0.38, 0.47, 0.48, 0.5][r] + 0.02 * Math.sin(i * 1.9 + r)] as P3)); e.as(K.cloth, 3).sheet(rows, P.rose, 0, r => (r > 2 ? 0.02 : 0));
    const cx = 131.0, z = -1.5; c.as(K.wood, 8).box(0.5, 0.42, 0.44, P.plum, cx, y + 0.21, z, 0.03); c.box(0.56, 0.05, 0.5, P.timberPale, cx, y + 0.44, z, 0.015); c.as(K.plain, 8).turn([[0.055, 0], [0.085, 0.05], [0.09, 0.16], [0.075, 0.16], [0.07, 0.05]], P.cream, cx + 0.06, y + 0.465, z + 0.08, 9); h.smoke.push(cx + 0.06, y + 0.66, z + 0.08, 0.26); }
  // the glass that catches the thread
  float(h, c, ...GLASS, 0.17, P.warm, top - 0.52 - GLASS[1] - 0.17); halo(h, [PIC.x, PIC.y, PIC.z + 0.4], 4.2, P.warm, 0.1); halo(h, [FOOT[0], 0.15, FOOT[2]], 1.6, P.warm, 0.4);
}

/** The thread, the cone behind the glass and the picture, in one draw. */
export function noonLight() {
  const p: number[] = [], q: number[] = [], quad = (a: P3, b: P3, c: P3, d: P3, kind: number) => { const uv = [[0, 0], [1, 0], [1, 1], [0, 1]]; for (const i of [0, 1, 2, 0, 2, 3]) { p.push(...[a, b, c, d][i]); q.push(...uv[i], kind); } };
  const { x, y, z, r } = PIC; quad([x - r, y - r, z], [x + r, y - r, z], [x + r, y + r, z], [x - r, y + r, z], 0);
  // from the glass to the rim of the picture; the narrow end is at v = 1
  const dx = GLASS[0] - x, dy = GLASS[1] - y, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l; quad([x - nx * r * 0.98, y - ny * r * 0.98, z + 0.1], [x + nx * r * 0.98, y + ny * r * 0.98, z + 0.1], [GLASS[0] + nx * 0.12, GLASS[1] + ny * 0.12, GLASS[2]], [GLASS[0] - nx * 0.12, GLASS[1] - ny * 0.12, GLASS[2]], 1);
  const tx = GLASS[0] - FOOT[0], ty = GLASS[1] - FOOT[1], tl = Math.hypot(tx, ty), sx = (ty / tl) * 0.16, sy = (-tx / tl) * 0.16, k = 14; for (let i = 0; i < k; i++) { const a = i / k, b = (i + 1) / k, e = (t: number, s: number): P3 => [lerp(FOOT[0], GLASS[0], t) + s * sx, lerp(FOOT[1], GLASS[1], t) + s * sy, lerp(FOOT[2], GLASS[2], t)], j = q.length; quad(e(a, -1), e(a, 1), e(b, 1), e(b, -1), 2); for (let v = j + 1; v < q.length; v += 3) q[v] = q[v] ? b : a; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(q, 3));
  const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: base(), transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'attribute vec3 aQ; varying vec3 vQ; varying float vHero; uniform vec3 uHero; void main(){ vQ = aQ; vec4 w = modelMatrix * vec4(position, 1.0); vHero = uHero.x; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: /* glsl */ `varying vec3 vQ; varying float vHero; uniform float uTime; ${NOISE}
      float ell(vec2 p, vec2 r){ return (length(p / r) - 1.0) * min(r.x, r.y); }
      float cap(vec2 p, vec2 a, vec2 b, float r){ vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0)) - r; }
      vec3 noon(vec2 p){
        // Seen through water, so it is never quite still.
        p += 0.010 * vec2(sin(p.y * 9.0 + uTime * 1.3), sin(p.x * 7.0 - uTime * 1.1)); float t = uTime;
        vec3 c = mix(vec3(1.00, 0.64, 0.34), vec3(0.30, 0.46, 0.84), smoothstep(-0.30, 0.95, p.y)); vec2 s = p - vec2(-0.46, 0.62); float r = length(s), a = atan(s.y, s.x);
        c += vec3(1.0, 0.72, 0.40) * (0.55 * exp(-r * 4.0) + 0.10 * smoothstep(0.2, 0.9, sin(a * 11.0 + 0.3 * sin(t * 0.3))) * exp(-r * 2.2)); c = mix(c, vec3(1.75, 1.55, 1.10), smoothstep(0.150, 0.135, r));
        // he breathes
        float b = 0.018 * sin(t * 0.8), slow = 0.5 + 0.5 * sin(t * 0.8); vec3 ink = vec3(0.10, 0.16, 0.44), paper = vec3(1.0, 0.86, 0.68);
        // the hill of his back, laid in rows of long feathers, and the tail
        vec3 lowf = vec3(0.10, 0.20, 0.62), topf = vec3(0.52, 0.60, 0.95); vec2 q = p - vec2(0.36, -0.52); float body = min(ell(q - vec2(0.0, b), vec2(0.66, 0.74 + b)), cap(q, vec2(0.45, 0.25), vec2(0.86, 0.02), 0.10));
        { vec2 g = vec2(q.x * 0.9 - q.y * 0.35, q.y + 0.45 * q.x * q.x - b) * vec2(6.0, 7.5); float row = floor(g.y); g.x += 0.5 * mod(row, 2.0); vec2 f = vec2(fract(g.x) - 0.5, fract(g.y)); float tip = f.y - 1.7 * f.x * f.x; vec3 plume = mix(lowf, topf, smoothstep(-0.25, 0.72, q.y - q.x * 0.35)) * (0.86 + 0.24 * h21(vec2(floor(g.x), row)));
          plume = mix(plume, plume * 0.42, smoothstep(0.16, 0.0, tip) * 0.8); plume = mix(plume, vec3(0.55, 0.80, 0.98), smoothstep(0.10, 0.0, abs(tip - 0.22)) * 0.35); c = mix(c, plume, smoothstep(0.012, -0.012, body)); } c = mix(c, ink, smoothstep(0.024, 0.008, abs(body)));
        // the neck comes up out of a rosy ruff and bends over; the head sinks, and starts up again
        float nod = clamp(pow(0.5 + 0.5 * sin(t * 0.55), 3.0) - 0.9 * smoothstep(0.90, 1.0, sin(t * 0.55 - 0.7)), 0.0, 1.0); vec2 hd = vec2(-0.40, 0.17 - 0.20 * nod), bend = vec2(-0.13, 0.36 + b - 0.05 * nod);
        float neck = min(cap(p, vec2(0.02, -0.05), bend, 0.125), cap(p, bend, hd + vec2(0.05, 0.03), 0.115)); vec3 nk = mix(lowf, topf, smoothstep(-0.05, 0.40, p.y)); { float w = fract(length(p - vec2(0.05, -0.1)) * 13.0); nk *= 0.72 + 0.4 * w; } c = mix(c, nk, smoothstep(0.012, -0.012, neck)); c = mix(c, ink, smoothstep(0.022, 0.008, abs(neck)));
        for (int i = 0; i < 6; i++) { float k = float(i); vec2 o = vec2(-0.13 + 0.072 * k, -0.03 - 0.02 * abs(k - 2.5)); float cr = cap(p, o, o + vec2(-0.03 + 0.012 * k, -0.13), 0.036); c = mix(c, vec3(0.88, 0.24, 0.48) * (0.8 + 0.08 * k), smoothstep(0.010, -0.010, cr)); c = mix(c, ink, smoothstep(0.016, 0.006, abs(cr)) * 0.7); }
        vec2 e = p - hd; for (int i = 0; i < 3; i++) { float k = float(i), cr = cap(e, vec2(0.06, 0.11), vec2(0.17 + 0.07 * k, 0.33 - 0.10 * k), 0.020); c = mix(c, vec3(0.88, 0.24, 0.48), smoothstep(0.010, -0.010, cr)); }
        { float hook = min(cap(e, vec2(-0.12, -0.02), vec2(-0.25, -0.07), 0.052), cap(e, vec2(-0.25, -0.07), vec2(-0.285, -0.17), 0.026)); c = mix(c, mix(vec3(0.70, 0.36, 0.18), vec3(1.0, 0.70, 0.36), smoothstep(-0.12, 0.02, e.y)), smoothstep(0.012, -0.012, hook)); c = mix(c, ink, smoothstep(0.018, 0.006, abs(hook))); }
        float head = ell(e, vec2(0.175, 0.150)); c = mix(c, mix(lowf, topf, smoothstep(-0.16, 0.12, e.y)), smoothstep(0.012, -0.012, head)); c = mix(c, ink, smoothstep(0.020, 0.008, abs(head)));
        // the eye: heavy, but never quite shut, and it follows whoever has come in
        vec2 o = e - vec2(-0.045, -0.005); float eye = length(o) - 0.080, lid = mix(0.030, -0.052, nod) - 0.10 * smoothstep(0.97, 1.0, sin(t * 0.9 + 1.0)), look = clamp((vHero - ${PIC.x.toFixed(2)}) * 0.022, -0.030, 0.030);
        vec3 ec = mix(vec3(1.35, 0.92, 0.40), vec3(0.03, 0.02, 0.10), smoothstep(0.046, 0.036, length(o - vec2(look, -0.018)))); ec += vec3(1.4) * smoothstep(0.014, 0.006, length(o - vec2(look + 0.014, 0.0))); ec = mix(ec, vec3(0.20, 0.26, 0.66), smoothstep(-0.006, 0.006, o.y - lid + 0.16 * o.x)); c = mix(c, ec, smoothstep(0.008, -0.008, eye)); c = mix(c, ink, smoothstep(0.018, 0.004, abs(eye)));
        { float brow = cap(e, vec2(-0.14, 0.050), vec2(0.06, 0.118), 0.020); c = mix(c, ink, smoothstep(0.010, -0.006, brow)); }
        // how big he is: two houses at his foot
        for (int i = 0; i < 2; i++) { float k = float(i); vec2 v = p - vec2(-0.80 + 0.135 * k, -0.42 + 0.03 * k), z = abs(v) - vec2(0.040, 0.034); float hs = max(z.x, z.y); hs = min(hs, max(abs(v.x) + (v.y - 0.034) * 0.9 - 0.062, 0.034 - v.y)); c = mix(c, ink, smoothstep(0.008, -0.004, hs)); c = mix(c, vec3(1.0, 0.66, 0.30), step(length(v), 0.013)); }
        { float w = 9.0; for (int i = 0; i < 7; i++) { float k = float(i); w = min(w, length((p - vec2(-0.98 + k * 0.33 + 0.02 * sin(t * 0.2 + k), -0.66 + 0.05 * sin(k * 2.3))) * vec2(1.0, 1.25)) - 0.23); } c = mix(c, mix(vec3(0.62, 0.66, 0.90), paper, smoothstep(-0.70, -0.44, p.y)), smoothstep(0.012, -0.012, w)); c = mix(c, ink, smoothstep(0.018, 0.006, abs(w)) * 0.55); if (p.y < -0.66) c = mix(c, vec3(0.62, 0.66, 0.90), 0.9); }
        return c; }
      void main(){
        if (vQ.z < 0.5) { vec2 p = (vQ.xy * 2.0 - 1.0); float r = length(p), a = smoothstep(1.0, 0.965, r); if (a <= 0.0) discard; vec3 c = noon(p * 0.98) * mix(1.0, 0.40, smoothstep(0.55, 1.0, r)) * (0.97 + 0.03 * sin(uTime * 2.3)); float grain = 0.93 + 0.10 * vn(vec2(p.x * 3.0, p.y * 40.0)); gl_FragColor = vec4(c * grain * 0.74, a); }
        else if (vQ.z < 1.5) { float w = abs(vQ.x * 2.0 - 1.0), d = 0.55 + 0.6 * vn(vec2(vQ.x * 7.0, vQ.y * 5.0 + uTime * 0.25)); gl_FragColor = vec4(vec3(1.0, 0.80, 0.52) * smoothstep(1.0, 0.55, w) * mix(0.05, 0.30, vQ.y * vQ.y) * d, 0.0); }
        else { float x = vQ.x * 2.0 - 1.0, bead = pow(vn(vec2(vQ.y * 26.0 - uTime * 1.1, 3.0)), 5.0); gl_FragColor = vec4(vec3(1.0, 0.80, 0.50) * (exp(-x * x * 90.0) * (1.1 + 2.6 * bead) + exp(-x * x * 7.0) * 0.16 * (1.0 - x * x)), 0.0); }
      }` })); o.name = 'noon light'; return o;
}
