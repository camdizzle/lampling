/** C of World 2, The House of Spare Stars: a keepsake box under the curled corner of the land, and he is as small as what is kept in it. Seven paper stars come out of a matchbox and stay where he jumped highest. Then a line runs through them, the box folds open like a box does, and his drawing goes up into the night. Box, stars and night are in the other files that begin with house-spare; the drawing itself is drawing.ts, which the board and the title use too. */
import * as THREE from 'three';
import type { Look, Scenery } from '../contracts';
import { createDrawing } from '../drawing';
import { SPARES } from '../sim-spare';
import { extras } from './house-kit';
import { outside } from './house-spare-outside';
import { OPEN, box, boxMat, door, lamps, matchbox, pinned, sheets, things } from './house-spare-room';
import { spareStars } from './house-spare-stars';
import { Stuff, clamp01, ease, eyes, mix, seen } from './house-two-kit';

const LOOK: Partial<Look> = { key: [0x8f8ae8, 0xb8b0ff], keyPower: [0.85, 1.0], back: [0x7a70e0, 0xa89aff], backPower: [0.5, 0.7], sky: [0x6a62c8, 0x8c88e8], ground: [0x4a2f68, 0x6a4a88], hemiPower: [0.62, 0.75], fog: [90, 260], bloom: 0.62, bloomAt: 0.9, corners: 0.62, exposure: 1.1 };
export function createScenery(): Scenery {
  const group = new THREE.Group(); group.add(outside()); return { group, horizon: new THREE.Color(0x1a1650), look: LOOK, update(_f, camera) { eyes.camera = camera; }, setQuality() {} };
}
/** Where the drawing hangs in the end: as large as the window allows, over the open box. */
const HANG = -9;
export function createExtras() {
  const group = new THREE.Group(), mat = boxMat(), room = box(mat), s = new Stuff(); things(s); group.add(room.group, s.mesh(mat));
  const p = new Stuff(); pinned(p); const back = room.group.children[0], paper = sheets(lamps); back.add(p.mesh(mat), paper.wall); const match = matchbox(mat, paper.label), way = door(mat), stars = spareStars(), line = createDrawing(); back.add(stars.small); group.add(match.group, way.group, stars.group, line.mesh);
  let t = 0; line.mesh.renderOrder = 2; const reset = () => { t = 0; stars.reset(); room.open(0); OPEN.uOpen.value = 0; line.pose({ run: 0, show: 0, ink: 0, size: 1 }); line.mesh.visible = false; }; reset();
  return extras(group, (st, f) => {
    const h = st.house!, q = h.spare!, dt = Math.min(f.dt, 0.05); t += dt; const w = q.whole, out = Math.max(0, h.t - SPARES.wakes + 0.25);
    match.slide(ease(out / 0.45), out > 0 ? 0 : Math.sin(h.t * 34) * clamp01((h.t - 0.35) * 3) * (0.5 + 0.5 * Math.sin(h.t * 9)));
    const open = clamp01((w - SPARES.opens) / 2.4), up = ease((w - SPARES.opens - 0.9) / 2.6); room.open(open); OPEN.uOpen.value = open; way.update(h.gift > 0 ? clamp01(h.gift * 1.6) : 0, h.push);
    // The drawing: first where he left the stars, then as large as the night over the box has room for.
    let rise = (x: number, y: number): [number, number, number, number] => [x, y, 0, 1];
    if (w > 0) {
      const d = line.set(q.stars), v = seen(HANG), top = v.y + v.h * 0.67, low = Math.max(4.4, v.y - v.h * 0.1), high = Math.min(top - low, 13), k = Math.min((v.w * 1.35) / Math.max(d.w, 1.5), (high * 0.92) / Math.max(d.h, 1.5), 3.2), cy = Math.min((top + low) / 2, low + 8), cx = v.x;
      const size = mix(1, k, up), X = mix(d.cx, cx, up), Y = mix(d.cy, cy, up) + 0.25 * Math.sin(f.time * 0.35) * up, Z = HANG * up; line.mesh.position.set(X, Y, Z); line.mesh.scale.setScalar(size); rise = (x, y) => [X + (x - d.cx) * size, Y + (y - d.cy) * size, Z, size];
      line.pose({ run: Math.min(6, Math.max(0, (w - SPARES.line) / 0.24)), show: clamp01((w - SPARES.line) * 4), size: mix(0.8, 1.55 / Math.max(1, Math.sqrt(k)), up) });
    } else line.mesh.visible = false;
    stars.update(st, q, f, out, rise, ease((w - SPARES.opens - 1.6) / 1.2));
    lamps.set(0, match.group.position.x + 0.9, 0.7, match.group.position.z + 0.2, (0.5 + 1.6 * clamp01(out * 2) * Math.exp(-Math.max(0, out - 1) * 0.8)) * (0.9 + 0.1 * Math.sin(f.time * 13))); lamps.set(8, 7, 9.5, -3, 3.2 * open, MOON); lamps.room.value = 1 - 0.18 * open;
  }, { reset });
}
const MOON = new THREE.Color(0.62, 0.6, 1);
