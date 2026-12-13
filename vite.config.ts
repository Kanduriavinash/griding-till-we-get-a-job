import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Dev-only middleware that persists JSON updates under public/data/ directly
 * to disk so local edits stay synced with the repository workspace.
 */
function localDataSyncPlugin(): Plugin {
  return {
    name: 'local-data-sync',
    configureServer(server) {
      server.middlewares.use('/__local-sync', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }

        let rawBody = '';
        req.on('data', (chunk: Buffer | string) => {
          rawBody += String(chunk);
        });

        req.on('end', () => {
          try {
            const payload = JSON.parse(rawBody) as { path?: string; content?: unknown };
            if (!payload.path || payload.content === undefined) {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: 'Missing path or content' }));
              return;
            }

            const normalized = payload.path.replace(/\\/g, '/').replace(/^\/+/, '');
            if (!normalized.startsWith('public/data/') || normalized.includes('..')) {
              res.statusCode = 403;
              res.end(JSON.stringify({ error: 'Forbidden path' }));
              return;
            }

            const targetFile = path.resolve(process.cwd(), normalized);
            fs.mkdirSync(path.dirname(targetFile), { recursive: true });
            const serialized =
              typeof payload.content === 'string'
                ? payload.content
                : JSON.stringify(payload.content, null, 2) + '\n';
            fs.writeFileSync(targetFile, serialized, 'utf8');

            res.setHeader('Content-Type', 'application/json');
            res.statusCode = 200;
            res.end(JSON.stringify({ ok: true, path: normalized }));
          } catch (err) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: (err as Error).message }));
          }
        });
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), localDataSyncPlugin()],
  server: {
    watch: {
      ignored: ['**/public/data/**'],
    },
  },
});
