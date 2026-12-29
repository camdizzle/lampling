// Plays the game through its real menus: title, level, end card, board or map, the walk to the next place, then a reload with the saved progress.
// node tools/loop.cjs <port of a development build> <outdir> [1|2|3|3b|4|5|6|7|8]. Each level is played with its recorded run, in the order in which the levels open.
// The ending of World 2 takes nearly two minutes where the picture is drawn without a graphics card, so the waits are long.
// Each part leaves its progress in <outdir>/save.json, and the next one goes on from there. Without a number parts 1 and 2 are played.
// Part 3 leaves out the Cloakroom (M), the only place that may be left out; 3b takes all twelve. Without a <outdir>/save.json it begins with a made-up one, Worlds 1 and 2 finished.
const { chromium } = require('playwright'), fs = require('fs'), assert = require('assert'), KEY = 'lampling.world1';
/** The keys that lead from one place to the next on the board. */
const L = 'ArrowLeft', R = 'ArrowRight', U = 'ArrowUp', D = 'ArrowDown', BELL = 'ShiftLeft';
const ROUTES = {
  1: { orchard: [], downs: [R, L], sorting: [R, U], fall: [U, U], nest: [D, R], glasshouse: [L, D, R, R, U], harbor: [R, R], hauler: [R, U] },
  2: { stare: [R], sheep: [U], folds: [U], stones: [L], hours: [D], flats: [L, R], toes: [U, L], reef: [U, D], legs: [L] },
  3: { town: [R], beds: [D], ferry: [R], doors: [R], upstairs: [U, BELL, L], pears: [R, BELL, U], letters: [L], market: [L, L], gorge: [R, D], stairs: [D, R], fathom: [U] },
  '3b': { town: [R], beds: [D], ferry: [R], doors: [R], upstairs: [U, BELL, L], pears: [R, BELL, U], letters: [L], market: [L, L], gorge: [R, D], cloaks: [D, L, L], stairs: [R, D, R], fathom: [U] },
  4: { grass: [R], dew: [D], pots: [R], comb: [U, U], roots: [R, R], clocks: [R], weather: [U], sizes: [L], tobias: [L] },
  5: { green: [R], chute: [U], pins: [R], mangle: [D, R], winding: [R], airers: [U], suds: [L], geese: [L], linen: [L], copper: [L], burrs: [U], skyline: [R], flatiron: [R] },
  6: { rink: [R], flurry: [R], panes: [R], cellar: [R], pillars: [R], burrow: [U], under: [L], slope: [L], breath: [L], knolls: [L], blue: [U], still: [R], works: [R], sledge: [R] },
  7: { mouths: [R], twice: [U], bright: [R], deep: [R], maze: [R], reeds: [R], windchest: [R], contrary: [L], thistles: [U], choir: [R], cracks: [U], lowrank: [L], last: [L], bellows: [L] },
  8: { engines: [R], barges: [R], grasp: [R], grope: [R], clutch: [R], balloons: [R], ashes: [L], quicksoot: [L], halves: [L], greatengine: [U], darkhouse: [R] } };
const STOP = { orchard: '1', downs: '2', sorting: '3', fall: '4', nest: 'N', glasshouse: '5', harbor: '6', hauler: 'K', stare: '1', sheep: '2', folds: 'N', stones: '3', hours: 'H', flats: '4', toes: '5', reef: 'R', legs: 'K',
  town: '1', beds: '2', ferry: '3', doors: 'D', upstairs: '4', pears: '5', letters: '6', market: '7', gorge: '8', cloaks: 'M', stairs: '9', fathom: 'K',
  grass: '1', dew: '2', pots: '3', comb: 'D', roots: '4', clocks: '5', weather: 'M', sizes: '6', tobias: 'K',
  green: '1', chute: '2', pins: '3', mangle: 'D', winding: 'T', airers: '4', suds: '5', geese: '6', linen: '7', copper: 'C', burrs: '8', skyline: '9', flatiron: 'K',
  rink: '1', flurry: '2', panes: '3', cellar: 'D', pillars: '4', burrow: '5', under: '6', slope: '7', breath: 'C', knolls: '8', blue: '9', still: '10', works: 'W', sledge: 'K',
  mouths: '1', twice: '2', bright: '3', deep: '4', maze: '5', reeds: 'P', windchest: 'W', contrary: '6', thistles: '7', choir: '8', cracks: '9', lowrank: 'F', last: 'Q', bellows: 'K',
  engines: 'T', barges: 'N', grasp: 'H', grope: 'I', clutch: 'J', balloons: 'A', ashes: '1', quicksoot: '2', halves: 'F', greatengine: 'S', darkhouse: 'K' };
