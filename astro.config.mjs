import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { defineConfig } from 'astro/config';

const types = { '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.wasm': 'application/wasm' };

// `astro dev` has no search index of its own, so serve the one from the last `npm run build`.
const searchInDev = {
  name: 'search-in-dev',
  hooks: {
    'astro:server:setup': ({ server }) => {
      server.middlewares.use(async (req, res, next) => {
        const path = req.url.split('?')[0];
        if (!/^\/pagefind\/(?:[\w-]+\/)?[\w.-]+$/.test(path) || path.includes('..')) return next();
        try {
          const body = await readFile(new URL(`./dist${path}`, import.meta.url));
          res.setHeader('Content-Type', types[extname(path)] ?? 'application/octet-stream');
          res.setHeader('Cache-Control', 'no-cache');
          res.end(body);
        } catch {
          next();
        }
      });
    },
  },
};

export default defineConfig({
  site: 'https://symbol-encyclopedia.github.io',
  output: 'static',
  trailingSlash: 'always',
  integrations: [searchInDev],
});
