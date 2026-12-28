/**
 * Mother Hush, the great dustmoth. She hovers and shakes down dust, folds her wings to aim, swoops across the arena,
 * then lands worn out. Reach her while she rests: each dash into her, or landing on her, wakes one arena lamp.
 * After three she is not beaten but warmed, and glows gold.
 */
import { level } from './level';
import type { State } from './sim';

export type BossMode = 'sleep' | 'hover' | 'aim' | 'swoop' | 'tired' | 'reel' | 'calm';
export interface Dust { x: number; y: number; vy: number; on: boolean }
export interface BossState { hp: number; mode: BossMode; t: number; x: number; y: number; dir: number; left: number; drop: number; dust: Dust[] }
export const BOSS = { r: 1.35, hover: 2.6, aim: 0.75, swoop: 1.45, tired: 2.8, reel: 1.3, high: 7.5 };

export function newBoss(): BossState {
  const b = level.boss!;
  return { hp: 3, mode: 'sleep', t: 0, x: (b.x0 + b.x1) / 2 + 3, y: b.y + 0.2, dir: -1, left: 0, drop: 0, dust: Array.from({ length: 8 }, () => ({ x: 0, y: 0, vy: 0, on: false })) };
}
export const cloneBoss = (b: BossState): BossState => ({ ...b, dust: b.dust.map(d => ({ ...d })) });

/** Returns what touched the hero, if anything. (x, y) of the boss is the bottom of her body. */
export function stepBoss(s: State, b: BossState, dt: number, emit: (type: 'boss-wake' | 'boss-aim' | 'boss-swoop' | 'boss-land' | 'boss-hit' | 'boss-calm' | 'dust', x: number, y: number) => void, heroH: number): 'hurt' | 'bounce' | null {
  const a = level.boss!, go = (m: BossMode) => { b.mode = m; b.t = 0; }, mid = (a.x0 + a.x1) / 2, half = (a.x1 - a.x0) / 2 - 2;
  b.t += dt; let hit: 'hurt' | 'bounce' | null = null;
  const rage = 3 - b.hp;
  if (b.mode === 'sleep') { if (s.x > a.x0 + 3 && s.y >= a.y - 0.5 && s.x < a.x1) { go('hover'); emit('boss-wake', b.x, b.y); } }
  else if (b.mode === 'hover') {
    // She drifts above the hero, so no corner is safe from her dust.
    const gx = Math.max(a.x0 + 0.5, Math.min(a.x1 - 0.5, s.x + Math.sin(s.t * 1.5) * 2.5));
    b.x += (gx - b.x) * Math.min(1, 3 * dt); b.y += (a.y + BOSS.high + Math.sin(s.t * 3) * 0.4 - b.y) * Math.min(1, 3 * dt);
    b.drop += dt;
    if (b.t > 0.8 && b.drop > 0.75 - rage * 0.12) { b.drop = 0; const d = b.dust.find(o => !o.on); if (d) { Object.assign(d, { x: b.x, y: b.y, vy: 0, on: true }); emit('dust', b.x, b.y); } }
    if (b.t > BOSS.hover) { b.dir = s.x > mid ? 1 : -1; b.left = 1 + rage; go('aim'); emit('boss-aim', b.x, b.y); }
  } else if (b.mode === 'aim') {
    // She gathers at the end of the arena away from the hero.
    b.x += (mid - b.dir * half - b.x) * Math.min(1, 7 * dt); b.y += (a.y + BOSS.high - 0.8 - b.y) * Math.min(1, 7 * dt);
    if (b.t > BOSS.aim) { go('swoop'); emit('boss-swoop', b.x, b.y); }
  } else if (b.mode === 'swoop') {
    const k = Math.min(1, b.t / (BOSS.swoop - rage * 0.12)), q = 2 * k - 1;
    b.x = mid + b.dir * half * q; b.y = a.y + 0.25 + (BOSS.high - 1.05) * q * q;
    if (k >= 1) { b.left--; b.dir = -b.dir; if (b.left > 0) { b.mode = 'aim'; b.t = BOSS.aim * 0.35; emit('boss-aim', b.x, b.y); } else go('tired'); }
  } else if (b.mode === 'tired') {
    const was = b.y; b.x += (mid - Math.sign(b.x - mid) * -half * 0.55 - b.x) * Math.min(1, 2.5 * dt); b.y = Math.max(a.y, b.y - 9 * dt);
    if (was > a.y && b.y === a.y) { b.t = 0; emit('boss-land', b.x, b.y); }
    if (b.y === a.y && b.t > BOSS.tired - rage * 0.3) go('hover');
  } else if (b.mode === 'reel') { b.y += 5.5 * dt; if (b.t > BOSS.reel) go('hover'); }
  else { const g = level.goal; b.x += (g.x + Math.sin(s.t * 0.9) * 3.2 - b.x) * Math.min(1, 1.2 * dt); b.y += (g.y + 5 + Math.sin(s.t * 1.7) * 0.5 - b.y) * Math.min(1, 1.2 * dt); }

  if (b.mode === 'calm' || b.mode === 'sleep' || s.won) return null;
  const dx = Math.abs(s.x - b.x), dy = s.y - b.y, near = dx < BOSS.r + 0.2 && dy < 1.9 && dy > -heroH;
  if (near && b.mode === 'tired' && b.y === a.y) {
    if (s.dashT > 0 || (s.vy < 0 && dy > 0.6)) {
      b.hp--; hit = 'bounce'; for (const d of b.dust) d.on = false;
      if (b.hp > 0) { go('reel'); emit('boss-hit', b.x, b.y + 1); } else { go('calm'); emit('boss-hit', b.x, b.y + 1); emit('boss-calm', b.x, b.y + 1); }
    }
  } else if (near && b.mode === 'swoop' && dx < BOSS.r - 0.1) hit = 'hurt';
  for (const d of b.dust) {
    if (!d.on) continue; d.vy = Math.max(-6.5, d.vy - 9 * dt); d.y += d.vy * dt;
    if (d.y <= a.y) { d.on = false; continue; }
    if (Math.abs(s.x - d.x) < 0.7 && d.y < s.y + heroH + 0.25 && d.y > s.y - 0.1) { d.on = false; if (s.dashT <= 0) hit ??= 'hurt'; }
  }
  return hit;
}
