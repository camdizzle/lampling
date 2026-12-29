import { defineConfig } from 'vite';
/** The game as a website, in site/: a small page plus files with hashed names, so a browser fetches the big script once per release. `vite.config.ts` makes the single-file version. */
export default defineConfig({
  cacheDir: '.vite', base: './', publicDir: 'hosting',
  plugins: [{ name: 'icon', transformIndexHtml: () => [{ tag: 'link', attrs: { rel: 'icon', type: 'image/svg+xml', href: './favicon.svg' }, injectTo: 'head' }] }],
  build: { target: 'es2022', outDir: 'site', emptyOutDir: true, chunkSizeWarningLimit: 5000,
    // three.js alone in its own file: a release that only changes the game leaves it in the browser's cache. The game itself stays whole, its modules import each other in circles.
    rolldownOptions: { output: { codeSplitting: { groups: [{ name: 'three', test: /[\\/]node_modules[\\/]three[\\/]/ }] } } } },
});
