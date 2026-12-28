/** His own drawing from the House of Spare Stars: seven stars and the line between them. It is drawn in the house itself, in the night of World 2's board and over the title. */
import * as THREE from 'three';
import { U } from './art';
import type { Star } from './sky-names';

/** `run`: how far the line has come, 0 to 6. `ink`: 0 made of light, 1 pricked and drawn in ink on a bright sky. `show`: how much of it is there. `size`: how large its stars are. */
export interface DrawingPose { run?: number; ink?: number; show?: number; size?: number }
export function createDrawing() {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { uTime: U.uTime, uRun: { value: 6 }, uInk: { value: 0 }, uShow: { value: 1 }, uSize: { value: 1 } },
    vertexShader: /* glsl */ `attribute vec4 aA; attribute vec3 aB; varying vec2 vQ; varying vec4 vA; varying float vLong; uniform float uSize;
      void main(){ vA = aA; vQ = aB.xy; vLong = aB.z; vec3 p = position; if (aA.x < 0.5) p.xy += aB.xy * 0.95 * uSize; else p.xy += normalize(vec2(-aA.w, aA.z)) * aB.y * 0.16 * uSize; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    // vA.x: 0 a star, 1 a piece of the line. vA.y: which. vQ: where in it.
    fragmentShader: /* glsl */ `varying vec2 vQ; varying vec4 vA; varying float vLong; uniform float uTime, uRun, uInk, uShow, uSize;
      void main(){ vec3 gold = vec3(1.0, 0.80, 0.42), white = vec3(1.0, 0.96, 0.84), ink = vec3(0.045, 0.06, 0.24); float light, body;
        if (vA.x < 0.5) { float i = vA.y, r = length(vQ), a = atan(vQ.x, vQ.y), tw = 0.88 + 0.12 * sin(uTime * (1.3 + 0.17 * i) + i * 2.1), hit = exp(-3.5 * max(0.0, uRun - i)) * step(i - 0.02, uRun) * step(uRun, 5.999);
          float k = abs(mod(a + 0.314159 * 4.0, 1.256637) - 0.628318) / 0.628318, edge = mix(0.135, 0.30, pow(k, 1.25)) * (1.0 + 0.25 * hit); body = smoothstep(edge + 0.02, edge - 0.02, r);
          light = body * 1.05 * tw + (0.22 + 0.5 * hit) * tw * exp(-r * r * 11.0) * (1.0 - body) + 0.035 * exp(-r * r * 3.0) * smoothstep(1.0, 0.6, r); }
        else { float at = vA.y + vQ.x, u = vQ.x * vLong, wob = 0.16 * sin(u * 2.6 + vA.y * 2.0), d = abs(vQ.y - wob) * 0.16, end = smoothstep(0.30 * uSize, 0.42 * uSize, u) * smoothstep(0.30 * uSize, 0.42 * uSize, vLong - u), on = step(at, uRun);
          body = smoothstep(0.026, 0.012, d) * end * on; float tip = exp(-pow((at - uRun) * 7.0, 2.0)) * step(uRun, 5.999); light = body * (0.62 + 1.4 * tip) + 0.10 * exp(-d * d * 420.0) * end * on * (1.0 + 3.0 * tip); }
        vec3 lit = mix(gold, white, vA.x < 0.5 ? body * smoothstep(0.24, 0.02, length(vQ)) * 0.8 : 0.35) * light; float dark = clamp(body, 0.0, 1.0); gl_FragColor = vec4(mix(lit, ink * dark, uInk), mix(dark * 0.35, dark, uInk)) * uShow;
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> = new THREE.Mesh(new THREE.BufferGeometry(), mat); mesh.frustumCulled = false; mesh.visible = false; mesh.name = 'drawing'; let key = '';
  return {
    mesh,
    /** Takes the stars round their own middle and says where that was, and how wide and high the drawing is. */
    set(stars: Star[]) {
      const xs = stars.map(p => p.x), ys = stars.map(p => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, now = JSON.stringify(stars); mesh.visible = stars.length > 1;
      if (now !== key) {
        key = now; const p: number[] = [], a: number[] = [], b: number[] = [], quad = (f: (sx: number, sy: number) => void) => { for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) f(sx, sy); };
        stars.slice(1).forEach((q, i) => { const o = stars[i], dx = q.x - o.x, dy = q.y - o.y, l = Math.hypot(dx, dy) || 1; quad((sx, sy) => { const u = sx > 0 ? 1 : 0; p.push(o.x + dx * u - cx, o.y + dy * u - cy, 0); a.push(1, i, dx / l, dy / l); b.push(u, sy, l); }); });
        stars.forEach((q, i) => quad((sx, sy) => { p.push(q.x - cx, q.y - cy, 0.01); a.push(0, i, 0, 0); b.push(sx, sy, 0); }));
        mesh.geometry.dispose(); const g = (mesh.geometry = new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aA', new THREE.Float32BufferAttribute(a, 4)); g.setAttribute('aB', new THREE.Float32BufferAttribute(b, 3));
      }
      return { cx, cy, w: x1 - x0, h: y1 - y0 };
    },
    pose(o: DrawingPose) { const u = mat.uniforms; if (o.run !== undefined) u.uRun.value = o.run; if (o.ink !== undefined) u.uInk.value = o.ink; if (o.show !== undefined) u.uShow.value = o.show; if (o.size !== undefined) u.uSize.value = o.size; },
  };
}
