/** Everything drawn over the canvas (title, play display, dialogs) plus keyboard, touch and gamepad input. */
import './ui.css';
import { level, worldOf } from './level';
import { createBoardWords, type Bell } from './board/words';
import { canStore } from './save';
import { TUNE, VIGIL } from './sim';
import type { UI, UIHandlers } from './contracts';
import { ITEMS, isShade } from './kit';
import { guarded as guardedRoom } from './levels/house-chest';
import { KIT } from './sim-kit';
import { ITEM_ART } from './item-art';
import { CARD_ART, CARD_BACK, PICTURE_ART } from './card-art';
import { FACES, TABLE, type Face } from './cards';
import type { Dir } from './board/web';
import type { GameEvent, State } from './sim';
import { endWords, greeting } from './world-words';
import { version } from '../package.json';

/** 'busy' is the covered moment between two places: nothing is listened to. 'scene' is the closing scene: only skipping is. */
type Mode = 'title' | 'map' | 'bag' | 'play' | 'paused' | 'scene' | 'end' | 'busy';
type Device = 'key' | 'touch' | 'pad';
type Quality = 0 | 1 | 2 | 'auto';

/* ---------- drawings ---------- */
const svg = (box: string, body: string, cls = '') => `<svg class="${cls}" viewBox="${box}" aria-hidden="true" focusable="false">${body}</svg>`;
const LANTERN = svg('0 0 32 40', `
  <path class="line" d="M11 7.5C11 1.5 21 1.5 21 7.5"/>
  <path class="paper" d="M9.5 9.5h13c5.6 5.5 5.6 16 0 22h-13c-5.6-6-5.6-16.5 0-22Z"/>
  <path class="rib" d="M6.2 16.5q9.8 2.6 19.6 0M6.2 25q9.8 2.6 19.6 0"/>
  <path class="flame" d="M16 13.5c4 4.2 5 6.7 5 9.2a5 5 0 0 1-10 0c0-2.5 2-4.5 5-9.2Z"/>
  <path class="cap" d="M8.5 7.3h15v3.4h-15zM9.5 30.3h13v3.6h-13z"/>`, 'lantern');
const FLOWER = svg('0 0 32 32', `
  <path class="stem" d="M16 31V20"/><path class="leaf" d="M16 30c-1-4.5-4.5-6.5-9-6 .8 4.2 4 6.5 9 6Zm0 0c1-4.5 4.5-6.5 9-6-.8 4.2-4 6.5-9 6Z"/>
  <path class="petal" d="M16 22.5C7 22.5 4 15 5.5 5.5c3.5.8 5.5 2.5 6.8 5C13 7.5 14 5 16 2.5c2 2.5 3 5 3.7 8 1.3-2.5 3.3-4.2 6.8-5C28 15 25 22.5 16 22.5Z"/>
  <circle class="heart" cx="16" cy="15.5" r="3.6"/>`, 'flower');
const MOTE = svg('0 0 32 32', `<path class="spark" d="M16 4.5c1.5 6.6 4.6 9.9 11 11.5-6.4 1.6-9.5 4.9-11 11.5C14.5 20.9 11.4 17.6 5 16c6.4-1.6 9.5-4.9 11-11.5Z"/><circle class="heart" cx="16" cy="16" r="3"/>`, 'mote');
/** A wick: what he has left to burn. */
const WICK = svg('0 0 32 32', `<path class="stem" d="M12.500 29.500c5-3.500-1.500-7 3.500-11.500"/><path class="flame" d="M16.500 2.500c5 5.500 6.500 8.500 6.500 12a6.500 6.500 0 0 1-13 0c0-3.500 2.500-6.500 6.500-12Z"/><path class="heart" d="M16.500 10c2 2.300 2.700 3.600 2.700 5.100a2.700 2.700 0 0 1-5.400 0c0-1.500.9-2.800 2.700-5.100Z"/>`, 'wick');
const HOURGLASS = svg('0 0 28 32', `<path class="glass" d="M7 4.500h14c0 6-3 8.500-5 11.500 2 3 5 5.500 5 11.500H7c0-6 3-8.500 5-11.500-2-3-5-5.500-5-11.500Z"/><path class="sand" d="M9.500 26.500c.5-3 2.500-4 4.500-5.500 2 1.500 4 2.500 4.500 5.500Z"/><path class="line" d="M5 4.500h18M5 27.500h18"/>`, 'hourglass');
const FEATHER = '<i></i>'.repeat(6);
const RELIC = svg('0 0 26 34', `<path class="outer" d="M14.5 3C15 9 23 12.5 23 21a10 10 0 0 1-20 0c0-5 3.2-7 4.2-11.5 2 .9 3 2.2 3.3 4C13 11 14.6 7.5 14.5 3Z"/><path class="inner" d="M13.2 17c.6 2.3 3.8 3.3 3.8 6.4a4 4 0 0 1-8 0c0-2.7 2.9-3.6 4.2-6.4Z"/>`, 'relic');
const BUBBLE = svg('0 0 20 20', `<circle class="film" cx="10" cy="10" r="7.6"/><path class="shine" d="M6.3 9.3c.3-1.8 1.4-2.8 3-3.1"/>`, 'bubble');
/** A sun over its own horizon, and the star that comes out once it has set. The inner drawing is a window that ends at the horizon. */
const RAYS = Array.from({ length: 9 }, (_, i) => `<path class="ray" transform="rotate(${i * 40} 20 14)" d="M20 1.6q2.7 3 0 5.6-2.7-2.6 0-5.6Z"/>`).join('');
const SUN = svg('0 0 40 32', `<svg class="sky" width="40" height="26" viewBox="0 0 40 26"><path class="star" d="M20 7.5c.8 3.6 2.4 5.2 6 6-3.6.8-5.2 2.4-6 6-.8-3.6-2.4-5.2-6-6 3.6-.8 5.2-2.4 6-6Z"/><g class="disc">${RAYS}<circle cx="20" cy="14" r="5.6"/></g></svg><path class="land" d="M4 26.5q16-3 32 0"/>`, 'sun');
const SOUND = svg('0 0 32 32', `<path class="solid" d="M5 12.5h5l7-6.2v19.4l-7-6.2H5z"/><path class="line on" d="M21.5 11.5c2.3 2.6 2.3 6.4 0 9M25 8c4.2 4.5 4.2 11.5 0 16"/><path class="line off" d="m22 12.5 7 7m0-7-7 7"/>`);
const PAUSE = svg('0 0 32 32', `<path class="solid" d="M8.5 6.5q2.5-1 5 0v19q-2.5 1-5 0zM18.5 6.5q2.5-1 5 0v19q-2.5 1-5 0z"/>`);
const ARROW = svg('0 0 48 48', `<path class="solid" d="M11 24 30 9.5q3.5 14.5 0 29Z"/>`);
const JUMP = svg('0 0 48 48', `<path class="solid" d="M24 8 39 25q-4.5 1.5-9 1.2V38q-6 2-12 0V26.2q-4.5.3-9-1.2Z"/>`);
const ACT = svg('0 0 48 48', `<path class="solid" d="M24 5c1.800 11.500 6 16.700 18 19-12 2.300-16.200 7.500-18 19-1.800-11.500-6-16.700-18-19 12-2.300 16.200-7.500 18-19Z"/>`);
const DASH = svg('0 0 48 48', `<path class="solid" d="M42 24c-6 8.5-13 12-21 10 1.6-1.6 2.3-2.8 2.5-4.3-6 2-12 1.3-18-1.7 5-.7 8.3-2 10.5-4-2.2-2-5.5-3.3-10.5-4 6-3 12-3.7 18-1.7-.2-1.5-.9-2.7-2.5-4.3 8-2 15 1.5 21 10Z"/>`);

/* letter, tilt (deg), drop (em), where its thread meets it (em from the left, em above the baseline) */
const WORD: [string, number, number, number, number][] = [
  ['L', -4, 0.02, 0.3, 0.72], ['a', 3, 0.07, 0.3, 0.5], ['m', -2, 0.01, 0.44, 0.5], ['p', 3, 0.05, 0.3, 0.5],
  ['l', -3, 0, 0.17, 0.76], ['i', 4, 0.06, 0.17, 0.74], ['n', -3, 0.02, 0.3, 0.5], ['g', 4, 0.05, 0.3, 0.5],
];
const letters = (thread: boolean) => WORD.map(([c, r, d, tx, ty], i) =>
  `<span style="--r:${r}deg;--d:${d}em;--i:${i};--tx:${tx}em;--ty:${ty}em">${thread ? '<i></i>' : ''}${c}</span>`).join('');

const statRow = (id: string, icon: string, label: string) => `<div class="stat ${id}"><dt>${icon}${label}</dt><dd data-stat="${id}"></dd></div>`;