/** Worlds 1 and 2 finished, for part 3 alone, and World 3 as well for part 4, and World 4 too for part 5, and World 5 for part 6, and World 6 for part 7, and World 7 for part 8. */
const made = (tall, airy, cold, piped, dusk) => { const ids = Object.keys({ ...ROUTES[1], ...ROUTES[2], ...(tall ? ROUTES['3b'] : {}), ...(airy ? ROUTES[4] : {}), ...(cold ? ROUTES[5] : {}), ...(piped ? ROUTES[6] : {}), ...(dusk ? ROUTES[7] : {}) }), done = { done: true, time: 90, blooms: 1, motes: 1, relics: [false, false, false] }; return JSON.stringify({ v: 3, at: 0, place: dusk ? 'bellows' : piped ? 'sledge' : cold ? 'flatiron' : airy ? 'tobias' : tall ? 'fathom' : 'legs', spot: 'K', walked: [], open: ['bridge', 'mark:two.over'], records: Object.fromEntries(ids.map(k => [k, done])), boards: { two: { spot: 'K', walked: [] }, ...(tall ? { three: { spot: 'K', walked: [] } } : {}), ...(airy ? { four: { spot: 'K', walked: [] } } : {}), ...(cold ? { five: { spot: 'K', walked: [] } } : {}), ...(piped ? { six: { spot: 'K', walked: [] } } : {}), ...(dusk ? { seven: { spot: 'K', walked: [] } } : {}) } }); };
/** What the cards have to say on each road. */
const SAYS = {
  1: { orchard: /path is open: The Snoring Downs\./, downs: /path is open: The Old Sorting House\..*a small house has its lamp on/, sorting: /path is open: The Falling Wood\./, fall: /path is open: The Clockwork Nest\..*somebody has left a door open/, nest: /a bridge begins to turn/, glasshouse: /One of the two lanterns/, harbor: /Both lanterns burn.*The Dusk Hauler is waiting/, hauler: /^Every lamp is lit/ },
  2: { stare: /path is open: Four Million Sheep/, folds: /^Night falls Every night she had saved is out of its drawer/, hours: /path is open: The Still Flats\./, flats: /path is open: The Garden of Short Shadows\. Where the roads meet, a small door stands open/, toes: /path is open: The Bare Reef/, legs: /^Good night Old Vigil has closed both eyes/ },
};
SAYS[3] = SAYS['3b'] = { town: /The Fleet of Beds/, beds: /The Late Ferry/, fathom: /^Good morning The sea knew the way/ };
SAYS[4] = { grass: /The Morning Dew/, dew: /The Potting Shed/, tobias: /^Good morning, Tobias He looked under his foot/ };
SAYS[5] = { green: /The Laundry Chute/, chute: /The Pin Meadow/, winding: /The Airers/, flatiron: /^The sky is back up She folded her hands/ };
SAYS[6] = { rink: /The Slow Flurry/, flurry: /The Frozen Panes/, breath: /The Green Underneath/, sledge: /^He has gone in for supper He had only wanted/ };
SAYS[7] = { mouths: /Above and Below/, twice: /The Long Bright Run/, windchest: /The Contrary Stair/, bellows: /^He has played a wrong note It was the last one/ };
SAYS[8] = { engines: /The Coal Barges/, barges: /The First Hand/, clutch: /The Night Balloons/, halves: /The Great Snuffer/, darkhouse: /^You are the night light Father Douse is asleep/ };
/** And what World 3's board says when a lamp has been lit. The last one speaks of the way on, as long as he has not been in World 4. */
const NEWS = { town: /Here it comes/, beds: /One of them was empty/, ferry: /She thinks you are the harbour/, doors: /This is the bell to all of them/, upstairs: /found the way down/, pears: /still ring a little/, letters: /All of it is posted/, market: /on its hook again/, gorge: /something to lie against/, cloaks: /buttoned them all together/, stairs: /left a road/, fathom: /drifted ashore/ };
const MORNING = { grass: /It parts for you/, dew: /The pond has said thank you/, pots: /in balance again/, comb: /You danced it right/, roots: /It is this year down there/, clocks: /They all agree on it/, weather: /They have met/, sizes: /You are the right size/, tobias: /He is awake/ };
const EVENING = { green: /smells of the whole afternoon/, chute: /You came out clean/, pins: /pointing at you/, mangle: /it was the starch/, winding: /It holds/, airers: /They are listening/, suds: /There is one left/, geese: /it was only resting/, linen: /very large tablecloth/, copper: /off the boil/, burrs: /the other sock/, skyline: /at the other end/, flatiron: /one crease in it/ };
const WINTER = { rink: /spelled wrong/, flurry: /It says it was going here/, panes: /behind the third one/, cellar: /still Tuesday/, pillars: /One of them waves/, burrow: /in case you come back/, under: /has noticed now/, slope: /much longer from down here/, breath: /let its breath out/, knolls: /like a blanket/, blue: /never anything else/, still: /it is snowing/, works: /after all/, sledge: /light in all its windows/ };
const ORGAN = { mouths: /hums a little/, twice: /You are not/, bright: /still warm/, deep: /only damp now/, maze: /These are wrong as well/, reeds: /They sway/, windchest: /has breathed in/, contrary: /It goes down/, thistles: /One of them has a flower/, choir: /the wrong page/, cracks: /One key sticks/, lowrank: /turning over/, last: /last note but one/, bellows: /mending the squeak/ };
const LAMPS = { engines: /stopped ticking/, barges: /turned out to be blue/, grasp: /It lies open/, grope: /It waved/, clutch: /It has let go/, balloons: /ordinary air/, ashes: /leaned a bicycle/, quicksoot: /Something green/, halves: /one front door/, greatengine: /being a hill/, darkhouse: /He is asleep/ };
(async () => {
  const [port, out, part] = process.argv.slice(2), night = part?.[0] === '3', airy = part?.[0] === '5', cold = part?.[0] === '6', piped = part?.[0] === '7', dusk = part?.[0] === '8', tall = part?.[0] === '4', later = night || tall || airy || cold || piped || dusk || part?.[0] === '2', first1 = ROUTES[1], second = ROUTES[later ? part : 2], walk = { ...first1, ...second }, one = Object.keys(first1), two = Object.keys(second), ids = later ? two : part ? one : [...one, ...two], says = { ...SAYS[1], ...SAYS[later ? part : 2] }; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 720, height: 405 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load resource/.test(m.text()) && errs.push(m.text().slice(0, 300))); p.setDefaultTimeout(240000);
  const t0 = Date.now(), say = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1).padStart(6), ...a), shot = n => p.screenshot({ path: `${out}/${n}.png`, timeout: 60000 });
  const button = a => p.locator(`[data-act=${a}]:visible`).first(), mode = m => p.waitForFunction(m => document.querySelector('.lp').dataset.mode === m && !document.querySelector('.lp-cover').matches(':popover-open'), m), words = () => p.evaluate(() => [...document.querySelectorAll('.lp-map :is(h1,h2,p,button)')].filter(e => e.checkVisibility()).map(e => e.innerText.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | '));
  const still = () => p.waitForFunction(() => !game.map.walking && !game.map.showing), spot = () => p.evaluate(() => game.map.spot), on = w => p.waitForFunction(w => document.querySelector('.lp').dataset.world === w, w), kept = () => p.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY), lens = async w => assert.strictEqual(await p.evaluate(() => game.stage.camera.fov), w ? 32 : 24);
  await p.addInitScript(([k, d]) => { localStorage.setItem('lampling.quality', '0'); if (d && !localStorage.getItem(k)) localStorage.setItem(k, d); }, [KEY, later ? ((night || tall || airy || cold || piped || dusk) && !fs.existsSync(`${out}/save.json`) ? made(tall || airy || cold || piped || dusk, airy || cold || piped || dusk, cold || piped || dusk, piped || dusk, dusk) : fs.readFileSync(`${out}/save.json`, 'utf8')) : '']);
  const url = `http://localhost:${port}/index.html`; await p.goto(url); await button('play').waitFor(); const line = s => p.evaluate(s => document.querySelector(s).innerText.replace(/\s+/g, ' ').trim(), s), shut = () => p.evaluate(() => document.querySelector('.bd .beyond').getAttribute('aria-disabled')); say('title:', await button('play').innerText());
  if (later) { await button('play').click(); await mode('map'); await still(); }
  for (const [i, id] of ids.entries()) {
    if (later || i) {
      // From the place just finished to the next one, key by key, and in.
      const go = async keys => { for (const k of keys) { await p.keyboard.press(k); await p.waitForTimeout(250); await still(); } };
      if (dusk && !i) { assert.strictEqual(await spot(), 'K'); say('the organ:', await words()); await p.keyboard.press(L); await on('8'); await mode('map'); await lens(0); await still(); assert.strictEqual(await spot(), 'start'); await p.waitForTimeout(1500); await shot('dark'); say('eighth board:', await words()); assert.strictEqual(await line('.bd .ropes'), 'Ten lamps before the Dark House'); }
      else if (piped && !i) { assert.strictEqual(await spot(), 'K'); say('the snow:', await words()); await p.keyboard.press(R); await on('7'); await mode('map'); await lens(0); await still(); assert.strictEqual(await spot(), 'start'); await p.waitForTimeout(1500); await shot('organ'); say('seventh board:', await words()); assert.strictEqual(await line('.bd .ropes'), '13 lamps before the Bellows Ship'); }
      else if (cold && !i) { assert.strictEqual(await spot(), 'K'); say('the sky:', await words()); await p.keyboard.press(R); await on('6'); await mode('map'); await lens(0); await still(); assert.strictEqual(await spot(), 'start'); await p.waitForTimeout(1500); await shot('snow'); say('sixth board:', await words()); assert.strictEqual(await line('.bd .ropes'), '13 lamps before the Great Sledge'); }
      else if (airy && !i) { assert.strictEqual(await spot(), 'K'); say('the garden:', await words()); await p.keyboard.press(U); await on('5'); await mode('map'); await lens(0); await still(); assert.strictEqual(await spot(), 'start'); await p.waitForTimeout(1500); await shot('sky'); say('fifth board:', await words()); assert.strictEqual(await line('.bd .ropes'), 'Twelve lamps before the Flatiron'); }
      else if (tall && !i) { assert.strictEqual(await spot(), 'K'); say('the cup:', await words()); await p.keyboard.press(L); await on('4'); await mode('map'); await lens(0); await still(); assert.strictEqual(await spot(), 'start'); await p.waitForTimeout(1500); await shot('leaf'); say('fourth board:', await words()); assert.strictEqual(await line('.bd .ropes'), 'Eight lamps before the hill'); }
      else if (night && !i) { assert.strictEqual(await spot(), 'K'); say('the hole:', await words()); await p.keyboard.press(U); await on('3'); await mode('map'); await lens(0); await still(); assert.strictEqual(await spot(), 'start'); await p.waitForTimeout(1500); await shot('sea'); say('third board:', await words()); assert.strictEqual(await line('.bd .ropes'), '12 places still asleep'); }
      else if (id === two[0]) { assert.strictEqual(await spot(), 'K'); await p.keyboard.press(U); await on('2'); await mode('map'); await lens(0); await still(); assert.strictEqual(await spot(), 'start'); await p.waitForTimeout(1500); await shot('noon'); say('second board:', await words()); assert.strictEqual(await line('.bd .ropes'), '8 places still wide awake'); }
      await go(walk[id]); assert.strictEqual(await spot(), STOP[id]);
      say('at', id, '|', await words()); await p.keyboard.press('Enter'); await mode('play'); await lens(1); await p.waitForTimeout(1200); await shot(`${id}-start`);
    }
    const run = JSON.parse(fs.readFileSync(`${__dirname}/run-${id}.json`)).inputs.flatMap(([a, n]) => Array(n).fill(a)), first = !later && !i;
    // Start from a known moment: the first level by Play, later ones by Pause and Start over, which asks once.
    if (!first) { await p.keyboard.press('Escape'); await button('restart').click(); await p.waitForTimeout(600); }
    const r = await p.evaluate(([run, act]) => {
      [...document.querySelectorAll(`[data-act=${act}]`)].find(e => e.offsetParent).click();
      const real = game.stage; real.render = () => {}; let k = 0, n = 0;
      while (!document.querySelector('.lp-end').open && n++ < 30000) { const t = game.s.t, a = run[k] ?? 1; game.advance(1 / 120 + 1e-9, { x: (a % 3) - 1, jump: a % 6 >= 3, dash: a % 12 >= 6, duck: a >= 12 }); if (game.s.t !== t) k++; if (n % 24 === 0) game.draw(0.2); }
      delete real.render; const m = real.renderer.info.memory; return { won: game.s.won, hp: game.s.hp, blooms: game.s.blooms.filter(Boolean).length, geo: m.geometries, tex: m.textures };
    }, [run, first ? 'play' : 'restart']);
    say(id, JSON.stringify(r)); assert(r.won && r.hp === 3); await p.waitForTimeout(900); await shot(`${id}-end`); say('  card:', (await p.locator('.lp-end').innerText()).replace(/\s+/g, ' ')); if (says[id]) assert.match((await p.locator('.lp-end').innerText()).replace(/\s+/g, ' '), says[id]);
    await button('onward').click(); await mode('map');
    if (one.includes(id)) {
      await lens(0); assert.strictEqual(await p.evaluate(() => game.map.showing), true, 'the light spreads'); if (id === 'hauler') assert.strictEqual(await shut(), 'true', 'World 2 opens only in the scene'); await p.waitForTimeout(1500); await shot(`${id}-light`);
      // The scene is watched after the first place, the Nest and the ship. A key cuts it short after the others.
      if (id === 'hauler') for (const n of [2, 3, 4]) { await p.waitForTimeout(3500); await shot(`hauler-light-${n}`); } else if (id !== 'orchard' && id !== 'nest') { const was = await spot(); await p.keyboard.press(L); await p.waitForTimeout(400); assert.deepStrictEqual([await p.evaluate(() => game.map.showing), await spot()], [false, was], 'a key ends the scene and does nothing else'); }
      await still(); await p.waitForTimeout(600); assert.strictEqual(await shut(), String(!(await kept()).records.hauler?.done), 'World 2'); if ((await kept()).records.hauler) assert.match(await line('.bd .ropes'), /still dark\.$|^Eight Great Lamps, all burning\.$/);
    } else if (night) {
      // World 3: the first flood, the bell and the ending are watched whole, the others are cut short. The first four lamps turn the sea as the plan has it.
      await lens(0); assert.strictEqual(await p.evaluate(() => game.map.showing), true, 'the morning spreads'); const watched = ['town', 'doors', 'fathom'].includes(id); for (const n of watched ? [1, 2, 3, 4] : [1]) { await p.waitForTimeout(1500); await shot(`${id}-morning-${n}`); }
      if (!watched) { await p.keyboard.press(L); await p.waitForTimeout(400); assert.deepStrictEqual([await p.evaluate(() => game.map.showing), await spot()], [false, STOP[id]], 'a key ends the scene and does nothing else'); }
      await still(); await p.waitForTimeout(600); const lit = two.indexOf(id) + 1, left = 12 - lit, d = await kept(); assert.strictEqual(d.boards.three.spot, STOP[id]); if (i < 4) assert.strictEqual(d.boards.three.sea, [1, 1, 0, 1][i], 'the sea');
      assert.strictEqual(await line('.bd .ropes'), id === 'fathom' ? (left ? 'One lamp is still on.' : 'Good morning.') : left > 1 ? `${left} places still asleep` : '1 place still asleep');
      // A window as low as this one leaves the line out of the card, so its text is read and not what can be seen.
      assert.match(await p.evaluate(() => document.querySelector('.bd-card .line').textContent), NEWS[id]);
    } else if (dusk) {
      // World 8: the first lamp, the third hand that lets go and the ending are watched whole, the others are cut short.
      await lens(0); assert.strictEqual(await p.evaluate(() => game.map.showing), true, 'the light spreads'); const watched = ['engines', 'clutch', 'darkhouse'].includes(id); for (const n of watched ? [1, 2, 3, 4] : [1]) { await p.waitForTimeout(1500); await shot(`${id}-lamps-${n}`); }
      if (!watched) { await p.keyboard.press(L); await p.waitForTimeout(400); assert.deepStrictEqual([await p.evaluate(() => game.map.showing), await spot()], [false, STOP[id]], 'a key ends the scene and does nothing else'); }
      await still(); await p.waitForTimeout(600); const left = two.length - two.indexOf(id) - 2; assert.strictEqual((await kept()).boards.eight.spot, STOP[id]);
      assert.match(await line('.bd .ropes'), id === 'darkhouse' ? /^Every lamp is lit\. Good night\.$/ : left ? /before the Dark House$/ : /^Only the Dark House is left$/); assert.match(await p.evaluate(() => document.querySelector('.bd-card .line').textContent), LAMPS[id]);
    } else if (piped) {
      // World 7: the first pipe, the valve and the ending are watched whole, the others are cut short.
      await lens(0); assert.strictEqual(await p.evaluate(() => game.map.showing), true, 'the light spreads'); const watched = ['mouths', 'windchest', 'bellows'].includes(id); for (const n of watched ? [1, 2, 3, 4] : [1]) { await p.waitForTimeout(1500); await shot(`${id}-organ-${n}`); }
      if (!watched) { await p.keyboard.press(L); await p.waitForTimeout(400); assert.deepStrictEqual([await p.evaluate(() => game.map.showing), await spot()], [false, STOP[id]], 'a key ends the scene and does nothing else'); }
      await still(); await p.waitForTimeout(600); const left = two.length - two.indexOf(id) - 2; assert.strictEqual((await kept()).boards.seven.spot, STOP[id]);
      assert.match(await line('.bd .ropes'), id === 'bellows' ? /^The organ is playing\.$/ : left ? /before the Bellows Ship$/ : /^Only the Bellows Ship is left$/); assert.match(await p.evaluate(() => document.querySelector('.bd-card .line').textContent), ORGAN[id]);
    } else if (cold) {
      // World 6: the first window, the drift that lets go and the ending are watched whole, the others are cut short.
      await lens(0); assert.strictEqual(await p.evaluate(() => game.map.showing), true, 'the light spreads'); const watched = ['rink', 'breath', 'sledge'].includes(id); for (const n of watched ? [1, 2, 3, 4] : [1]) { await p.waitForTimeout(1500); await shot(`${id}-snow-${n}`); }
      if (!watched) { await p.keyboard.press(L); await p.waitForTimeout(400); assert.deepStrictEqual([await p.evaluate(() => game.map.showing), await spot()], [false, STOP[id]], 'a key ends the scene and does nothing else'); }
      await still(); await p.waitForTimeout(600); const left = two.length - two.indexOf(id) - 2; assert.strictEqual((await kept()).boards.six.spot, STOP[id]);
      assert.match(await line('.bd .ropes'), id === 'sledge' ? /^The winter has been let go\.$/ : left ? /before the Great Sledge$/ : /^Only the Great Sledge is left$/); assert.match(await p.evaluate(() => document.querySelector('.bd-card .line').textContent), WINTER[id]);
    } else if (airy) {
      // World 5: the first peg, the thread that goes up and the ending are watched whole, the others are cut short.
      await lens(0); assert.strictEqual(await p.evaluate(() => game.map.showing), true, 'the colour spreads'); const watched = ['green', 'winding', 'flatiron'].includes(id); for (const n of watched ? [1, 2, 3, 4] : [1]) { await p.waitForTimeout(1500); await shot(`${id}-sky-${n}`); }
      if (!watched) { await p.keyboard.press(L); await p.waitForTimeout(400); assert.deepStrictEqual([await p.evaluate(() => game.map.showing), await spot()], [false, STOP[id]], 'a key ends the scene and does nothing else'); }
      await still(); await p.waitForTimeout(600); const left = two.length - two.indexOf(id) - 2; assert.strictEqual((await kept()).boards.five.spot, STOP[id]);
      assert.match(await line('.bd .ropes'), id === 'flatiron' ? /^The sky is back up\.$/ : left ? /before the Flatiron$/ : /^Only the Flatiron is left$/); assert.match(await p.evaluate(() => document.querySelector('.bd-card .line').textContent), EVENING[id]);
    } else if (tall) {
      // World 4: the first road that uncurls, the weather and the ending are watched whole, the others are cut short.
      await lens(0); assert.strictEqual(await p.evaluate(() => game.map.showing), true, 'the road clears'); const watched = ['grass', 'weather', 'tobias'].includes(id); for (const n of watched ? [1, 2, 3, 4] : [1]) { await p.waitForTimeout(1500); await shot(`${id}-leaf-${n}`); }
      if (!watched) { await p.keyboard.press(L); await p.waitForTimeout(400); assert.deepStrictEqual([await p.evaluate(() => game.map.showing), await spot()], [false, STOP[id]], 'a key ends the scene and does nothing else'); }
      await still(); await p.waitForTimeout(600); const left = two.length - two.indexOf(id) - 2; assert.strictEqual((await kept()).boards.four.spot, STOP[id]);
      assert.match(await line('.bd .ropes'), id === 'tobias' ? /^Good morning\.$/ : left ? /before the hill$/ : /^Only the hill is left$/); assert.match(await p.evaluate(() => document.querySelector('.bd-card .line').textContent), MORNING[id]);
    } else {
      // World 2: the scene of the first place, of the fortress and of the ending are watched whole, the others are cut short.
      await lens(0); assert.strictEqual(await p.evaluate(() => game.map.showing), true, 'the night spreads'); const watched = ['stare', 'folds', 'legs'].includes(id); for (const n of watched ? [1, 2, 3, 4] : [1]) { await p.waitForTimeout(1500); await shot(`${id}-night-${n}`); }
      if (!watched) { await p.keyboard.press(L); await p.waitForTimeout(400); assert.deepStrictEqual([await p.evaluate(() => game.map.showing), await spot()], [false, STOP[id]], 'a key ends the scene and does nothing else'); }
      await still(); await p.waitForTimeout(600); const dark = two.length - two.indexOf(id) - 2;
      assert.strictEqual(await line('.bd .ropes'), id === 'legs' ? 'Good night.' : id === 'reef' ? 'Only he is awake now.' : `${dark} place${dark > 1 ? 's' : ''} still wide awake`); assert((await kept()).boards.two.spot === STOP[id]);
    }
    await shot(`${id}-map`); say('  map:', await words());
  }
  const d = await kept(); assert.strictEqual(d.v, 3); fs.writeFileSync(`${out}/save.json`, JSON.stringify(d));
  await p.reload(); await button('play').waitFor(); say('after reload:', await p.locator('.lp-line').innerText(), '|', await button('play').innerText()); const back = await kept(); assert(ids.every(id => back.records[id].done)); assert.strictEqual(back.place, d.place); if (dusk) assert.match(await line('.lp-line'), /^Good night\. Father Douse is asleep/); else if (piped) assert.match(await line('.lp-line'), /^The organ is playing/); else if (cold) assert.match(await line('.lp-line'), /^It is Wednesday/); else if (airy) assert.match(await line('.lp-line'), /^The sky is dry/); else if (tall) assert.match(await line('.lp-line'), /^Good morning\. He is watching/); else if (night) assert.match(await line('.lp-line'), part === '3' ? /^One house still has its lamp on/ : /^Good morning\. She is sitting/); else if (part?.[0] !== '1') assert.match(await line('.lp-line'), /^The lamps are lit and Old Vigil is asleep/); else assert.match(await line('.lp-line'), /^Eight Great Lamps are burning/); say('old flames:', Object.values(back.records).flatMap(r => r.relics).filter(Boolean).length); await button('play').click(); await mode('map'); assert.strictEqual(await spot(), part?.[0] === '1' ? d.spot : dusk ? d.boards.eight.spot : piped ? d.boards.seven.spot : cold ? d.boards.six.spot : airy ? d.boards.five.spot : tall ? d.boards.four.spot : night ? d.boards.three.spot : d.boards.two.spot); await p.waitForTimeout(1500); await shot('continue'); say('  map:', await words());
  // Back over to the first world from the second, or to the second from the third: he stands at the last stop, where he left the board.
  if (part?.[0] !== '1') { await p.locator('.bd .back').click(); await on(dusk ? '7' : piped ? '6' : cold ? '5' : airy ? '4' : tall ? '3' : night ? '2' : '1'); await mode('map'); await lens(0); assert.strictEqual(await spot(), 'K'); await shot('back'); say('back on the board:', await words()); }
  say('errors', JSON.stringify(errs)); await b.close(); process.exit(errs.length ? 1 : 0);
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });
