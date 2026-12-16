import { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import {
  Send,
  Shield,
  Check,
  X,
  AlertTriangle,
  Trash2,
  Copy,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '@/providers/AuthProvider';
import { useSupabaseTable } from '@/hooks/use-supabase-table';
import { M360_MODULES } from '@/lib/module-registry';
import { AI_PRIVACY_DESCRIPTIONS, redactSensitiveContext } from '@/engines/ai-privacy';

interface ApprovalItem {
  id: string;
  target_module: string;
  action_type: string;
  title: string;
  status: 'pending' | 'approved' | 'rejected' | 'executed';
  created_at: string;
}

interface MemoryItem {
  id: string;
  module_scope: string;
  memory_text: string;
  is_active: boolean;
}

interface ProviderInfo {
  configured: boolean;
  models: string[];
  modelDetails?: Array<{ id: string; displayName: string }>;
  defaultModel: string;
  discoveryError?: string | null;
}

async function safeFetchJson(
  url: string,
  init?: RequestInit,
): Promise<{ ok: boolean; status: number; data: Record<string, unknown>; error?: string }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 35_000);

  try {
    const resp = await fetch(url, { ...init, signal: controller.signal });
    const contentType = resp.headers.get('content-type') ?? '';
    const rawText = await resp.text();

    if (!rawText.trim()) {
      return {
        ok: false,
        status: resp.status,
        data: {},
        error: `AI backend returned an empty response (HTTP ${resp.status}). Ensure the local Vite API middleware or Vercel function is running.`,
      };
    }

    if (!contentType.includes('application/json')) {
      return {
        ok: false,
        status: resp.status,
        data: {},
        error: `AI backend returned non-JSON content (${contentType || 'unknown'}). This typically means /api/ai hit a static SPA fallback instead of the server proxy.`,
      };
    }

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      return {
        ok: false,
        status: resp.status,
        data: {},
        error: 'AI backend returned malformed JSON response.',
      };
    }

    if (!resp.ok) {
      return {
        ok: false,
        status: resp.status,
        data: parsed,
        error:
          typeof parsed.error === 'string'
            ? parsed.error
            : `AI backend returned HTTP ${resp.status}.`,
      };
    }

    return { ok: true, status: resp.status, data: parsed };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      ok: false,
      status: isAbort ? 504 : 0,
      data: {},
      error: isAbort
        ? 'AI request timed out after 35 seconds.'
        : err instanceof Error
          ? err.message
          : 'Network error reaching AI backend.',
    };
  } finally {
    clearTimeout(timeout);
  }
}

