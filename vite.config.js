import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/**
 * GitHub Pages only serves static files, so every client-side route needs a
 * real entry document. Mirror index.html into each route directory and into
 * 404.html (the SPA fallback) once the bundle has been written.
 *
 * The domain root is the static landing page (`landing/index.html`), so the
 * React portfolio is published at /portfolio. Its entry document is copied
 * before the root index.html is replaced.
 */
const SPA_ROUTES = ['portfolio', 'pageforipad', 'nika'];
const LANDING_PAGE = 'landing/index.html';

function githubPagesRoutes() {
  let root = process.cwd();
  let outDir = 'dist';

  return {
    name: 'github-pages-routes',
    apply: 'build',
    configResolved(config) {
      root = config.root;
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const source = path.join(outDir, 'index.html');
      if (!fs.existsSync(source)) return;

      const html = fs.readFileSync(source, 'utf8');

      for (const route of SPA_ROUTES) {
        const nested = path.join(outDir, route);
        fs.mkdirSync(nested, { recursive: true });
        fs.writeFileSync(path.join(nested, 'index.html'), html);
      }

      fs.writeFileSync(path.join(outDir, '404.html'), html);
      // Keep GitHub Pages from running Jekyll over the hashed asset names.
      fs.writeFileSync(path.join(outDir, '.nojekyll'), '');

      // The root of the domain is the standalone landing page.
      const landing = path.join(root, LANDING_PAGE);
      if (fs.existsSync(landing)) {
        fs.copyFileSync(landing, path.join(outDir, 'index.html'));
      }
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), githubPagesRoutes()],
});
