/** The seven stars he drew in the House of Spare Stars, pricked and drawn in ink on the bright sky between the two legs. When Old Vigil lies down there, they go, and come out again as light in the gap (nights.ts). */
import { createDrawing } from '../../drawing';
import { gifts } from '../../gifts';
import { SLOT, X, Z } from './kit';
import type { Land, Part } from './scene';

/** Between the two legs, over the northern edge. `w`, `h`: the room there is. */
const HANG = { c: 5.1, y: 1.22, r: -1.75, w: 3, h: 0.78 };
export function buildDrawn({ group }: Land): Part {
  const line = createDrawing(); line.mesh.renderOrder = 3; line.mesh.rotation.x = -0.88; line.mesh.position.set(X(HANG.c), HANG.y, Z(HANG.r)); group.add(line.mesh); line.mesh.name = 'his own stars';
  return { update(m) {
    const show = 1 - m.S[SLOT.fold]; line.mesh.visible = gifts.sky.length > 0 && show > 0; if (!line.mesh.visible) return;
    const d = line.set(gifts.sky), k = Math.min(HANG.w / Math.max(d.w, 2.5), HANG.h / Math.max(d.h, 1.5)); line.mesh.scale.setScalar(k); line.pose({ run: 6, ink: 1, size: Math.min(1.7, 0.135 / (k * 0.24)), show });
  } };
}
