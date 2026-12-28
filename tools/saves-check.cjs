// Opens the real page with saves from different days and checks what is open, where the hero stands, what the cards say, and that nothing is lost.
// World 2 is looked at on its board, and so is World 3; PLAIN=1 takes the scene of boxes for it.
// node tools/saves-check.cjs <port of a development build> [outdir for pictures] [only these saves, with commas]
const { chromium } = require('playwright'), fs = require('fs'), assert = require('assert'), KEY = 'lampling.world1';
/** The orders in which older pages counted the levels. */
const ORDERS = { 1: ['orchard', 'glasshouse', 'harbor', 'nest', 'reef', 'flats', 'legs'], 2: ['orchard', 'glasshouse', 'harbor', 'nest', 'reef', 'hours', 'flats', 'legs'] };
const NAMES = { orchard: 'The Dusk Orchard', downs: 'The Snoring Downs', sorting: 'The Old Sorting House', fall: 'The Falling Wood', nest: 'The Clockwork Nest', glasshouse: 'The Drowned Glasshouse', harbor: 'Kite Harbor', hauler: 'The Dusk Hauler', reef: 'The Bare Reef', hours: 'The Rolling Hours', flats: 'The Still Flats', legs: 'The Long Legs of Noon', stare: 'The Staring Field' }, LEVEL = { R: 'reef', H: 'hours', 4: 'flats', K: 'legs', 1: 'stare' };
const record = { done: true, time: 61.2, blooms: 5, motes: 30, relics: [true, false, true] }, records = ids => Object.fromEntries(ids.map(id => [id, record]));
/** A save as the page wrote it when it knew order `v`: the first `n` places finished, standing at `at`. */
const old = (v, n, at, more = {}) => ({ ...(v > 1 ? { v, open: [] } : {}), at: ORDERS[v].indexOf(at), records: { ...records(ORDERS[v].slice(0, n)), ...more } });
const U = 'ArrowUp', R = 'ArrowRight', D = 'ArrowDown', L = 'ArrowLeft', BACK = /^Welcome back\. The lamps you lit are still burning\.$/;
const BRIDGE = 'The bridge is turned away. Something up in the clockwork is holding the wheel.', ON = 'The road goes on when this lamp is lit.', DAYLIGHT = 'The road goes on when it is night here.', PEG = 'A brass peg. Something long was meant to be tied here.', FOUR = /^The dusk has crept back over four places you have never seen\.$/, SHIP = /^Old Vigil is asleep, but a ship still tows the dusk\.$/;
const BOARD = ['orchard', 'downs', 'sorting', 'fall', 'nest', 'glasshouse', 'harbor', 'hauler'], ROADS = ['start-1', '1-X', 'X-3', '3-Y', 'Y-N', 'X-Z', 'Z-5', '5-W', 'Z-6', '6-W', 'W-K'], at3 = (ids, place, spot, open = []) => ({ v: 3, at: 0, place, spot, walked: ROADS, open: ['reef', ...open], records: records(ids) });
const NIGHT = ['town', 'beds', 'ferry', 'doors', 'upstairs', 'pears', 'letters', 'market', 'gorge', 'cloaks', 'stairs', 'fathom'], DAY = ['stare', 'sheep', 'folds', 'stones', 'hours', 'flats', 'toes', 'reef', 'legs'];
/** Worlds 1 and 2 finished; `ids`: what is done of World 3, and `three` how its board was kept. */
const finished = (ids = [], three) => ({ v: 3, at: 99, place: ids.at(-1) ?? 'legs', spot: 'K', walked: ROADS, open: ['bridge', 'stare', 'mark:two.stone', 'mark:two.climbed', 'mark:two.over', ...(three ? ['town'] : [])], records: records([...BOARD, ...DAY, ...ids]), boards: { two: { spot: 'K', walked: [] }, ...(three ? { three } : {}) } });
/** night: where he stands on World 3's board and how high the sea is there; walk3: his way on it. three: from under the legs he goes down to World 3 and comes back.
 * title: what the title says. spot: where he stands on World 1's board, or `at`: the game goes on in the second world. walk: keys, each with the stop where he then is, or the reason why not. beyond: the way to World 2 is open. isles: its places that lie there without a road, in order; or `two`: where he stands there, because he had finished it, and `walk2` his way. tally: what it says under World 2. later: the title when he comes back. ropes: the line under World 1. sail: from the Keep he can go aboard. */
