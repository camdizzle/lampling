// Plays the three bonus houses on the real page, with real keys, from the board and back, and reloads in between.
// node tools/houses-check.cjs <port> <outdir> [w] [h] [stops]     (a development build must be served on that port)
const { chromium } = require('playwright'), fs = require('fs'), assert = require('assert');
(async () => {
  const [port, out, w = 960, h = 540, stops = 'ABC'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), ctx = await b.newContext({ viewport: { width: +w, height: +h } }), p = await ctx.newPage(), bad = [];
  p.on('console', m => m.type() === 'error' && bad.push(m.text().slice(0, 300))); p.on('pageerror', e => bad.push(e.stack));
  const rec = { done: true, time: 60, blooms: 3, motes: 10, relics: [false, false, false] }, url = `http://localhost:${port}/index.html`, shot = n => p.screenshot({ path: `${out}/${n}.png`, timeout: 120000 }), mode = m => p.waitForFunction(m => window.game && game.mode === m, m, { timeout: 60000 });
  await p.goto(url); await p.evaluate(rec => { localStorage.setItem('lampling.world1', JSON.stringify({ v: 3, at: 0, place: 'orchard', spot: 'A', open: ['bridge'], walked: ['start-1', '1-X', 'X-2', '2-A', 'X-Z', 'Z-C', 'A-Y', 'Y-4', '4-B'], records: Object.fromEntries(['orchard', 'downs', 'sorting', 'fall', 'nest'].map(k => [k, rec])) })); localStorage.setItem('lampling.quality', '0'); localStorage.setItem('lampling.muted', '1'); }, rec);
  const open = async () => { await p.reload(); await p.waitForSelector('[data-act=play]:not([hidden])', { timeout: 60000 }); await p.click('[data-act=play]'); await mode('map'); await p.waitForTimeout(700); }, words = () => p.evaluate(() => [...document.querySelectorAll('.bd-card h2, .bd-card .line, .bd-card .note, .bd-card .go')].filter(e => !e.hidden).map(e => e.textContent).join(' | '));
  for (const stop of stops) {
    await p.evaluate(stop => { const d = JSON.parse(localStorage.getItem('lampling.world1')); d.spot = stop; localStorage.setItem('lampling.world1', JSON.stringify(d)); }, stop); await open(); console.log(stop, 'before:', await words()); await shot(`${stop}1-board`);
    await p.keyboard.press('Enter'); await mode('play'); const t0 = Date.now(); await p.waitForTimeout(400); await shot(`${stop}2-in`);
    // A player inside the page: reads what the picture shows, and presses keys.
    await p.evaluate(() => {
      const down = {}, key = (code, on) => { if (!!down[code] === on) return; down[code] = on; dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code, bubbles: true })); }, go = (x, jump) => { key('ArrowLeft', x < 0); key('ArrowRight', x > 0); key('Space', !!jump); };
      const TUNE = [0, 2, 3, 1, 4, 3, 1, 0], FROM = [0, 0, 4], SPOTS = [[[6.4, 0], [9.6, 1.7], [3.2, 0]], [[9.9, 1.7], [5.4, 3.4]], [[6.2, 3.4], [11.9, 0]]], BEDS = [12.5, 14.6, 16.2, 18.1, 20.7]; let held = false;
      const walk = (x, y = 0) => { const s = game.s, d = x - s.x; let up = y > s.y + 0.3 && Math.abs(d) < 3.6; if (up && s.grounded && held) up = false; held = up; go(Math.abs(d) < 0.35 ? 0 : d, up); };
      window.bot = setInterval(() => {
        if (game.mode !== 'play') { go(0, false); return; } const s = game.s, h = s.house; if (!h) return; if (window.leave) { go(-1, false); return; } if (h.gift) { go(0, false); return; }
        if (h.shadow) { if (h.shadow.awake >= 0) { go(0, false); return; } const [x, y] = SPOTS[window.turn][h.shadow.found]; if (y > 2 && s.y < 1.5) walk(9.4, 1.7); else walk(x, y); return; }
        if (h.moths) { const wait = h.moths.filter(c => c.mode === 'wait').sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0]; if (wait) { walk(wait.x, 0); return; } const i = h.moths.findIndex(c => c.mode === 'follow'); if (i < 0) { go(0, false); return; } if (h.moths.some(c => c.mode === 'follow' && Math.abs(c.x - s.x) > 3)) { go(0, false); return; } const step = [13.9, 17.2, 19.6].find((x, k) => s.y < (k + 1) * 0.9 - 0.2 && BEDS[i] > x - 0.4); if (step) walk(step, s.y + 0.9); else walk(BEDS[i] - 0.5, s.y); return; }
        const d = h.drums, i = TUNE[FROM[d.phrase] + d.at], x = 3.7 + 2.35 * i, dx = x - s.x; if (s.grounded && Math.abs(dx) > 3) { go(dx, s.y < 0.5 && Math.abs(dx) < 4); return; } go(Math.abs(dx) < 0.3 ? 0 : dx, s.grounded ? !down.Space : s.vy > 0 && Math.abs(dx) > 1.5);
      }, 30);
    });
    await p.evaluate(() => { window.leave = false; window.turn = 0; });
    await p.waitForTimeout(3000); await shot(`${stop}3-play`); await p.waitForFunction(() => game.s.house && game.s.house.gift > 0.6, null, { timeout: 180000 }); const took = await p.evaluate(() => game.s.house.t); await shot(`${stop}4-gift`); const kept = await p.evaluate(() => JSON.parse(localStorage.getItem('lampling.world1')).open.join()); assert(kept.includes(`house:${stop}`), kept);
    console.log(stop, `gift after ${took.toFixed(1)} s of play (${((Date.now() - t0) / 1000).toFixed(0)} s here); kept: ${kept}`); await p.evaluate(() => { window.leave = true; }); await mode('map'); await p.evaluate(() => clearInterval(window.bot)); await p.waitForTimeout(3800); await shot(`${stop}5-lit`); console.log(stop, 'after:', await words());
    await open(); console.log(stop, 'after a reload:', await words()); await shot(`${stop}6-reload`);
    if (stop !== 'C') { await p.click('.bd-card .choice'); console.log(stop, 'chosen:', await words(), await p.evaluate(() => JSON.stringify([game.gifts, localStorage.getItem('lampling.scarf'), localStorage.getItem('lampling.crumb')]))); if (stop === 'B') await p.click('.bd-card .choice'); }
    // A second visit to the Nursery begins as things stand: four are out of bed if Crumb comes in with him, all five if she lives at home.
    if (stop === 'B') for (const home of [false, true]) {
      if (home) { await p.click('.bd-card .choice'); } await p.focus('canvas'); await p.keyboard.press('Enter'); await mode('play'); await p.waitForTimeout(600); const now = await p.evaluate(() => [game.s.house.moths.filter(c => c.mode === 'wait').length, game.gifts.crumb]); console.log('B again, Crumb', home ? 'at home:' : 'along:', JSON.stringify(now)); assert.deepStrictEqual(now, [home ? 5 : 4, !home]); await shot(`B7-again-${home ? 'home' : 'along'}`);
      await p.keyboard.press('Escape'); await p.click('[data-act=leave]:visible'); await mode('map'); await p.waitForTimeout(700); assert.strictEqual(await p.evaluate(() => game.gifts.crumb), !home);
    }
  }
  console.log(bad.length ? 'ERRORS ' + bad.join('\n') : 'no errors'); await b.close(); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });
