// Pictures of a board; BOARD=<id of its web> chooses one (World 1 without it), QUERY adds to the address, such as '&plain'. A dev server must run: npx vite --port 5291
// node tools/board.cjs <out dir> "<name>:<state>:<w>x<h>[:seconds[:script]]" ...   The script runs in the page before the picture; `bd` is the board.
const { chromium } = require('playwright'), fs = require('fs'), port = process.env.PORT || 5291, FONTS = process.env.FONTS;
(async () => {
  const [out, ...views] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const v of views) {
    const [name, state, size, sec = '1.5', ...rest] = v.split(':'), [w, h] = size.split('x').map(Number), code = rest.join(':'), p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    p.on('console', m => ['error', 'warning'].includes(m.type()) && !/ReadPix|parallel|GL Driver|ERR_/.test(m.text()) && console.log(m.type(), m.text().slice(0, 1800))); p.on('pageerror', e => console.log('PAGEERROR', e.stack.slice(0, 900)));
    if (FONTS) await p.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: ['Kavoon', 'Salsa'].map(f => `@font-face{font-family:${f};src:url(data:font/ttf;base64,${fs.readFileSync(`${FONTS}/${f.toLowerCase()}.ttf`).toString('base64')})}`).join('') }));
    await p.goto(`http://localhost:${port}/preview/board.html?still&clean&state=${state}&board=${process.env.BOARD || 'one'}${process.env.QUERY || ''}`); await p.waitForFunction(() => window.bd, null, { timeout: 90000 }); await p.evaluate(() => document.fonts.ready.then(() => document.fonts.load('40px Kavoon')));
    const info = await p.evaluate(({ sec, code }) => { const go = s => { for (let i = 0, n = Math.round(s * 30); i < n; i++) bd.tick(1 / 30, false); }; window.go = go; go(sec); let r; if (code) r = (0, eval)(code); const R = bd.stage.renderer; R.info.autoReset = false; R.info.reset(); bd.tick(1 / 60, true); return { tris: R.info.render.triangles, calls: R.info.render.calls, built: Math.round(bd.built), spot: bd.board.spot, r }; }, { sec: Number(sec), code });
    console.log(name, JSON.stringify(info)); await p.screenshot({ path: `${out}/${name}.png`, timeout: 120000 }); await p.close();
  }
  await b.close();
})();
