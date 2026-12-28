// node preview/boss.shoot.cjs "2:close,5.5:wide,..." [w] [h]  : replays the saved fight and takes pictures into shots/boss
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const [list, w = 1100, h = 620] = process.argv.slice(2), root = path.join(__dirname, '..'), { createServer } = await import('vite');
  const server = await createServer({ root, configFile: false, logLevel: 'error', server: { port: 5204, strictPort: true, hmr: false, watch: null } }); await server.listen();
  const run = JSON.parse(fs.readFileSync(__dirname + '/boss.run.json')).inputs.flatMap(([a, n]) => Array(n).fill(a));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const p = await b.newPage({ viewport: { width: +w, height: +h } }); p.on('console', m => (m.type() === 'error' || (m.type() === 'warning' && !/ReadPixels/.test(m.text()))) && console.log(m.type(), m.text().slice(0, 900))); p.on('pageerror', e => console.log('PAGEERROR', e.stack));
    await p.goto('http://localhost:5204/preview/boss.html?still'); await p.waitForFunction(() => window.pv, null, { timeout: 60000 }); console.log('built ms', await p.evaluate(() => Math.round(pv.built)));
    let f = 0; for (const item of list.split(',')) { const [sec, cam = 'wide'] = item.split(':'), end = Math.round(+sec * 120), acts = []; for (; f < end; f++) acts.push(run[f] ?? 1); console.log(sec, JSON.stringify(await p.evaluate(([a, c]) => pv.run(a, c), [acts, cam]))); await p.screenshot({ path: `${root}/shots/boss/${sec}-${cam}.png`, timeout: 60000 }); }
    console.log(JSON.stringify(await p.evaluate(() => ({ cost: pv.cost(200), ...pv.count() }))));
  } finally { await b.close(); await server.close(); }
  process.exit(0);
})();
