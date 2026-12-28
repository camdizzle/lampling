import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
/** The cache lies in the tree itself: several trees share one node_modules by a link, and two servers must not clear each other's. */
export default defineConfig({ cacheDir: '.vite', base: './', plugins: [viteSingleFile()], build: { target: 'es2022', assetsInlineLimit: 1e8 } });
