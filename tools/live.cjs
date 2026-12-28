// Plays the production build with real key presses inside a sandboxed frame, where nothing can be kept: a level, its pause, the board and back in.
// node tools/live.cjs [another built index.html] [sizes, such as 1280x720,390x844]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
(async () => {
  fs.mkdirSync('shots', { recursive: true }); const html = fs.readFileSync(process.argv[2] || path.join(__dirname, '../dist/index.html')), sizes = (process.argv[3] ?? '640x360').split(',');
  const srv = http.createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end(q.url === '/g' ? html : '<body style="margin:0"><iframe sandbox="allow-scripts" src="/g" style="border:0;width:100vw;height:100vh;display:block"></iframe>'); }).listen(5195);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), errs = [];
  for (const size of sizes) {
    const [width, height] = size.split('x').map(Number), p = await b.newPage({ viewport: { width, height } }); p.setDefaultTimeout(50000); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_|Failed to load/.test(m.text()) && errs.push(m.text().slice(0, 200)));
    const t0 = Date.now(); await p.goto('http://localhost:5195/'); const f = p.frames()[1], button = a => f.locator(`[data-act=${a}]:visible`).first(), mode = m => f.waitForFunction(m => document.querySelector('.lp').dataset.mode === m && !document.querySelector('.lp-cover').matches(':popover-open'), m), text = s => f.evaluate(s => { const e = [...document.querySelectorAll(s)].find(e => e.checkVisibility()); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; }, s), shot = n => p.screenshot({ path: `shots/live-${size}-${n}.png`, timeout: 60000 });
    await button('play').click(); console.log(size, 'playable after', Date.now() - t0, 'ms'); await mode('play');
    await p.keyboard.down('ArrowRight'); await p.waitForTimeout(5000); await p.keyboard.press('Space'); await p.waitForTimeout(1500); await shot('run'); await p.keyboard.up('ArrowRight');
    await p.keyboard.press('Escape'); await button('resume').waitFor(); await p.waitForTimeout(500); await shot('pause'); await button('leave').click(); await p.waitForTimeout(600); if (await button('leave').isVisible()) await button('leave').click(); // asks once if something would be lost
    await mode('map'); await p.waitForTimeout(1200); await shot('board'); console.log('  board:', await text('.bd-card'), '|', await text('.bd .keep'), '|', await text('.bd .beyond')); assert.match(await text('.bd .keep'), /cannot remember/);
    await p.keyboard.press('ArrowLeft'); await f.waitForFunction(() => /Old Hook/.test(document.querySelector('.bd-card h2').textContent)); await p.keyboard.press('ArrowRight'); await f.waitForFunction(() => /Orchard/.test(document.querySelector('.bd-card h2').textContent)); await p.waitForTimeout(300);
    await p.keyboard.press('ArrowRight'); await p.waitForTimeout(500); console.log('  refused:', await text('.bd-card')); await shot('refused'); await p.keyboard.press('Enter'); await mode('play'); console.log('  in again:', await text('.lp-place')); await p.close();
  }
  console.log('errors', errs); await b.close(); srv.close(); process.exit(errs.length ? 1 : 0);
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });
