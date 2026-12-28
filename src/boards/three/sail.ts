/** The sail he painted with his own feet in the Sail Loft (T), on his bed from then on: on the sand, and out at sea. The picture is painted once, when there is one; before that there is nothing here and it costs nothing. */
import { gifts } from '../../gifts';
import { createSail } from '../../sail';
import { SLOT, smoothstep } from './kit';
import type { Land, Part } from './scene';

export function build({ guests, calm }: Land): Part {
  const sail = createSail(), bed = guests.bed.group, g = sail.group; g.scale.setScalar(1.22); bed.add(g);
  return {
    // On the sand it hangs nearly slack; afloat it fills.
    update(m) { sail.update(gifts.sail, calm ? 0 : m.time, 0.35 + 0.65 * smoothstep(m.S[SLOT.bed], 0, 1)); },
    // Whichever way the bed goes, the yard is braced round so that the sail stands behind him, with its picture to us: it never hides his face.
    person() { const ry = bed.rotation.y; g.rotation.y = -ry; g.position.set(0.45 * Math.sin(ry), 0.12, -0.45 * Math.cos(ry)); },
  };
}
