/** Scripted people for The Garden of Short Shadows. They see every shadow `late` seconds late, and only what is in the picture of a phone held upright. */
import { addLevels, level, levels, useLevel, type LevelData, type Solid, type Spawn } from '../src/level';
import { DT, create, isGone, step, type State } from '../src/sim';
import { SHADE, moodOf, rootOf } from '../src/sim-shade';

export const rng = (seed: number) => { let r = seed * 7919 + 1; return () => (r = (r * 16807) % 2147483647) / 2147483647; };
/** A lawn with nothing on it but these. */
export function lawn(spawns: Spawn[], solids: Solid[] = [], more: Partial<LevelData> = {}) {
  const l: LevelData = { id: 'toes-lawn', name: '', line: '', world: 2, dashFromStart: true, start: { x: 0, y: 0 }, floor: -30, solids: [{ kind: 'ground', x: -40, y: -9, w: 300, h: 9 }, ...solids], blooms: [], posts: [], motes: [], relics: [], drums: [], thorns: [], dash: null, goal: { x: 250, y: 0 }, spawns, signs: [], waters: [], bubbles: [], winds: [], ...more };
  const at = levels.findIndex(x => x.id === l.id); if (at < 0) addLevels([l]); else levels[at] = l; useLevel(at < 0 ? levels.length - 1 : at); return create();
}
export type Habit = 'runs' | 'jumps' | 'dashes' | 'steps back' | 'treads';
/** What somebody knew of shadow `i` a moment ago. */
interface Seen { roam: number; held: number; x: number }
/** Keeps what was seen, and hands it out `late` seconds later. */
export class Eyes {
  private log: Seen[][] = []; constructor(private late: number) {}
  look(s: State) { this.log.push(s.enemies.map((e, i) => ({ roam: e.roam, held: e.held ?? 0, x: level.spawns[i].kind === 'shade' ? rootOf(level.spawns[i], e) : e.x }))); if (this.log.length > this.late / DT + 1) this.log.shift(); return this.log[0]; }
}
/** So near to its toes one runs on when it crouches, and does not turn back. */
const NEAR = 2;
/** Whether it may still hurt, as far as one can tell. */
export const danger = (sp: Spawn, roam: number) => { const m = moodOf(sp, { roam } as State['enemies'][number]).is; return m === 'crouch' || m === 'spring' || m === 'hold'; };
/** One walk past the shadows of a lawn, in order. */
export function pass(s: State, how: Habit, late: number, stand = 0.5, limit = 60) {
  const eyes = new Eyes(late), last = level.spawns[level.spawns.length - 1], end = last.x + (last.cart?.[0] ?? 0) + last.range + 3; let i = 0, stood = 0, hop = 0, t = 0;
  while (s.x < end && t < limit && !s.falls) {
    const seen = eyes.look(s); while (i < seen.length - 1 && s.x > seen[i].x + 1.2) { i++; stood = 0; }
    const e = seen[i], sp = level.spawns[i], bad = danger(sp, e.roam), before = s.x < e.x - SHADE.toes - NEAR; let x = 1, jump = false, dash = false;
    if (how === 'dashes' && bad && s.x < e.x) dash = !s.prevDash;
    if (how === 'jumps') { if (bad && e.roam > late + 0.2 && s.x < e.x && s.grounded) hop = 0.35; if (hop > 0) { hop -= DT; jump = true; } }
    if ((how === 'steps back' || how === 'treads') && bad && before) x = -1;
    if (how === 'treads' && Math.abs(s.x - e.x) < 0.5 && stood < stand) { x = 0; stood += DT; }
    step(s, { x, jump, dash }); t += DT;
  }
  return { hurt: 3 - s.hp + 3 * s.falls, there: s.x >= end, t };
}
/** One person walking the whole garden. */
export interface Walker { late: number; dash: boolean; /** how long he stands on toes when there is no gate, and when there is */ stand: number; gate: number; seed?: number; /** seconds he waits after waking a flower */ wait?: number; /** he only ever runs on */ blind?: boolean; /** starts at this post, with so much health */ post?: number; gentle?: boolean; low?: boolean; log?: boolean }
export function walk(w: Walker, limit = 240) {
  useLevel(levels.findIndex(l => l.id === 'toes')); const s = create(w.gentle), eyes = new Eyes(w.late), r = rng(w.seed ?? 1); let t = 0, stood = 0, on = -1, more = 0, hop = 0, rest = 0, back = -1, shut = 0, hurts = 0, stuck = 0, far = s.x, awake = 0; const log: string[] = [];
  if (w.post !== undefined) { const p = level.posts[w.post]; Object.assign(s, { x: p.x, y: p.y, post: w.post, hp: w.low ? 1 : 3 }); }
  while (!s.won && t < limit) {
    const seen = eyes.look(s); let x = 1, jump = false, dash = false;
    for (const e of s.events) { if (e.type === 'hurt') { hurts++; log.push(`hurt ${s.x.toFixed(0)}`); back = -1; } if (e.type === 'respawn') { back = -1; stuck = 0; far = s.x; } }
    const n = s.glow.filter(g => g > 0).length; if (n > awake) { awake = n; rest = w.wait ?? 0; }
    if (!w.blind) {
      // The nearest shadow that lies ahead, or that he has gone back for.
      level.spawns.forEach((sp, i) => {
        if (sp.kind !== 'shade' || Math.abs(sp.y - s.y) > 0.6 || s.enemies[i].dark || s.y > 0.5) return; const e = seen[i], d = e.x - s.x; if (Math.abs(d) > (back === i ? 16 : 12)) return;
        const gate = level.solids.findIndex(o => o.kind === 'hatch' && o.held === i), bad = danger(sp, e.roam);
        if (d > SHADE.toes + NEAR && bad && d < sp.range + 1.6) x = -1; else if (d < -SHADE.toes && bad && -d < sp.range + 1.6 && back === i) x = 1;
        else if (back === i && Math.abs(d) > 0.4) x = Math.sign(d);
        if (Math.abs(d) < 0.5 && s.grounded) { if (on !== i || t - stuck > 6) { on = i; stood = 0; } back = -1; if (stood < (gate >= 0 ? w.gate : w.stand) + more) { x = 0; stood += DT; stuck = t; } }
      });
      // A sleeping lamp that he pushes along may lie between him and it.
      const lamp = s.tumbles?.some(q => q.x > s.x && q.x - s.x < 1.2 && Math.abs(q.y - s.y) < 1);
      // A gate that is shut: back to the toes it hangs on, and longer this time.
      level.solids.forEach((o, i) => { if (o.kind === 'hatch' && !isGone(s, i) && o.x - s.x > 0 && o.x - s.x < (lamp ? 1.8 : 0.5) && back < 0) { back = o.held!; more = Math.min(1, more + 0.35); on = -1; shut++; } });
    }
    // Low walls and creatures are jumped, whenever they are near enough.
    const wall = level.solids.some((o, i) => o.kind === 'ground' && !isGone(s, i) && o.x > s.x && o.x - s.x < 1.3 && o.y < s.y + 0.9 && o.y + o.h > s.y + 0.25 && o.y + o.h < s.y + 2.5);
    const foe = level.spawns.some((sp, i) => sp.kind !== 'shade' && s.enemies[i].alive && s.enemies[i].x > s.x && s.enemies[i].x - s.x < 2.2 + r() * 0.5 && Math.abs(s.enemies[i].y - s.y) < 1);
    if (x > 0 && s.grounded && (wall || foe) && hop <= 0) hop = 0.25 + r() * 0.15; if (hop > 0) { hop -= DT; jump = hop > 0; }
    if (w.dash && x > 0 && s.grounded && !foe && back < 0 && r() < 0.004) dash = true;
    if (rest > 0 && s.grounded) { rest -= DT; x = 0; jump = false; }
    step(s, { x, jump, dash }); t += DT; if (w.log && Math.round(t / DT) % 60 === 0) console.log(t.toFixed(1), s.x.toFixed(1), s.y.toFixed(1), x, 'back', back, 'on', on, 'more', more.toFixed(2), 'stood', stood.toFixed(2)); if (s.x > far) far = s.x;
  }
  return { won: s.won, t, hurts, falls: s.falls, shut, far, log };
}
