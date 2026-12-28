/** The Clockwork Nest, behind the broken stair: the hollow in the block, and the wall that is only painted on in front of it (`hook.cover`). Whoever steps in sees it fade. */
import * as THREE from 'three';
import { halo } from '../art';
import type { Extras } from '../contracts';
import { level } from '../level';
import { V, h1 } from '../scenery-kit';
import { behind } from '../sim-hook';
import { Bag, X, Y, block, nestMat, stoneTone } from './nest-kit';

const FRONT = 1.95, BACK = -2.55;
/** Courses of stone, as on every other block of the tower. */
function courses(b: Bag, x0: number, x1: number, y0: number, y1: number, z: number, dark: number) {
  let y = y1, row = 0; const s = b.at(0); while (y > y0 + 0.05) { let h = 0.42 + h1(row * 3.3 + 7) * 0.2; if (y - h < y0 + 0.25) h = y - y0; let x = x0 - (row % 2 ? 0 : 0.45); while (x < x1 - 0.01) { let w = 0.75 + h1(x * 1.3 + row * 7) * 0.55; if (x1 - x - w < 0.35) w = x1 - x; const a = Math.max(x0, x), e = x + w, i = Math.floor(x * 17 + row * 131); x = e; block(s, V((a + e) / 2, y - h / 2, z + (h1(i * 2.2) - 0.5) * 0.045), X, Y, (e - a) / 2 - 0.016, h / 2 - 0.016, 0.045, 0.1, stoneTone(i, row).clone().multiplyScalar(dark)); } y -= h; row++; }
}
export function createHollow(): Extras {
  const { cover } = level.hook!, c = cover!, group = new THREE.Group(), wall = new THREE.Group(), inner = new Bag(1000), front = new Bag(1000), x1 = c.x + c.w, mat = nestMat({ rim: 0.3 }), face = nestMat({ rim: 0.3 }, { transparent: true });
  courses(inner, c.x, x1 - 0.1, c.y + 0.5, c.y + 3.7, BACK, 0.55); inner.build(mat, group, false);
  courses(front, c.x, x1, c.y - 0.05, c.y + 4.3, FRONT + 0.02, 1); front.build(face, wall, true); group.add(wall);
  // The hook shines through the open side: that is all there is to see from outside.
  const seam = halo(0xffa040, 3.4, 0.4); seam.position.set(x1 - 0.7, c.y + 1.9, -1.2); group.add(seam);
  let open = 0;
  return { group, onEvent() {}, reset() { open = 0; }, update(s, f) { open += ((behind(level.hook!, s.x, s.y) ? 1 : 0) - open) * (1 - Math.exp(-Math.min(f.dt, 0.05) * 7)); face.opacity = 1 - 0.94 * open; face.depthWrite = open < 0.3; for (const m of wall.children) m.castShadow = open < 0.5; seam.material.opacity = (s.hook!.taken ? 0.1 : 0.25) + 0.06 * Math.sin(f.time * 3.1); } };
}
