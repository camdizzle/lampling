/** World 3: has he lost his way? There the sea kills nobody, so the help that comes with dying never comes. Counted are the seconds since anything new happened: a flower, a post, an Old Flame, ground he had not stood on before. Rules only, nothing drawn. */
import { level } from './level';
import type { State } from './sim';

/** After so many seconds the nearest sign speaks again; after so many the gentle flame is mentioned, once a level; so long he may stand on her first landings before he is told where the stair goes on. */
export const LOST = { sign: 45, gentle: 90, shell: 15 };
export const SHELL_SAYS = 'The next stair is on her other side.';
export interface Say { text?: string; gentle?: true }
/** The sign nearest to him that he may already have read. */
export function nearestSign(s: State) {
  let best = -1, d = 1e9; level.signs.forEach((h, i) => { if (h.needsDash && !s.hasDash || (h.side ?? s.side) !== s.side || h.x > s.x + 4) return; const k = Math.abs(h.x - s.x) + Math.abs(h.y - s.y) * 0.5; if (k < d) { d = k; best = i; } }); return best;
}
export function createLost() {
  let t = 0, news = '', told = 0, turned = false, up = 0, shell = 0; const been = new Set<number>();
  return {
    reset() { t = told = up = shell = 0; turned = false; news = ''; been.clear(); },
    tick(s: State, dt: number): Say | null {
      if (s.won) return null; const b = level.boss, inside = !!b && s.x > b.x0 && s.x < b.x1, f = s.noon?.shell;
      // On her shell the way goes on where the picture of a narrow screen does not reach.
      if (f && (f.lit === 1 || f.lit === 2) && !f.t) { if (f.lit !== up) { up = f.lit; shell = 0; turned = false; } const there = up === 1 ? s.x < level.shell!.x0 + 8 && s.y > 5.5 : s.x > level.shell!.x0 + 17 && s.y > 11; if (there) turned = true; else if (!turned && (shell += dt) > LOST.shell) { turned = true; return { text: SHELL_SAYS }; } }
      // The other two encounters give their own advice.
      if (inside && b!.who !== 'fathom') return null;
      const cell = Math.round(s.x / 6) * 1000 + Math.round(s.y / 5), now = `${s.blooms.filter(Boolean).length}/${s.relics.filter(Boolean).length}/${s.post}/${f?.lit ?? 0}`;
      if (now !== news || !been.has(cell)) { news = now; been.add(cell); t = 0; told = 0; return null; }
      t += dt; if (told < 1 && t > LOST.sign) { told = 1; const i = nearestSign(s); return i < 0 ? null : { text: level.signs[i].text }; }
      if (told < 2 && t > LOST.gentle) { told = 2; return { gentle: true }; } return null;
    },
  };
}
