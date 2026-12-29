/** Mother Hush and the arena lamps. Only made when the level has a boss. */
import * as THREE from 'three';
import type { Extras, Frame } from './contracts';
import { DT, type GameEvent, type State } from './sim';
import { Arena } from './boss-arena';
import { Hush, type View } from './boss-moth';

export function createBoss(): Extras {
  const group = new THREE.Group(), hush = new Hush(), arena = new Arena(), view: View = { x: 0, y: 0, vx: 0, vy: 0 };
  // The simulation moves in 120 Hz steps. `clock` follows real time inside the latest step, and she is drawn that far along it.
  let clock = 0, last = -1, bx = 0, by = 0, fresh = true, shed = 0, struck = false;
  group.add(hush.group, arena.group);
  return {
    group,
    update(s: State, f: Frame) {
      const b = s.boss; group.visible = !!b; if (!b) return;
      const dt = Math.min(f.dt, 0.05), gone = s.t - last, far = fresh || gone < 0 || Math.hypot(b.x - bx, b.y - by) > 2.5;
      clock = far ? s.t : Math.min(s.t, Math.max(s.t - DT, clock + f.dt));
      if (far) view.vx = view.vy = 0; else if (gone > 1e-6) { view.vx = (b.x - bx) / gone; view.vy = (b.y - by) / gone; }
      if (gone > 1e-6 || far) { bx = b.x; by = b.y; last = s.t; }
      const lead = clock - s.t; view.x = b.x + view.vx * lead; view.y = b.y + view.vy * lead;
      hush.update(b, view, f, dt, far); fresh = false;
      if (struck) { struck = false; arena.send(hush.lantern, 2 - b.hp); arena.touch(b.x, b.mode === 'calm'); }
      if (b.mode === 'calm') { shed += dt * (hush.warm < 0.85 ? 46 : 9); while (shed > 1) { shed--; arena.shed(view.x, view.y + 1.4, 1, 0.8, hush.warm > 0.6 || shed > 0.5); } }
      arena.update(b, view, f, dt, lead);
    },
    onEvent(e: GameEvent) {
      if (e.type === 'boss-wake') arena.shed(e.x, e.y + 1.2, 34, 3);
      if (e.type === 'boss-land') arena.shed(e.x, e.y + 0.3, 22, 3);
      if (e.type === 'boss-hit') { hush.hit(); struck = true; arena.shed(e.x, e.y + 0.4, 40, 5); arena.shed(e.x, e.y + 0.4, 12, 5, true); }
    },
    reset() { fresh = true; last = -1; shed = 0; struck = false; hush.restart(); arena.reset(); },
  };
}
