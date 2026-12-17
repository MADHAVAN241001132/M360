var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { getProvidersStatusAsync, handleAIRequest } from './server/ai-handler';
function loadServerEnvLocal() {
    var envPath = path.resolve(__dirname, '.env.local');
    if (!fs.existsSync(envPath))
        return;
    for (var _i = 0, _a = fs.readFileSync(envPath, 'utf8').split(/\r?\n/); _i < _a.length; _i++) {
        var line = _a[_i];
        var t = line.trim();
        if (!t || t.startsWith('#'))
            continue;
        var i = t.indexOf('=');
        if (i === -1)
            continue;
        var k = t.slice(0, i).trim();
        var v = t.slice(i + 1).trim();
        if (!process.env[k])
            process.env[k] = v;
    }
}
function m360LocalApiPlugin() {
    return {
        name: 'm360-local-api-proxy',
        configureServer: function (server) {
            var _this = this;
            loadServerEnvLocal();
            server.middlewares.use(function (req, res, next) { return __awaiter(_this, void 0, void 0, function () {
                var url, forceRefresh, out, raw;
                var _this = this;
                var _a, _b;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            url = ((_a = req.url) !== null && _a !== void 0 ? _a : '').split('?')[0];
                            if (url !== '/api/ai' && url !== '/api/ai/status' && url !== '/api/ai/test') {
                                return [2 /*return*/, next()];
                            }
                            res.setHeader('Content-Type', 'application/json; charset=utf-8');
                            if (!(req.method === 'GET' || url === '/api/ai/status')) return [3 /*break*/, 2];
                            forceRefresh = ((_b = req.url) !== null && _b !== void 0 ? _b : '').includes('refresh=1');
                            return [4 /*yield*/, getProvidersStatusAsync(forceRefresh)];
                        case 1:
                            out = _c.sent();
                            res.statusCode = out.status;
                            res.end(JSON.stringify(out.body));
                            return [2 /*return*/];
                        case 2:
                            if (req.method !== 'POST') {
                                res.statusCode = 405;
                                res.end(JSON.stringify({ ok: false, error: 'Method not allowed' }));
                                return [2 /*return*/];
                            }
                            raw = '';
                            req.on('data', function (chunk) {
                                raw += chunk;
                            });
                            req.on('end', function () { return __awaiter(_this, void 0, void 0, function () {
                                var payload, out, err_1;
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0:
                                            _a.trys.push([0, 2, , 3]);
                                            payload = raw ? JSON.parse(raw) : {};
                                            if (url === '/api/ai/test')
                                                payload.action = 'test';
                                            return [4 /*yield*/, handleAIRequest(req.headers.authorization, payload)];
                                        case 1:
                                            out = _a.sent();
                                            res.statusCode = out.status;
                                            res.end(JSON.stringify(out.body));
                                            return [3 /*break*/, 3];
                                        case 2:
                                            err_1 = _a.sent();
                                            res.statusCode = 400;
                                            res.end(JSON.stringify({
                                                ok: false,
                                                error: err_1 instanceof Error ? err_1.message : 'Invalid JSON request body',
                                            }));
                                            return [3 /*break*/, 3];
                                        case 3: return [2 /*return*/];
                                    }
                                });
                            }); });
                            return [2 /*return*/];
                    }
                });
            }); });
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
