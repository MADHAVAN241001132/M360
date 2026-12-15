import { getProvidersStatusAsync, handleAIRequest, type AIRequestPayload } from '../server/ai-handler';

export const config = {
  runtime: 'nodejs',
};

export default async function handler(
  req: { method?: string; url?: string; headers: Record<string, string | undefined>; body?: AIRequestPayload },
  res: {
    setHeader: (name: string, value: string) => void;
    status: (code: number) => { json: (data: unknown) => void };
  },
) {
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'GET') {
    const forceRefresh = req.url?.includes('refresh=1') ?? false;
    const out = await getProvidersStatusAsync(forceRefresh);
    return res.status(out.status).json(out.body);
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const out = await handleAIRequest(req.headers.authorization, req.body ?? {});
  return res.status(out.status).json(out.body);
}