const HTML = `
<div class="lp-stage" tabindex="-1" aria-label="Lampling game"></div>
<i class="lp-glow" aria-hidden="true"></i>

<section class="lp-title" aria-label="Title">
  <h1 aria-label="Lampling"><span class="word back" aria-hidden="true">${letters(true)}</span><span class="word front" aria-hidden="true">${letters(false)}</span></h1>
  <div class="lp-begin">
    <p class="lp-line">The Great Lamps are out, and the dusk has moved in. Wake the land.</p>
    <div class="lp-slot">
      <p class="lp-loading" role="status">${MOTE}<span>Trimming the wick…</span></p>
      <button type="button" class="lp-lit" data-act="play" hidden>Play</button>
    </div>
    <button type="button" class="lp-plain" data-act="erase" hidden></button>
    <ul class="lp-keys for-key" aria-label="Controls">
      <li><kbd aria-label="Left arrow">←</kbd><kbd aria-label="Right arrow">→</kbd> run</li><li><kbd>Space</kbd> jump</li><li><kbd aria-label="Down arrow">↓</kbd> duck</li><li><kbd>Esc</kbd> pause</li>
    </ul>
    <p class="lp-keys for-touch">Left thumb runs, and ducks when you pull it down. Right thumb jumps.</p>
    <p class="lp-keys for-pad">Run with the left stick, pull it down to duck, jump with the bottom button.</p>
  </div>
  <small class="lp-version">v${version}</small>
</section>

<section class="lp-hud" aria-label="Progress">
  <div class="lp-tally">
    <div class="lp-lives"><div class="lp-health" role="img">${LANTERN.repeat(3)}</div><span class="count wicks" role="img" hidden>${WICK}<b></b></span></div>
    <div class="lp-counts">
      <span class="count blooms" role="img">${FLOWER}<b></b></span>
      <span class="count motes" role="img">${MOTE}<b></b></span>
      <span class="count relics" role="img"></span>
    </div>
    <div class="lp-wings" aria-hidden="true">${FEATHER}</div>
    <div class="lp-breath" role="img">${BUBBLE.repeat(Math.ceil(TUNE.breath))}</div>
  </div>
  <div class="lp-tools">
    <span class="count points" role="img" hidden><b></b></span>
    <span class="count clock" role="img" hidden>${HOURGLASS}<b></b></span>
    <button type="button" class="lp-icon" data-act="mute" aria-label="Sound" aria-pressed="true">${SOUND}</button>
    <button type="button" class="lp-icon" data-act="pause" aria-label="Pause">${PAUSE}</button>
  </div>
</section>
<div class="lp-boss" role="img" aria-hidden="true"><b></b><span></span></div>
<div class="lp-place" role="status"><b></b><span></span></div>
<p class="lp-hint" role="status"></p>
<div class="lp-touch" aria-hidden="true">
  <div class="lp-run"><span class="l">${ARROW}</span><span class="r">${ARROW}</span></div>
  <div class="lp-btn dash" hidden>${DASH}</div>
  <div class="lp-btn act" hidden>${ACT}</div>
  <div class="lp-btn jump">${JUMP}</div>
</div>

<section class="lp-scene" aria-label="Closing scene">
  <p class="lp-caption" role="status"></p>
  <button type="button" class="lp-skip" data-act="skip" aria-label="Skip the closing scene" hidden>Skip</button>
</section>

<section class="lp-map" aria-label="World map">
</section>

<dialog class="lp-dialog lp-pause" aria-labelledby="lp-pause-h">
  <div class="sheet">
    <h2 id="lp-pause-h">Paused</h2>
    <div class="acts">
      <button type="button" class="lp-lit" data-act="resume">Resume</button>
      <button type="button" class="lp-plain" data-act="restart">Start over</button>
      <button type="button" class="lp-plain" data-act="leave">Back to map</button>
    </div>
    <div class="opts">
      <button type="button" class="lp-switch" role="switch" data-act="mute" aria-checked="true"><span>Sound</span><em></em></button>
      <button type="button" class="lp-switch" role="switch" data-act="two" aria-checked="false" aria-describedby="lp-two-note" hidden><span>Two players</span><em></em></button>
      <p id="lp-two-note" hidden>You take turns: after each level, and when a wick goes out. Each of you has your own wicks, motes and pocket.</p>
      <div class="lp-gentle">
        <button type="button" class="lp-switch" role="switch" data-act="gentle" aria-checked="false" aria-describedby="lp-gentle-note"><span>Gentle flame</span><em></em></button>
        <p id="lp-gentle-note">A fall costs no flame, no wick goes out, nobody counts the time, you stay safe longer after a hit, and best times are not kept.</p>
        <button type="button" class="lp-plain" data-act="carry" hidden>Carry me to the next post</button>
      </div>
      <fieldset><legend>Picture quality</legend>
        ${(['auto', 0, 1, 2] as Quality[]).map((q, i) => `<label><input type="radio" name="lp-q" value="${q}"${i ? '' : ' checked'}><span>${['Auto', 'Low', 'Medium', 'High'][i]}</span></label>`).join('')}
      </fieldset>
    </div>
  </div>
</dialog>

<dialog class="lp-dialog lp-bag" aria-labelledby="lp-bag-h">
  <div class="sheet">
    <h2 id="lp-bag-h">Pocket</h2>
    <p class="has" role="status"></p>
    <div class="items"></div>
    <div class="acts"><button type="button" class="lp-plain" data-act="shut">Close</button></div>
  </div>
</dialog>

<dialog class="lp-dialog lp-end" aria-labelledby="lp-end-h">
  <div class="sheet">
    <h2 id="lp-end-h" tabindex="-1"></h2>
    <p class="words"></p>
    <div class="pics" hidden><span class="row"></span><p></p></div>
    <dl>
      <div class="stat time"><dt>Your time</dt><dd data-stat="time"></dd></div>
      <div class="stat best"><dt>Best time</dt><dd data-stat="best"></dd></div>
      ${statRow('blooms', FLOWER, 'Flowers woken')}${statRow('motes', MOTE, 'Motes')}${statRow('relics', RELIC, 'Old Flames')}${statRow('falls', LANTERN, 'Times snuffed out')}
      <div class="stat points"><dt>Points</dt><dd data-stat="points"></dd></div>
    </dl>
    <div class="acts">
      <button type="button" class="lp-lit" data-act="onward">Continue to map</button>
      <button type="button" class="lp-plain" data-act="again">Play again</button>
    </div>
  </div>
</dialog>

<div class="lp-cover" popover="manual" aria-hidden="true">${LANTERN}</div>`;

/* ---------- helpers ---------- */
const memory = new Map<string, string>();
const load = (k: string) => { try { return localStorage.getItem('lampling.' + k) ?? memory.get(k) ?? null; } catch { return memory.get(k) ?? null; } };
const save = (k: string, v: string) => { memory.set(k, v); try { localStorage.setItem('lampling.' + k, v); } catch { /* storage is blocked in some frames; the value lasts for this visit */ } };
const clock = (s: number) => { const d = Math.floor(s * 10 + 1e-6), m = Math.floor(d / 600), r = d % 600; return `${m}:${String(Math.floor(r / 10)).padStart(2, '0')}.${r % 10}`; };
const count = (a: boolean[]) => { let n = 0; for (let i = 0; i < a.length; i++) if (a[i]) n++; return n; };

/**
 * One on/off control fed by any number of keys, fingers and buttons. A tap stays on for at least MIN ms once it has
 * been read, so the 120 Hz simulation sees it even when the key was down for less than a frame. A second press that
 * arrives while the control is still on produces a short gap first, so the simulation sees a new edge.
 */
const MIN = 20, GAP = 9;
class Control {
  private held = new Set<string>(); private queued = false; private on = false; private since = -1e9;
  /** When it was last pressed; decides left against right. */
  at = 0;
  press(id: string) { if (this.held.has(id)) return; this.held.add(id); this.queued = true; this.at = performance.now(); }
  release(id: string) { this.held.delete(id); }
  clear() { this.held.clear(); this.queued = false; this.on = false; }
  read(now: number) {
    const age = now - this.since;
    if (this.on) {
      if (age < MIN) return true;
      if (this.queued || !this.held.size) { this.on = false; this.since = now; }
    } else if ((this.queued || this.held.size) && age >= GAP) { this.on = true; this.queued = false; this.since = now; }
    return this.on;
  }
}

/** The level's lines name keys. Say the same thing for whatever the player is holding. */
function forDevice(text: string, d: Device) {
  text = text.replace(/(\w)-(\w)/g, '$1\u2060-\u2060$2'); // never break inside a hyphenated word
  if (d === 'key') return text;
  const touch = d === 'touch';
  return text
    .replace('Run with ← →', touch ? 'Run with the arrows on the left' : 'Run with the left stick')
    .replace('Jump with Space', touch ? 'Jump with the button on the right' : 'Jump with the bottom button')
    .replace(/\b([Pp])ress C\b/g, touch ? '$1ress the star button' : '$1ress the top button')
    .replace(/\bHold Space\b/g, touch ? 'Hold the jump button' : 'Hold the bottom button').replace(/\bHold ↓/g, touch ? 'Pull the left thumb down' : 'Hold the stick down')
    .replace('Press Shift or X', touch ? 'Press the new flame button' : 'Press the left button')
    // Whatever other levels call the keys.
    .replace(/Shift or X|\bShift\b/g, touch ? 'the flame button' : 'the left button').replace(/← →|← or →/g, touch ? 'the arrows' : 'the left stick').replace(/\bSpace\b/g, touch ? 'the jump button' : 'the bottom button');
}

