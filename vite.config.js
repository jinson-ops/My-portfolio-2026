import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Serves user-supplied files from ./assets at /assets/* during dev
 * and mirrors them into dist/assets/ on build, avoiding collision
 * with Vite's hashed bundle directory (dist/_bundle).
 */
function serveAndCopyRootAssets() {
  const rootAssetsDir = path.resolve(process.cwd(), 'assets');
  const mimeTypes = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.avif': 'image/avif',
    '.svg': 'image/svg+xml',
    '.gif': 'image/gif',
  };

  return {
    name: 'serve-root-assets',
    configureServer(server) {
      server.middlewares.use('/assets', (req, res, next) => {
        const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
        const safeRel = path.normalize(reqPath).replace(/^(\.\.(\/|\\|$))+/, '');
        const fullPath = path.join(rootAssetsDir, safeRel);
        if (!fullPath.startsWith(rootAssetsDir)) return next();

        if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
          const ext = path.extname(fullPath).toLowerCase();
          res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
          fs.createReadStream(fullPath).pipe(res);
          return;
        }
        next();
      });
    },
    writeBundle(options) {
      if (!fs.existsSync(rootAssetsDir)) return;
      const outDir = options.dir || path.resolve(process.cwd(), 'dist');
      const targetDir = path.join(outDir, 'assets');
      const entries = fs.readdirSync(rootAssetsDir, { withFileTypes: true });
      if (!entries.length) return;
      fs.mkdirSync(targetDir, { recursive: true });
      for (const entry of entries) {
        if (entry.isFile()) {
          fs.copyFileSync(path.join(rootAssetsDir, entry.name), path.join(targetDir, entry.name));
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), serveAndCopyRootAssets()],
  build: {
    assetsDir: '_bundle',
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
          motion: ['gsap', 'lenis'],
        },
      },
    },
  },
});
