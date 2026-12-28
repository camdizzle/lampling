/** What Nana Fathom is painted with: one material that draws her shell, her skin, wool, windows and eyes by itself, so that she stays sharp however near one stands. The kinds are in nana-shape.ts. Colours: docs/world3/sheet.md, K. */
import * as THREE from 'three';
import { U } from './art';
import { C } from './worlds/fathom-look';

export interface Paint {
  /** how brightly the windows of each storey burn, from below, and up to which height the light has run by itself at the end */ uLit: { value: THREE.Vector4 }; uRun: { value: number };
  /** 0 to 1: how fast she goes, how far she smiles, how red her cheeks are, whether she is startled */ uMood: { value: THREE.Vector4 };
  /** eyes: how far the upper and the lower lid are closed, 0 to 1; how wide the pupil; how bright her lamp shines in them */ uEye: { value: THREE.Vector4 };
}
export const paint = (): Paint => ({ uLit: { value: new THREE.Vector4() }, uRun: { value: -50 }, uMood: { value: new THREE.Vector4(0, 0.6, 0.6, 0) }, uEye: { value: new THREE.Vector4(0.25, 0.1, 0.5, 0) } });
const v3 = (c: number) => { const k = new THREE.Color(c); return `vec3(${k.r.toFixed(4)}, ${k.g.toFixed(4)}, ${k.b.toFixed(4)})`; };

