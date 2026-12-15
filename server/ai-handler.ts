import { createClient } from '@supabase/supabase-js';

export type AIProvider = 'gemini' | 'openai' | 'anthropic';

export interface AIRequestPayload {
  provider?: AIProvider;
  model?: string;
  prompt?: string;
  moduleScope?: string;
  action?: 'chat' | 'status' | 'test';
  useInteractionsApi?: boolean;
}

export interface AIHandlerResponse {
  status: number;
  body: Record<string, unknown>;
}

export interface DiscoveredModel {
  id: string;
  displayName: string;
}

interface ProviderCacheEntry {
  models: DiscoveredModel[];
  fetchedAt: number;
  error?: string;
}

const MODEL_CACHE_TTL_MS = 5 * 60 * 1000;
const modelDiscoveryCache = new Map<AIProvider, ProviderCacheEntry>();

function getEnv(name: string): string {
  return process.env[name]?.trim() ?? '';
}

function getDefaultModel(provider: AIProvider): string {
  if (provider === 'gemini') return getEnv('GEMINI_DEFAULT_MODEL') || 'gemini-3.5-flash-lite';
  if (provider === 'openai') return getEnv('OPENAI_DEFAULT_MODEL') || 'gpt-4o-mini';
  return getEnv('ANTHROPIC_DEFAULT_MODEL') || 'claude-3-5-haiku-latest';
}

const CURATED_FALLBACK_MODELS: Record<AIProvider, DiscoveredModel[]> = {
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

function getProviderKey(provider: AIProvider): string {
  if (provider === 'gemini') return getEnv('GEMINI_API_KEY');
  if (provider === 'openai') return getEnv('OPENAI_API_KEY');
  return getEnv('ANTHROPIC_API_KEY');
}

function redactPrompt(text: string): string {
  return text
    .replace(/(?:password|pin|otp|secret|api[_-]?key|token)\s*[:=]\s*\S+/gi, '[REDACTED_SECRET]')
    .replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, '[REDACTED_ID]')
    .replace(/sk-[a-zA-Z0-9]{16,}/g, '[REDACTED_KEY]');
}

function classifyProviderError(
  provider: AIProvider,
  status: number,
  rawMessage: string,
): { code: string; message: string } {
  const lower = rawMessage.toLowerCase();
  if (
    lower.includes('no longer available') ||
    lower.includes('deprecated') ||
    lower.includes('decommissioned')
  ) {
    return {
      code: 'model_deprecated',
      message: `${provider.toUpperCase()} model is deprecated or unavailable for this account: ${rawMessage}`,
    };
  }
  if (status === 404 || lower.includes('not found') || lower.includes('not supported')) {
    return {
      code: 'model_unsupported',
      message: `${provider.toUpperCase()} model is not supported on this endpoint: ${rawMessage}`,
    };
  }
  if (
    status === 429 ||
    lower.includes('quota') ||
    lower.includes('rate limit') ||
    lower.includes('resource_exhausted')
  ) {
    return {
      code: 'quota_exceeded',
      message: `${provider.toUpperCase()} quota or rate limit reached: ${rawMessage}`,
    };
  }
  if (status === 402 || lower.includes('billing') || lower.includes('insufficient_quota') || lower.includes('credit')) {
    return {
      code: 'billing_error',
      message: `${provider.toUpperCase()} billing or credit issue: ${rawMessage}`,
    };
  }
  if (status === 401 || status === 403 || lower.includes('api key') || lower.includes('authentication')) {
    return {
      code: 'auth_error',
      message: `${provider.toUpperCase()} authentication failed. Verify your API key in .env.local or Vercel.`,
    };
  }
  return {
    code: 'provider_error',
    message: rawMessage || `${provider.toUpperCase()} API returned HTTP ${status}`,
  };
}

const EXCLUDED_GEMINI_PREFIXES = [
  'gemini-1.0',
  'gemini-1.5',
  'gemini-2.0',
  'gemini-2.5-flash', // Blocked for new users at inference time
];

function isUsableGeminiChatModel(id: string, methods: string[]): boolean {
  if (!methods.includes('generateContent')) return false;
  if (
    id.includes('-tts') ||
    id.includes('-image') ||
    id.includes('nano-banana') ||
    id.includes('lyria-') ||
    id.includes('transcribe') ||
    id.includes('robotics') ||
    id.includes('computer-use') ||
    id.includes('embedding')
  ) {
    return false;
  }
  if (EXCLUDED_GEMINI_PREFIXES.some((p) => id === p)) return false;
  return id.startsWith('gemini-') || id.startsWith('gemma-');
}

