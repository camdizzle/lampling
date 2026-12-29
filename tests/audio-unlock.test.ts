import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createAudio } from '../src/audio';

/** Just enough of a browser to open a context; the mixer itself is never built here. */
class FakeContext extends EventTarget {
  static last: FakeContext; state = 'suspended'; allowed = false; resumes = 0;
  constructor() { super(); FakeContext.last = this; }
  to(state: string) { this.state = state; this.dispatchEvent(new Event('statechange')); }
  resume() { this.resumes++; if (this.allowed && this.state !== 'running') this.to('running'); return Promise.resolve(); }
  suspend() { return Promise.resolve(); } // the test says when it lands
  close() { return Promise.resolve(); }
}
let win: EventTarget, doc: EventTarget & { hidden: boolean };
const see = (hidden: boolean) => { doc.hidden = hidden; doc.dispatchEvent(new Event('visibilitychange')); };
beforeEach(() => {
  win = Object.assign(new EventTarget(), { AudioContext: FakeContext, setTimeout: () => 0, setInterval: () => 0 });
  doc = Object.assign(new EventTarget(), { hidden: false });
  vi.stubGlobal('window', win); vi.stubGlobal('document', doc);
});
afterEach(() => vi.unstubAllGlobals());

it.each(['pointerup', 'touchend', 'click', 'keydown'])('%s unlocks sound that the first touch could not', type => {
  createAudio().start(); const c = FakeContext.last; expect(c.state).toBe('suspended');
  c.allowed = true; win.dispatchEvent(new Event(type)); expect(c.state).toBe('running');
});
it('wakes again when a freeze lands after the tab is back', () => {
  createAudio().start(); const c = FakeContext.last; c.allowed = true; c.to('running');
  see(true); see(false); c.to('suspended'); expect(c.state).toBe('running');
});
it('stays asleep while the tab is hidden, even before the mixer is built', () => {
  createAudio().start(); const c = FakeContext.last; c.allowed = true; see(true); const n = c.resumes;
  c.to('interrupted'); win.dispatchEvent(new Event('click')); expect(c.resumes).toBe(n);
  see(false); expect(c.state).toBe('running');
});