const KEYS: Record<string, 'left' | 'right' | 'jump' | 'dash' | 'duck' | 'act'> = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', KeyZ: 'jump',
  ShiftLeft: 'dash', ShiftRight: 'dash', KeyX: 'dash', KeyJ: 'dash', KeyK: 'dash',
  ArrowDown: 'duck', KeyS: 'duck',
  KeyC: 'act', KeyL: 'act', KeyE: 'act',
};

/** On the board every direction is a road, so Up and W walk there too. */
const STEPS: Record<string, Dir> = { ArrowUp: 'up', KeyW: 'up', ArrowRight: 'right', KeyD: 'right', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left' };

/** Keys known by their letter (M, P, V, H, B) go by what is printed on them; the keys he moves with go by where they lie. */
const letterOf = (e: KeyboardEvent) => KEYS[e.code] || STEPS[e.code] ? '' : /^[a-z]$/i.test(e.key) ? 'Key' + e.key.toUpperCase() : /^[!-~]$/.test(e.key) ? '' : e.code;

export function createUI(h: UIHandlers & Bell): UI {
  const root = document.createElement('div');
  root.className = 'lp'; root.innerHTML = HTML; document.body.append(root);
  const $ = <T extends HTMLElement = HTMLElement>(q: string) => root.querySelector<T>(q)!;
  const all = (q: string) => [...root.querySelectorAll<HTMLElement>(q)];
  const stage = $('.lp-stage'), playBtn = $<HTMLButtonElement>('[data-act=play]'), hintEl = $('.lp-hint');
  const pauseBox = $<HTMLDialogElement>('.lp-pause'), endBox = $<HTMLDialogElement>('.lp-end'), bagBox = $<HTMLDialogElement>('.lp-bag'), restartBtn = $('[data-act=restart]'), leaveBtn = $('[data-act=leave]'), eraseBtn = $('[data-act=erase]');

  let mode: Mode = 'title', device: Device = 'key', isReady = false, muted = false, endAt = 0;
  /** The map shown is a board. The pause dialog was opened over a map, not in a level. */
  let overMap = false;
  const setDevice = (d: Device) => { if (d !== device || !root.dataset.device) { device = d; root.dataset.device = d; } };
  const focusStage = () => { window.focus(); stage.focus({ preventScroll: true }); };
  setDevice(matchMedia('(pointer: coarse)').matches ? 'touch' : 'key');

  /* ---------- controls ---------- */
  const C = { left: new Control(), right: new Control(), jump: new Control(), dash: new Control(), duck: new Control(), act: new Control() };
  let stick = 0;
  const out = { x: 0, jump: false, dash: false, duck: false, act: false };
  const fingers = new Map<number, 'left' | 'right' | 'duck'>(), /** where each finger was put down */ from = new Map<number, number>();
  const letGo = () => {
    C.left.clear(); C.right.clear(); C.jump.clear(); C.dash.clear(); C.duck.clear(); C.act.clear(); stick = 0; fingers.clear(); from.clear();
    all('.lp-touch .down').forEach(e => e.classList.remove('down'));
    padWait = true;
  };

  /* ---------- modes ---------- */
  let padWait = false, stickWait = false, played: State | null = null;
  /** Keys that are down now, and those among them that belong to the place just left: they count again once pressed anew. */
  const down = new Set<string>(), stale = new Set<string>();
  const setMode = (m: Mode) => { mode = m; root.dataset.mode = m; if (m === 'map') for (const a of ['data-guards', 'data-full']) root.removeAttribute(a); letGo(); };
  const closeBoxes = () => { if (bagBox.open) bagBox.close(); if (pauseBox.open) pauseBox.close(); if (endBox.open) endBox.close(); };
  const open = (d: HTMLDialogElement) => { if (!d.open) d.showModal(); d.querySelector('.sheet')!.scrollTop = 0; };

  /** Buttons that throw something away ask first: each press shows the next question, the press after the last one acts. */
  const asking = (b: HTMLElement, label: string, questions: () => string[], act: () => void) => {
    let n = 0, at = 0; b.textContent = label;
    const disarm = () => { n = 0; b.textContent = label; delete b.dataset.armed; };
    b.addEventListener('blur', disarm);
    return { disarm, press() {
      const q = questions();
      if (n && performance.now() - at < 350) return; // a double tap is not an answer
      if (n >= q.length) { disarm(); act(); return; }
      b.textContent = q[n++]; b.dataset.armed = String(n); at = performance.now();
      if (document.activeElement !== b) b.focus({ preventScroll: true }); // Safari does not focus a pressed button
    } };
  };
  const startOver = asking(restartBtn, 'Start over', () => (played?.won || level.house ? [] : ['Lose this run?']), () => restart());
  const goBack = asking(leaveBtn, 'Back to map', () => (played && !played.won && (played.post >= 0 || played.blooms.some(Boolean)) ? ['Lose this run?'] : []), () => leave());
  const erase = asking(eraseBtn, 'Start over from the beginning', () => ['Forget every lamp you lit?', 'Really? They stay forgotten.'], () => {
    gentle = false; showGentle(); h.eraseSave(); offer(false); titleLine.textContent = 'All dark again. Every lamp is yours to wake.'; playBtn.focus({ preventScroll: true });
  });
  const titleLine = $('.lp-line'), firstLine = titleLine.textContent!;
  const offer = (saved: boolean) => { playBtn.textContent = saved ? 'Continue' : 'Play'; eraseBtn.hidden = !saved; root.toggleAttribute('data-saved', saved); titleLine.textContent = saved ? greeting(h.progress()) : firstLine; };

  // The game answers these by calling startLevel, showBoard or cover, and those change the mode.
  const play = () => { if (mode !== 'title' || !isReady) return; focusStage(); h.play(); };
  const leave = () => { if (mode === 'paused' || (mode === 'end' && performance.now() - endAt > 700)) h.toMap(); };
  const pause = () => {
    if (mode !== 'play' && mode !== 'map') return; overMap = mode === 'map'; $('#lp-pause-h').textContent = overMap ? 'Settings' : 'Paused'; $('[data-act=resume]').textContent = overMap ? 'Back to map' : 'Resume'; restartBtn.hidden = leaveBtn.hidden = overMap; twoSwitch.hidden = $('#lp-two-note').hidden = !overMap; setSwitch(twoSwitch, h.kit().two);
    setMode('paused'); startOver.disarm(); goBack.disarm(); showGentle(); open(pauseBox); $('[data-act=resume]').focus({ preventScroll: true }); h.pause(true);
  };
  const resume = () => { if (mode !== 'paused') return; setMode(overMap ? 'map' : 'play'); stickWait = overMap; closeBoxes(); focusStage(); h.pause(false); };
  const restart = () => {
    const was = mode; if (was !== 'paused' && was !== 'end') return;
    clearHints(); setMode('play'); closeBoxes(); focusStage();
    if (was === 'paused') h.pause(false);
    h.restart();
  };
  const again = () => { if (mode === 'end' && performance.now() - endAt > 700) restart(); };

  /* ---------- map ---------- */
  const keeps = canStore();
  const go = (dir: Dir) => { if (mode === 'map' && !h.skipShow()) h.boardMove(dir); };
  const words = createBoardWords({ move: go, enter: () => goIn(), cross: by => { if (mode === 'map' && !h.skipShow()) h.cross(by); }, watch: () => { if (mode === 'map' && !h.skipShow()) h.watchEnding(); }, whole: flip => h.wholeBoard(flip), ring: () => ringBell(), hang: () => { if (mode === 'map' && !h.skipShow()) h.hang(); }, choose: what => { if (mode === 'map' && !h.skipShow()) h.choose(what); }, kit: () => h.kit(), bag: () => openBag() }, { mote: MOTE, relic: RELIC }, keeps); $('.lp-map').append(words.el);
  // After a press on the board's own buttons, Enter means "go in" again.
  words.el.addEventListener('click', e => { if (e.detail) focusStage(); });
  /** The button that dashes in a level rings on a board, where he has a bell. */
  const ringBell = () => { if (mode === 'map' && !h.skipShow()) h.ring(); };
  const hangUp = () => { if (mode === 'map' && !h.skipShow()) words.hang(); };
  const goIn = () => { if (mode === 'map' && !h.skipShow() && words.open) h.mapEnter(); };
  const setSwitch = (b: HTMLElement, on: boolean) => { b.setAttribute('aria-checked', String(on)); b.querySelector('em')!.textContent = on ? 'On' : 'Off'; };
  const soundSwitch = $('.lp-switch[data-act=mute]'), gentleSwitch = $('[data-act=gentle]'), carryBtn = $('[data-act=carry]'), twoSwitch = $('[data-act=two]');
  let gentle = false;
  /** The one house in which he can be hurt. */
  const guarded = () => guardedRoom(level);

  /* ---------- his pocket, on the map ---------- */
  const bagSays = $('.lp-bag .has'), itemsEl = $('.lp-bag .items'), closeBag = $('[data-act=shut]');
  const has = () => { const k = h.kit(); return `${k.two ? `${k.turn ? 'Second' : 'First'} lantern. ` : ''}${k.wicks} ${k.wicks === 1 ? 'wick' : 'wicks'} left, ${k.purse} of ${KIT.motes} motes towards the next.${k.shade ? ` On your head: ${ITEMS[k.shade].name}.` : ''}${k.bright ? ' You will come in shining.' : ''}${k.wind ? ' The Everwind waits for you.' : ''}${k.score ? ` ${k.score.toLocaleString('en')} points.` : ''}`; };
  /** The Lamplighter's Table lies in the same place as the pocket, so that every key, finger and pad finds its way over it. */
  let atTable = false, turning = 0;
  const bagHead = $('#lp-bag-h'), picsOf = (row: readonly string[]) => row.map(c => `<i class="pic">${PICTURE_ART[c as keyof typeof PICTURE_ART]}</i>`).join('') + '<i class="pic none"></i>'.repeat(Math.max(0, 3 - row.length));
  function fillTable(says = 'Turn over two that are alike, and they are yours. After two misses the table is cleared away.') {
    const t = h.table(); atTable = true; bagHead.textContent = 'The Lamplighter\u2019s Table'; bagBox.classList.add('table'); bagSays.textContent = says; bagSays.classList.remove('no');
    itemsEl.replaceChildren(...t.cards.map((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'card'; showCard(b, i, c); b.addEventListener('click', () => turnOver(i)); return b; }));
  }
  const showCard = (b: HTMLElement, i: number, c: Face | '') => { b.innerHTML = c ? CARD_ART[c] : CARD_BACK; b.classList.toggle('up', !!c); b.setAttribute('aria-label', c ? `Card ${i + 1}: ${FACES[c].name}` : `Card ${i + 1}, face down`); };
  function turnOver(i: number) {
    if (mode !== 'bag' || turning) return; const r = h.flip(i); if (!r) return; const cards = [...itemsEl.children] as HTMLElement[]; showCard(cards[i], i, r.face); cards[i].classList.add('now'); if (r.other === undefined) { bagSays.textContent = `${FACES[r.face].name}. Where is the other one?`; return; }
    for (const k of [i, r.other]) cards[k].classList.add(r.pair ? 'won' : 'lost'); bagSays.textContent = r.pair ? `${FACES[r.face].name}, twice: yours!${r.full ? ' But your pocket is full.' : ''}${r.over ? ' And that was the last pair.' : ''}` : r.over ? 'That was the second miss. The table stays as it is until you are back.' : 'Not alike. One more miss, and the table is cleared away.';
    turning = window.setTimeout(() => { turning = 0; if (mode !== 'bag' || !atTable) return; if (r.over) { const on = closeBag; cards.forEach(c => { (c as HTMLButtonElement).disabled = true; }); on.focus({ preventScroll: true }); return; } if (!r.pair) for (const k of [i, r.other!]) showCard(cards[k], k, ''); for (const k of [i, r.other!]) cards[k].classList.remove('won', 'lost', 'now'); }, r.pair ? 420 : 1100);
  }
  function fillBag(says = '') {
    atTable = false; bagHead.textContent = 'Pocket'; bagBox.classList.remove('table');
    const { items } = h.kit(); bagSays.textContent = says || has(); bagSays.classList.toggle('no', !!says); itemsEl.replaceChildren(...items.map(({ what, n }) => {
      const b = document.createElement('button'), t = document.createElement('span'); b.type = 'button'; b.className = 'item'; b.innerHTML = ITEM_ART[what]; t.innerHTML = '<b></b><small></small>'; t.firstElementChild!.textContent = ITEMS[what].name + (n > 1 ? ` \u00d7${n}` : ''); t.lastElementChild!.textContent = ITEMS[what].line; b.append(t);
      b.addEventListener('click', () => { if (mode !== 'bag') return; const why = h.use(what); if (why) { fillBag(why); [...itemsEl.children].map(e => e as HTMLElement).find(e => e.textContent!.startsWith(ITEMS[what].name))?.focus({ preventScroll: true }); } else if (isShade(what) || what === 'bright' || what === 'wind') { fillBag(); closeBag.focus({ preventScroll: true }); } else shutBag(); }); return b;
    }));
    const { cards, tables } = h.kit(); if (cards.length) { const d = document.createElement('div'); d.className = 'pics'; d.innerHTML = `<span class="row">${picsOf(cards)}</span><p></p>`; d.lastElementChild!.textContent = 'Pictures from the last lamps. Three are worth wicks, and three alike most of all.'; itemsEl.append(d); }
    if (tables) { const b = document.createElement('button'), t = document.createElement('span'); b.type = 'button'; b.className = 'item wide'; b.innerHTML = `<span class="thing back">${CARD_BACK}</span>`; t.innerHTML = '<b></b><small></small>'; t.firstElementChild!.textContent = `The Lamplighter\u2019s Table${tables > 1 ? ` \u00d7${tables}` : ''}`; t.lastElementChild!.textContent = `For every ${TABLE.points.toLocaleString('en')} points: eighteen cards, face down.`; b.append(t); b.addEventListener('click', () => { if (mode === 'bag') { fillTable(); (itemsEl.firstElementChild as HTMLElement).focus({ preventScroll: true }); } }); itemsEl.prepend(b); }
    if (!items.length && !cards.length && !tables) itemsEl.textContent = 'Nothing in it yet. Houses, road snuffers and the ends of worlds all have something for it.';
  }
  const cols = () => getComputedStyle(itemsEl).gridTemplateColumns.split(' ').length;
  const openBag = () => { if (mode !== 'map' || h.skipShow()) return; setMode('bag'); fillBag(); open(bagBox); (itemsEl.querySelector('button') ?? closeBag).focus({ preventScroll: true }); };
  const shutBag = () => { if (mode !== 'bag') return; setMode('map'); stickWait = true; if (bagBox.open) bagBox.close(); focusStage(); };
  /** In a bonus house there is nothing to be gentle about. The hero can only be carried while there is a post ahead of him. */
  const showGentle = () => { $('.lp-gentle').hidden = !overMap && !!level.house && !guarded(); setSwitch(gentleSwitch, gentle); carryBtn.hidden = !gentle || overMap || !played || played.won || played.post + 1 >= level.posts.length; };
  const showMute = () => {
    root.toggleAttribute('data-muted', muted);
    $('.lp-icon[data-act=mute]').setAttribute('aria-pressed', String(!muted));
    setSwitch(soundSwitch, !muted);
  };
  const mute = () => { muted = !muted; showMute(); save('muted', muted ? '1' : '0'); h.mute(muted); };
  showMute(); showGentle();

  root.addEventListener('click', e => {
    const b = (e.target as Element).closest<HTMLElement>('[data-act]'); if (!b) return;
    const act = b.dataset.act;
    if (act === 'play') play();
    else if (act === 'erase') { if (mode === 'title') erase.press(); }
    else if (act === 'pause') pause();
    else if (act === 'resume') resume();
    else if (act === 'shut') shutBag();
    else if (act === 'again') again();
    else if (act === 'onward') leave();
    else if (act === 'mute') { mute(); if (mode === 'play' || mode === 'map') focusStage(); }
    else if (act === 'skip') skip();
    else if (mode === 'paused') {
      if (act === 'restart') startOver.press(); else if (act === 'leave') goBack.press();
      else if (act === 'two' && overMap) { h.two(!h.kit().two); setSwitch(twoSwitch, h.kit().two); }
      else if (act === 'gentle') { gentle = !gentle; h.gentle(gentle); showGentle(); }
      else if (act === 'carry' && gentle) { clearHints(); h.carry(); resume(); }
    }
  });
  pauseBox.addEventListener('change', e => {
    const v = (e.target as HTMLInputElement).value; save('quality', v); h.quality(v === 'auto' ? v : (Number(v) as 0 | 1 | 2));
  });
  // The browser may close a dialog itself (Esc, the Android back gesture).
  pauseBox.addEventListener('cancel', e => { e.preventDefault(); resume(); });
  pauseBox.addEventListener('close', () => { if (!pauseBox.open) resume(); });
  bagBox.addEventListener('cancel', e => { e.preventDefault(); shutBag(); }); bagBox.addEventListener('close', () => { if (!bagBox.open) shutBag(); });
  endBox.addEventListener('cancel', e => e.preventDefault());
  endBox.addEventListener('close', () => { if (mode === 'end') open(endBox); });

  /* ---------- keyboard ---------- */
  addEventListener('keydown', e => {
    down.add(e.code); if (!e.repeat) stale.delete(e.code);
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const button = (document.activeElement as HTMLElement | null)?.closest?.('.lp button'), press = e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter';
    // Browsers press a focused button again and again while Enter is held.
    if (button && press && e.repeat) { e.preventDefault(); return; }
    const letter = letterOf(e);
    if (letter === 'KeyM') { if (!e.repeat) mute(); return; }
    if (mode === 'bag') { if (e.code === 'Escape' || letter === 'KeyB') { e.preventDefault(); if (!e.repeat) shutBag(); } else { const d = STEPS[e.code], step = atTable && (d === 'up' || d === 'down') ? cols() : 1, items = [...bagBox.querySelectorAll<HTMLElement>('button')], at = items.indexOf(document.activeElement as HTMLElement); if (d) { e.preventDefault(); items[(at + (d === 'up' || d === 'left' ? -step : step) + items.length) % items.length]?.focus(); } } return; }
    if (e.code === 'Escape' || letter === 'KeyP') {
      // Never let the browser act on Esc: a second one closes a dialog whatever the page says.
      if (e.code === 'Escape' || mode === 'play' || mode === 'map' || mode === 'paused') e.preventDefault();
      if (!e.repeat) { if (mode === 'map' && h.skipShow()) return; if (mode === 'play' || mode === 'map') pause(); else if (mode === 'paused') resume(); else if (mode === 'scene') pressScene(false); }
      return;
    }
    if (mode === 'scene') {
      const k = KEYS[e.code]; if (button && press) return;
      if (press || k === 'jump' || k === 'dash') { e.preventDefault(); if (!e.repeat) { pressScene(true); held = e.code; } }
      return;
    }
    if (mode === 'title' && press && !button) { e.preventDefault(); if (!e.repeat) play(); return; }
    if (mode === 'end' && !button) { if (press) e.preventDefault(); if (press && e.code !== 'Space' && !e.repeat) leave(); return; }
    if (mode === 'map') {
      const d = STEPS[e.code]; if (e.code === 'Tab' || (button && press)) return; if (d || press || e.code === 'KeyZ') { e.preventDefault(); setDevice('key'); } if (e.repeat) return;
      if (d) go(d); else if (press || e.code === 'KeyZ') goIn(); else if (KEYS[e.code] === 'dash') ringBell(); else if (letter === 'KeyV') h.wholeBoard(true); else if (letter === 'KeyH') hangUp(); else if (letter === 'KeyB') openBag(); else h.skipShow();
      return;
    }
    if (mode !== 'play' || (button && press)) return;
    const k = KEYS[e.code]; if (!k) return;
    e.preventDefault(); setDevice('key');
    // A direction still held after a pause carries on; a held jump or dash needs a new press.
    if (!e.repeat || ((k === 'left' || k === 'right') && !stale.has(e.code))) C[k].press(e.code);
  });
  addEventListener('keyup', e => {
    down.delete(e.code); stale.delete(e.code); if (held === e.code) held = '';
    const k = KEYS[e.code]; if (k) C[k].release(e.code);
    // macOS sends no keyup for keys let go while Command is down.
    if (e.key === 'Meta') { letGo(); down.clear(); }
  });
  addEventListener('blur', () => { letGo(); down.clear(); held = ''; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { letGo(); if (mode === 'play') pause(); } });

  /* ---------- pointer and touch ---------- */
  addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') setDevice('touch');
    if (!(e.target as Element).closest?.('.lp button, .lp dialog')) { focusStage(); pressScene(false); } else window.focus();
  }, true);
  for (const t of ['contextmenu', 'gesturestart', 'selectstart', 'dragstart']) root.addEventListener(t, e => e.preventDefault());
  root.addEventListener('touchmove', e => { if (!(e.target as Element).closest('dialog')) e.preventDefault(); }, { passive: false });

  // On the board a swipe is a direction. The canvas below only hears of real taps that began on the map.
  const taps = new Map<number, { x: number; y: number }>(); let swiped = -1e9;
  addEventListener('pointerdown', e => { if (mode === 'map') taps.set(e.pointerId, { x: e.clientX, y: e.clientY }); }, true);
  addEventListener('pointercancel', e => { taps.delete(e.pointerId); }, true);
  addEventListener('pointerup', e => {
    const a = taps.get(e.pointerId); taps.delete(e.pointerId); if (mode !== 'map') return;
    const dx = a ? e.clientX - a.x : 0, dy = a ? e.clientY - a.y : 0;
    if (a && Math.hypot(dx, dy) < 24) return;
    e.stopPropagation();
    if (Math.max(Math.abs(dx), Math.abs(dy)) >= 40) { swiped = performance.now(); go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'); }
  }, true);
  addEventListener('click', e => { if (performance.now() - swiped < 60) { e.stopPropagation(); e.preventDefault(); } }, true);

  const run = $('.lp-run'), sides = { left: $('.lp-run .l'), right: $('.lp-run .r') };
  const steer = (e: PointerEvent) => {
    const a = sides.left.getBoundingClientRect(), b = sides.right.getBoundingClientRect();
    const mid = (a.right + b.left) / 2, was = fingers.get(e.pointerId), d = e.clientX - mid;
    // A thumb pulled down makes him small, until it comes up again.
    const deep = e.clientY - (from.get(e.pointerId) ?? e.clientY), now = deep > (was === 'duck' ? 18 : 32) ? 'duck' : was && was !== 'duck' && Math.abs(d) < 5 ? was : d < 0 ? 'left' : 'right';
    if (now === was) return;
    if (was) C[was].release('p' + e.pointerId);
    fingers.set(e.pointerId, now); C[now].press('p' + e.pointerId); lightSides();
  };
  const lightSides = () => { const v = [...fingers.values()]; sides.left.classList.toggle('down', v.includes('left')); sides.right.classList.toggle('down', v.includes('right')); };
  const grab = (el: HTMLElement, e: PointerEvent) => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* the finger has already gone */ } };
  run.addEventListener('pointerdown', e => { if (mode !== 'play') return; grab(run, e); from.set(e.pointerId, e.clientY); steer(e); });
  // A thumb that stayed down through a restart or a menu steers again as soon as it moves.
  run.addEventListener('pointermove', e => { if (mode !== 'play' || !(fingers.has(e.pointerId) || run.hasPointerCapture(e.pointerId))) return; if (!from.has(e.pointerId)) from.set(e.pointerId, e.clientY); steer(e); });
  const lift = (e: PointerEvent) => { const w = fingers.get(e.pointerId); if (w) { C[w].release('p' + e.pointerId); fingers.delete(e.pointerId); from.delete(e.pointerId); lightSides(); } };
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) run.addEventListener(t, lift);
  // Otherwise Safari takes a thumb near the edge of the screen for "back", and two quick taps for a zoom.
  $('.lp-touch').addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  const dashBtn = $('.lp-btn.dash'), jumpBtn = $('.lp-btn.jump');
  const over = (el: HTMLElement, e: PointerEvent) => { const b = el.getBoundingClientRect(); return b.width > 0 && Math.hypot(e.clientX - (b.left + b.right) / 2, e.clientY - (b.top + b.bottom) / 2) < b.width / 2; };
  for (const [el, k, other, k2] of [[jumpBtn, 'jump', dashBtn, 'dash'], [dashBtn, 'dash', jumpBtn, 'jump']] as const) {
    el.addEventListener('pointerdown', e => { if (mode !== 'play') return; grab(el, e); C[k].press('p' + e.pointerId); el.classList.add('down'); });
    // One thumb does both: sliding on to the other button presses that one too, and the first stays held.
    const slid = new Set<number>(), off = (e: PointerEvent) => { if (slid.delete(e.pointerId)) { C[k2].release('s' + e.pointerId); other.classList.remove('down'); } };
    el.addEventListener('pointermove', e => { if (mode !== 'play' || !el.hasPointerCapture(e.pointerId)) return; if (!over(other, e)) off(e); else if (!slid.has(e.pointerId)) { slid.add(e.pointerId); C[k2].press('s' + e.pointerId); other.classList.add('down'); } });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) el.addEventListener(t, e => { off(e); C[k].release('p' + e.pointerId); el.classList.remove('down'); });
  }

  const actBtn = $('.lp-btn.act'); actBtn.addEventListener('pointerdown', e => { if (mode !== 'play') return; grab(actBtn, e); C.act.press('p' + e.pointerId); actBtn.classList.add('down'); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) actBtn.addEventListener(t, e => { C.act.release('p' + e.pointerId); actBtn.classList.remove('down'); });

  /* ---------- gamepad ---------- */
  const padWas: boolean[] = [];
  const pads = () => { try { return navigator.getGamepads?.() ?? []; } catch { return []; } };
  const padDown = (g: Gamepad, i: number) => !!g.buttons[i]?.pressed;
  let /** which pad is in use, -1: none */ padAt = -1, /** the way the stick points on the board; it must come back to the middle first */ stickDir: Dir | '' = '', padDir: Dir | '' = '';
  /** Pads with a button down, so that only a new press takes over. */
  const padsOn = new Set<number>();
  /** Forget everything the pad was holding. */
  function dropPad() {
    padAt = -1; stick = 0; padWas.length = 0; stickDir = padDir = ''; if (held === 'pad') held = '';
    for (const k of ['left', 'right', 'jump', 'dash', 'duck', 'act'] as const) for (const i of [0, 1, 2, 5, 7, 10, 12, 14, 15]) C[k].release('g' + i);
  }
  function pollPad() {
    let g: Gamepad | null = null, first: Gamepad | null = null, pressed: Gamepad | null = null;
    // Stay with the pad in use. Another one takes over when a button on it is pressed: some systems list devices that are no pads.
    for (const p of pads()) {
      if (!p?.connected) continue;
      const on = p.buttons.some(b => b.pressed);
      if (p.index === padAt) g = p; else if (on && !padsOn.has(p.index)) pressed = p;
      if (on) padsOn.add(p.index); else padsOn.delete(p.index);
      if (!first || (p.mapping === 'standard' && first.mapping !== 'standard')) first = p;
    }
    // Unplugged, or its battery ran out.
    if (padAt >= 0 && !g) { dropPad(); if (mode === 'play' && device === 'pad') pause(); }
    if (g && pressed) dropPad();
    g = pressed ?? g ?? first; if (!g) return;
    padAt = g.index;
    const ax = g.axes[0] ?? 0, ay = g.axes[1] ?? 0, mag = Math.abs(ax);
    const up = padDown(g, 12) || ay < -0.6, dn = padDown(g, 13) || ay > 0.6, lt = padDown(g, 14) || ax < -0.6, rt = padDown(g, 15) || ax > 0.6;
    const now = [padDown(g, 0), padDown(g, 1), padDown(g, 2), up || lt, dn || rt, padDown(g, 5), padDown(g, 4), padDown(g, 7), padDown(g, 8), padDown(g, 9), padDown(g, 3), false, padDown(g, 13) || (ay > 0.6 && mag < 0.4), false, padDown(g, 14), padDown(g, 15)];
    let any = mag > 0.3; for (let i = 0; i < now.length; i++) if (now[i]) any = true;
    if (any) setDevice('pad');
    if (mag < 0.25 && !now[14] && !now[15] && Math.abs(ay) < 0.25) stickWait = false; if (mode !== 'map') { stickDir = ''; padDir = padDown(g, 12) ? 'up' : padDown(g, 13) ? 'down' : padDown(g, 14) ? 'left' : padDown(g, 15) ? 'right' : ''; }
    const hit = (i: number) => now[i] && !padWas[i];
    if (mode === 'play') {
      // After a menu the button that closed it must be let go before it counts as a jump.
      if (padWait && !(now[0] || now[1] || now[2] || now[5] || now[7] || now[10])) padWait = false;
      stick = mag < 0.25 || stickWait ? 0 : Math.sign(ax) * Math.min(1, (mag - 0.25) / 0.6);
      const feed = (k: keyof typeof C, i: number, ok: boolean) => { if (now[i] && ok) C[k].press('g' + i); else if (!now[i]) C[k].release('g' + i); };
      feed('left', 14, !stickWait); feed('right', 15, !stickWait); feed('jump', 0, !padWait);
      feed('dash', 1, !padWait); feed('dash', 2, !padWait); feed('dash', 5, !padWait); feed('dash', 7, !padWait); feed('duck', 12, !stickWait); feed('act', 10, !padWait);
      if (hit(9)) pause();
    } else if (mode === 'title') {
      if (hit(3) || hit(4)) { if (eraseBtn.hidden || document.activeElement === eraseBtn) playBtn.focus(); else eraseBtn.focus(); }
      else if (hit(0) && document.activeElement === eraseBtn) erase.press();
      else if (hit(0) || hit(9)) play();
    } else if (mode === 'map') {
      const far = Math.max(mag, Math.abs(ay)), points: Dir | '' = far < 0.35 ? '' : far > 0.6 ? (mag > Math.abs(ay) ? (ax > 0 ? 'right' : 'left') : ay > 0 ? 'down' : 'up') : stickDir, cross: Dir | '' = padDown(g, 12) ? 'up' : padDown(g, 13) ? 'down' : padDown(g, 14) ? 'left' : padDown(g, 15) ? 'right' : '';
      if (points && !stickDir && !stickWait) go(points); else if (cross && cross !== padDir) go(cross); else if (hit(9)) pause(); else if (hit(0)) goIn(); else if (hit(1) || hit(2)) ringBell(); else if (hit(5) || hit(7)) h.ring(); else if (hit(6)) hangUp(); else if (hit(8)) h.wholeBoard(true); else if (hit(10)) openBag(); stickDir = points; padDir = cross;
    }
    else if (mode === 'scene') {
      if (hit(0) || hit(1) || hit(2)) { pressScene(true); held = 'pad'; } else if (hit(9)) pressScene(false);
      if (held === 'pad' && !(now[0] || now[1] || now[2])) held = '';
    }
    else if (mode !== 'busy') {
      const box = mode === 'paused' ? pauseBox : mode === 'bag' ? bagBox : endBox, items = [...box.querySelectorAll<HTMLElement>('button, input')].filter(e => !e.closest('[hidden]'));
      const at = items.indexOf(document.activeElement as HTMLElement), dir = hit(4) ? 1 : hit(3) ? -1 : 0;
      if (dir) items[at < 0 ? 0 : (at + dir + items.length) % items.length].focus();
      else if (hit(0)) { if (at >= 0) items[at].click(); else if (mode === 'end') leave(); }
      else if (mode === 'bag' && (hit(1) || hit(9) || hit(10))) shutBag();
      else if (hit(1) || hit(9)) resume();
    }
    for (let i = 0; i < now.length; i++) padWas[i] = now[i];
  }

  /* ---------- hints ---------- */
  const queue: { text: string; brief: boolean }[] = []; let current = '', brief = false, shown = 0, gap = 0;
  const HOLD = 5000, HOLD_BUSY = 2800, HOLD_BRIEF = 1200;
  function clearHints() { queue.length = 0; current = ''; shown = gap = 0; hintEl.classList.remove('on'); }
  function tickHints(ms: number) {
    if (mode !== 'play') return;
    if (current) {
      shown += ms;
      if (shown >= (!queue.length ? HOLD : brief ? HOLD_BRIEF : HOLD_BUSY)) { current = ''; gap = 350; hintEl.classList.remove('on'); }
    } else if (gap > 0) gap -= ms;
    else if (queue.length && !(level.house && placeFor > 0)) { ({ text: current, brief } = queue.shift()!); shown = 0; hintEl.textContent = forDevice(current, device); hintEl.classList.add('on'); }
  }

  /* ---------- the name of a place, on arriving ---------- */
  const placeEl = $('.lp-place'); let placeFor = 0;
  function tickPlace(ms: number) { if (placeFor > 0 && mode === 'play' && !shade && (placeFor -= ms) <= 0) placeEl.classList.remove('on'); }

  /* ---------- the closing scene: one large quiet line at a time ---------- */
  const captionEl = $('.lp-caption'), skipBtn = $('[data-act=skip]'), SKIP_AFTER = 3000, FADE = 600;
  let said = '', sceneFor = 0, skipping = false, sayTimer = 0, offered = 0, held = '', heldFor = 0;
  /** The first press only brings up the Skip button; the next one, or holding on, leaves the scene. A press that is meant as "pause" never does. */
  const pressScene = (leaves: boolean) => { if (mode !== 'scene' || sceneFor < SKIP_AFTER) return; if (!skipBtn.hidden && leaves) skip(); skipBtn.hidden = false; offered = heldFor = 0; };
  /** The game hears a skip as a jump. It stays pressed until the scene ends, in case the game's own clock runs a little behind. */
  const skip = () => { if (mode === 'scene' && sceneFor >= SKIP_AFTER) skipping = true; };
  function say(text: string) {
    if (text === said) return; said = text; clearTimeout(sayTimer);
    const put = () => { captionEl.textContent = text; if (text) { void captionEl.offsetWidth; captionEl.classList.add('on'); } };
    if (!captionEl.textContent) { put(); return; }
    captionEl.classList.remove('on'); sayTimer = window.setTimeout(put, FADE);
  }
  function hush() { clearTimeout(sayTimer); said = captionEl.textContent = ''; captionEl.classList.remove('on'); skipBtn.hidden = true; sceneFor = 0; skipping = false; held = ''; }
  function tickScene(ms: number) {
    if (mode !== 'scene') return; sceneFor += ms;
    if (held && !skipBtn.hidden && (heldFor += ms) >= 600) skip();
    if (!skipBtn.hidden && (offered += ms) >= 5000 && document.activeElement !== skipBtn) skipBtn.hidden = true;
  }

  /* ---------- cover: a paper shade drawn down over the scene, then rolled back up ---------- */
  const WIPE = 350, coverEl = $('.lp-cover');
  let shade: '' | 'closing' | 'shut' | 'opening' = '', turn = 0, shut: Promise<void> = Promise.resolve(), finish = () => {};
  function cover() {
    if (mode !== 'busy') { mode = 'busy'; letGo(); stickWait = true; stale.clear(); down.forEach(k => stale.add(k)); }
    if (shade === 'closing' || shade === 'shut') return shut;
    const me = ++turn; shade = 'closing';
    // In the top layer, so that it also covers an open dialog.
    try { if (!coverEl.matches(':popover-open')) coverEl.showPopover(); } catch { closeBoxes(); }
    coverEl.classList.remove('still', 'away'); void coverEl.offsetHeight; coverEl.classList.add('on');
    shut = new Promise(done => {
      finish = () => { if (me !== turn || shade !== 'closing') return; shade = 'shut'; coverEl.classList.add('still'); done(); };
    });
    // Timers, not transition events: those never come in a hidden tab.
    if (document.hidden) finish(); else { requestAnimationFrame(() => setTimeout(finish, WIPE)); setTimeout(finish, WIPE + 300); }
    return shut;
  }
  function uncover() {
    if (mode === 'busy') {
      mode = root.dataset.mode as Mode;
      // Back where he was, but the dialog may have been closed under the shade.
      if (mode === 'paused') open(pauseBox); else if (mode === 'bag') mode = 'map'; else if (mode === 'end') open(endBox);
    }
    if (shade === 'closing') finish();
    if (shade === 'opening') return;
    // Nothing was covered: the game has gone straight into a level.
    if (!shade) { recount(); closeBoxes(); if (mode !== 'play') setMode('play'); return; }
    const me = ++turn; let begun = false; shade = 'opening';
    const go = () => {
      if (me !== turn || begun) return; begun = true;
      coverEl.classList.remove('still'); coverEl.classList.add('away'); void coverEl.offsetHeight; coverEl.classList.remove('on');
      setTimeout(() => { if (me !== turn) return; shade = ''; try { coverEl.hidePopover(); } catch { /* not in the top layer */ } }, WIPE + 40);
    };
    // The first pictures of a new place are slow ones. Let them pass before the shade moves.
    if (document.hidden) go(); else { requestAnimationFrame(() => requestAnimationFrame(go)); setTimeout(go, 700); }
  }

  /* Menus need the gamepad while the game is not asking for input, so the display keeps its own small loop. */
  let last = performance.now();
  const loop = (now: number) => { requestAnimationFrame(loop); const ms = Math.min(100, Math.max(0, now - last)); last = now; pollPad(); tickHints(ms); tickPlace(ms); tickScene(ms); };
  requestAnimationFrame(loop);

  /* ---------- play display ---------- */
  const lamps = all('.lp-health .lantern'), seen = { hp: -1, blooms: -1, motes: -1, relics: -1, dash: false, act: false, wicks: -2, clock: -2, points: -2, wings: -2, air: -1, boss: -1, dusk: -1 };
  const wickBox = $('.count.wicks'), clockBox = $('.count.clock'), wingBox = $('.lp-wings'), pointBox = $('.count.points'), feathers = all('.lp-wings i');
  let flames: HTMLElement[] = [];
  const airBox = $('.lp-breath'), bubbles = all('.lp-breath .bubble'), bossBox = $('.lp-boss');
  let bossLamps: SVGElement[] = [];
  const bloomBox = $('.count.blooms'), moteBox = $('.count.motes'), relicBox = $('.count.relics'), health = $('.lp-health');
  const bump = (el: Element) => { el.classList.remove('bump'); void el.getBoundingClientRect(); el.classList.add('bump'); };
  /** The first world's words are lamplight on dusk. The second's are ink on cut paper, to be read by day and by night. */
  function dress(world: number) { root.dataset.world = String(world + 1); root.toggleAttribute('data-house', !!level.house); root.toggleAttribute('data-guards', guarded()); root.toggleAttribute('data-full', !!level.house && !!level.motes.length); }
  /** Forget what is shown: the next update writes all of it again, for the level that is playing now. */
  function recount() {
    dress((level.world ?? 1) - 1); const vigil = level.boss?.who === 'vigil', who = level.boss?.who;
    bossBox.classList.toggle('vigil', vigil); bossBox.firstElementChild!.textContent = vigil ? 'Old Vigil' : who === 'tallow' ? 'Captain Tallow' : who === 'folderol' ? 'Miss Folderol' : who === 'starch' ? 'Old Starch' : who === 'flatly' ? 'Mistress Flatly' : who === 'pip' ? 'Pip Rime' : who === 'bombard' ? 'Maestro Bombard' : who === 'douse' ? 'Father Douse' : 'Mother Hush'; bossBox.lastElementChild!.innerHTML = (vigil ? SUN : LANTERN).repeat(3); bossLamps = [...bossBox.querySelectorAll<SVGElement>('.lantern, .sun')];
    relicBox.innerHTML = RELIC.repeat(level.relics.length); relicBox.hidden = !level.relics.length; flames = [...relicBox.querySelectorAll<HTMLElement>('.relic')];
    moteBox.hidden = !level.motes.length; seen.hp = seen.blooms = seen.motes = seen.relics = seen.air = seen.boss = seen.dusk = -1; seen.wicks = seen.clock = seen.points = seen.wings = -2; pointBox.hidden = clockBox.hidden = wickBox.hidden = actBtn.hidden = true; seen.act = false; wingBox.classList.remove('on');
    dashBtn.hidden = true; seen.dash = false; airBox.classList.remove('on'); bossBox.classList.remove('on'); bossBox.setAttribute('aria-hidden', 'true'); all('.lp-hud .bump').forEach(e => e.classList.remove('bump'));
  }
  recount();
  /** Wicks, the clock, how far a run has come, and the button for what his shade does. */
  function kitShows(k: NonNullable<State['kit']>) {
    if (k.wicks !== seen.wicks) { wickBox.hidden = false; wickBox.lastElementChild!.textContent = String(k.wicks); wickBox.setAttribute('aria-label', `Wicks left: ${k.wicks}`); if (seen.wicks >= 0) bump(wickBox); seen.wicks = k.wicks; }
    const t = Math.ceil(k.clock); if (t !== seen.clock) { clockBox.hidden = t < 0; clockBox.lastElementChild!.textContent = String(t); clockBox.classList.toggle('low', t <= KIT.press); clockBox.setAttribute('aria-label', `Time left: ${t}`); seen.clock = t; }
    if (k.score !== seen.points) { pointBox.hidden = false; pointBox.lastElementChild!.textContent = String(k.score).padStart(6, '0'); pointBox.setAttribute('aria-label', `Points: ${k.score}`); seen.points = k.score; }
    const w = k.shade !== 'moth' && k.shade !== 'stone' ? (k.pace > 0.06 ? Math.floor(k.pace * 6 + 0.01) : -1) : k.wind ? 7 : k.fly > 0 ? 8 + Math.ceil((k.fly / KIT.air) * 6) : Math.floor(k.meter * 6 + 0.01); if (w !== seen.wings) { wingBox.classList.toggle('on', w >= 0); wingBox.classList.toggle('full', w >= 6); const n = w > 7 ? w - 8 : w; feathers.forEach((f, i) => f.classList.toggle('lit', i < n)); seen.wings = w; }
    const a = !!k.shade && k.shade !== 'carp'; if (a !== seen.act) { actBtn.hidden = !a; if (!a) C.act.clear(); seen.act = a; }
  }

  setMode('title');

  return {
    input() {
      pollPad();
      if (mode === 'scene') { out.x = 0; out.jump = skipping; out.dash = out.duck = out.act = false; return out; }
      if (mode !== 'play') { out.x = 0; out.jump = out.dash = out.duck = out.act = false; return out; }
      const now = performance.now(), l = C.left.read(now), r = C.right.read(now);
      out.x = l && r ? (C.left.at > C.right.at ? -1 : 1) : l ? -1 : r ? 1 : stick;
      out.jump = C.jump.read(now); out.dash = C.dash.read(now); out.duck = C.duck.read(now); out.act = C.act.read(now);
      return out;
    },
    update(s) {
      played = s; const nB = level.blooms.length, nR = level.relics.length;
      if (s.hp !== seen.hp) {
        lamps.forEach((l, i) => l.classList.toggle('out', i >= s.hp));
        health.setAttribute('aria-label', `Health: ${s.hp} of 3`); seen.hp = s.hp;
      }
      const k = s.kit, b = count(s.blooms), m = k ? k.purse : count(s.motes);
      if (b !== seen.blooms) { bloomBox.lastElementChild!.textContent = `${b}/${nB}`; bloomBox.setAttribute('aria-label', `Flowers woken: ${b} of ${nB}`); seen.blooms = b; }
      if (m !== seen.motes) { moteBox.lastElementChild!.textContent = String(m); moteBox.setAttribute('aria-label', k ? `Motes: ${m} of ${KIT.motes} for the next wick` : `Motes: ${m}`); seen.motes = m; }
      if (k) kitShows(k);
      let key = 0; for (let i = 0; i < nR; i++) if (s.relics[i]) key |= 1 << i;
      if (key !== seen.relics) {
        flames.forEach((f, i) => f.classList.toggle('out', !s.relics[i]));
        relicBox.setAttribute('aria-label', `Old Flames: ${count(s.relics)} of ${nR}`); seen.relics = key;
      }
      // One bubble a second. -2: breathing freely.
      const air = s.breath < TUNE.breath ? Math.max(0, Math.ceil(s.breath)) : -2;
      if (air !== seen.air) {
        airBox.classList.toggle('on', air >= 0);
        if (air >= 0) { bubbles.forEach((b, i) => b.classList.toggle('gone', i >= air)); airBox.classList.toggle('low', air <= 3); airBox.setAttribute('aria-label', `Air left: ${air} seconds`); }
        seen.air = air;
      }
      // -2: asleep, calm, or not here.
      const b0 = s.boss ?? s.vigil ?? s.tallow ?? s.folderol ?? s.noon?.starch ?? s.noon?.flatly ?? s.noon?.pip ?? s.noon?.bombard ?? s.noon?.douse, foe = b0 && b0.mode !== 'sleep' && b0.mode !== 'calm' && b0.mode !== 'done' ? b0.hp : -2;
      if (foe !== seen.boss) {
        if (b0 && b0.mode !== 'sleep') {
          const n = 3 - b0.hp; bossLamps.forEach((l, i) => l.classList.toggle('out', s.vigil ? i < n : i >= n));
          bossBox.setAttribute('aria-label', s.vigil ? `Old Vigil: ${n} of 3 suns set` : s.tallow ? `Captain Tallow: lit ${n} of 3 times` : s.folderol ? `Miss Folderol: ${n} of 3 nights set free` : s.noon?.starch ? `Old Starch: landed on ${n} of 3 times` : s.noon?.flatly ? `Mistress Flatly: landed on ${n} of 3 times` : s.noon?.pip ? `Pip Rime: landed on ${n} of 3 times` : s.noon?.bombard ? `Maestro Bombard: landed on ${n} of 3 times` : s.noon?.douse ? `Father Douse: fallen through ${n} of 3 floors` : `Mother Hush: ${n} of 3 lamps lit`);
        }
        bossBox.classList.toggle('on', foe >= 0); bossBox.setAttribute('aria-hidden', String(foe < 0)); if (foe >= 0 && foe < 3) bump(bossBox.lastElementChild!); seen.boss = foe; seen.dusk = -1;
      }
      // The sun he is holding up sinks as the dusk gathers, in steps, like the one in the sky.
      if (s.vigil && foe > 0) {
        const n = 3 - foe, dusk = Math.floor(Math.min(1, s.vigil.dusk / VIGIL.need[n]) * 20);
        if (dusk !== seen.dusk) { bossLamps[n].style.setProperty('--dusk', String(dusk / 20)); seen.dusk = dusk; }
      }
      if (s.hasDash !== seen.dash) { dashBtn.hidden = !s.hasDash; if (!s.hasDash) C.dash.clear(); seen.dash = s.hasDash; }
    },
    onEvent(e: GameEvent) {
      if (e.type === 'bloom') bump(bloomBox);
      else if (e.type === 'mote') bump(moteBox);
      else if (e.type === 'relic') bump(relicBox);
      else if (e.type === 'hurt' || e.type === 'fall') bump(health);
      else if (e.type === 'win') clearHints();
    },
    glow(side, y) { const e = $('.lp-glow'); e.classList.toggle('on', !!side); if (side) { e.classList.toggle('right', side > 0); e.style.top = `${y * 100}%`; } },
    hint(text, how) {
      if (text === current) { shown = 0; return; }
      if (how === 'now') { queue.length = gap = 0; current = ''; }
      if (!text || queue.some(q => q.text === text)) return;
      queue.push({ text, brief: how === 'brief' }); if (queue.length > 2) queue.shift();
    },
    startLevel(name, line) {
      closeBoxes(); clearHints(); recount(); setMode('play');
      placeEl.firstElementChild!.textContent = name; placeEl.lastElementChild!.textContent = line; placeEl.classList.add('on'); placeFor = 2500;
      if (document.hidden) pause(); // left while the shade was down
    },
    showBoard(d, refused, quiet, now) {
      // News of the board that comes while he looks in his pocket does not shut it.
      if (mode !== 'bag') closeBoxes(); clearHints(); hush(); dress(worldOf(d.at)); root.dataset.board = root.dataset.world; if (mode !== 'map' && mode !== 'bag') { setMode('map'); focusStage(); } words.show(d, refused, now); words.el.classList.toggle('quiet', !!quiet);
    },
    room: words.room, get thumbs() { return device === 'touch' ? 100 : 0; },
    get holding() { return mode === 'map' && (padDir !== '' || stickDir !== '' || Object.keys(STEPS).some(k => down.has(k) && !stale.has(k))); },
    cover, uncover, tell(head, line) { words.say(head, line); },
    sorry() {
      if (mode === 'map') { const why = 'That place would not unfold. Try again, or walk to another.'; words.say('Not just now', why); return; }
      const why = 'The map would not unfold. Try once more.'; if (mode === 'play') { this.hint(why, 'now'); return; } if (mode === 'paused') { $('#lp-pause-h').textContent = why; return; }
      const e = mode === 'end' ? $('.lp-end .words') : titleLine; e.hidden = false; e.textContent = why;
    },
    showEnd(s, info) {
      if (mode === 'end') return;
      clearHints(); hush(); setMode('end'); closeBoxes();
      const t = s.playTime, speak = endWords(h.progress(), info), put = (k: string, v: string) => { $(`[data-stat=${k}]`).textContent = v; };
      const words = $('.lp-end .words'); $('#lp-end-h').textContent = speak.head; words.textContent = speak.line;
      words.hidden = !words.textContent; endBox.classList.toggle('finale', info.last);
      // With the gentle flame the clock doesn't count, but an earlier best still stands.
      $('.lp-end .time dt').textContent = info.untimed ? 'Gentle flame' : 'Your time'; $('.lp-end .best').hidden = info.untimed && !info.best;
      put('time', info.untimed ? 'No time kept' : clock(t)); put('best', info.untimed ? clock(info.best) : info.newBest ? 'New best' : Math.abs(info.best - t) < 0.05 ? 'Set just now' : clock(info.best));
      endBox.classList.toggle('record', info.newBest); endBox.classList.toggle('untimed', info.untimed);
      for (const [k, a] of [['blooms', s.blooms], ['motes', s.motes], ['relics', s.relics]] as const) { put(k, `${count(a)} of ${a.length}`); $(`.lp-end .stat.${k}`).hidden = !a.length; }
      put('falls', String(s.falls)); const pics = $('.lp-end .pics'); pics.hidden = !info.cards; if (info.cards) { pics.firstElementChild!.innerHTML = picsOf(info.cards.row); pics.lastElementChild!.textContent = info.cards.wicks ? `${info.cards.row.every(c => c === info.cards!.row[0]) ? 'Three alike' : 'Three pictures'}: ${info.cards.wicks} ${info.cards.wicks === 1 ? 'wick' : 'wicks'} more!` : 'A picture for you. Three of them are worth wicks.'; }
      $('.lp-end .stat.points').hidden = !info.points; if (info.points) put('points', `${info.points[1].toLocaleString('en')}  (+${info.points[0].toLocaleString('en')})`);
      endAt = performance.now(); open(endBox); $('#lp-end-h').focus({ preventScroll: true });
    },
    caption(text) {
      if (text === null) { if (mode === 'scene') { hush(); setMode('play'); } return; }
      if (mode !== 'scene') { clearHints(); hush(); setMode('scene'); closeBoxes(); focusStage(); }
      say(text);
    },
    ready(hasSave, gentleOn) {
      if (isReady) return;
      offer(hasSave); gentle = gentleOn; showGentle();
      isReady = true; root.dataset.ready = '';
      $('.lp-loading').hidden = true; playBtn.hidden = false;
      // Saved choices are handed over here, once the game behind the handlers exists.
      const q = load('quality'), radio = q && root.querySelector<HTMLInputElement>(`input[name=lp-q][value="${CSS.escape(q)}"]`);
      if (radio) { radio.checked = true; if (q !== 'auto') h.quality(Number(q) as 0 | 1 | 2); }
      if (load('muted') === '1') { muted = true; showMute(); h.mute(true); }
    },
  };
}