async function discoverProviderModels(
  provider: AIProvider,
  forceRefresh = false,
): Promise<{ models: DiscoveredModel[]; error?: string }> {
  const apiKey = getProviderKey(provider);
  if (!apiKey) return { models: [] };

  const cached = modelDiscoveryCache.get(provider);
  if (!forceRefresh && cached && Date.now() - cached.fetchedAt < MODEL_CACHE_TTL_MS) {
    return { models: cached.models, error: cached.error };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);

  try {
    let discovered: DiscoveredModel[] = [];

    if (provider === 'gemini') {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`,
        { signal: controller.signal },
      );
      const json = (await resp.json()) as {
        models?: Array<{ name: string; displayName?: string; supportedGenerationMethods?: string[] }>;
        error?: { message?: string };
      };
      if (!resp.ok) {
        const classified = classifyProviderError('gemini', resp.status, json.error?.message ?? '');
        return { models: CURATED_FALLBACK_MODELS.gemini, error: classified.message };
      }
      discovered = (json.models ?? [])
        .map((m) => ({
          id: m.name.replace(/^models\//, ''),
          displayName: m.displayName || m.name.replace(/^models\//, ''),
          methods: m.supportedGenerationMethods ?? [],
        }))
        .filter((m) => isUsableGeminiChatModel(m.id, m.methods))
        .map(({ id, displayName }) => ({ id, displayName }));
    } else if (provider === 'openai') {
      const resp = await fetch('https://api.openai.com/v1/models', {
        headers: { Authorization: `Bearer ${apiKey}` },
        signal: controller.signal,
      });
      const json = (await resp.json()) as {
        data?: Array<{ id: string }>;
        error?: { message?: string };
      };
      if (!resp.ok) {
        const classified = classifyProviderError('openai', resp.status, json.error?.message ?? '');
        return { models: CURATED_FALLBACK_MODELS.openai, error: classified.message };
      }
      discovered = (json.data ?? [])
        .filter(
          (m) =>
            (m.id.startsWith('gpt-') || m.id.startsWith('o1') || m.id.startsWith('o3') || m.id.startsWith('o4')) &&
            !m.id.includes('audio') &&
            !m.id.includes('realtime') &&
            !m.id.includes('transcribe') &&
            !m.id.includes('tts') &&
            !m.id.includes('image'),
        )
        .map((m) => ({ id: m.id, displayName: m.id }))
        .slice(0, 25);
    } else {
      const resp = await fetch('https://api.anthropic.com/v1/models', {
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        signal: controller.signal,
      });
      const json = (await resp.json()) as {
        data?: Array<{ id: string; display_name?: string }>;
        error?: { message?: string };
      };
      if (!resp.ok) {
        const classified = classifyProviderError('anthropic', resp.status, json.error?.message ?? '');
        return { models: CURATED_FALLBACK_MODELS.anthropic, error: classified.message };
      }
      discovered = (json.data ?? []).map((m) => ({
        id: m.id,
        displayName: m.display_name || m.id,
      }));
    }

    const defaultId = getDefaultModel(provider);
    const sorted = [...discovered].sort((a, b) => {
      if (a.id === defaultId) return -1;
      if (b.id === defaultId) return 1;
      return a.id.localeCompare(b.id);
    });

    const finalList = sorted.length > 0 ? sorted : CURATED_FALLBACK_MODELS[provider];
    modelDiscoveryCache.set(provider, { models: finalList, fetchedAt: Date.now() });
    return { models: finalList };
  } catch (err) {
    return {
      models: CURATED_FALLBACK_MODELS[provider],
      error: err instanceof Error ? err.message : 'Model discovery failed',
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function getProvidersStatusAsync(forceRefresh = false): Promise<AIHandlerResponse> {
  const [geminiRes, openaiRes, anthropicRes] = await Promise.all([
    discoverProviderModels('gemini', forceRefresh),
    discoverProviderModels('openai', forceRefresh),
    discoverProviderModels('anthropic', forceRefresh),
  ]);

  const pickDefault = (provider: AIProvider, list: DiscoveredModel[]) => {
    const preferred = getDefaultModel(provider);
    if (list.some((m) => m.id === preferred)) return preferred;
    return list[0]?.id ?? preferred;
  };

  return {
    status: 200,
    body: {
      ok: true,
      backend: 'm360-ai-proxy',
      providers: {
        gemini: {
          configured: Boolean(getProviderKey('gemini')),
          models: geminiRes.models.map((m) => m.id),
          modelDetails: geminiRes.models,
          defaultModel: pickDefault('gemini', geminiRes.models),
          discoveryError: geminiRes.error ?? null,
        },
        openai: {
          configured: Boolean(getProviderKey('openai')),
          models: openaiRes.models.map((m) => m.id),
          modelDetails: openaiRes.models,
          defaultModel: pickDefault('openai', openaiRes.models),
          discoveryError: openaiRes.error ?? null,
        },
        anthropic: {
          configured: Boolean(getProviderKey('anthropic')),
          models: anthropicRes.models.map((m) => m.id),
          modelDetails: anthropicRes.models,
          defaultModel: pickDefault('anthropic', anthropicRes.models),
          discoveryError: anthropicRes.error ?? null,
        },
      },
      timestamp: new Date().toISOString(),
    },
  };
}

export function getProvidersStatus(): AIHandlerResponse {
  return {
    status: 200,
    body: {
      ok: true,
      backend: 'm360-ai-proxy',
      providers: {
        gemini: {
          configured: Boolean(getProviderKey('gemini')),
          models: getProviderKey('gemini') ? CURATED_FALLBACK_MODELS.gemini.map((m) => m.id) : [],
          defaultModel: getDefaultModel('gemini'),
        },
        openai: {
          configured: Boolean(getProviderKey('openai')),
          models: getProviderKey('openai') ? CURATED_FALLBACK_MODELS.openai.map((m) => m.id) : [],
          defaultModel: getDefaultModel('openai'),
        },
        anthropic: {
          configured: Boolean(getProviderKey('anthropic')),
          models: getProviderKey('anthropic') ? CURATED_FALLBACK_MODELS.anthropic.map((m) => m.id) : [],
          defaultModel: getDefaultModel('anthropic'),
        },
      },
      timestamp: new Date().toISOString(),
    },
  };
}

export async function handleAIRequest(
  authHeader: string | undefined,
  payload: AIRequestPayload,
): Promise<AIHandlerResponse> {
  if (payload.action === 'status') {
    return getProvidersStatusAsync();
  }

  const supabaseUrl = getEnv('SUPABASE_URL') || getEnv('VITE_SUPABASE_URL');
  const serviceKey = getEnv('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceKey) {
    return {
      status: 500,
      body: { ok: false, error: 'Server Supabase configuration missing (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY).' },
    };
  }

  if (!authHeader?.startsWith('Bearer ')) {
    return {
      status: 401,
      body: { ok: false, error: 'Authentication required. Please sign in to M360.' },
    };
  }

  const token = authHeader.slice(7).trim();
  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: userData, error: userErr } = await admin.auth.getUser(token);
  if (userErr || !userData.user) {
    return {
      status: 401,
      body: { ok: false, error: 'Session is invalid or expired. Please sign in again.' },
    };
  }

  const provider: AIProvider = payload.provider ?? 'gemini';
  if (!['gemini', 'openai', 'anthropic'].includes(provider)) {
    return { status: 400, body: { ok: false, error: `Unsupported AI provider: ${provider}` } };
  }

  const moduleScope = (payload.moduleScope ?? 'general').toLowerCase();
  // Strict Level 0 enforcement server-side
  if (['journal', 'jrn', 'medical_vault'].includes(moduleScope)) {
    return {
      status: 403,
      body: {
        ok: false,
        error: 'AI access is strictly prohibited for Level 0 private modules (Journal & Medical Vault).',
      },
    };
  }

  const apiKey = getProviderKey(provider);
  if (!apiKey) {
    const envVar =
      provider === 'gemini'
        ? 'GEMINI_API_KEY'
        : provider === 'openai'
          ? 'OPENAI_API_KEY'
          : 'ANTHROPIC_API_KEY';
    return {
      status: 503,
      body: {
        ok: false,
        configured: false,
        provider,
        error: `${envVar} is not configured in the server environment (.env.local or Vercel). Add it server-side (without VITE_ prefix) and restart the server.`,
      },
    };
  }

  const rawPrompt =
    payload.action === 'test'
      ? 'Respond with a single word: OK'
      : payload.prompt?.trim() ?? '';

  if (!rawPrompt) {
    return { status: 400, body: { ok: false, error: 'Prompt message cannot be empty.' } };
  }

  const safePrompt = redactPrompt(rawPrompt);
  const targetModel = payload.model?.trim() || getDefaultModel(provider);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30_000);

  try {
    if (provider === 'gemini') {
      // Use Gemini's recommended Interactions API first when enabled (default true),
      // falling back to generateContent only if the endpoint returns 404/unsupported.
      if (payload.useInteractionsApi !== false) {
        const interResp = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/interactions?key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              model: targetModel,
              input: safePrompt,
            }),
          },
        );
        if (interResp.ok) {
          const interJson = (await interResp.json()) as {
            steps?: Array<{ type?: string; content?: Array<{ text?: string }> }>;
            usage?: { total_tokens?: number };
            model?: string;
          };
          const outputStep = interJson.steps?.find((s) => s.type === 'model_output');
          const text = outputStep?.content?.map((c) => c.text ?? '').join('') ?? '';
          if (text) {
            return {
              status: 200,
              body: {
                ok: true,
                configured: true,
                provider,
                model: interJson.model || targetModel,
                apiMode: 'interactions',
                tokensUsed: interJson.usage?.total_tokens ?? 0,
                text,
              },
            };
          }
        } else if (interResp.status !== 404) {
          const rawText = await interResp.text();
          const json = rawText ? (JSON.parse(rawText) as { error?: { message?: string } }) : {};
          const classified = classifyProviderError('gemini', interResp.status, json.error?.message ?? '');
          return {
            status: interResp.status,
            body: { ok: false, provider, model: targetModel, errorCode: classified.code, error: classified.message },
          };
        }
      }

      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: safePrompt }] }],
          }),
        },
      );
      const rawText = await resp.text();
      const json = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
      if (!resp.ok) {
        const errObj = json.error as { message?: string } | undefined;
        const classified = classifyProviderError('gemini', resp.status, errObj?.message ?? '');
        return {
          status: resp.status,
          body: { ok: false, provider, model: targetModel, errorCode: classified.code, error: classified.message },
        };
      }
      const candidates = json.candidates as Array<{ content?: { parts?: Array<{ text?: string }> } }> | undefined;
      const text = candidates?.[0]?.content?.parts?.[0]?.text ?? '';
      return {
        status: 200,
        body: { ok: true, configured: true, provider, model: targetModel, apiMode: 'generateContent', text },
      };
    }

    if (provider === 'openai') {
      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: targetModel,
          messages: [{ role: 'user', content: safePrompt }],
        }),
      });
      const rawText = await resp.text();
      const json = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
      if (!resp.ok) {
        const errObj = json.error as { message?: string } | undefined;
        const classified = classifyProviderError('openai', resp.status, errObj?.message ?? '');
        return {
          status: resp.status,
          body: { ok: false, provider, model: targetModel, errorCode: classified.code, error: classified.message },
        };
      }
      const choices = json.choices as Array<{ message?: { content?: string } }> | undefined;
      const usage = json.usage as { total_tokens?: number } | undefined;
      return {
        status: 200,
        body: {
          ok: true,
          configured: true,
          provider,
          model: targetModel,
          text: choices?.[0]?.message?.content ?? '',
          tokensUsed: usage?.total_tokens ?? 0,
        },
      };
    }

    // Anthropic Claude
    const resp = await fetch('https://api.anthropic.com/v1/messages', {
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
    });
    const rawText = await resp.text();
    const json = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
    if (!resp.ok) {
      const errObj = json.error as { message?: string } | undefined;
      const classified = classifyProviderError('anthropic', resp.status, errObj?.message ?? '');
      return {
        status: resp.status,
        body: { ok: false, provider, model: targetModel, errorCode: classified.code, error: classified.message },
      };
    }
    const content = json.content as Array<{ text?: string }> | undefined;
    return {
      status: 200,
      body: {
        ok: true,
        configured: true,
        provider,
        model: targetModel,
        text: content?.[0]?.text ?? '',
      },
    };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      status: isAbort ? 504 : 502,
      body: {
        ok: false,
        provider,
        model: targetModel,
        error: isAbort
          ? `${provider} request timed out after 30 seconds.`
          : err instanceof Error
            ? err.message
            : `Failed to reach ${provider} API`,
      },
    };
  } finally {
    clearTimeout(timer);
  }
}
