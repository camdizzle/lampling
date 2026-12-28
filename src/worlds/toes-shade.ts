/** The short shadows themselves: ink on the front of a hedge, drawn by distance so that their edge stays hard at any size. None of them is the shadow of the bush it lives at. */
import * as THREE from 'three';
import { HORIZON, NOISE, TAIL } from './noon-kit';
import { NIGHT_GLSL, U } from '../art';
import { DIM } from './toes-kit';

/** What a shadow looks like, by number: 0 cat, 1 hare, 2 owl, 3 fox, 4 mouse, 5 heron, 6 bat. */
export const LOOKS = 7;
const HEAD = /* glsl */ `
float seg(vec2 p, vec2 a, vec2 b, float r0, float r1){ vec2 q = p - a, d = b - a; float h = clamp(dot(q, d) / dot(d, d), 0.0, 1.0); return length(q - d * h) - mix(r0, r1, h); }
float tri(vec2 p, vec2 a, vec2 b, vec2 c){ vec2 e0 = b - a, e1 = c - b, e2 = a - c, v0 = p - a, v1 = p - b, v2 = p - c; vec2 q0 = v0 - e0 * clamp(dot(v0, e0) / dot(e0, e0), 0.0, 1.0), q1 = v1 - e1 * clamp(dot(v1, e1) / dot(e1, e1), 0.0, 1.0), q2 = v2 - e2 * clamp(dot(v2, e2) / dot(e2, e2), 0.0, 1.0); float s = sign(e0.x * e2.y - e0.y * e2.x); vec2 d = min(min(vec2(dot(q0, q0), s * (v0.x * e0.y - v0.y * e0.x)), vec2(dot(q1, q1), s * (v1.x * e1.y - v1.y * e1.x))), vec2(dot(q2, q2), s * (v2.x * e2.y - v2.y * e2.x))); return -sqrt(d.x) * sign(d.y); }
float el(vec2 p, vec2 r){ float k = length(p / r); return (k - 1.0) * min(r.x, r.y); }
float blend(float a, float b, float k){ float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0); return mix(b, a, h) - k * h * (1.0 - h); }
// A head of radius about 0.3 round (0,0), looking to +x. \`ear\`: 0 laid back, 1 pricked.
float headOf(vec2 p, float who, float ear){ float d; vec2 back = vec2(-0.34, 0.10), up = vec2(0.03, 0.42);
  if (who < 0.5) { d = el(p, vec2(0.33, 0.29)); vec2 e = mix(back, up, ear); d = min(d, tri(p, vec2(-0.24, 0.12), vec2(0.0, 0.25), vec2(-0.14, 0.10) + e * 0.85) - 0.012); d = min(d, tri(p, vec2(0.05, 0.25), vec2(0.25, 0.14), vec2(0.16, 0.10) + e * 0.80) - 0.012); d = blend(d, el(p - vec2(0.26, -0.08), vec2(0.13, 0.10)), 0.05); }
  else if (who < 1.5) { d = el(p, vec2(0.32, 0.27)); vec2 e = mix(vec2(-0.72, 0.10), vec2(-0.16, 0.62), ear); d = blend(d, seg(p, vec2(-0.14, 0.16), vec2(-0.14, 0.16) + e, 0.05, 0.075), 0.05); d = blend(d, seg(p, vec2(0.02, 0.18), vec2(0.04, 0.16) + e * 0.92, 0.05, 0.075), 0.05); d = blend(d, el(p - vec2(0.24, -0.07), vec2(0.14, 0.12)), 0.06); }
  else if (who < 2.5) { d = el(p, vec2(0.36, 0.33)); d = min(d, tri(p, vec2(-0.32, 0.08), vec2(-0.10, 0.30), vec2(-0.34, 0.26 + 0.16 * ear)) - 0.01); d = min(d, tri(p, vec2(0.10, 0.30), vec2(0.32, 0.08), vec2(0.34, 0.26 + 0.16 * ear)) - 0.01); d = min(d, tri(p, vec2(0.28, 0.06), vec2(0.50, -0.06), vec2(0.30, -0.12)) - 0.01); }
  else if (who < 3.5) { d = el(p + vec2(0.05, 0.0), vec2(0.29, 0.26)); d = min(d, tri(p, vec2(0.05, 0.18), vec2(0.56, -0.12), vec2(0.0, -0.22)) - 0.03); vec2 e = mix(back, up, ear); d = min(d, tri(p, vec2(-0.30, 0.06), vec2(-0.04, 0.22), vec2(-0.22, 0.10) + e) - 0.012); d = min(d, tri(p, vec2(-0.06, 0.22), vec2(0.12, 0.14), vec2(0.0, 0.08) + e * 0.95) - 0.012); }
  else if (who < 4.5) { d = el(p, vec2(0.29, 0.24)); vec2 e = vec2(-0.10 - 0.10 * (1.0 - ear), 0.22 + 0.08 * ear); d = min(d, length(p - e - vec2(-0.05, 0.02)) - 0.19); d = min(d, length(p - e - vec2(0.26, 0.0)) - 0.16); d = blend(d, tri(p, vec2(0.10, 0.12), vec2(0.46, -0.08), vec2(0.10, -0.18)) - 0.02, 0.05); }
  else if (who < 5.5) { d = el(p, vec2(0.25, 0.21)); d = min(d, tri(p, vec2(0.14, 0.12), vec2(0.78, -0.10), vec2(0.14, -0.12)) - 0.008); vec2 e = mix(vec2(-0.6, 0.02), vec2(-0.42, 0.30), ear); d = min(d, seg(p, vec2(-0.05, 0.14), e, 0.05, 0.006)); d = min(d, seg(p, vec2(-0.08, 0.08), e - vec2(0.06, 0.14), 0.05, 0.006)); }
  else { d = el(p, vec2(0.28, 0.25)); vec2 e = mix(vec2(-0.28, 0.2), vec2(-0.02, 0.44), ear); d = min(d, tri(p, vec2(-0.27, 0.0), vec2(0.0, 0.22), vec2(-0.14, 0.06) + e) - 0.02); d = min(d, tri(p, vec2(0.0, 0.22), vec2(0.27, 0.0), vec2(0.20, 0.04) + e * 0.95) - 0.02); }
  return d; }
float hand(vec2 p, vec2 w, vec2 dir, float s){ vec2 q = p - w, n = vec2(-dir.y, dir.x); q = vec2(dot(q, dir), dot(q, n)) / s; float d = length(q) - 0.095; d = min(d, seg(q, vec2(0.0), vec2(0.27, 0.13), 0.045, 0.022)); d = min(d, seg(q, vec2(0.0), vec2(0.32, 0.0), 0.045, 0.022)); d = min(d, seg(q, vec2(0.0), vec2(0.26, -0.13), 0.045, 0.022)); return d * s; }`;

