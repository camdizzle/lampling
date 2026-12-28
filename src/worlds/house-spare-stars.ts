/** The seven spare stars, folded from paper: asleep in the matchbox, on their way out, at his heels, and hanging where he left them. */
import * as THREE from 'three';
import { U, halo } from '../art';
import { damp } from '../actors-kit';
import type { Frame } from '../contracts';
import { SPARES, type SpareState } from '../sim-spare';
import { STARS } from '../sky-names';
import type { State } from '../sim';
import { MATCH, lamps, placeAt } from './house-spare-room';
import { clamp01, ease, paperStar } from './house-two-kit';

/** Each is a little different: how large, how quick to follow, how it hops, and its shade of gold. */
const KIND = [[0.33, 11, 0.1, 0xffdf8a], [0.27, 9.5, 0.16, 0xffc46a], [0.36, 8, 0.07, 0xfff0c0], [0.25, 7.6, 0.2, 0xffb48a], [0.31, 6.8, 0.12, 0xffd98a], [0.28, 6, 0.15, 0xf4e6ff], [0.34, 5.2, 0.05, 0xffcf7a]] as const;
export function spareStars() {
  const group = new THREE.Group(), eye = new THREE.SphereGeometry(0.075, 8, 6), body = paperStar(1, 0.42, 0.56), n = body.attributes.position.count, P = [...body.attributes.position.array], N = [...body.attributes.normal.array], E = Array(n).fill(0); body.dispose();
  // Two dots for eyes, on the raised middle.
  { const g = eye.toNonIndexed(); for (const e of [-1, 1]) for (let i = 0; i < g.attributes.position.count; i++) { P.push(g.attributes.position.getX(i) + e * 0.2, g.attributes.position.getY(i) * 1.35 + 0.02, g.attributes.position.getZ(i) * 0.6 + 0.30); N.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i)); E.push(1); } eye.dispose(); g.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aEye', new THREE.Float32BufferAttribute(E, 1)); const glow = new THREE.InstancedBufferAttribute(new Float32Array(STARS * 2), 2); g.setAttribute('aGlow', glow);
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.6, flatShading: true, envMapIntensity: 0.4 });
  mat.onBeforeCompile = sh => {
    sh.uniforms.uTime = U.uTime; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aEye; attribute vec2 aGlow; varying float vEye; varying vec2 vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvEye = aEye; vGlow = aGlow; if (aEye > 0.5) transformed.y = 0.02 + (transformed.y - 0.02) * mix(0.16, 1.0, aGlow.y);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vEye; varying vec2 vGlow;').replace('#include <color_fragment>', '#include <color_fragment>\nif (vEye > 0.5) diffuseColor.rgb = vec3(0.05, 0.03, 0.12);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (vEye < 0.5) { float up = 0.72 + 0.28 * normal.y + 0.25 * normal.x; totalEmissiveRadiance += diffuseColor.rgb * vGlow.x * up; }');
  }; mat.customProgramCacheKey = () => 'spare-star';
  const mesh = new THREE.InstancedMesh(g, mat, STARS); mesh.castShadow = false; mesh.frustumCulled = false; KIND.forEach((k, i) => mesh.setColorAt(i, new THREE.Color(k[3]))); group.add(mesh);
  const halos = KIND.map(k => { const h = halo(k[3], 1, 0); group.add(h); return h; });
  // The seven places on the card fill up again, one for each star that has found a better place.
  const smallG = paperStar(0.19, 0.3), small = new THREE.InstancedMesh(smallG, new THREE.MeshStandardMaterial({ color: 0xffc75a, emissive: 0xffa63a, emissiveIntensity: 0.55, roughness: 0.5, flatShading: true }), STARS); small.frustumCulled = false;
  const st = KIND.map(() => ({ x: 0, y: 0, z: 0, spin: 0, puff: 0, hung: 0, wake: 0, lit: 0 })), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s3 = new THREE.Vector3(), warm = new THREE.Color();
  const bed = (i: number): [number, number, number] => [MATCH.x + 0.42 + (i % 4) * 0.36 + (i > 3 ? 0.18 : 0), 0.32 + (i > 3 ? 0.17 : 0), MATCH.z + 0.1 + (i > 3 ? 0.16 : -0.12)];
  return {
    group, small,
    reset() { st.forEach((o, i) => { [o.x, o.y, o.z] = bed(i); o.spin = i * 0.7; o.puff = o.hung = o.wake = o.lit = 0; }); },
    /** `rise` moves what hangs along with the drawing; `gone`: how far the drawing's own stars have taken over. */
    update(s: State, p: SpareState, f: Frame, out: number, rise: (x: number, y: number) => [number, number, number, number], gone: number) {
      const dt = Math.min(f.dt, 0.05), T = f.time, left = p.stars.length; let chain = 0;
      for (let i = 0; i < STARS; i++) {
        const o = st[i], [size, quick, hop, colour] = KIND[i], hung = i < left, awake = clamp01((out - i * 0.11) / 0.75); o.wake = damp(o.wake, awake > 0 ? 1 : 0, 6, dt); let scale = size;
        if (hung) {
          o.hung += dt; const [x, y, z, k] = rise(p.stars[i].x, p.stars[i].y); const snap = 1 - Math.exp(-14 * dt); o.x += (x - o.x) * (p.whole > SPARES.opens ? 1 : snap); o.y += (y - o.y) * (p.whole > SPARES.opens ? 1 : snap); o.z += (z - o.z) * (p.whole > SPARES.opens ? 1 : snap); o.spin = damp(o.spin, 0, 4, dt);
          scale *= (1.12 + 0.75 * Math.exp(-5 * o.hung) * Math.sin(o.hung * 16)) * (0.6 + 0.4 * k) * (1 - gone); o.lit = damp(o.lit, 1, 5, dt);
        } else {
          const bx = bed(i), at = chain++; let tx: number, ty: number, tz: number;
          if (awake < 1) { const k = ease(awake), x1 = 2.2 + 0.5 * i, y1 = 1.7 + 0.25 * (i % 3); tx = bx[0] + (x1 - bx[0]) * k; ty = bx[1] + (y1 - bx[1]) * k + 1.5 * Math.sin(k * Math.PI); tz = bx[2] + (-0.4 - bx[2]) * k; o.x = tx; o.y = ty; o.z = tz; o.spin += dt * 9 * awake * (1 - awake) * 3; }
          else {
            // The first in the row stays right above him, where it will hang; the others trail behind like children on the way home.
            const near = at === 0, back = at * 0.46 + 0.25; tx = near ? f.hx : f.hx - s.face * back; ty = near ? f.hy + SPARES.above + 0.18 : f.hy + 0.5 + 0.28 * (at % 2) + hop * 2.2 * Math.abs(Math.sin(T * (4.2 + 0.4 * i) + i)); tz = near ? 0.05 : -0.45 - 0.1 * (at % 3); tx = Math.max(0.5, Math.min(13.2, tx));
            const quickNow = near ? (s.grounded ? 9 : 22) : quick; o.x = damp(o.x, tx, quickNow, dt); o.y = damp(o.y, ty, quickNow, dt); o.z = damp(o.z, tz, 5, dt); o.spin = damp(o.spin, near ? Math.sin(T * 3) * 0.12 : -s.vx * 0.05 + Math.sin(T * 5 + i) * 0.16, 8, dt);
          }
          o.lit = damp(o.lit, awake > 0 ? 0.55 : 0.12, 4, dt);
        }
        e.set(0, hung ? 0.35 * Math.sin(T * 0.9 + i) : 0.4 * s.face * (awake < 1 ? 0 : 0.6), o.spin); q.setFromEuler(e); m.compose(v.set(o.x, o.y, o.z), q, s3.setScalar(Math.max(0.0001, scale))); mesh.setMatrixAt(i, m); const tw = 0.92 + 0.08 * Math.sin(T * (2.2 + i * 0.3) + i * 2), hot = hung ? Math.exp(-3 * o.hung) : 0;
        glow.setXY(i, (0.35 + 1.0 * o.lit + 1.3 * hot) * tw, o.wake * (T * 0.7 + i * 0.37) % 1 < 0.03 ? 0 : o.wake); const h = halos[i]; h.position.set(o.x, o.y, o.z - 0.1); h.scale.setScalar((1.3 + 1.1 * o.lit + 2.4 * hot) * (hung ? 1.1 : 0.9)); h.material.opacity = (0.10 + 0.34 * o.lit + 0.4 * hot) * tw * (1 - gone);
        lamps.set(i + 1, o.x, o.y, o.z + 0.5, (0.10 + 0.95 * o.lit + 1.8 * hot) * (1 - 0.55 * gone), warm.set(colour).lerp(new THREE.Color(1, 0.62, 0.3), 0.45));
        const on = hung ? clamp01((o.hung - 0.25) / 0.35) : 0, [px, py, pz] = placeAt(i); e.set(0, (1 - on) * 3, 0); q.setFromEuler(e); m.compose(v.set(px, py, pz), q, s3.setScalar(Math.max(0.0001, on * (1 + 0.5 * Math.sin(on * Math.PI))))); small.setMatrixAt(i, m);
      }
      mesh.instanceMatrix.needsUpdate = small.instanceMatrix.needsUpdate = glow.needsUpdate = true; mesh.visible = gone < 1;
    },
  };
}
