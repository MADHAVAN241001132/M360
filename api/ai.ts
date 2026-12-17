import { getProvidersStatusAsync, handleAIRequest, type AIRequestPayload } from '../server/ai-handler.js';

export default async function handler(
  req: { method?: string; url?: string; headers: Record<string, string | undefined>; body?: AIRequestPayload },
  res: {
    setHeader: (name: string, value: string) => void;
    status: (code: number) => { json: (data: unknown) => void };
  },
) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  try {
    const url = (req.url ?? '').split('?')[0];

    if (req.method === 'GET' || url === '/api/ai/status') {
      const forceRefresh = req.url?.includes('refresh=1') ?? false;
      const out = await getProvidersStatusAsync(forceRefresh);
      return res.status(out.status).json(out.body);
    }

    if (req.method !== 'POST') {
      return res.status(405).json({ ok: false, error: 'Method not allowed' });
    }

    const payload: AIRequestPayload =
      typeof req.body === 'string'
        ? (JSON.parse(req.body || '{}') as AIRequestPayload)
        : (req.body ?? {});

    if (url === '/api/ai/test') {
      payload.action = 'test';
    }

    const out = await handleAIRequest(req.headers.authorization, payload);
    return res.status(out.status).json(out.body);
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Internal AI proxy error',
    });
  }
}
