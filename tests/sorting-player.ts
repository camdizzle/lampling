/** Imperfect players for The Old Sorting House. None of them searches: each looks at what is in front of him and decides by a few plain rules, sees creatures late, and misjudges distances a little. */
import { level, type Solid } from '../src/level';
import { DT, HERO, create, isGone, step, toppled, type Input, type State } from '../src/sim';

export interface Style { /** seconds after which he sees what a creature did */ late: number; /** 'taught': through bales only. 'always': through creatures too */ dash: 'never' | 'taught' | 'always'; /** which of three ways he takes */ way: 'low' | 'middle' | 'top' | 'any';
  /** stops for so long whenever something new comes into view */ looks?: number; seed: number; /** a jump at a Stamper aims at it, not over it */ bounces?: boolean }
export interface Report { won: boolean; time: number; hurts: { x: number; y: number; since: number; by: string }[]; falls: number; motes: number; relics: number; at: [number, number]; posts: number[]; ways: Set<string>; state: State }
export function rng(seed: number) { let a = seed * 2654435761 >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const top = (o: Solid) => o.y + o.h;

export function play(style: Style, post = -1, limit = 240): Report {
  const s = create(), R = rng(style.seed), hurts: Report['hurts'] = [], posts: number[] = [], ways = new Set<string>();
  if (post >= 0) Object.assign(s, { x: level.posts[post].x, y: level.posts[post].y, post });
  // Someone put down at a post has the flowers before it awake; nothing else depends on that.
  let dir = 1, hold = 0, wait = 0.3, since = 0, back = 0, stuck = 0, lastX = s.x, falls = 0, wob = 0, rested = 0, swing = 0; const seen = new Set<number>(), late = Math.round(style.late / DT), past: { x: number; y: number; vx: number; down: boolean }[][] = [];
  let choice = '', base = 0; let blind = false; const choose = () => blind && s.x < 90 ? 'low' : style.way === 'any' ? (['low', 'middle', 'top'] as const)[Math.floor(R() * 3)] : style.way;
  let tick = 0; for (; tick < limit / DT && !s.won; tick++) {
    past.push(s.enemies.map(e => ({ x: e.x, y: e.y, vx: e.vx, down: toppled(e) > 0 || !e.alive }))); if (past.length > late + 1) past.shift(); const view = past[0];
    const inp: Input = { x: 0, jump: false, dash: false }, solid = (f: (o: Solid) => boolean) => level.solids.filter((o, i) => Math.abs(o.x + o.w / 2 - s.x) < o.w / 2 + 12 && !isGone(s, i) && f(o));
    if (tick % 60 === 0) wob = (R() - 0.5) * 0.7;
    if (style.looks) level.spawns.forEach((p, i) => { if (!seen.has(i) && Math.abs(p.x - s.x) < 9 && Math.abs(p.y - s.y) < 6 && s.grounded) { seen.add(i); rested = style.looks!; } });
    if (wait > 0) wait -= DT; else if (rested > 0 && s.grounded && !view.some(e => !e.down && Math.abs(e.x - s.x) < 5 && Math.abs(e.y - s.y) < 2)) rested -= DT; else {
      inp.x = dir;
      const hw = HERO.w / 2, front = (far: number, o: Solid) => dir > 0 ? o.x < s.x + hw + far && o.x + o.w > s.x + hw - 0.05 : o.x + o.w > s.x - hw - far && o.x < s.x - hw + 0.05, body = (o: Solid) => top(o) > s.y + 0.22 && o.y < s.y + HERO.h;
      const wall = solid(o => o.kind === 'ground' && front(1.1 + wob * 0.6, o) && body(o)), bale = solid(o => o.kind === 'bramble' && front(0.9 + wob * 0.6, o) && body(o))[0], floor = (x: number, deep: number) => solid(o => o.kind !== 'bramble' || !isGone(s, level.solids.indexOf(o))).some(o => x > o.x && x < o.x + o.w && top(o) <= s.y + 0.1 && top(o) > s.y - deep);
      const leap = (long = true) => { if (s.grounded && hold <= 0) hold = long ? 0.42 : 0.2; };
      // Where three ways part he takes the one he likes; a blind drawer sends him to another.
      const slab = (o: Solid) => o.kind === 'ground' && o.h === 0.4 && o.w > 9.5, ahead1 = level.solids.find(o => slab(o) && dir > 0 && s.x > o.x - 2.1 && s.x < o.x - 0.5 && top(o) - s.y > 2.5 && top(o) - s.y < 3.1), under = level.solids.some(o => slab(o) && s.x > o.x - 0.4 && s.x < o.x + o.w + 0.4);
      if (s.grounded && ahead1) { if (!choice) { choice = choose(); base = s.y; ways.add(`${choice} ${s.x < 90 ? 1 : 2}`); } if (choice !== 'low' && Math.abs(s.y - base) < 0.1) leap(); }
      // Going up twice, he lands on the balcony between and does not run on into the drawer.
      if (choice === 'top') { const roof = level.solids.find(o => slab(o) && s.x > o.x - 3.6 && s.x < o.x + 0.3 && top(o) - s.y > 0.02 && top(o) - s.y < 3.2 && top(o) - base > 4); if (roof) { const to = roof.x - 1.3 - s.x; inp.x = s.y > top(roof) - 0.3 && !s.grounded ? 1 : Math.abs(to) < 0.25 ? 0 : Math.sign(to); if (s.grounded && Math.abs(to) < 0.5) leap(); else if (s.grounded && hold <= 0) hold = 0; } }
      if (s.grounded && !under && !level.solids.some(o => slab(o) && Math.abs(s.x - o.x) < 2.6)) choice = '';
      const step1 = wall.filter(o => top(o) - s.y < 3.2 && !solid(q => q.kind === 'ground' && q !== o && q.y > s.y + 0.9 && q.y < top(o) + 1.05 && q.x < o.x + 0.5 && q.x + q.w > o.x - 0.2).length)[0];
      const hatch = wall.length > 0 && !step1 && solid(o => o.kind === 'leaf' && s.x > o.x - 0.2 && s.x < o.x + o.w + 0.2 && top(o) - s.y > 1 && top(o) - s.y < 3.2).length > 0;
      if (step1 || hatch) leap(); else if (wall.some(o => front(0.06, o)) && s.grounded) { if (!swing) swing = 0.15 + style.late; else if ((swing -= DT) <= DT) { dir = -dir; swing = 0; back = 0; } }
      if (bale && style.dash !== 'never' && s.canDash && s.dashCool <= 0 && !s.prevDash) { if (top(bale) - s.y < 1.8 && !solid(q => q.kind === 'ground' && q.y > s.y + 1 && q.y < s.y + 3.4 && q.x < bale.x + 1 && q.x + q.w > bale.x).length && R() < 0.5) leap(); else inp.dash = true; }
      else if (bale && style.dash === 'never' && top(bale) - s.y < 1.8) leap();
      // A gap is jumped if something lies beyond it; an edge with a floor below is walked off.
      const edge = s.x + dir * (0.45 + wob * 0.3); if (s.grounded && !floor(edge, 9) && [1.5, 2.5, 3.5, 4.5, 5.5].some(d => solid(o => o.kind === 'ground').some(o => edge + dir * d > o.x && edge + dir * d < o.x + o.w && Math.abs(top(o) - s.y) < 3))) leap();
      view.forEach((e, i) => {
        if (e.down) return; const ahead = (e.x - s.x) * dir, dy = e.y - s.y; if (ahead < 0.2 || ahead > (style.dash === 'always' ? 3 : 2.7) + wob || dy < -1.4 || dy > 1.6 || level.spawns[i].kind === 'moth' && dy > 1.1) return;
        if (solid(o => (o.kind === 'bramble' || o.kind === 'ground') && o.x + o.w / 2 > Math.min(s.x, e.x) && o.x + o.w / 2 < Math.max(s.x, e.x) && body(o)).length) return;
        if (style.dash === 'always' && s.canDash && s.dashCool <= 0 && ahead < 2.8) inp.dash = true; else if (style.dash === 'always' && s.dashT > 0) return;
        else { leap(level.spawns[i].kind === 'stamper' ? !style.bounces : R() < 0.7); }
      });
      // Coming down on a creature, he steers for it.
      if (!s.grounded && s.vy < 0 && (style.bounces || R() < 0.02)) { const e = view.find(e => !e.down && Math.abs(e.x - s.x) < 1.6 && s.y - e.y > 0.5 && s.y - e.y < 3); if (e) inp.x = Math.abs(e.x - s.x) < 0.2 ? 0 : Math.sign(e.x - s.x); }
      if (dir < 0 && s.grounded && s.x < 176 && !under && (back += DT) > 0.1 + style.late) { dir = 1; back = 0; blind = true; choice = 'low'; }
      if (hold > 0) { hold -= DT; inp.jump = true; }
      if (Math.abs(s.x - lastX) > 0.5) { lastX = s.x; stuck = 0; } else if ((stuck += DT) > 3) { stuck = 0; dir = R() < 0.6 ? 1 : -1; if (choice) choice = choose(); leap(); }
    }
    const p = s.post, x0 = s.x, y0 = s.y; step(s, inp); since += DT;
    for (const e of s.events) { if (e.type === 'hurt' || e.type === 'fall') { hurts.push({ x: x0, y: y0, since, by: e.type }); if (e.type === 'fall') falls++; wait = 0.3 + style.late; hold = 0; } if (e.type === 'respawn') { since = 0; dir = 1; back = 0; choice = ''; } }
    if (s.post !== p) { since = 0; posts.push(s.t); }
  }
  return { won: s.won, time: s.playTime, hurts, falls: s.falls + falls, motes: s.motes.filter(Boolean).length, relics: s.relics.filter(Boolean).length, at: [s.x, s.y], posts, ways, state: s };
}
