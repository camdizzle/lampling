// Opens the production build with World 1 finished and, with real key presses, plays the start of each place of World 2 from its stop on the board.
// node tools/live-noon.cjs [another built index.html] [only these places, with commas]        SHOTS=<folder for the pictures>
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
(async () => {
  const shots = process.env.SHOTS || 'shots'; fs.mkdirSync(shots, { recursive: true }); const html = fs.readFileSync(process.argv[2] || path.join(__dirname, '../dist/index.html')), srv = http.createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end(html); }).listen(5196);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), errs = [], STOP = { stare: '1', sheep: '2', folds: 'N', stones: '3', hours: 'H', flats: '4', toes: '5', reef: 'R', legs: 'K' }, noon = Object.keys(STOP), ids = ['orchard', 'downs', 'sorting', 'fall', 'nest', 'glasshouse', 'harbor', 'hauler', ...noon];
  for (const id of process.argv[3]?.split(',') ?? noon) {
    // A page of its own for each, so that no level's progress reaches the next.
    const ctx = await b.newContext({ viewport: { width: 640, height: 360 } }), p = await ctx.newPage(), button = a => p.locator(`[data-act=${a}]:visible`).first(), mode = m => p.waitForFunction(m => document.querySelector('.lp').dataset.mode === m && !document.querySelector('.lp-cover').matches(':popover-open'), m);
    p.setDefaultTimeout(240000); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && errs.push(m.text().slice(0, 200)));
    await p.addInitScript(d => localStorage.setItem('lampling.world1', d), JSON.stringify({ v: 3, at: 0, place: id, spot: 'K', walked: [], open: ['stare'], boards: { two: { spot: STOP[id], walked: [] } }, records: Object.fromEntries(ids.slice(0, ids.indexOf(id)).map(i => [i, { done: true, time: 60, blooms: 9, motes: 40, relics: [true, false, true] }])) }));
    await p.goto('http://localhost:5196/'); await button('play').click(); await mode('map'); await p.waitForTimeout(2500); console.log(await p.evaluate(() => [...document.querySelectorAll('.bd-card h2, .bd-card .line, .bd .ropes')].map(e => e.innerText.trim()).join(' | '))); await p.keyboard.press('Enter'); await mode('play'); await p.waitForTimeout(1500);
    await p.keyboard.down('ArrowRight'); await p.waitForTimeout(6000); await p.keyboard.press('Space'); await p.waitForTimeout(1500); await p.keyboard.up('ArrowRight');
    await p.screenshot({ path: `${shots}/live-noon-${id}.png`, timeout: 60000 }); console.log(id, (await p.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 160)))); await ctx.close();
  }
  console.log('errors', errs); await b.close(); srv.close(); process.exit(errs.length ? 1 : 0);
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });
