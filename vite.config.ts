import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { getProvidersStatusAsync, handleAIRequest, type AIRequestPayload } from './server/ai-handler';

function loadServerEnvLocal() {
  const envPath = path.resolve(__dirname, '.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i === -1) continue;
    const k = t.slice(0, i).trim();
    const v = t.slice(i + 1).trim();
    if (!process.env[k]) process.env[k] = v;
  }
}

function m360LocalApiPlugin(): Plugin {
  return {
    name: 'm360-local-api-proxy',
    configureServer(server) {
      loadServerEnvLocal();
      server.middlewares.use(async (req, res, next) => {
        const url = (req.url ?? '').split('?')[0];
        if (url !== '/api/ai' && url !== '/api/ai/status' && url !== '/api/ai/test') {
          return next();
        }

        res.setHeader('Content-Type', 'application/json; charset=utf-8');

        if (req.method === 'GET' || url === '/api/ai/status') {
          const forceRefresh = (req.url ?? '').includes('refresh=1');
          const out = await getProvidersStatusAsync(forceRefresh);
          res.statusCode = out.status;
          res.end(JSON.stringify(out.body));
          return;
        }

        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ ok: false, error: 'Method not allowed' }));
          return;
        }

        let raw = '';
        req.on('data', (chunk) => {
          raw += chunk;
        });
        req.on('end', async () => {
          try {
            const payload: AIRequestPayload = raw ? JSON.parse(raw) : {};
            if (url === '/api/ai/test') payload.action = 'test';
            const out = await handleAIRequest(req.headers.authorization, payload);
            res.statusCode = out.status;
            res.end(JSON.stringify(out.body));
          } catch (err) {
            res.statusCode = 400;
            res.end(
              JSON.stringify({
                ok: false,
                error: err instanceof Error ? err.message : 'Invalid JSON request body',
              }),
            );
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    m360LocalApiPlugin(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/*.svg'],
      manifest: {
        name: 'M360 — Personal Life Operating System',
        short_name: 'M360',
        description: 'Your Life. In Every Dimension. Private Personal Life Operating System.',
        theme_color: '#080D1B',
        background_color: '#080D1B',
        display: 'standalone',
        orientation: 'any',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: '/icons/icon-192.svg',
            sizes: '192x192',
            type: 'image/svg+xml',
            purpose: 'any',
          },
          {
            src: '/icons/icon-512.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any',
          },
          {
            src: '/icons/maskable-512.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        cleanupOutdatedCaches: true,
        skipWaiting: true,
        clientsClaim: true,
        globPatterns: ['**/*.{js,css,html,ico,svg,woff2}'],
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'm360-fonts',
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          query: ['@tanstack/react-query', 'zustand'],
          charts: ['recharts'],
          supabase: ['@supabase/supabase-js'],
          offline: ['dexie', 'dexie-react-hooks'],
        },
      },
    },
  },
});
