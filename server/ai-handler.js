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
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import { createClient } from '@supabase/supabase-js';
var MODEL_CACHE_TTL_MS = 5 * 60 * 1000;
var modelDiscoveryCache = new Map();
function getEnv(name) {
    var _a, _b;
    return (_b = (_a = process.env[name]) === null || _a === void 0 ? void 0 : _a.trim()) !== null && _b !== void 0 ? _b : '';
}
function getDefaultModel(provider) {
    if (provider === 'gemini')
        return getEnv('GEMINI_DEFAULT_MODEL') || 'gemini-3.5-flash-lite';
    if (provider === 'openai')
        return getEnv('OPENAI_DEFAULT_MODEL') || 'gpt-4o-mini';
    return getEnv('ANTHROPIC_DEFAULT_MODEL') || 'claude-3-5-haiku-latest';
}
var CURATED_FALLBACK_MODELS = {
    gemini: [
        { id: 'gemini-3.5-flash-lite', displayName: 'Gemini 3.5 Flash Lite' },
        { id: 'gemini-3.5-flash', displayName: 'Gemini 3.5 Flash' },
        { id: 'gemini-flash-lite-latest', displayName: 'Gemini Flash-Lite Latest' },
        { id: 'gemini-flash-latest', displayName: 'Gemini Flash Latest' },
    ],
    openai: [
        { id: 'gpt-4o-mini', displayName: 'GPT-4o mini' },
        { id: 'gpt-4o', displayName: 'GPT-4o' },
        { id: 'o3-mini', displayName: 'o3-mini' },
    ],
    anthropic: [
        { id: 'claude-3-5-haiku-latest', displayName: 'Claude 3.5 Haiku' },
        { id: 'claude-3-5-sonnet-latest', displayName: 'Claude 3.5 Sonnet' },
    ],
};
function getProviderKey(provider) {
    if (provider === 'gemini')
        return getEnv('GEMINI_API_KEY');
    if (provider === 'openai')
        return getEnv('OPENAI_API_KEY');
    return getEnv('ANTHROPIC_API_KEY');
}
function redactPrompt(text) {
    return text
        .replace(/(?:password|pin|otp|secret|api[_-]?key|token)\s*[:=]\s*\S+/gi, '[REDACTED_SECRET]')
        .replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, '[REDACTED_ID]')
        .replace(/sk-[a-zA-Z0-9]{16,}/g, '[REDACTED_KEY]');
}
function classifyProviderError(provider, status, rawMessage) {
    var lower = rawMessage.toLowerCase();
    if (lower.includes('no longer available') ||
        lower.includes('deprecated') ||
        lower.includes('decommissioned')) {
        return {
            code: 'model_deprecated',
            message: "".concat(provider.toUpperCase(), " model is deprecated or unavailable for this account: ").concat(rawMessage),
        };
    }
    if (status === 404 || lower.includes('not found') || lower.includes('not supported')) {
        return {
            code: 'model_unsupported',
            message: "".concat(provider.toUpperCase(), " model is not supported on this endpoint: ").concat(rawMessage),
        };
    }
    if (status === 429 ||
        lower.includes('quota') ||
        lower.includes('rate limit') ||
        lower.includes('resource_exhausted')) {
        return {
            code: 'quota_exceeded',
            message: "".concat(provider.toUpperCase(), " quota or rate limit reached: ").concat(rawMessage),
        };
    }
    if (status === 402 || lower.includes('billing') || lower.includes('insufficient_quota') || lower.includes('credit')) {
        return {
            code: 'billing_error',
            message: "".concat(provider.toUpperCase(), " billing or credit issue: ").concat(rawMessage),
        };
    }
    if (status === 401 || status === 403 || lower.includes('api key') || lower.includes('authentication')) {
        return {
            code: 'auth_error',
            message: "".concat(provider.toUpperCase(), " authentication failed. Verify your API key in .env.local or Vercel."),
        };
    }
    return {
        code: 'provider_error',
        message: rawMessage || "".concat(provider.toUpperCase(), " API returned HTTP ").concat(status),
    };
}
var EXCLUDED_GEMINI_PREFIXES = [
    'gemini-1.0',
    'gemini-1.5',
    'gemini-2.0',
    'gemini-2.5-flash', // Blocked for new users at inference time
];
function isUsableGeminiChatModel(id, methods) {
    if (!methods.includes('generateContent'))
        return false;
    if (id.includes('-tts') ||
        id.includes('-image') ||
        id.includes('nano-banana') ||
        id.includes('lyria-') ||
        id.includes('transcribe') ||
        id.includes('robotics') ||
        id.includes('computer-use') ||
        id.includes('embedding')) {
        return false;
    }
    if (EXCLUDED_GEMINI_PREFIXES.some(function (p) { return id === p; }))
        return false;
    return id.startsWith('gemini-') || id.startsWith('gemma-');
}
function discoverProviderModels(provider_1) {
    return __awaiter(this, arguments, void 0, function (provider, forceRefresh) {
        var apiKey, cached, controller, timer, discovered, resp, json, classified, resp, json, classified, resp, json, classified, defaultId_1, sorted, finalList, err_1;
        var _a, _b, _c, _d, _e, _f, _g, _h, _j;
        if (forceRefresh === void 0) { forceRefresh = false; }
        return __generator(this, function (_k) {
            switch (_k.label) {
                case 0:
                    apiKey = getProviderKey(provider);
                    if (!apiKey)
                        return [2 /*return*/, { models: [] }];
                    cached = modelDiscoveryCache.get(provider);
                    if (!forceRefresh && cached && Date.now() - cached.fetchedAt < MODEL_CACHE_TTL_MS) {
                        return [2 /*return*/, { models: cached.models, error: cached.error }];
                    }
                    controller = new AbortController();
                    timer = setTimeout(function () { return controller.abort(); }, 10000);
                    _k.label = 1;
                case 1:
                    _k.trys.push([1, 11, 12, 13]);
                    discovered = [];
                    if (!(provider === 'gemini')) return [3 /*break*/, 4];
                    return [4 /*yield*/, fetch("https://generativelanguage.googleapis.com/v1beta/models?key=".concat(encodeURIComponent(apiKey)), { signal: controller.signal })];
                case 2:
                    resp = _k.sent();
                    return [4 /*yield*/, resp.json()];
                case 3:
                    json = (_k.sent());
                    if (!resp.ok) {
                        classified = classifyProviderError('gemini', resp.status, (_b = (_a = json.error) === null || _a === void 0 ? void 0 : _a.message) !== null && _b !== void 0 ? _b : '');
                        return [2 /*return*/, { models: CURATED_FALLBACK_MODELS.gemini, error: classified.message }];
                    }
                    discovered = ((_c = json.models) !== null && _c !== void 0 ? _c : [])
                        .map(function (m) {
                        var _a;
                        return ({
                            id: m.name.replace(/^models\//, ''),
                            displayName: m.displayName || m.name.replace(/^models\//, ''),
                            methods: (_a = m.supportedGenerationMethods) !== null && _a !== void 0 ? _a : [],
                        });
                    })
                        .filter(function (m) { return isUsableGeminiChatModel(m.id, m.methods); })
                        .map(function (_a) {
                        var id = _a.id, displayName = _a.displayName;
                        return ({ id: id, displayName: displayName });
                    });
                    return [3 /*break*/, 10];
                case 4:
                    if (!(provider === 'openai')) return [3 /*break*/, 7];
                    return [4 /*yield*/, fetch('https://api.openai.com/v1/models', {
                            headers: { Authorization: "Bearer ".concat(apiKey) },
                            signal: controller.signal,
                        })];
                case 5:
                    resp = _k.sent();
                    return [4 /*yield*/, resp.json()];
                case 6:
                    json = (_k.sent());
                    if (!resp.ok) {
                        classified = classifyProviderError('openai', resp.status, (_e = (_d = json.error) === null || _d === void 0 ? void 0 : _d.message) !== null && _e !== void 0 ? _e : '');
                        return [2 /*return*/, { models: CURATED_FALLBACK_MODELS.openai, error: classified.message }];
                    }
                    discovered = ((_f = json.data) !== null && _f !== void 0 ? _f : [])
                        .filter(function (m) {
                        return (m.id.startsWith('gpt-') || m.id.startsWith('o1') || m.id.startsWith('o3') || m.id.startsWith('o4')) &&
                            !m.id.includes('audio') &&
                            !m.id.includes('realtime') &&
                            !m.id.includes('transcribe') &&
                            !m.id.includes('tts') &&
                            !m.id.includes('image');
                    })
                        .map(function (m) { return ({ id: m.id, displayName: m.id }); })
                        .slice(0, 25);
                    return [3 /*break*/, 10];
                case 7: return [4 /*yield*/, fetch('https://api.anthropic.com/v1/models', {
                        headers: {
                            'x-api-key': apiKey,
                            'anthropic-version': '2023-06-01',
                        },
                        signal: controller.signal,
                    })];
                case 8:
                    resp = _k.sent();
                    return [4 /*yield*/, resp.json()];
                case 9:
                    json = (_k.sent());
                    if (!resp.ok) {
                        classified = classifyProviderError('anthropic', resp.status, (_h = (_g = json.error) === null || _g === void 0 ? void 0 : _g.message) !== null && _h !== void 0 ? _h : '');
                        return [2 /*return*/, { models: CURATED_FALLBACK_MODELS.anthropic, error: classified.message }];
                    }
                    discovered = ((_j = json.data) !== null && _j !== void 0 ? _j : []).map(function (m) { return ({
                        id: m.id,
                        displayName: m.display_name || m.id,
                    }); });
                    _k.label = 10;
                case 10:
                    defaultId_1 = getDefaultModel(provider);
                    sorted = __spreadArray([], discovered, true).sort(function (a, b) {
                        if (a.id === defaultId_1)
                            return -1;
                        if (b.id === defaultId_1)
                            return 1;
                        return a.id.localeCompare(b.id);
                    });
                    finalList = sorted.length > 0 ? sorted : CURATED_FALLBACK_MODELS[provider];
                    modelDiscoveryCache.set(provider, { models: finalList, fetchedAt: Date.now() });
                    return [2 /*return*/, { models: finalList }];
                case 11:
                    err_1 = _k.sent();
                    return [2 /*return*/, {
                            models: CURATED_FALLBACK_MODELS[provider],
                            error: err_1 instanceof Error ? err_1.message : 'Model discovery failed',
                        }];
                case 12:
                    clearTimeout(timer);
                    return [7 /*endfinally*/];
                case 13: return [2 /*return*/];
            }
        });
    });
}
export function getProvidersStatusAsync() {
    return __awaiter(this, arguments, void 0, function (forceRefresh) {
        var _a, geminiRes, openaiRes, anthropicRes, pickDefault;
        var _b, _c, _d;
        if (forceRefresh === void 0) { forceRefresh = false; }
        return __generator(this, function (_e) {
            switch (_e.label) {
                case 0: return [4 /*yield*/, Promise.all([
                        discoverProviderModels('gemini', forceRefresh),
                        discoverProviderModels('openai', forceRefresh),
                        discoverProviderModels('anthropic', forceRefresh),
                    ])];
                case 1:
                    _a = _e.sent(), geminiRes = _a[0], openaiRes = _a[1], anthropicRes = _a[2];
                    pickDefault = function (provider, list) {
                        var _a, _b;
                        var preferred = getDefaultModel(provider);
                        if (list.some(function (m) { return m.id === preferred; }))
                            return preferred;
                        return (_b = (_a = list[0]) === null || _a === void 0 ? void 0 : _a.id) !== null && _b !== void 0 ? _b : preferred;
                    };
                    return [2 /*return*/, {
                            status: 200,
                            body: {
                                ok: true,
                                backend: 'm360-ai-proxy',
                                providers: {
                                    gemini: {
                                        configured: Boolean(getProviderKey('gemini')),
                                        models: geminiRes.models.map(function (m) { return m.id; }),
                                        modelDetails: geminiRes.models,
                                        defaultModel: pickDefault('gemini', geminiRes.models),
                                        discoveryError: (_b = geminiRes.error) !== null && _b !== void 0 ? _b : null,
                                    },
                                    openai: {
                                        configured: Boolean(getProviderKey('openai')),
                                        models: openaiRes.models.map(function (m) { return m.id; }),
                                        modelDetails: openaiRes.models,
                                        defaultModel: pickDefault('openai', openaiRes.models),
                                        discoveryError: (_c = openaiRes.error) !== null && _c !== void 0 ? _c : null,
                                    },
                                    anthropic: {
                                        configured: Boolean(getProviderKey('anthropic')),
                                        models: anthropicRes.models.map(function (m) { return m.id; }),
                                        modelDetails: anthropicRes.models,
                                        defaultModel: pickDefault('anthropic', anthropicRes.models),
                                        discoveryError: (_d = anthropicRes.error) !== null && _d !== void 0 ? _d : null,
                                    },
                                },
                                timestamp: new Date().toISOString(),
                            },
                        }];
            }
        });
    });
}
export function getProvidersStatus() {
    return {
        status: 200,
        body: {
            ok: true,
            backend: 'm360-ai-proxy',
            providers: {
                gemini: {
                    configured: Boolean(getProviderKey('gemini')),
                    models: getProviderKey('gemini') ? CURATED_FALLBACK_MODELS.gemini.map(function (m) { return m.id; }) : [],
                    defaultModel: getDefaultModel('gemini'),
                },
                openai: {
                    configured: Boolean(getProviderKey('openai')),
                    models: getProviderKey('openai') ? CURATED_FALLBACK_MODELS.openai.map(function (m) { return m.id; }) : [],
                    defaultModel: getDefaultModel('openai'),
                },
                anthropic: {
                    configured: Boolean(getProviderKey('anthropic')),
                    models: getProviderKey('anthropic') ? CURATED_FALLBACK_MODELS.anthropic.map(function (m) { return m.id; }) : [],
                    defaultModel: getDefaultModel('anthropic'),
                },
            },
            timestamp: new Date().toISOString(),
        },
    };
}
export function handleAIRequest(authHeader, payload) {
    return __awaiter(this, void 0, void 0, function () {
        var supabaseUrl, serviceKey, token, admin, _a, userData, userErr, provider, moduleScope, apiKey, envVar, rawPrompt, safePrompt, targetModel, controller, timer, interResp, interJson, outputStep, text_1, rawText_1, json_1, classified, resp_1, rawText_2, json_2, errObj, classified, candidates, text, resp_2, rawText_3, json_3, errObj, classified, choices, usage, resp, rawText, json, errObj, classified, content, err_2, isAbort;
        var _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0, _1, _2;
        return __generator(this, function (_3) {
            switch (_3.label) {
                case 0:
                    if (payload.action === 'status') {
                        return [2 /*return*/, getProvidersStatusAsync()];
                    }
                    supabaseUrl = getEnv('SUPABASE_URL') || getEnv('VITE_SUPABASE_URL');
                    serviceKey = getEnv('SUPABASE_SERVICE_ROLE_KEY');
                    if (!supabaseUrl || !serviceKey) {
                        return [2 /*return*/, {
                                status: 500,
                                body: { ok: false, error: 'Server Supabase configuration missing (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY).' },
                            }];
                    }
                    if (!(authHeader === null || authHeader === void 0 ? void 0 : authHeader.startsWith('Bearer '))) {
                        return [2 /*return*/, {
                                status: 401,
                                body: { ok: false, error: 'Authentication required. Please sign in to M360.' },
                            }];
                    }
                    token = authHeader.slice(7).trim();
                    admin = createClient(supabaseUrl, serviceKey, {
                        auth: { autoRefreshToken: false, persistSession: false },
                    });
                    return [4 /*yield*/, admin.auth.getUser(token)];
                case 1:
                    _a = _3.sent(), userData = _a.data, userErr = _a.error;
                    if (userErr || !userData.user) {
                        return [2 /*return*/, {
                                status: 401,
                                body: { ok: false, error: 'Session is invalid or expired. Please sign in again.' },
                            }];
                    }
                    provider = (_b = payload.provider) !== null && _b !== void 0 ? _b : 'gemini';
                    if (!['gemini', 'openai', 'anthropic'].includes(provider)) {
                        return [2 /*return*/, { status: 400, body: { ok: false, error: "Unsupported AI provider: ".concat(provider) } }];
                    }
                    moduleScope = ((_c = payload.moduleScope) !== null && _c !== void 0 ? _c : 'general').toLowerCase();
                    // Strict Level 0 enforcement server-side
                    if (['journal', 'jrn', 'medical_vault'].includes(moduleScope)) {
                        return [2 /*return*/, {
                                status: 403,
                                body: {
                                    ok: false,
                                    error: 'AI access is strictly prohibited for Level 0 private modules (Journal & Medical Vault).',
                                },
                            }];
                    }
                    apiKey = getProviderKey(provider);
                    if (!apiKey) {
                        envVar = provider === 'gemini'
                            ? 'GEMINI_API_KEY'
                            : provider === 'openai'
                                ? 'OPENAI_API_KEY'
                                : 'ANTHROPIC_API_KEY';
                        return [2 /*return*/, {
                                status: 503,
                                body: {
                                    ok: false,
                                    configured: false,
                                    provider: provider,
                                    error: "".concat(envVar, " is not configured in the server environment (.env.local or Vercel). Add it server-side (without VITE_ prefix) and restart the server."),
                                },
                            }];
                    }
                    rawPrompt = payload.action === 'test'
                        ? 'Respond with a single word: OK'
                        : (_e = (_d = payload.prompt) === null || _d === void 0 ? void 0 : _d.trim()) !== null && _e !== void 0 ? _e : '';
                    if (!rawPrompt) {
                        return [2 /*return*/, { status: 400, body: { ok: false, error: 'Prompt message cannot be empty.' } }];
                    }
                    safePrompt = redactPrompt(rawPrompt);
                    targetModel = ((_f = payload.model) === null || _f === void 0 ? void 0 : _f.trim()) || getDefaultModel(provider);
                    controller = new AbortController();
                    timer = setTimeout(function () { return controller.abort(); }, 30000);
                    _3.label = 2;
                case 2:
                    _3.trys.push([2, 16, 17, 18]);
                    if (!(provider === 'gemini')) return [3 /*break*/, 10];
                    if (!(payload.useInteractionsApi !== false)) return [3 /*break*/, 7];
                    return [4 /*yield*/, fetch("https://generativelanguage.googleapis.com/v1beta/interactions?key=".concat(encodeURIComponent(apiKey)), {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            signal: controller.signal,
                            body: JSON.stringify({
                                model: targetModel,
                                input: safePrompt,
                            }),
                        })];
                case 3:
                    interResp = _3.sent();
                    if (!interResp.ok) return [3 /*break*/, 5];
                    return [4 /*yield*/, interResp.json()];
                case 4:
                    interJson = (_3.sent());
                    outputStep = (_g = interJson.steps) === null || _g === void 0 ? void 0 : _g.find(function (s) { return s.type === 'model_output'; });
                    text_1 = (_j = (_h = outputStep === null || outputStep === void 0 ? void 0 : outputStep.content) === null || _h === void 0 ? void 0 : _h.map(function (c) { var _a; return (_a = c.text) !== null && _a !== void 0 ? _a : ''; }).join('')) !== null && _j !== void 0 ? _j : '';
                    if (text_1) {
                        return [2 /*return*/, {
                                status: 200,
                                body: {
                                    ok: true,
                                    configured: true,
                                    provider: provider,
                                    model: interJson.model || targetModel,
                                    apiMode: 'interactions',
                                    tokensUsed: (_l = (_k = interJson.usage) === null || _k === void 0 ? void 0 : _k.total_tokens) !== null && _l !== void 0 ? _l : 0,
                                    text: text_1,
                                },
                            }];
                    }
                    return [3 /*break*/, 7];
                case 5:
                    if (!(interResp.status !== 404)) return [3 /*break*/, 7];
                    return [4 /*yield*/, interResp.text()];
                case 6:
                    rawText_1 = _3.sent();
                    json_1 = rawText_1 ? JSON.parse(rawText_1) : {};
                    classified = classifyProviderError('gemini', interResp.status, (_o = (_m = json_1.error) === null || _m === void 0 ? void 0 : _m.message) !== null && _o !== void 0 ? _o : '');
                    return [2 /*return*/, {
                            status: interResp.status,
                            body: { ok: false, provider: provider, model: targetModel, errorCode: classified.code, error: classified.message },
                        }];
                case 7: return [4 /*yield*/, fetch("https://generativelanguage.googleapis.com/v1beta/models/".concat(encodeURIComponent(targetModel), ":generateContent?key=").concat(encodeURIComponent(apiKey)), {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        signal: controller.signal,
                        body: JSON.stringify({
                            contents: [{ role: 'user', parts: [{ text: safePrompt }] }],
                        }),
                    })];
                case 8:
                    resp_1 = _3.sent();
                    return [4 /*yield*/, resp_1.text()];
                case 9:
                    rawText_2 = _3.sent();
                    json_2 = rawText_2 ? JSON.parse(rawText_2) : {};
                    if (!resp_1.ok) {
                        errObj = json_2.error;
                        classified = classifyProviderError('gemini', resp_1.status, (_p = errObj === null || errObj === void 0 ? void 0 : errObj.message) !== null && _p !== void 0 ? _p : '');
                        return [2 /*return*/, {
                                status: resp_1.status,
                                body: { ok: false, provider: provider, model: targetModel, errorCode: classified.code, error: classified.message },
                            }];
                    }
                    candidates = json_2.candidates;
                    text = (_u = (_t = (_s = (_r = (_q = candidates === null || candidates === void 0 ? void 0 : candidates[0]) === null || _q === void 0 ? void 0 : _q.content) === null || _r === void 0 ? void 0 : _r.parts) === null || _s === void 0 ? void 0 : _s[0]) === null || _t === void 0 ? void 0 : _t.text) !== null && _u !== void 0 ? _u : '';
                    return [2 /*return*/, {
                            status: 200,
                            body: { ok: true, configured: true, provider: provider, model: targetModel, apiMode: 'generateContent', text: text },
                        }];
                case 10:
                    if (!(provider === 'openai')) return [3 /*break*/, 13];
                    return [4 /*yield*/, fetch('https://api.openai.com/v1/chat/completions', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                Authorization: "Bearer ".concat(apiKey),
                            },
                            signal: controller.signal,
                            body: JSON.stringify({
                                model: targetModel,
                                messages: [{ role: 'user', content: safePrompt }],
                            }),
                        })];
                case 11:
                    resp_2 = _3.sent();
                    return [4 /*yield*/, resp_2.text()];
                case 12:
                    rawText_3 = _3.sent();
                    json_3 = rawText_3 ? JSON.parse(rawText_3) : {};
                    if (!resp_2.ok) {
                        errObj = json_3.error;
                        classified = classifyProviderError('openai', resp_2.status, (_v = errObj === null || errObj === void 0 ? void 0 : errObj.message) !== null && _v !== void 0 ? _v : '');
                        return [2 /*return*/, {
                                status: resp_2.status,
                                body: { ok: false, provider: provider, model: targetModel, errorCode: classified.code, error: classified.message },
                            }];
                    }
                    choices = json_3.choices;
                    usage = json_3.usage;
                    return [2 /*return*/, {
                            status: 200,
                            body: {
                                ok: true,
                                configured: true,
                                provider: provider,
                                model: targetModel,
                                text: (_y = (_x = (_w = choices === null || choices === void 0 ? void 0 : choices[0]) === null || _w === void 0 ? void 0 : _w.message) === null || _x === void 0 ? void 0 : _x.content) !== null && _y !== void 0 ? _y : '',
                                tokensUsed: (_z = usage === null || usage === void 0 ? void 0 : usage.total_tokens) !== null && _z !== void 0 ? _z : 0,
                            },
                        }];
                case 13: return [4 /*yield*/, fetch('https://api.anthropic.com/v1/messages', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'x-api-key': apiKey,
                            'anthropic-version': '2023-06-01',
                        },
                        signal: controller.signal,
                        body: JSON.stringify({
                            model: targetModel,
                            max_tokens: 1024,
                            messages: [{ role: 'user', content: safePrompt }],
                        }),
                    })];
                case 14:
                    resp = _3.sent();
                    return [4 /*yield*/, resp.text()];
                case 15:
                    rawText = _3.sent();
                    json = rawText ? JSON.parse(rawText) : {};
                    if (!resp.ok) {
                        errObj = json.error;
                        classified = classifyProviderError('anthropic', resp.status, (_0 = errObj === null || errObj === void 0 ? void 0 : errObj.message) !== null && _0 !== void 0 ? _0 : '');
                        return [2 /*return*/, {
                                status: resp.status,
                                body: { ok: false, provider: provider, model: targetModel, errorCode: classified.code, error: classified.message },
                            }];
                    }
                    content = json.content;
                    return [2 /*return*/, {
                            status: 200,
                            body: {
                                ok: true,
                                configured: true,
                                provider: provider,
                                model: targetModel,
                                text: (_2 = (_1 = content === null || content === void 0 ? void 0 : content[0]) === null || _1 === void 0 ? void 0 : _1.text) !== null && _2 !== void 0 ? _2 : '',
                            },
                        }];
                case 16:
                    err_2 = _3.sent();
                    isAbort = err_2 instanceof Error && err_2.name === 'AbortError';
                    return [2 /*return*/, {
                            status: isAbort ? 504 : 502,
                            body: {
                                ok: false,
                                provider: provider,
                                model: targetModel,
                                error: isAbort
                                    ? "".concat(provider, " request timed out after 30 seconds.")
                                    : err_2 instanceof Error
                                        ? err_2.message
                                        : "Failed to reach ".concat(provider, " API"),
                            },
                        }];
                case 17:
                    clearTimeout(timer);
                    return [7 /*endfinally*/];
                case 18: return [2 /*return*/];
            }
        });
    });
}
