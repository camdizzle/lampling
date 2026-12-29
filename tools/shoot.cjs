// Replays the bot's run in the real renderer and takes a picture at chosen moments.
// node tools/shoot.cjs <port> <outdir> <w> <h> <seconds,...> [level id]
const { chromium } = require('playwright'), fs = require('fs');
(async () => {
  const [port, out, w, h, list, id = 'orchard'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const run = JSON.parse(fs.readFileSync(__dirname + `/run-${id}.json`)).inputs.flatMap(([a, n]) => Array(n).fill(a));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
  p.on('console', m => ['error', 'warning'].includes(m.type()) && console.log(m.type(), m.text().slice(0, 600))); p.on('pageerror', e => console.log('PAGEERROR', e.stack));
  await p.goto(`http://localhost:${port}/index.html#manual-${id}`); await p.waitForFunction(() => window.game, null, { timeout: 120000 });
  await p.screenshot({ path: `${out}/title.png`, timeout: 120000 });
  await p.evaluate(() => { game.start(); });
  let f = 0;
  for (const sec of list.split(',').map(Number)) {
    const end = Math.round(sec * 120), acts = []; for (let i = f; i < end; i++) acts.push(run[i] ?? 1); f = end;
    const r = await p.evaluate(acts => {
      const R = game.stage.render, real = game.stage; real.render = () => {};
      acts.forEach((a, i) => { game.advance(1 / 120 + 1e-9, { x: (a % 3) - 1, jump: a % 6 >= 3, dash: a % 12 >= 6, duck: a >= 12 }); if (i % 4 === 3) game.draw(1 / 30); });
      delete real.render; const t = performance.now(); game.draw(1 / 30); const i = real.renderer.info;
      return { x: game.s.x.toFixed(1), y: game.s.y.toFixed(1), hp: game.s.hp, won: game.s.won, ms: Math.round(performance.now() - t), geo: i.memory.geometries, tex: i.memory.textures, prog: i.programs.length };
    }, acts);
    console.log(sec, JSON.stringify(r)); await p.screenshot({ path: `${out}/t${sec}.png`, timeout: 120000 });
  }
  await b.close();
})();
