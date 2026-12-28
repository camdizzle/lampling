/** People who fight Miss Folderol. They know where they stand; her they see `late` seconds late, and only while she is inside the picture. */
import { level, type LevelData } from '../src/level';
import { ARENA, arena } from '../src/levels/folds-arena';
import { DT, clone, create, step, type State } from '../src/sim';

/** Her room with a bare floor before it, and nothing else. */
export const ROOM: LevelData = {
  id: 'folderol-room', name: 'Her room', line: '', world: 2, dashFromStart: true, pool: 8, start: { x: 196, y: ARENA.y }, floor: -8, solids: [{ kind: 'ground', x: 180, y: 0, w: ARENA.door - 180, h: ARENA.y }, ...arena()],
  blooms: [], posts: [{ x: 199, y: ARENA.y }], motes: [], relics: [], drums: [], thorns: [], dash: null, waters: [], bubbles: [], winds: [], boss: { who: 'folderol', x0: ARENA.x0, x1: ARENA.x1, y: ARENA.y, lamps: [] }, goal: { x: ARENA.sill, y: ARENA.y }, spawns: [], signs: [],
};
/** How much of the play plane three windows show in a fight, in units: an upright phone, one lying down, a laptop. */
export const WIDE = { phone: 13.1, lying: 33, laptop: 27.5 };
export interface Person {
  /** how late he sees her */ late: number; /** share of the chances he lets go by, startled or clumsy */ slips?: number; seed?: number; gentle?: boolean; /** how wide his picture is */ wide?: number;
  /** what he does on the rail's round: waits on the heap, or on a shelf, or on the bare floor */ third?: 'heap' | 'shelf' | 'floor'; /** he stands still for the first so many seconds of every round, to look */ look?: number; /** never thinks of the shelves: he stays on the floor and jumps over her */ hops?: boolean; limit?: number; spy?: (s: State) => void; from?: State;
}
export interface Fight { s: State; secs: number; hurts: number; falls: number; missed: number; /** share of all swaying that was not in his picture */ unseen: number; /** seconds until each night came out */ pulls: number[]; /** whether he won */ won: boolean; /** what he pressed, step by step, as in tools/run-*.json */ inputs: number[] }
const late = (p: Person) => p.late;
export function fight(p: Person): Fight {
  const s = p.from ? clone(p.from) : create(p.gentle), a = level.boss!, wide = p.wide ?? WIDE.phone, X = a.x0, seen: State[] = [], out: Fight = { s, secs: 0, hurts: 0, falls: 0, missed: 0, unseen: 0, pulls: [], won: false, inputs: [] };
  let seed = p.seed ?? 7, sway = 0, gone = 0, slip = false, mode = '', begun = 0, jumpFor = 0, spot = 0; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd();
  for (let n = 0; n < (p.limit ?? 120) * 120 && !s.won; n++) {
    seen.push(clone(s)); if (seen.length > Math.max(1, p.late * 120)) seen.shift(); const old = seen[0], v = old.folderol!, f = s.folderol!, at = (x: number, y = 0) => Math.abs(x - s.x) < 0.35 && s.grounded && s.y >= a.y + y - 0.05;
    const centre = 0.6 * (a.x0 + a.x1) / 2 + 0.4 * old.x, shows = Math.abs(v.x - centre) < wide / 2, seesMe = v.mode !== 'sleep';
    if (f.mode === 'sway') { sway += DT; if (Math.abs(f.x - (0.6 * (a.x0 + a.x1) / 2 + 0.4 * s.x)) > wide / 2) gone += DT; }
    if (f.mode !== mode) { mode = f.mode; if (mode === 'sway') slip = rnd() < (p.slips ?? 0); if (mode === 'run') spot = rnd(); }
    if (mode !== 'sleep' && mode !== 'calm') begun += DT;
    let x = 0, jump = false, dash = false; const go = (to: number, near = 0.3) => (Math.abs(to - s.x) < near ? 0 : Math.sign(to - s.x)), dx = v.x - s.x;
    /** On to something above: from beside or under it, straight up. */
    const mount = (to: number, up: number) => { if (at(to, up)) return 0; if (s.y > a.y + up + 0.1 && Math.abs(to - s.x) < 1.2) return go(to); if (Math.abs(to - s.x) < 1.3 && s.grounded) jumpFor = 42; return go(to); };
    const near = s.x < X + 7.5 ? X + 4.6 : X + 10.4;
    if (v.mode === 'calm') x = go(level.goal.x);
    else if (!seesMe) x = 1;
    else if (p.look && v.mode === 'run' && v.t < p.look && s.y > a.y + 1) x = 0;
    else if (v.hp === 1 && v.mode !== 'stare') { // the rail
      const stand = p.third === 'floor' ? 0 : p.third === 'shelf' ? 2.5 : 1.2, home = p.third === 'floor' ? X + 7.5 + (v.x > s.x ? -1 : 1) * 1 : p.third === 'shelf' ? near : X + 7.5;
      if (v.mode === 'sway' && shows && !slip) {
        const side = Math.sign(v.x - s.x) || 1, off = Math.abs(v.x - s.x), up = s.y - (a.y + 3.4); x = off < 1.1 ? -side : side;
        if (s.grounded) { if (p.third === 'floor' ? off < 3 : off < 6) jumpFor = 48; } else if (off < 2.9 && off > 0.3 && up > -0.55 && up < 1.1 && s.face === side) dash = !s.prevDash;
      } else if (stand) x = mount(home, stand); else x = go(home, 0.6);
    } else {
      const coming = v.mode === 'run' && (s.x - v.x) * v.dir > -1.2;
      if (p.hops && (v.mode === 'run' ? coming : v.mode !== 'sway')) { const gap = (s.x - v.x) * v.dir - late(p) * v.v; x = v.mode !== 'run' ? go(X + 7.5, 1) : s.grounded && gap < 3.1 + 0.8 * spot ? (jumpFor = 48, -v.dir) : s.grounded ? 0 : -v.dir; if (slip && v.mode === 'run' && jumpFor === 48) jumpFor = 0; }
      else if (!shows || v.mode === 'stare' || v.mode === 'wake' || coming) x = mount(near, 2.5);
      else { const off = Math.abs(dx); x = v.mode === 'run' && off < 2.6 ? 0 : v.mode === 'sway' && off < 1.6 ? 0 : go(v.x); if (v.mode === 'sway' && off < 3.2 && s.y < a.y + 1.2 && !slip && Math.sign(dx) === s.face) dash = !s.prevDash; else if (v.mode === 'sway' && off < 1.6) x = Math.sign(dx) || 1; }
    }
    if (jumpFor > 0) { jumpFor--; jump = jumpFor < 41 || s.prevJump || s.grounded; if (!jumpFor) jump = false; }
    out.inputs.push(x + 1 + (jump ? 3 : 0) + (dash ? 6 : 0)); step(s, { x, jump, dash }); out.secs = begun;
    for (const e of s.events) { if (e.type === 'hurt') out.hurts++; if (e.type === 'folderol-pull') out.pulls.push(+begun.toFixed(1)); if (e.type === 'respawn') { out.falls++; seen.length = 0; } }
    out.missed = Math.max(out.missed, f.missed); p.spy?.(s); if (f.mode === 'calm') { out.won = true; if (!p.spy) break; }
  }
  out.unseen = gone / Math.max(0.01, sway); return out;
}