/** The card one of them is drawn on. `mood`: 0 curled .. 1 crouch (awake) in `wake`; `out`: how far along the hedge its hands are; `up`: standing at attention, 0..1; `run`: 0, or running off, with `gait` as its stride. */
export class Shade {
  mesh: THREE.Mesh; u;
  constructor(who: number, seed: number) {
    const v = <T>(value: T) => ({ value });
    this.u = { uTime: U.uTime, uDawn: U.uDawn, uNoon: U.uNoon, uMirror: U.uMirror, uNights: U.uNights, uInk: U.uInk, uHor: HORIZON, uHero: U.uHero, uWho: v(who), uSeed: v(seed), uOut: v(0), uDir: v(1), uWake: v(0), uUp: v(0), uTall: v(1), uBreath: v(0), uSoft: v(0), uGone: v(0), uRun: v(0), uGait: v(0), uLook: v(new THREE.Vector2(1, 0)), uStep: v(0.42), uCut: v(new THREE.Vector2(-1e4, 1e4)), uCol: v(new THREE.Color(0.026, 0.042, 0.27)), uShake: v(0), uSpan: v(0) };
    const m = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, fog: false, side: THREE.DoubleSide,
      vertexShader: /* glsl */ `varying vec2 vQ; varying vec3 vWP; uniform float uOut, uDir, uUp, uRun; void main(){ float wide = max(uOut + 0.5, 1.5); vec2 q = vec2(mix(-1.2, wide, uv.x), mix(-0.35, 0.35 + mix(1.75, 3.1, max(uUp, step(0.001, uRun))), uv.y)); vQ = q; vec4 w = modelMatrix * vec4(q.x * uDir, q.y, 0.0, 1.0); vWP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: /* glsl */ `varying vec2 vQ; varying vec3 vWP; uniform float uTime, uDawn, uWho, uSeed, uOut, uDir, uWake, uUp, uTall, uBreath, uSoft, uGone, uRun, uGait, uStep, uShake; uniform vec2 uLook, uCut; uniform vec3 uCol, uHero, uHor; ${NOISE} ${NIGHT_GLSL} ${DIM} ${HEAD}
        vec2 eyeAt = vec2(0.0); float eyeR = 0.0, headTilt = 0.0;
        // The nearest edge of the figure, in units; negative inside.
        float figure(vec2 p){ float S = uStep, d = 9.0; float t = uTime;
          if (uRun > 0.001) { // up on two long evening legs, and off
            float g = uGait, bob = 0.07 * abs(sin(g)); vec2 hip = vec2(0.0, 1.15 + bob), sh = vec2(0.20, 1.95 + bob), hd = vec2(0.42, 2.42 + bob); d = blend(seg(p, hip, sh, 0.23, 0.28), headOf(p - hd, uWho, 0.75 + 0.25 * sin(g)), 0.10);
            for (int k = 0; k < 2; k++) { float a = g + float(k) * 3.1416, s = sin(a), c = cos(a); vec2 knee = hip + vec2(0.42 * s + 0.10, -0.55 + 0.14 * max(0.0, c)), foot = knee + vec2(0.34 * s - 0.30 * max(0.0, c) - 0.05, -0.55 + 0.38 * max(0.0, c)); d = min(d, min(seg(p, hip, knee, 0.15, 0.10), seg(p, knee, foot, 0.10, 0.065))); d = min(d, seg(p, foot, foot + vec2(0.24, 0.02), 0.07, 0.05)); vec2 el2 = sh + vec2(-0.34 * s, -0.36), ha = el2 + vec2(0.30 - 0.18 * s, 0.10 - 0.22 * s); d = min(d, min(seg(p, sh, el2, 0.09, 0.07), seg(p, el2, ha, 0.07, 0.05))); d = min(d, length(p - ha) - 0.085); }
            eyeAt = hd + vec2(0.12, 0.06); eyeR = 0.105; return d; }
          float L = uOut, out1 = smoothstep(0.25, 0.9, L);
          // Curled up on its doorstep, asleep: a ball with ears and a tail round it.
          float br = 0.02 * sin(t * 1.6 + uSeed * 9.0), w = uWake; vec2 c0 = vec2(0.02, S + 0.27); float ball = el(p - c0 - vec2(-0.06, 0.05), vec2(0.50 + br - 0.06 * w, 0.33 + br * 1.3 + 0.05 * w)); vec2 hd0 = mix(vec2(0.34, S + 0.27), vec2(0.46, S + 0.60 + 0.03 * sin(t * 40.0) * uShake), w); float curled = blend(ball, headOf((p - hd0) / 0.88, uWho, 0.45 + 0.55 * w) * 0.88, 0.05);
          curled = min(curled, seg(p, vec2(-0.52, S + 0.16), vec2(-0.05, S + 0.06), 0.10, 0.055)); float claws = min(hand(p, vec2(0.62, S + 0.12), normalize(vec2(1.0, -0.25)), 0.8), seg(p, vec2(0.25, S + 0.32), vec2(0.60, S + 0.13), 0.09, 0.06)); curled = mix(curled, min(curled, claws), step(0.02, w)); if (w > 0.02 && w < 0.98) curled = min(curled, claws + (1.0 - w) * 0.25);
          // Out along the hedge: two long legs, a body, two arms, all of it drawn as evening draws it.
          float run = 0.0; if (out1 > 0.0) { float hip = max(0.12, (L - 1.9) * 0.66), sh = max(hip + 0.25, L - 1.32), wob = 0.02 * sin(p.x * 2.6 - t * 13.0) * smoothstep(0.3, 1.2, p.x) * smoothstep(L - 0.9, L - 1.8, p.x); vec2 q = p + vec2(0.0, wob); vec2 H = vec2(max(0.42, L - 0.86), 0.70);
            run = blend(seg(q, vec2(hip, 0.42), vec2(sh, 0.45), 0.17, 0.26), headOf((p - H) / 1.12, uWho, 0.78) * 1.12, 0.09); run = blend(run, seg(q, vec2(-0.30, S + 0.10), vec2(hip + 0.02, 0.52), 0.050, 0.115), 0.07); run = blend(run, seg(q, vec2(0.30, 0.10), vec2(hip + 0.06, 0.34), 0.045, 0.105), 0.07);
            vec2 h1 = vec2(L - 0.30, 0.40), h2 = vec2(L - 0.36, 0.11); run = min(run, min(seg(p, vec2(sh, 0.50), h1, 0.12, 0.05), hand(p, h1, normalize(vec2(1.0, 0.22)), 1.0))); run = min(run, min(seg(p, vec2(sh, 0.28), h2, 0.12, 0.05), hand(p, h2, vec2(1.0, 0.0), 0.9))); }
          // Standing to attention while somebody is on its toes.
          float up = 9.0; vec2 hu = vec2(0.0); if (uUp > 0.01) { float T = S + 0.2 + 1.45 * uUp * uTall, j = 0.016 * sin(t * 47.0) * uShake; hu = vec2(0.02 + j, T + 0.42); up = seg(p, vec2(j, S + 0.32), vec2(j, T), 0.17, 0.235); up = blend(up, headOf(p - hu, uWho, 1.0), 0.07); up = min(up, min(seg(p, vec2(-0.11, S), vec2(-0.09 + j, S + 0.5), 0.075, 0.10), seg(p, vec2(0.11, S), vec2(0.09 + j, S + 0.5), 0.075, 0.10))); up = min(up, min(seg(p, vec2(-0.20 + j, T - 0.03), vec2(-0.30 + j, mix(S + 0.05, T, 0.42)), 0.08, 0.055), seg(p, vec2(0.20 + j, T - 0.03), vec2(0.30 + j, mix(S + 0.05, T, 0.42)), 0.08, 0.055))); }
          d = mix(curled, run, out1); if (uUp > 0.01) d = mix(d, up, smoothstep(0.0, 0.35, uUp));
          vec2 e0 = hd0 + vec2(0.10, 0.05), e1 = vec2(max(0.42, L - 0.86) + 0.11, 0.76), e2 = hu + vec2(0.05, 0.02); eyeAt = mix(mix(e0, e1, out1), e2, smoothstep(0.0, 0.35, uUp)); eyeR = 0.125; return d; }
        void main(){ if (vWP.x < uCut.x || vWP.x > uCut.y) discard; float d = figure(vQ), aa = max(0.004, fwidth(d)), a = 1.0 - smoothstep(-aa * 0.5, aa, d);
          // Put out like a candle: it shrinks into its own middle and goes up as a wisp.
          if (uGone > 0.0) a *= 1.0 - smoothstep(0.0, 1.0, uGone * 1.4 + 0.5 * vn(vQ * 5.0 + vec2(0.0, -uTime * 2.0)) - 0.4);
          float f = nightField(vWP), n = night01(f); vec3 day = mix(uCol, vec3(0.135, 0.195, 0.56), uSoft); day *= 0.94 + 0.12 * vn(vec2(vWP.x * 3.0, vWP.y * 9.0)); day = mix(day, day * 0.45, dimAt(vWP)); vec3 dark = vec3(0.150, 0.135, 0.42) + vec3(0.55, 0.30, 0.55) * smoothstep(-0.055, 0.0, d); vec3 c = mix(day, dark, n);
          // One white eye.
          vec2 e = (vQ - eyeAt) / eyeR; float awake = max(max(uWake, step(0.3, uOut)), max(smoothstep(0.1, 0.4, uUp), step(0.001, uRun))), blink = awake * (1.0 - 0.92 * smoothstep(0.985, 1.0, sin(uTime * 1.1 + uSeed * 40.0))) * (1.0 - 0.45 * uSoft); float lid = length(vec2(e.x * 0.86, e.y / max(0.08, blink))), ew = fwidth(e.x) * 1.2, white = 1.0 - smoothstep(1.0 - ew, 1.0 + ew, lid);
          vec2 pq = e - uLook * vec2(0.42, 0.40); float pupil = 1.0 - smoothstep(1.0 - ew * 2.0, 1.0 + ew * 2.0, length(pq / vec2(0.36, 0.52))); float shut = (1.0 - smoothstep(0.09, 0.09 + ew * 1.5, abs(length(e - vec2(0.0, 0.55)) - 0.95))) * step(e.y, 0.05) * step(abs(e.x), 0.75); vec3 paper = mix(vec3(1.0, 0.99, 0.965), vec3(1.15, 1.05, 1.0), n);
          c = mix(c, paper, white * awake); c = mix(c, mix(uCol * 0.55, vec3(0.03, 0.02, 0.09), n), pupil * white * step(0.2, awake)); c = mix(c, paper, shut * (1.0 - smoothstep(0.0, 0.2, awake)) * 0.9);
          c = mix(c, uHor, ${'smoothstep(-16.0, -70.0, vWP.z) * 0.7 * (1.0 - n)'}); if (a < 0.003) discard; gl_FragColor = vec4(c, a); ${TAIL} }` });
    this.mesh = new THREE.Mesh(CARD, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 3;
  }
}
const CARD = new THREE.PlaneGeometry(1, 1);