function ConversationStudio() {
  const { session } = useAuth();
  const [provider, setProvider] = useState<'gemini' | 'openai' | 'anthropic'>('gemini');
  const [model, setModel] = useState<string>('gemini-3.5-flash-lite');
  const [providersMap, setProvidersMap] = useState<Record<string, ProviderInfo>>({});
  const [loadingModels, setLoadingModels] = useState(true);
  const [language, setLanguage] = useState<'english' | 'tanglish'>('english');
  const [moduleScope, setModuleScope] = useState('planner');
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant' | 'error'; text: string; meta?: string }>>([]);
  const [sending, setSending] = useState(false);

  const loadModels = async (refresh = false) => {
    setLoadingModels(true);
    const res = await safeFetchJson(refresh ? '/api/ai/status?refresh=1' : '/api/ai/status');
    setLoadingModels(false);
    if (res.ok && res.data.providers) {
      const map = res.data.providers as Record<string, ProviderInfo>;
      setProvidersMap(map);
      const current = map[provider];
      if (current?.configured && current.models.length > 0) {
        setModel((prev) => (current.models.includes(prev) ? prev : current.defaultModel || current.models[0]));
      }
    }
  };

  useEffect(() => {
    loadModels(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeProviderInfo = providersMap[provider];
  const availableModels = activeProviderInfo?.configured ? activeProviderInfo.models : [];

  const handleProviderChange = (nextProvider: 'gemini' | 'openai' | 'anthropic') => {
    setProvider(nextProvider);
    const info = providersMap[nextProvider];
    if (info?.configured && info.models.length > 0) {
      setModel(info.defaultModel || info.models[0]);
    } else {
      setModel('');
    }
  };

  const sendMessage = async (textOverride?: string) => {
    const raw = (textOverride ?? prompt).trim();
    if (!raw || sending) return;
    if (!session?.access_token) {
      setMessages((m) => [...m, { role: 'error', text: 'Your session is missing. Please sign in again.' }]);
      return;
    }

    const userText = redactSensitiveContext(raw);
    if (!textOverride) setPrompt('');
    setMessages((m) => [...m, { role: 'user', text: userText }]);
    setSending(true);

    const res = await safeFetchJson('/api/ai', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({
        provider,
        model: model || undefined,
        moduleScope,
        prompt:
          language === 'tanglish'
            ? `[Respond in clear Tanglish (Tamil + English mix)] ${userText}`
            : userText,
      }),
    });

    setSending(false);
    if (!res.ok) {
      setMessages((m) => [...m, { role: 'error', text: res.error || 'AI request failed.' }]);
    } else {
      setMessages((m) => [
        ...m,
        {
          role: 'assistant',
          text: String(res.data.text ?? ''),
          meta: `${String(res.data.provider ?? provider)} · ${String(res.data.model ?? model)}${
            res.data.apiMode ? ` · ${String(res.data.apiMode)}` : ''
          }`,
        },
      ]);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-headline text-xl font-semibold">AI Conversation Studio</h2>
        <p className="text-xs text-[var(--m360-text-muted)]">
          Server-side Gemini / OpenAI / Claude proxy · Dynamic model discovery · English & Tanglish
        </p>
      </div>

      <div className="m360-card p-3 sm:p-4 space-y-4">
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 items-center pb-3 border-b border-[var(--m360-border)]">
          <select
            value={provider}
            onChange={(e) => handleProviderChange(e.target.value as typeof provider)}
            aria-label="AI Provider"
            className="w-full sm:w-auto px-2.5 py-2 sm:py-1.5 text-xs rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
          >
            <option value="gemini">Google Gemini</option>
            <option value="openai">OpenAI</option>
            <option value="anthropic">Anthropic Claude</option>
          </select>

          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            disabled={loadingModels || availableModels.length === 0}
            aria-label="AI Model"
            className="w-full sm:w-auto px-2.5 py-2 sm:py-1.5 text-xs rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)] font-mono sm:max-w-[230px]"
          >
            {loadingModels ? (
              <option value="">Discovering models...</option>
            ) : availableModels.length === 0 ? (
              <option value="">Provider not configured</option>
            ) : (
              availableModels.map((mId) => {
                const detail = activeProviderInfo?.modelDetails?.find((d) => d.id === mId);
                return (
                  <option key={mId} value={mId}>
                    {detail ? `${detail.displayName} (${mId})` : mId}
                  </option>
                );
              })
            )}
          </select>

          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as typeof language)}
            aria-label="Language"
            className="px-2.5 py-1.5 text-xs rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
          >
            <option value="english">English</option>
            <option value="tanglish">Tanglish (Tamil + English)</option>
          </select>

          <select
            value={moduleScope}
            onChange={(e) => setModuleScope(e.target.value)}
            aria-label="Module Scope"
            className="px-2.5 py-1.5 text-xs rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
          >
            {M360_MODULES.filter((m) => m.aiPrivacyLevel > 0).map((m) => (
              <option key={m.id} value={m.id}>
                {m.shortName} (Level {m.aiPrivacyLevel})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => loadModels(true)}
            title="Refresh available models"
            className="p-1.5 rounded border border-[var(--m360-border)] text-[var(--m360-text-muted)] hover:text-[var(--m360-text)]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="min-h-[280px] max-h-[440px] overflow-y-auto space-y-3 p-2">
          {messages.length === 0 ? (
            <div className="text-center py-12 space-y-2 text-xs text-[var(--m360-text-muted)]">
              <p>Ask for a morning briefing, ZENTRO strategy review, DSA hint, or Tanglish speaking practice.</p>
              <p className="font-mono text-[11px]">
                Journal & Medical Vault (Level 0) are strictly blocked server-side.
              </p>
            </div>
          ) : (
            messages.map((m, i) => (
              <div
                key={i}
                className={`p-3 rounded-lg text-xs whitespace-pre-wrap space-y-1.5 ${
                  m.role === 'user'
                    ? 'bg-[var(--m360-primary)] text-[var(--m360-on-primary)] ml-auto max-w-[82%]'
                    : m.role === 'error'
                      ? 'border border-[var(--m360-warning)] text-[var(--m360-warning)]'
                      : 'bg-[var(--m360-surface-secondary)] max-w-[86%]'
                }`}
              >
                <div className="flex items-start gap-2">
                  {m.role === 'error' && <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />}
                  <span className="flex-1">{m.text}</span>
                </div>
                {m.role === 'assistant' && (
                  <div className="flex items-center justify-between pt-1 text-[10px] font-mono text-[var(--m360-text-muted)]">
                    <span>{m.meta}</span>
                    <button
                      type="button"
                      onClick={() => navigator.clipboard.writeText(m.text)}
                      className="inline-flex items-center gap-1 hover:text-[var(--m360-text)]"
                    >
                      <Copy className="w-3 h-3" /> Copy
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="flex gap-2"
        >
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask M360 AI Assistant..."
            className="flex-1 px-3 py-2 text-sm rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)] outline-none"
          />
          <button
            type="submit"
            disabled={sending}
            className="px-4 py-2 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" /> {sending ? 'Sending...' : 'Send'}
          </button>
        </form>
      </div>
    </div>
  );
}

function ProvidersPage() {
  const { session } = useAuth();
  const [loading, setLoading] = useState(true);
  const [providers, setProviders] = useState<Record<string, ProviderInfo>>({});
  const [selectedTestModel, setSelectedTestModel] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, string>>({});

  const loadStatus = async (refresh = false) => {
    setLoading(true);
    setError(null);
    const res = await safeFetchJson(refresh ? '/api/ai/status?refresh=1' : '/api/ai/status');
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Could not reach /api/ai/status');
      return;
    }
    const map = (res.data.providers as Record<string, ProviderInfo>) ?? {};
    setProviders(map);
    setSelectedTestModel({
      gemini: map.gemini?.defaultModel ?? '',
      openai: map.openai?.defaultModel ?? '',
      anthropic: map.anthropic?.defaultModel ?? '',
    });
  };

  useEffect(() => {
    loadStatus(false);
  }, []);

  const testProvider = async (providerKey: 'gemini' | 'openai' | 'anthropic') => {
    if (!session?.access_token) return;
    setTestResults((r) => ({ ...r, [providerKey]: 'Testing...' }));
    const res = await safeFetchJson('/api/ai/test', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({
        provider: providerKey,
        model: selectedTestModel[providerKey] || undefined,
        action: 'test',
        moduleScope: 'ai',
      }),
    });
    setTestResults((r) => ({
      ...r,
      [providerKey]: res.ok
        ? `Connected (${String(res.data.model ?? '')}${res.data.apiMode ? ` via ${String(res.data.apiMode)}` : ''})`
        : res.error || 'Failed',
    }));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-headline text-xl font-semibold">Provider Configuration & Diagnostics</h2>
          <p className="text-xs text-[var(--m360-text-muted)]">
            Live model discovery from server-side `/api/ai/status` · Zero secrets exposed to the browser
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadStatus(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[var(--m360-border)] text-xs"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Models
        </button>
      </div>

      {error && (
        <div className="m360-card p-3 text-xs text-[var(--m360-error)]">{error}</div>
      )}

      {loading ? (
        <div className="m360-card p-6 text-center text-xs text-[var(--m360-text-muted)]">Checking server providers & discovering models...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(['gemini', 'openai', 'anthropic'] as const).map((key) => {
            const info = providers[key];
            const configured = Boolean(info?.configured);
            const models = info?.models ?? [];
            return (
              <div key={key} className="m360-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-headline text-base font-semibold capitalize">{key}</h3>
                  <span
                    className={`font-mono text-[10px] px-2 py-0.5 rounded border inline-flex items-center gap-1 ${
                      configured
                        ? 'border-[var(--m360-success)] text-[var(--m360-success)]'
                        : 'border-[var(--m360-warning)] text-[var(--m360-warning)]'
                    }`}
                  >
                    {configured ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                    {configured ? 'Configured' : 'Key Missing'}
                  </span>
                </div>
                <div className="text-xs text-[var(--m360-text-muted)] space-y-1">
                  <div>Default Model: <span className="font-mono">{info?.defaultModel ?? '—'}</span></div>
                  <div>Discovered Models: <span className="font-mono">{models.length}</span></div>
                  <div>Env Var: <span className="font-mono">{key === 'gemini' ? 'GEMINI_API_KEY' : key === 'openai' ? 'OPENAI_API_KEY' : 'ANTHROPIC_API_KEY'}</span></div>
                </div>
                {configured && models.length > 0 && (
                  <select
                    value={selectedTestModel[key] ?? info?.defaultModel ?? ''}
                    onChange={(e) => setSelectedTestModel((m) => ({ ...m, [key]: e.target.value }))}
                    className="w-full px-2.5 py-1.5 text-xs rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)] font-mono"
                  >
                    {models.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                )}
                {info?.discoveryError && (
                  <div className="text-[11px] text-[var(--m360-warning)]">{info.discoveryError}</div>
                )}
                {testResults[key] && (
                  <div className="text-[11px] font-mono p-2 rounded bg-[var(--m360-surface-secondary)]">
                    {testResults[key]}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => testProvider(key)}
                  className="w-full py-2 rounded border border-[var(--m360-border)] text-xs font-medium hover:bg-[var(--m360-surface-secondary)]"
                >
                  Test Connection
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ApprovalsPage() {
  const approvals = useSupabaseTable<ApprovalItem>('ai_approval_queue');
  return (
    <div className="space-y-4">
      <h2 className="font-headline text-xl font-semibold">AIA-03 · AI Action Approval Queue (Level 3)</h2>
      <div className="m360-card divide-y divide-[var(--m360-border-subtle)]">
        {approvals.data.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--m360-text-muted)]">
            No pending AI action proposals. All Level 3 writes route here before execution.
          </div>
        ) : (
          approvals.data.map((a) => (
            <div key={a.id} className="p-4 flex items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-mono text-[10px] uppercase text-[var(--m360-text-muted)]">
                  {a.target_module} · {a.action_type} · {a.status}
                </div>
                <div className="font-medium text-sm">{a.title}</div>
              </div>
              {a.status === 'pending' && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => approvals.updateRecord({ id: a.id, updates: { status: 'approved' } })}
                    className="px-3 py-1.5 rounded bg-[var(--m360-success)] text-white inline-flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => approvals.updateRecord({ id: a.id, updates: { status: 'rejected' } })}
                    className="px-3 py-1.5 rounded border border-[var(--m360-border)] inline-flex items-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" /> Reject
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function MemoryPage() {
  const memories = useSupabaseTable<MemoryItem>('ai_memories');
  const [newMemory, setNewMemory] = useState('');
  return (
    <div className="space-y-4">
      <h2 className="font-headline text-xl font-semibold">AIA-05 · AI Memory Manager</h2>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!newMemory.trim()) return;
          await memories.createRecord({ module_scope: 'general', memory_text: newMemory.trim(), is_active: true });
          setNewMemory('');
        }}
        className="m360-card p-4 flex gap-2"
      >
        <input
          value={newMemory}
          onChange={(e) => setNewMemory(e.target.value)}
          placeholder="Add explicit AI memory preference..."
          className="flex-1 px-3 py-2 text-sm rounded border border-[var(--m360-border)] bg-[var(--m360-surface-secondary)]"
        />
        <button type="submit" className="px-4 py-2 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-xs font-medium">
          Save Memory
        </button>
      </form>
      <div className="m360-card divide-y divide-[var(--m360-border-subtle)]">
        {memories.data.map((m) => (
          <div key={m.id} className="p-3.5 flex items-center justify-between text-xs">
            <span>{m.memory_text}</span>
            <button
              type="button"
              onClick={() => memories.deleteRecord(m.id)}
              className="p-1 text-[var(--m360-text-muted)] hover:text-[var(--m360-error)]"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function PrivacyMatrixPage() {
  return (
    <div className="space-y-4">
      <h2 className="font-headline text-xl font-semibold">AIA-06 · AI Privacy Matrix (Levels 0–4)</h2>
      <div className="m360-card divide-y divide-[var(--m360-border-subtle)]">
        {M360_MODULES.map((m) => (
          <div key={m.id} className="p-3.5 flex items-center justify-between gap-3 text-xs">
            <div>
              <div className="font-medium">{m.number} · {m.name}</div>
              <div className="text-[var(--m360-text-muted)]">{AI_PRIVACY_DESCRIPTIONS[m.aiPrivacyLevel]}</div>
            </div>
            <span className="inline-flex items-center gap-1 font-mono px-2 py-0.5 rounded border border-[var(--m360-border)] shrink-0">
              <Shield className="w-3 h-3" /> Level {m.aiPrivacyLevel}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AIAssistantWorkspace() {
  return (
    <Routes>
      <Route index element={<ConversationStudio />} />
      <Route path="approvals" element={<ApprovalsPage />} />
      <Route path="memory" element={<MemoryPage />} />
      <Route path="privacy" element={<PrivacyMatrixPage />} />
      <Route path="providers" element={<ProvidersPage />} />
    </Routes>
  );
}