export function nanaMat(o: Paint) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 }); m.customProgramCacheKey = () => 'nana';
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, o, { uTime: U.uTime, uDawn: U.uDawn });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aK; varying vec4 vK; varying vec3 vL, vNl; uniform float uTime; uniform vec4 uMood;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vK = aK; vL = position; vNl = normal; if (floor(aK.x + 0.5) == 2.0) { float u = aK.w, x = position.x, dn = smoothstep(0.62, 1.0, u), top = smoothstep(0.2, 0.5, u) * (1.0 - dn); transformed.y += (0.025 + 0.12 * uMood.x) * sin(x * (0.7 + 0.5 * uMood.x) - uTime * (0.9 + 1.4 * uMood.x)) * top; transformed.z += dn * sign(position.z) * (0.13 * sin(x * 0.9 + uTime * 0.8) + 0.07 * sin(x * 2.3 - uTime * 1.1)); transformed.y += dn * 0.08 * sin(x * 1.6 - uTime * 0.9); }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vK; varying vec3 vL, vNl; uniform float uTime, uRun, uDawn; uniform vec4 uLit, uMood, uEye; float tShine = 0.0, tMetal = 0.0, tRim = 0.0, tPearl = 0.0; vec3 tLight = vec3(0.0), tRimC = vec3(1.0, 0.5, 0.3);
      float hh(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vv(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), f.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), f.x), f.y); }
      float line_(float d, float w){ float a = fwidth(d); return smoothstep(w + a, w - a, abs(d)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { float kd = floor(vK.x + 0.5); vec2 q = vK.zw; vec3 b = diffuseColor.rgb, g = b;
      const vec3 BLUE = ${v3(C.shell)}, DEEP = ${v3(C.shellDeep)}, TANG = ${v3(C.stripe)}, CREAM = ${v3(C.tower)}, SKINC = ${v3(C.skin)}, LAMP = ${v3(C.lamp)};
      if (kd == 1.0) { // her shell: q.x turns, q.y from seam to seam
        float T = q.x, y = q.y, aa = fwidth(T * 14.0), wob = vv(vec2(T * 30.0, y * 4.0)) - 0.5, a = T * 14.0 + 0.9 * (y - 0.45) * (y - 0.45) - 0.5 * y + 0.12 * wob, id = hh(vec2(floor(a), 2.0)), f = abs(fract(a) - 0.5);
        float grow = vv(vec2(T * 260.0 + 9.0 * y * y, y * 1.5)), soft = vv(vec2(T * 26.0, y * 5.0));
        g = mix(DEEP * 1.15, BLUE * 1.12, smoothstep(-0.1, 0.75, y + 0.25 * (soft - 0.5))) * (0.80 + 0.36 * grow) * (0.86 + 0.28 * soft);
        float len = 0.60 + 0.10 * id, w = 0.37 * smoothstep(len, 0.90, y), fl = smoothstep(w + aa + 0.01, w - aa, f) * step(len, y), ed = smoothstep(w + 0.10 + aa, w + 0.10 - aa, f) * step(len - 0.04, y);
        vec3 tang = TANG * (0.78 + 0.42 * grow) * mix(vec3(1.0, 0.72, 0.55), vec3(1.08, 1.0, 0.9), smoothstep(0.62, 0.92, y)); g = mix(g, CREAM * 0.86, ed * 0.85); g = mix(g, tang, fl);
        float wy = y - 0.015 * sin(T * 88.0); g = mix(g, CREAM * (0.8 + 0.2 * grow), line_(wy - 0.235, 0.011)); g = mix(g, tang, line_(wy - 0.165, 0.045)); g = mix(g, CREAM * (0.8 + 0.2 * grow), line_(wy - 0.095, 0.011)); vec2 bead = vec2(fract(T * 44.0) - 0.5, (wy - 0.165) * 9.0); g = mix(g, CREAM * 0.9, smoothstep(0.17, 0.13, length(bead)));
        // The street on her shoulder: a kerb, and stones.
        float road = smoothstep(0.9385, 0.9405, y), kerb = smoothstep(0.915, 0.925, y) * (1.0 - road); vec2 st = vec2(T * 66.0, (y - 0.94) * 260.0); st.x += 0.5 * mod(floor(st.y), 2.0); vec2 t = fract(st) - 0.5; float stone = hh(floor(st)); g = mix(g, CREAM * (0.78 + 0.2 * grow), kerb); g = mix(g, b * (0.66 + 0.4 * stone) * mix(0.6, 1.0, smoothstep(0.5, 0.36, max(abs(t.x), abs(t.y)))), road);
        tShine = 0.55 * (1.0 - road); tPearl = 0.5 * (1.0 - road); }
      else if (kd == 2.0) { // her hem: silver and soft, with a border sewn along the edge, and folds below it
        float s = vv(vec2(q.x * 0.8, q.y * 9.0)), r = vv(vec2(q.x * 3.0 + 2.0 * s, q.y * 34.0)), dn = smoothstep(0.63, 0.80, q.y), fo = sin(q.x * 1.35 + 0.8 * sin(q.x * 0.31)), w = fwidth(q.y);
        g = mix(b, vec3(0.60, 0.62, 0.86), 0.32 * smoothstep(0.30, 0.6, q.y)) * (0.80 + 0.16 * s + 0.10 * r); g *= mix(1.0, 0.74 + 0.26 * fo, dn); g = mix(g, g * vec3(0.78, 0.70, 0.98), dn * 0.6);
        // The border: loops of blue, dots of coral, between two seams.
        float v = (q.y - 0.735) / 0.062, u = q.x * 1.25, lo = abs(v + 0.15 - 0.62 * abs(sin(u * 3.14159))), on = step(abs(v), 1.15); g = mix(g, vec3(0.13, 0.26, 0.66), smoothstep(0.17, 0.09, lo) * on * 0.85); vec2 dt = vec2(fract(u) - 0.5, (v - 0.05) * 0.42); g = mix(g, vec3(1.0, 0.36, 0.20), smoothstep(0.125, 0.10, length(dt)) * on); g = mix(g, vec3(1.0, 0.95, 0.90), smoothstep(0.11, 0.05, abs(abs(v) - 1.12)) * 0.9);
        float lace = 0.955 - 0.02 * abs(sin(q.x * 3.4)); g = mix(g, vec3(1.0, 0.94, 0.90), smoothstep(lace, lace + 0.006, q.y) * 0.8); g = mix(g, vec3(1.0, 0.96, 0.94), smoothstep(0.014 + w, 0.014 - w, abs(q.y - 0.642)) * 0.4); tPearl = 0.25; tShine = 0.0; tRim = 0.12; tRimC = vec3(0.6, 0.65, 1.0); }
      else if (kd == 0.0 || kd == 8.0) { // her skin, and her face, which looks along its own +z
        float s = vv(vL.xy * 1.1 + vL.z * 0.7), r = vv(vL.xy * 4.5 + vL.z * 3.0); g = b * (0.90 + 0.12 * s + 0.08 * r); vec3 cell = vL * 1.15, ci = floor(cell), cf = fract(cell) - 0.5; float sp = hh(ci.xy + ci.z * 7.3); vec3 off = 0.5 * vec3(hh(ci.yz + 1.0), hh(ci.zx + 2.0), hh(ci.xy + 3.0)) - 0.25; g = mix(g, b * vec3(1.0, 0.60, 0.50), smoothstep(0.24, 0.15, length(cf - off)) * step(0.62, sp) * 0.5 * smoothstep(-0.1, 0.7, vNl.y)); tRim = 0.6; tShine = 0.35; tLight = g * vec3(0.15, 0.085, 0.07);
        if (kd == 8.0) { vec3 p = vL; float ax = abs(p.x), fr = smoothstep(0.2, 1.1, p.z); vec2 ch = vec2(ax - 1.98, (p.y + 0.62) * 1.08); float pale = smoothstep(1.0, 0.45, length(vec2(p.x / 2.9, (p.y + 1.05) / 1.85))) * fr;
          g = mix(g, vec3(1.0, 0.74, 0.55) * (0.96 + 0.08 * r), pale * 0.6); tLight = g * vec3(0.17, 0.10, 0.08); g = mix(g, vec3(1.0, 0.20, 0.22), smoothstep(0.92, 0.30, length(ch)) * fr * (0.42 + 0.45 * uMood.z));
          // The mouth, a line that ends in two dimples, and the lines of somebody who has laughed a great deal.
          float op = uMood.w, sm = uMood.y, cu = 0.16 + 0.30 * sm, y0 = p.y + 1.22, my = y0 - cu * p.x * p.x, mw = 0.80 + 0.22 * sm - 0.55 * op, w = fwidth(my), mo = smoothstep(mw + 0.02, mw - 0.02, ax), lip_ = smoothstep(0.075 + w, 0.075 - w, abs(my)) * mo, dim = smoothstep(0.105, 0.075, length(vec2(ax - mw, y0 - cu * mw * mw)));
          float hole_ = smoothstep(1.0, 0.9, length(vec2(p.x / 0.36, (p.y + 1.18) / 0.34))) * step(0.02, op) * op; g = mix(g, vec3(1.0, 0.42, 0.36), smoothstep(0.34, 0.05, abs(my + 0.20)) * smoothstep(mw, mw * 0.3, ax) * 0.45 * fr); g = mix(g, vec3(0.34, 0.04, 0.09), max(max(lip_, dim) * (1.0 - op), hole_) * fr);
          vec2 lq = vec2(ax - 0.55, p.y + 0.95); g *= 1.0 - 0.26 * smoothstep(0.045, 0.0, abs(length(lq) - 0.86)) * smoothstep(0.35, 0.75, lq.x) * smoothstep(0.62, 0.2, abs(lq.y)) * fr; } }
      else if (kd == 3.0) { // knitted: rows of stitches, a zigzag in tangerine and one in blue
        vec2 s = vec2(q.x * 96.0, q.y * 22.0); float e = abs(fract(s.x) - 0.5) * 2.0, r = fract(s.y + e * 0.55), row = floor(s.y + e * 0.55); g = b; if (vK.y < 0.1) { float zz = abs(fract(q.x * 12.0) - 0.5) * 2.0, h = q.y * 22.0; float z1 = step(abs(h - 9.0 - zz * 4.0), 1.1), z2 = step(abs(h - 14.0 - zz * 4.0), 0.75), z3 = step(abs(h - 4.8 - zz * 4.0), 0.75); g = mix(g, TANG * 0.95, z1); g = mix(g, BLUE * 1.3, max(z2, z3)); }
        float far = clamp(fwidth(s.x) * 1.4, 0.0, 1.0); if (vK.y > 0.5) tLight = b * 0.16; g *= mix((0.62 + 0.46 * smoothstep(0.0, 0.35, r) * smoothstep(1.15, 0.75, r)) * (0.86 + 0.18 * e), 0.92, far); tRim = 0.5; tRimC = vec3(1.0, 0.75, 0.55); }
      else if (kd == 4.0) { // a window. vK.y: its storey, and by the rest its curtains
        float st = floor(vK.y), seed = fract(vK.y), u = q.x, v = q.y, lit = st < 0.5 ? uLit.x : st < 1.5 ? uLit.y : st < 2.5 ? uLit.z : uLit.w; lit = max(lit, 1.25 * smoothstep(0.0, 1.6, uRun - vL.y));
        float bars = max(smoothstep(0.05, 0.034, abs(u - 0.5)), smoothstep(0.032, 0.020, abs(v - 0.55))), fold = 0.5 + 0.5 * sin(u * 44.0 + seed * 19.0), part = 0.10 + 0.13 * seed + 0.20 * v * v, cur = smoothstep(part + 0.025, part - 0.025, min(u, 1.0 - u)); vec2 at = vec2(u, v) - vec2(0.30 + 0.4 * fract(seed * 7.0), 0.36); float lampy = 0.50 + 0.85 * exp(-dot(at, at) * 6.0);
        vec3 on = mix(LAMP * lampy, mix(LAMP, vec3(1.0, 0.36, 0.20), 0.5) * (0.42 + 0.3 * fold), cur); on = mix(on, vec3(0.25, 0.06, 0.02), bars); float sky = smoothstep(0.25, 1.0, v * 0.9 + 0.25 * u); vec3 off = mix(vec3(0.030, 0.050, 0.120), vec3(0.16, 0.15, 0.27), sky) + cur * vec3(0.05, 0.035, 0.06) * (0.5 + fold); off = mix(off, vec3(0.55, 0.48, 0.44), bars * 0.55);
        g = mix(off, on * 0.4, min(1.0, lit)); tLight = on * lit * 1.5; tShine = 0.85 * (1.0 - min(1.0, lit)); }
      else if (kd == 5.0) { g = b * (0.92 + 0.1 * vv(vL.xy * 3.0 + vL.z)); tPearl = 0.55; tShine = 0.5; }
      else if (kd == 6.0) { // the lighthouse: its stripes go on winding as her shell does
        float s = fract(q.y * 3.1 - q.x + 0.05), a = fwidth(q.y * 3.1), st = smoothstep(0.5 - a, 0.5 + a, s) * smoothstep(1.0, 1.0 - a * 2.0, s), br = vv(vec2(q.x * 60.0, q.y * 40.0)); g = mix(CREAM * 0.95, TANG, st) * (0.86 + 0.18 * br); vec2 w = vec2(fract(q.x * 3.0 + 0.47) - 0.5, fract(q.y * 2.4) - 0.55); float hole_ = smoothstep(0.0, -0.012, max(abs(w.x) - 0.075, abs(w.y) - 0.10)), rim_ = smoothstep(0.0, -0.012, max(abs(w.x) - 0.12, abs(w.y) - 0.135)), lit = 1.3 * smoothstep(0.0, 1.6, uRun - vL.y); g = mix(g, BLUE, rim_); g = mix(g, mix(vec3(0.05, 0.08, 0.17), LAMP * 0.4, min(1.0, lit)), hole_); tLight = LAMP * lit * hole_ * 1.4; }
      else if (kd == 9.0) { tMetal = 0.35; tShine = 0.7; }
      else if (kd == 12.0) { // an eye, which looks along its own +z
        vec3 n = normalize(vNl); float a = acos(clamp(n.z, -1.0, 1.0)), an = atan(n.y, n.x), e = degrees(atan(n.y, n.z)), up = mix(96.0, -16.0, uEye.x), lo = mix(-92.0, -14.0, uEye.y), aw = fwidth(a) + 0.004;
        g = mix(vec3(1.0, 0.965, 0.90), vec3(0.95, 0.80, 0.74), smoothstep(0.9, 1.5, a)); float pu = mix(0.24, 0.42, uEye.z), ir = 0.70; vec3 iris = mix(vec3(0.05, 0.32, 0.62), vec3(0.18, 0.72, 0.86), smoothstep(ir, pu, a) * (0.7 + 0.5 * vv(vec2(an * 9.0, a * 3.0)))); iris = mix(iris, vec3(1.0, 0.62, 0.16), smoothstep(pu + 0.17, pu + 0.02, a) * 0.85); iris *= mix(1.0, 0.30, smoothstep(ir - 0.13, ir, a)); iris *= 0.72 + 0.5 * smoothstep(0.5, -0.5, n.y);
        g = mix(g, iris, smoothstep(ir + aw, ir - aw, a)); g = mix(g, vec3(0.010, 0.012, 0.045), smoothstep(pu + aw, pu - aw, a)); g *= mix(1.0, 0.62, smoothstep(26.0, 0.0, up - e)); tLight = g * 0.30; tShine = 1.0;
        vec3 h1 = normalize(vec3(-0.30, 0.36, 0.88)), h2 = normalize(vec3(0.26, -0.26, 0.93)); float gl = smoothstep(0.988, 0.992, dot(n, h1)) + 0.65 * smoothstep(0.9955, 0.9972, dot(n, h2)); g = mix(g, vec3(1.0), gl); tLight += vec3(1.0, 0.97, 0.90) * gl * 0.85 ;
        // In each of them a very small lantern: him.
        { vec2 h = (n.xy / max(n.z, 0.3) - vec2(0.02, -0.16)) * vec2(1.15, 1.0); float him = smoothstep(0.075, 0.055, length(h)), hal = exp(-dot(h, h) * 60.0); g = mix(g, vec3(1.0, 0.62, 0.20), him * uEye.w); tLight += (LAMP * him * 0.9 + vec3(1.0, 0.45, 0.12) * hal * 0.35) * uEye.w; }
        float lid = max(smoothstep(up - 1.2, up + 1.2, e), smoothstep(lo + 1.2, lo - 1.2, e)); lid = n.z < 0.0 && abs(e) > 90.0 ? 1.0 : lid; vec3 sk = b * (0.92 + 0.1 * vv(vL.xy * 5.0)); float crease = smoothstep(3.0, 0.0, abs(e - up - 20.0)) * step(0.0, n.z) * 0.22, edge = smoothstep(5.0, 0.5, abs(e - up)) * step(up, e); sk = mix(sk, vec3(0.62, 0.42, 0.74), smoothstep(46.0, 4.0, abs(e - up)) * step(up, e) * step(0.0, n.z + 0.35) * 0.5); sk = mix(sk, sk * vec3(0.50, 0.28, 0.40), max(crease, edge * 0.85)); g = mix(g, sk, lid); tLight *= 1.0 - lid; tShine = mix(1.0, 0.25, lid); tRim = 0.5 * lid; }
      if (kd == 11.0) { tLight = b * vK.y; }
      // By day her colours would fade: they are laid on more strongly then.
      { float l = dot(g, vec3(0.3, 0.55, 0.15)); g = mix(g, max(mix(vec3(l), g, 1.28), 0.0) * vec3(1.0, 0.94, 0.92), uDawn); } diffuseColor.rgb = g; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.2, tShine);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = tMetal;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float fr = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.4); totalEmissiveRadiance += tLight + diffuseColor.rgb * tRimC * fr * tRim; vec3 pe = 0.5 + 0.5 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + fr * 1.1 + dot(vL, vec3(0.05, 0.08, 0.05)))); totalEmissiveRadiance += pe * tPearl * (0.03 + 0.22 * fr) * (0.35 + diffuseColor.rgb); }`);
  };
  return m;
}
