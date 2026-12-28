// Plays the game through its real menus: title, level, end card, board or map, the walk to the next place, then a reload with the saved progress.
// node tools/loop.cjs <port of a development build> <outdir> [1|1b|2|2b|3|3b]. Each level is played with its recorded run.
// The ending of World 2 takes nearly two minutes where the picture is drawn without a graphics card, so the waits are long.
// Part 1 is the first world by the road through 2, with 3 lit last; 1b goes by 3 and lights 2 and 4 after the ship. They leave their progress in <outdir>/save.json;
// part 2 goes on from there: World 2 by the water (4), with the garden (5) lit last; 2b goes by the garden, with 4 last. Without a number parts 1 and 2 are played.
// Part 3 goes on from there too, down the steps World 2 leaves behind: a shortest way of nine places, 4 and 8 and not 5, 7 and M; 3b takes all twelve. Without a <outdir>/save.json they begin with a made-up one, Worlds 1 and 2 finished.
const { chromium } = require('playwright'), fs = require('fs'), assert = require('assert'), KEY = 'lampling.world1';
/** The keys that lead from one place to the next on the board. */
const L = 'ArrowLeft', R = 'ArrowRight', U = 'ArrowUp', D = 'ArrowDown', BELL = 'ShiftLeft';
const BACK = [R, D, L, L], EAST = [R, R, U, R, U, U]; // from the Keep to the fork; from 3 to World 2
const ROUTES = {
  1: { orchard: [], downs: [R, L], fall: [L, U, U], nest: [R, R], glasshouse: [L, D, R, R, U], harbor: [L, R], hauler: [R, U], sorting: [...BACK, U] },
  '1b': { orchard: [], sorting: [R, U], nest: [U, R], harbor: [L, D, R, R, R], glasshouse: [L, U], hauler: [R, U], downs: [...BACK, L], fall: [L, U, U] },
  2: { stare: [R], sheep: [U], folds: [U], stones: [L], hours: [D], flats: [L, R], reef: [U, D], legs: [L], toes: [R, U, L] },
  3: { town: [R], beds: [D], ferry: [R], doors: [R], upstairs: [U, BELL, L], letters: [U], gorge: [L, D], stairs: [D, R], fathom: [U] },
  '3b': { town: [R], beds: [D], ferry: [R], doors: [R], pears: [U, U], letters: [L], upstairs: [D], market: [U, L, L], cloaks: [D, L], gorge: [R, D, U], stairs: [D, R], fathom: [U] },
  '2b': { stare: [R], sheep: [U], folds: [U], stones: [L], hours: [D], toes: [L, L], reef: [U, D], legs: [L], flats: [R, U, R] },
};
const STOP = { orchard: '1', downs: '2', sorting: '3', fall: '4', nest: 'N', glasshouse: '5', harbor: '6', hauler: 'K', stare: '1', sheep: '2', folds: 'N', stones: '3', hours: 'H', flats: '4', toes: '5', reef: 'R', legs: 'K',
  town: '1', beds: '2', ferry: '3', doors: 'D', upstairs: '4', pears: '5', letters: '6', market: '7', gorge: '8', cloaks: 'M', stairs: '9', fathom: 'K' };
