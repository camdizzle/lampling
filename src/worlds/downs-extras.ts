/** What moves in The Snoring Downs: the breathing hills, the washing lines over them, and feathers. */
import * as THREE from 'three';
import type { Extras } from '../contracts';
import { level } from '../level';
import { Chunks } from '../scenery-kit';
import { Cloths, airy, clothMat } from './downs-cloth';
import { Feathers, Hill } from './downs-hills';
import { reel, washing } from './downs-lines';
import { createDreamCloud } from './downs-dream';

export function createExtras(): Extras {
  const group = new THREE.Group(), hills: Hill[] = [], cloth = new Cloths(), wood = new Chunks(), feathers = new Feathers(); group.name = 'downs extras'; let lines = 0;
  level.solids.forEach((o, i) => { if (o.kind === 'hill') { const h = new Hill(o, i, hills.length); hills.push(h); group.add(h.mesh); } else if (o.kind === 'leaf' && !o.skin) { if (o.y + o.h > 5) washing(cloth, wood, o, lines++); else reel(cloth, wood, o); } });
  cloth.build(clothMat(), group); wood.build(airy({ roughness: 0.82 }), group); const dream = createDreamCloud(); group.add(feathers.mesh, dream.group);
  const under = (i: number | undefined) => hills.find(h => h.i === i);
  return {
    group,
    update(s, f) { const dt = Math.min(f.dt, 0.05); for (const h of hills) h.update(s.t, dt, s.ride === h.i ? f.hy : null); feathers.update(dt); dream.update(s, f); },
    onEvent(e) {
      dream.onEvent(e); if (e.type === 'snore') feathers.puff(e.x, e.y, 1);
      if (e.type === 'exhale') { const h = under(e.i); if (h) feathers.sigh(h.o, e.y); }
      if (e.type === 'thrown') { under(e.i)?.poke(e.x, 0.5 + 1.2 * (e.n ?? 0.5)); feathers.puff(e.x, e.y, e.n ?? 0.5); }
      if (e.type === 'land') hills.find(h => h.under(e.x, e.y))?.poke(e.x, 0.35);
    },
    reset() { feathers.reset(); dream.reset(); },
  };
}