const SAVES = {
  new: { save: null, title: /^The Great Lamps are out/ },
  broken: { save: '{"records":[1,2', title: /^The Great Lamps are out/, fresh: true },
  'one-started': { save: { at: 0, records: { orchard: { done: false, time: 0, blooms: 2, motes: 9, relics: [true, false, false] } } }, title: /^The Great Lamps are out/, fresh: true },
  one: { save: old(1, 1, 'orchard'), title: BACK, spot: '1', walk: [[R, 'X'], [R, BRIDGE], [U, 'This road opens when lamp 2 is lit.'], [L, '2'], [L, ON]], enter: 'downs' },
  'one-ahead': { save: old(1, 1, 'glasshouse'), title: BACK, spot: '1', walk: [[R, 'X'], [D, '1']], enter: 'orchard' },
  two: { save: old(1, 2, 'harbor'), title: BACK, spot: '6', walk: [[R, 'W'], [R, '6'], [L, 'Z'], [U, '5'], [L, 'Z'], [L, 'X'], [L, '2']], enter: 'downs' },
  three: { save: old(1, 3, 'nest'), title: BACK, spot: 'N', walk: [[L, 'Y'], [U, '4'], [R, 'Y'], [L, 'A'], [R, 'A'], [U, 'Y'], [D, '3'], [R, 'X'], [R, 'Z'], [D, 'C'], [U, 'Z'], [R, '6'], [R, 'W'], [U, 'Somebody is still curled round the great wheel.']], still: 'W' },
  four: { save: old(1, 4, 'nest'), title: FOUR, later: BACK, ropes: '3 tow ropes still tight', spot: 'N', beyond: true, walk: [[L, 'Y'], [D, '3'], [R, 'X'], [R, 'Z'], [U, '5'], [R, 'W'], [U, 'K']], isles: ['R'], sail: true },
  reef: { save: old(1, 5, 'flats'), title: FOUR, later: BACK, at: true, beyond: true, isles: ['H', '4', 'R'] },
  fifth: { save: old(1, 6, 'legs'), title: FOUR, later: BACK, at: true, beyond: true, isles: ['H', '4', 'R', 'K'], tally: '6 places still wide awake' },
  seven: { save: old(1, 7, 'legs'), title: FOUR, later: SHIP, sail: true, at: true, beyond: true, two: 'K', walk2: [[R, 'R'], [U, 'Y'], [R, '4'], [D, 'X'], [L, '5'], [D, 'X'], [D, 'H'], [U, '3'], [U, 'N'], [D, DAYLIGHT], [R, '2'], [D, '1'], [L, 'start'], [U, PEG]], tally: 'Six places are still wide awake.' },
  'two-reef': { save: old(2, 4, 'reef'), title: FOUR, later: BACK, at: true, beyond: true, isles: ['R'], tally: '8 places still wide awake' },
  'two-back': { save: old(2, 6, 'harbor'), title: FOUR, later: BACK, spot: '6', beyond: true, walk: [[R, 'W'], [U, 'K'], [R, 'W'], [D, '5']], isles: ['H', '4', 'R'] },
  eight: { save: old(2, 8, 'legs'), title: FOUR, later: SHIP, sail: true, at: true, beyond: true, two: 'K', walk2: [[R, 'R'], [L, 'K']], tally: 'Five places are still wide awake.' },
  // from the days in which the board grew: one of the new places known, three not
  growing: { save: at3(['orchard', 'downs', 'nest', 'glasshouse', 'harbor', 'reef'], 'hours', 'K', ['bridge', 'pass:3']), title: /^The dusk has crept back over three places you have never seen\.$/, later: BACK, at: true, beyond: true, isles: ['H', 'R'], tally: '7 places still wide awake', sail: true },
  // after the ship
  home: { save: at3(BOARD.filter(k => k !== 'fall'), 'hauler', 'K'), title: /^The ship is home\. One place you walked past is still dark\.$/, ropes: 'One place is still dark.', spot: 'K', beyond: true, walk: [[R, 'W'], [U, 'K']], isles: ['R'], sail: true },
  lamps: { save: at3(BOARD, 'hauler', 'K'), title: /^Eight Great Lamps are burning\. Behind the Keep it is still noon\.$/, ropes: 'Eight Great Lamps, all burning.', spot: 'K', beyond: true, walk: [[R, 'W'], [U, 'K']], isles: ['R'] },
  // finished with the ship today: nothing of World 2 was ever open to him
  fresh: { save: { ...at3(BOARD, 'hauler', 'K'), open: ['stare'] }, title: /^Eight Great Lamps are burning\. Behind the Keep it is still noon\.$/, spot: 'K', beyond: true, walk: [], isles: [] },
  flame: { save: { ...at3(BOARD, 'hauler', 'K'), records: { ...records(BOARD), reef: { done: false, time: 0, blooms: 1, motes: 2, relics: [true, false, false] } } }, title: /still noon\.$/, spot: 'K', beyond: true, walk: [], isles: ['R'], been: true },
  all: { save: at3([...BOARD, ...ORDERS[2].slice(4)], 'legs', 'K'), title: /^Old Vigil is asleep, but five places are still wide awake\.$/, at: true, beyond: true, two: 'K', walk2: [], three: true, tally: 'Five places are still wide awake.' },
  // World 2 finished before there was a World 3, as the page of that day wrote it: the steps in the hole are lit, and nothing else has changed
  legs: { save: finished(), title: /^The lamps are lit and Old Vigil is asleep\. Somewhere below, the sea is not\.$/, at: true, beyond: true, two: 'K', walk2: [], three: true, tally: 'Good night.' },
  // World 3, half way: rung for the sea; by a page that did not know of the sea; on the islet with a sea that is nonsense; and all of it
  night: { save: finished(['town', 'beds', 'ferry', 'doors'], { spot: 'X', walked: [], sea: 0 }), title: /Somewhere below, the sea is not\.$/, night: ['X', 0], tally: '8 places still asleep', walk3: [[L, '4'], [R, 'X'], [U, 'This road opens when somebody is up at 4.']] },
  'night-older': { save: finished(['town', 'beds', 'ferry', 'doors'], { spot: 'X', walked: [] }), title: /the sea is not\.$/, night: ['X', 1], tally: '8 places still asleep', walk3: [['ShiftLeft', 'X'], [L, '4']] },
  'night-beds': { save: finished(['town', 'beds', 'ferry', 'doors', 'upstairs'], { spot: '4', walked: [], sea: 0 }), title: /the sea is not\.$/, night: ['4', 0], tally: '7 places still asleep', walk3: [[U, 'This road opens when somebody is up at 5.'], [R, 'X'], [U, 'The beds are lying in the grass.'], ['ShiftLeft', 'X'], [U, '5']] },
  // from before the levels opened in their order: 5 without 4, and on to 6
  'night-round': { save: finished(['town', 'beds', 'ferry', 'doors', 'pears'], { spot: '5', walked: [], sea: 1 }), title: /the sea is not\.$/, night: ['5', 1], tally: '7 places still asleep', walk3: [[L, '6'], [U, '5'], [R, 'X']] },
  'night-islet': { save: finished(['town', 'beds', 'ferry'], { spot: 'T', walked: [], sea: 7 }), title: /the sea is not\.$/, night: ['T', 1], tally: '9 places still asleep', walk3: [[D, '2'], [R, '3']] },
  morning: { save: finished(NIGHT, { spot: 'K', walked: [], sea: 1 }), title: /^Good morning\. She is sitting where she always sat\.$/, night: ['K', 1], tally: 'Good morning.', walk3: [[R, '9'], [U, 'K']] },
  now: { save: { v: 3, at: 99, place: 'nest', spot: 'Y', walked: ['start-1', '1-X', 'X-3', '3-Y', 'no-such'], open: ['pass:3'], records: { ...records(['orchard']), sorting: record } }, title: BACK, spot: 'Y', walk: [[R, 'This road opens when lamp 4 is lit.'], [U, '4']] },
  lost: { save: { v: 3, at: 2, place: 'gone', spot: 'gone', records: records(['orchard', 'downs']) }, title: BACK, spot: '2', walk: [[L, 'A'], [U, 'This road opens when lamp 3 is lit.'], [R, '2'], [R, 'X'], [U, '3']], enter: 'sorting' },
};
let step = 'the start', page, faults = []; const t0 = Date.now(); // where it was, should it stop; STEPS=1 prints each
(async () => {
  const [port, out, only] = process.argv.slice(2), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), bad = []; if (out) fs.mkdirSync(out, { recursive: true });
  for (const [name, want] of Object.entries(SAVES)) {
    if (only && !only.split(',').includes(name)) continue;
    const ctx = await b.newContext({ viewport: { width: 640, height: 360 } }), p = await ctx.newPage(), errs = []; page = p; faults = errs; p.setDefaultTimeout(240000);
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load resource/.test(m.text()) && errs.push(m.text().slice(0, 300)));
    const shot = n => out && p.screenshot({ path: `${out}/${name}-${n}.png`, timeout: 60000 }), button = a => p.locator(`[data-act=${a}]:visible`).first(), /** There, and the cover is gone: nothing is heard behind it. */ mode = m => p.waitForFunction(m => document.querySelector('.lp').dataset.mode === m && !document.querySelector('.lp-cover').matches(':popover-open'), m), world = w => p.waitForFunction(w => document.querySelector('.lp').dataset.world === w && document.querySelector('.lp').dataset.mode === 'map' && !document.querySelector('.lp-cover').matches(':popover-open'), w);
    const kept = () => p.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY), is = (got, exp, what) => { step = `${name}, after "${what}"`; if (process.env.STEPS) console.log(((Date.now() - t0) / 1000).toFixed(1), step); try { exp instanceof RegExp ? assert.match(got, exp) : assert.deepStrictEqual(got, exp); } catch { bad.push(`${name}, ${what}: ${JSON.stringify(got)} instead of ${exp instanceof RegExp ? exp : JSON.stringify(exp)}`); } };
    const text = s => p.evaluate(s => { const e = [...document.querySelectorAll(s)].find(e => e.checkVisibility()); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; }, s), spot = () => p.evaluate(() => game.save.spot), /** He stands, and what happens there by itself has had two pictures to begin. */ still = async () => { await p.waitForFunction(() => !game.map.walking && !game.map.showing); await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r())))); await p.waitForFunction(() => !game.map.walking && !game.map.showing); };
    /** Every record that was planted is still there, as good as it was or better. */
    const safe = async what => { const d = await kept(), had = typeof want.save === 'object' ? want.save?.records ?? {} : {}; is(d.v, 3, `${what}: number of the order`); for (const id in had) is([d.records[id]?.done, d.records[id]?.time, d.records[id]?.motes, d.records[id]?.relics.map(Boolean)], [had[id].done, had[id].time, had[id].motes, had[id].relics], `${what}: record of ${id}`); };
    // The page writes the save itself later on, so it is only planted once.
    await p.addInitScript(([k, d]) => { if (localStorage.getItem('planted')) return; localStorage.setItem('planted', '1'); localStorage.setItem('lampling.quality', '0'); if (d) localStorage.setItem(k, typeof d === 'string' ? d : JSON.stringify(d)); }, [KEY, want.save]);
    if (process.env.PLAIN) await p.route('**/boards/two/scene.ts*', r => r.fulfill({ contentType: 'text/javascript', body: `export { BOARD_PLAIN as BOARD_TWO, PLAIN as SPACE } from '/src/boards/two/plain.ts';` }));
    await p.goto(`http://localhost:${port}/index.html`); await button('play').waitFor(); is(await text('.lp-line'), want.title, 'title'); const starts = !want.save || want.fresh; is(await button('play').innerText(), starts ? 'Play' : 'Continue', 'button'); await shot('title');
    await button('play').click();
    if (starts) {
      // Somebody new starts at once, and leaving shows the board with only the first place open.
      await mode('play'); is(await text('.lp-place b'), NAMES.orchard, 'first level'); await p.waitForTimeout(700); await p.keyboard.press('Escape'); await button('leave').click(); await mode('map');
      is([await spot(), await text('.bd-card h2'), await text('.bd .beyond')], ['1', NAMES.orchard, 'World 2'], 'first card'); await p.keyboard.press(R); await p.waitForTimeout(300); is([await spot(), await text('.bd-card .line')], ['1', ON], 'the road is shut'); await p.keyboard.press(L); await p.waitForTimeout(300); await still(); is(await spot(), 'start', 'back to the hook'); await shot('map'); await p.click('.bd .beyond', { force: true }); is(await text('.bd-card h2'), 'The way to World 2', 'why not World 2'); await p.keyboard.press(R); await p.waitForTimeout(300); await still();
      if (want.fresh && typeof want.save === 'object') is((await kept()).records.orchard.relics, [true, false, false], 'an Old Flame once found');
      await p.keyboard.press('Enter'); await mode('play'); is(await text('.lp-place b'), NAMES.orchard, 'goes in');
    } else if (want.spot) {
      await world('1'); await still(); is(await spot(), want.spot, 'stands at'); await shot('map'); 
      is(await text('.bd .beyond'), want.beyond ? 'On to World 2' : 'World 2', 'signpost'); if (want.ropes) is(await text('.bd .ropes'), want.ropes, 'how many are dark'); let here = want.spot;
      for (const [key, to] of want.walk) { await p.keyboard.press(key); await p.waitForTimeout(250); await still(); if (to.length > 5) is([await spot(), await text('.bd-card .line')], [here, to], `refused after ${here}`); else is(here = await spot(), to, `${key} to ${to}`); }
      await safe('after the walk'); if (want.enter) { await p.keyboard.press('Space'); await mode('play'); is(await text('.lp-place b'), NAMES[want.enter], 'goes in'); }
      if (want.beyond) { await p.click('.bd .beyond'); await world('2'); await safe('over there'); }
    }
    if (want.at || (want.spot && want.beyond)) {
      await world('2'); await still(); const there = () => p.evaluate(() => game.save.boards.two.spot), name = () => text('.bd-card h2'), go = async k => { await p.keyboard.press(k); await p.waitForTimeout(250); await still(); }, home = want.two ?? 'start'; is([await there(), await text('.bd .back')], [home, 'World 1'], 'stands at, in World 2'); await shot('two'); if (want.tally) is(await text('.bd .ropes'), want.tally, 'how many are awake');
      if (want.two) {
        is(await p.evaluate(() => game.map.day), 1, 'the bird sleeps'); let here = home; for (const [key, to] of want.walk2) { await go(key); if (to.length > 5) is([await there(), await text('.bd-card .line')], [here, to], `refused after ${here}`); else is(here = await there(), to || here, `${key} to ${to}`); }
        for (const k of ['1', 'K']) if (here !== k) { await p.evaluate(k => game.map.walkTo(k), k); await p.waitForTimeout(300); await still(); here = await there(); } is(here, 'K', 'back under the legs'); await p.waitForTimeout(4200);
        await p.locator('.bd-card .ways button', { hasText: 'Watch the ending again' }).click(); await mode('scene'); do { await p.waitForTimeout(1500); await p.mouse.click(5, 100); } while (!await p.locator('[data-act=skip]').isVisible()); await shot('ending'); await p.locator('[data-act=skip]').click(); await world('2'); await still(); is(await name(), NAMES.legs, 'after the ending');
      } else {
        // The places he had lie there without a road. Left goes through them; the last press brings him back to himself.
        is(await p.evaluate(() => game.map.day), 0, 'he is still awake'); if (!want.isles.length) is(await p.locator('.bd-card .ways button').count(), 1, 'nothing to look at'); for (const id of want.isles) { await go(L); is([await name(), await there(), await p.locator('.bd-card .go').isVisible()], [NAMES[LEVEL[id]], 'start', true], `left to ${id}`); const had = !!want.save.records[LEVEL[id]]; is((await text('.bd-card .note')).includes('You have been here before'), had, `has been at ${id}`); } if (want.isles.length) { await shot('isle'); await go(L); }
        is([await name(), await there()], ['The Last Step', 'start'], 'and back to the stair'); await go(U); is([await there(), await text('.bd-card .line')], ['start', PEG], 'the peg');
        // In and out again: he comes back to where he stood, and still looks at it.
        const last = want.isles[0]; if (last && !only?.includes('quick')) { await go(L); await p.keyboard.press('Enter'); await mode('play'); is(await text('.lp-place b'), NAMES[LEVEL[last]], 'goes in from afar'); await p.waitForTimeout(700); await p.keyboard.press('Escape'); await button('leave').click(); await world('2'); await still(); is([await name(), await there()], [NAMES[LEVEL[last]], 'start'], 'comes back and looks at it'); }
        await go(R); is([await there(), await name()], ['1', NAMES.stare], 'the first place'); is(await text('.bd-card .line'), 'He is holding the corner down. He would love to yawn.', 'the stone is met'); await go(U); is([await there(), await text('.bd-card .line')], ['1', DAYLIGHT], 'the road goes on later'); await go(R); is([await name(), await text('.bd-card .line')], ['The Paperweight', 'He has not blinked since the day began. He cannot yawn alone.'], 'the corner'); await shot('stone'); await go(L); is(await there(), 'start', 'back at the stair');
      }
      if (want.three) {
        is(await text('.bd .beyond'), 'On to World 3', 'the way down'); await go(U); await world('3'); await still(); is([await p.evaluate(() => game.map.spot), await text('.bd .ropes'), await p.evaluate(() => JSON.parse(localStorage.getItem('lampling.world1')).boards.three?.sea ?? 0)], ['start', '12 places still asleep', 0], 'the first of World 3'); await shot('three'); await go(R); is([await p.evaluate(() => game.map.spot), await text('.bd-card .line')], ['1', 'The sea tried the town. Too many corners.'], 'its first place'); await go(R); is(await p.evaluate(() => game.map.spot), '1', 'no further yet'); await go(L); await go(U); await world('2'); await still(); is(await there(), 'K', 'up again');
      }
      await safe('in World 2'); await p.click('.bd .back'); await world('1'); await still(); is([await spot(), await p.evaluate(() => game.stage.camera.fov)], [want.spot ? want.walk.at(-1)?.[1] ?? want.spot : 'K', 24], 'back on the board'); is(await text('.bd .beyond'), 'On to World 2', 'the way back over'); await shot('board'); await safe('at the end');
      if (want.at) { is(await text('.bd-card .ways'), '\u2191 On to World 2', 'the way behind the Keep'); await p.keyboard.press(U); await world('2'); }
      await button('pause').click(); await button('resume').waitFor(); is(await text('#lp-pause-h'), 'Settings', 'settings over a map'); await button('resume').click(); await mode('map');
    }
    if (want.night) {
      await world('3'); await still(); const there = () => p.evaluate(() => game.map.spot); is([await there(), (await p.evaluate(() => game.save.boards.three.sea)) ?? want.night[1], await text('.bd .ropes')], [...want.night, want.tally], 'stands on World 3'); await shot('three'); let here = want.night[0];
      for (const [key, to] of want.walk3) { await p.keyboard.press(key); await p.waitForTimeout(250); await still(); if (to.length > 5) is([await there(), await text('.bd-card .line')], [here, to], `refused after ${here}`); else is(here = await there(), to, `${key} to ${to}`); }
      await safe('in World 3'); await p.click('.bd .back'); await world('2'); await still(); is(await p.evaluate(() => game.map.spot), 'K', 'up to World 2'); await safe('at the end');
    }
    if (want.sail) { if (await p.evaluate(() => document.querySelector('.lp').dataset.world) === '2') { await p.click('.bd .back'); await world('1'); } await still(); is(await spot(), 'K', 'at the Keep'); await shot('keep'); await p.keyboard.press('Space'); await mode('play'); is(await text('.lp-place b'), NAMES.hauler, 'aboard'); }
    // What is news is said once.
    if (want.later) { await p.reload(); await button('play').waitFor(); is(await text('.lp-line'), want.later, 'title when he comes back'); }
    if (errs.length) bad.push(`${name}, errors: ${JSON.stringify(errs)}`); console.log(((Date.now() - t0) / 1000).toFixed(0).padStart(4), name, bad.some(x => x.startsWith(name + ',')) ? 'WRONG' : 'as it should be'); await ctx.close();
  }
  await b.close(); for (const x of bad) console.log(' ', x); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error('FAILED', step, e.message, faults.join(' | ')); const out = process.argv[3]; (out && page ? page.screenshot({ path: `${out}/failed.png`, timeout: 20000 }) : Promise.resolve()).catch(() => {}).finally(() => process.exit(1)); });