/** Worlds 1 and 2 finished, for part 3 alone. */
const made = () => { const ids = Object.keys({ ...ROUTES[1], ...ROUTES[2] }), done = { done: true, time: 90, blooms: 1, motes: 1, relics: [false, false, false] }; return JSON.stringify({ v: 3, at: 0, place: 'legs', spot: 'K', walked: [], open: ['bridge', 'mark:two.over'], records: Object.fromEntries(ids.map(k => [k, done])), boards: { two: { spot: 'K', walked: [] } } }); };
/** What the cards have to say on each road. */
const SAYS = {
  1: { orchard: /Snoring Downs and The Old Sorting House/, downs: /Falling Wood and The Clockwork Nest.*a small house has its lamp on/, fall: /somebody has left a door open/, nest: /a bridge begins to turn/, glasshouse: /One of the two lanterns/, harbor: /Both lanterns burn.*The Dusk Hauler is waiting/, hauler: /^The long dusk is over/, sorting: /last dark place\. Eight Great Lamps, all burning/ },
  '1b': { orchard: /Snoring Downs and The Old Sorting House/, sorting: /Falling Wood and The Clockwork Nest/, nest: /a bridge begins to turn/, harbor: /One of the two lanterns/, glasshouse: /Both lanterns burn/, hauler: /^The long dusk is over/, downs: /One place is still dark/, fall: /last dark place/ },
  2: { stare: /path is open: Four Million Sheep/, flats: /Where the roads meet, a small door stands open/, folds: /^Night falls Every night she had saved is out of its drawer/, hours: /The Still Flats and The Garden of Short Shadows/, legs: /^Night falls Old Vigil has closed both eyes/, toes: /last bright place/ },
  '2b': { hours: /The Still Flats and The Garden of Short Shadows/, toes: /a small door stands open/, legs: /^Night falls Old Vigil has closed both eyes/, flats: /last bright place/ },
};
SAYS[3] = SAYS['3b'] = { town: /The Fleet of Beds/, beds: /The Late Ferry/, fathom: /^Good morning The sea knew the way/ };
/** And what World 3's board says when a lamp has been lit. */
const NEWS = { town: /Here it comes/, beds: /One of them was empty/, ferry: /She thinks you are the harbour/, doors: /This is the bell to all of them/, upstairs: /found the way down/, pears: /still ring a little/, letters: /All of it is posted/, market: /on its hook again/, gorge: /something to lie against/, cloaks: /buttoned them all together/, stairs: /left a road/, fathom: /The sea knew the way/ };
(async () => {
  const [port, out, part] = process.argv.slice(2), night = part?.[0] === '3', later = night || part?.[0] === '2', first1 = ROUTES[part === '1b' ? part : 1], second = ROUTES[later ? part : 2], walk = { ...first1, ...second }, one = Object.keys(first1), two = Object.keys(second), ids = later ? two : part ? one : [...one, ...two], says = { ...SAYS[part === '1b' ? part : 1], ...SAYS[later ? part : 2] }; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 720, height: 405 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load resource/.test(m.text()) && errs.push(m.text().slice(0, 300))); p.setDefaultTimeout(240000);
  const t0 = Date.now(), say = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1).padStart(6), ...a), shot = n => p.screenshot({ path: `${out}/${n}.png`, timeout: 60000 });
  const button = a => p.locator(`[data-act=${a}]:visible`).first(), mode = m => p.waitForFunction(m => document.querySelector('.lp').dataset.mode === m && !document.querySelector('.lp-cover').matches(':popover-open'), m), words = () => p.evaluate(() => [...document.querySelectorAll('.lp-map :is(h1,h2,p,button)')].filter(e => e.checkVisibility()).map(e => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | '));
  const still = () => p.waitForFunction(() => !game.map.walking && !game.map.showing), spot = () => p.evaluate(() => game.map.spot), on = w => p.waitForFunction(w => document.querySelector('.lp').dataset.world === w, w), kept = () => p.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY), lens = async w => assert.strictEqual(await p.evaluate(() => game.stage.camera.fov), w ? 32 : 24);
  await p.addInitScript(([k, d]) => { localStorage.setItem('lampling.quality', '0'); if (d && !localStorage.getItem(k)) localStorage.setItem(k, d); }, [KEY, later ? (night && !fs.existsSync(`${out}/save.json`) ? made() : fs.readFileSync(`${out}/save.json`, 'utf8')) : '']);
  const url = `http://localhost:${port}/index.html`; await p.goto(url); await button('play').waitFor(); const line = s => p.evaluate(s => document.querySelector(s).innerText.replace(/\s+/g, ' ').trim(), s), shut = () => p.evaluate(() => document.querySelector('.bd .beyond').getAttribute('aria-disabled')); say('title:', await button('play').innerText());
  if (later) { await button('play').click(); await mode('map'); await still(); }
  for (const [i, id] of ids.entries()) {
    if (later || i) {
      // From the place just finished to the next one, key by key, and in.
      const go = async keys => { for (const k of keys) { await p.keyboard.press(k); await p.waitForTimeout(250); await still(); } };
      if (night && !i) { await go({ 4: [L, D, L], 5: [R, D, L], K: [] }[await spot()]); say('the hole:', await words()); await p.keyboard.press(U); await on('3'); await mode('map'); await lens(0); await still(); assert.strictEqual(await spot(), 'start'); await p.waitForTimeout(1500); await shot('sea'); say('third board:', await words()); assert.strictEqual(await line('.bd .ropes'), '12 places still asleep'); }
      else if (id === two[0]) { await go(((await spot()) === '4' ? [R, D, ...EAST] : EAST).slice(0, -1)); await p.keyboard.press(U); await on('2'); await mode('map'); await lens(0); await still(); assert.strictEqual(await spot(), 'start'); await p.waitForTimeout(1500); await shot('noon'); say('second board:', await words()); assert.strictEqual(await line('.bd .ropes'), '8 places still wide awake'); }
      await go(walk[id]); assert.strictEqual(await spot(), STOP[id]);
      say('at', id, '|', await words()); await p.keyboard.press('Enter'); await mode('play'); await lens(1); await p.waitForTimeout(1200); await shot(`${id}-start`);
    }
    const run = JSON.parse(fs.readFileSync(`${__dirname}/run-${id}.json`)).inputs.flatMap(([a, n]) => Array(n).fill(a)), first = !later && !i;
    // Start from a known moment: the first level by Play, later ones by Pause and Start over, which asks once.
    if (!first) { await p.keyboard.press('Escape'); await button('restart').click(); await p.waitForTimeout(600); }
    const r = await p.evaluate(([run, act]) => {
      [...document.querySelectorAll(`[data-act=${act}]`)].find(e => e.offsetParent).click();
      const real = game.stage; real.render = () => {}; let k = 0, n = 0;
      while (!document.querySelector('.lp-end').open && n++ < 30000) { const t = game.s.t, a = run[k] ?? 1; game.advance(1 / 120 + 1e-9, { x: (a % 3) - 1, jump: a % 6 >= 3, dash: a >= 6 }); if (game.s.t !== t) k++; if (n % 24 === 0) game.draw(0.2); }
      delete real.render; const m = real.renderer.info.memory; return { won: game.s.won, hp: game.s.hp, blooms: game.s.blooms.filter(Boolean).length, geo: m.geometries, tex: m.textures };
    }, [run, first ? 'play' : 'restart']);
    say(id, JSON.stringify(r)); assert(r.won && r.hp === 3); await p.waitForTimeout(900); await shot(`${id}-end`); say('  card:', (await p.locator('.lp-end').innerText()).replace(/\s+/g, ' ')); if (says[id]) assert.match((await p.locator('.lp-end').innerText()).replace(/\s+/g, ' '), says[id]);
    await button('onward').click(); await mode('map');
    if (one.includes(id)) {
      await lens(0); assert.strictEqual(await p.evaluate(() => game.map.showing), true, 'the light spreads'); if (id === 'hauler') assert.strictEqual(await shut(), 'true', 'World 2 opens only in the scene'); await p.waitForTimeout(1500); await shot(`${id}-light`);
      // The scene is watched after the first place, the Nest and, by the first road, the ship. A key cuts it short after the others.
      if (id === 'hauler' && part !== '1b') for (const n of [2, 3, 4]) { await p.waitForTimeout(3500); await shot(`hauler-light-${n}`); } else if (id !== 'orchard' && id !== 'nest') { const was = await spot(); await p.keyboard.press(L); await p.waitForTimeout(400); assert.deepStrictEqual([await p.evaluate(() => game.map.showing), await spot()], [false, was], 'a key ends the scene and does nothing else'); }
      await still(); await p.waitForTimeout(600); assert.strictEqual(await shut(), String(!(await kept()).records.hauler?.done), 'World 2'); if ((await kept()).records.hauler) assert.match(await line('.bd .ropes'), /still dark\.$|^Eight Great Lamps, all burning\.$/);
    } else if (night) {
      // World 3: the first flood, the bell and the ending are watched whole, the others are cut short. The first four lamps turn the sea as the plan has it.
      await lens(0); assert.strictEqual(await p.evaluate(() => game.map.showing), true, 'the morning spreads'); const watched = ['town', 'doors', 'fathom'].includes(id); for (const n of watched ? [1, 2, 3, 4] : [1]) { await p.waitForTimeout(1500); await shot(`${id}-morning-${n}`); }
      if (!watched) { await p.keyboard.press(L); await p.waitForTimeout(400); assert.deepStrictEqual([await p.evaluate(() => game.map.showing), await spot()], [false, STOP[id]], 'a key ends the scene and does nothing else'); }
      await still(); await p.waitForTimeout(600); const lit = two.indexOf(id) + 1, left = 12 - lit, d = await kept(); assert.strictEqual(d.boards.three.spot, STOP[id]); if (i < 4) assert.strictEqual(d.boards.three.sea, [1, 1, 0, 1][i], 'the sea');
      assert.strictEqual(await line('.bd .ropes'), id === 'fathom' ? (left ? 'Three lamps are still on.' : 'Good morning.') : left > 1 ? `${left} places still asleep` : '1 place still asleep');
      // A window as low as this one leaves the line out of the card, so its text is read and not what can be seen.
      assert.match(await p.evaluate(() => document.querySelector('.bd-card .line').textContent), NEWS[id]);
    } else {
      // World 2: the scene of the first place, of the fortress and of the ending are watched whole, the others are cut short.
      await lens(0); assert.strictEqual(await p.evaluate(() => game.map.showing), true, 'the night spreads'); const watched = ['stare', 'folds', 'legs'].includes(id); for (const n of watched ? [1, 2, 3, 4] : [1]) { await p.waitForTimeout(1500); await shot(`${id}-night-${n}`); }
      if (!watched) { await p.keyboard.press(L); await p.waitForTimeout(400); assert.deepStrictEqual([await p.evaluate(() => game.map.showing), await spot()], [false, STOP[id]], 'a key ends the scene and does nothing else'); }
      await still(); await p.waitForTimeout(600); const dark = two.length - two.indexOf(id) - 2;
      assert.strictEqual(await line('.bd .ropes'), id === two.at(-1) ? 'Good night.' : id === 'legs' ? 'One place is still in daylight.' : `${dark} place${dark > 1 ? 's' : ''} still wide awake`); assert((await kept()).boards.two.spot === STOP[id]);
    }
    await shot(`${id}-map`); say('  map:', await words());
  }
  const d = await kept(); assert.strictEqual(d.v, 3); fs.writeFileSync(`${out}/save.json`, JSON.stringify(d));
  await p.reload(); await button('play').waitFor(); say('after reload:', await p.locator('.lp-line').innerText(), '|', await button('play').innerText()); const back = await kept(); assert(ids.every(id => back.records[id].done)); assert.strictEqual(back.place, d.place); if (night) assert.match(await line('.lp-line'), part === '3' ? /^Three houses still have their lamps on/ : /^Good morning\. She is sitting/); else if (part?.[0] !== '1') assert.match(await line('.lp-line'), /^The lamps are lit and Old Vigil is asleep/); else assert.match(await line('.lp-line'), /^Eight Great Lamps are burning/); say('old flames:', Object.values(back.records).flatMap(r => r.relics).filter(Boolean).length); await button('play').click(); await mode('map'); assert.strictEqual(await spot(), part?.[0] === '1' ? d.spot : night ? d.boards.three.spot : d.boards.two.spot); await p.waitForTimeout(1500); await shot('continue'); say('  map:', await words());
  // Back over to the first world from the second, or to the second from the third: he stands at the last stop, where he left the board.
  if (part?.[0] !== '1') { await p.locator('.bd .back').click(); await on(night ? '2' : '1'); await mode('map'); await lens(0); assert.strictEqual(await spot(), 'K'); await shot('back'); say('back on the board:', await words()); }
  say('errors', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });
