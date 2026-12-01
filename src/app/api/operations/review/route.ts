import { timingSafeEqual } from 'node:crypto';
import { isScenario, scenarios } from '@/lib/operations/scenarios';

export const runtime = 'nodejs';

type Result = { text?: string; output_text?: string };
type VendorResponse = {
  content?: Result[];
  output?: { content?: Result[] }[];
  candidates?: { content?: { parts?: Result[] } }[];
};

export async function POST(request: Request) {
  const token = process.env.OPERATIONS_TOKEN;
  const supplied = Buffer.from(request.headers.get('authorization') ?? '');
  const expected = Buffer.from(`Bearer ${token}`);
  if (!token || supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
    return Response.json({ error: '운영 API 접근 권한을 확인하세요.' }, { status: 401 });
  }

  const body: { scenario?: unknown; provider?: unknown } | null = await request.json().catch(() => null);
  const scenario = body?.scenario;
  if (!isScenario(scenario)) {
    return Response.json({ error: '등록된 시나리오를 선택하세요.' }, { status: 400 });
  }

  const prompt = `다음 가상 스마트팜 사례를 검토하세요. 현장 실행 권한은 없습니다. 한국어로 관찰, 확인할 정보, 창업자에게 제안할 다음 단계를 각 한 문장으로 작성하세요. 사례: ${JSON.stringify(scenarios[scenario])}`;

  const integrations = {
    openai: {
      url: 'https://api.openai.com/v1/responses',
      key: process.env.OPENAI_API_KEY,
      model: process.env.OPERATIONS_OPENAI_MODEL,
      headers: (key: string) => ({ Authorization: `Bearer ${key}` }),
      input: (model: string) => ({ model, input: prompt, max_output_tokens: 400 }),
      extract: (data: VendorResponse) => data.output?.flatMap(item => item.content ?? []),
    },
    google: {
      url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(process.env.OPERATIONS_GOOGLE_MODEL ?? '')}:generateContent`,
      key: process.env.GEMINI_API_KEY,
      model: process.env.OPERATIONS_GOOGLE_MODEL,
      headers: (key: string) => ({ 'x-goog-api-key': key }),
      input: () => ({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens: 400 } }),
      extract: (data: VendorResponse) => data.candidates?.[0]?.content?.parts,
    },
    anthropic: {
      url: 'https://api.anthropic.com/v1/messages',
      key: process.env.ANTHROPIC_API_KEY,
      model: process.env.OPERATIONS_ANTHROPIC_MODEL,
      headers: (key: string) => ({ 'x-api-key': key, 'anthropic-version': '2023-06-01' }),
      input: (model: string) => ({ model, messages: [{ role: 'user', content: prompt }], max_tokens: 400 }),
      extract: (data: VendorResponse) => data.content,
    },
  };

  const provider = body?.provider;
  if (provider !== 'openai' && provider !== 'google' && provider !== 'anthropic') {
    return Response.json({ error: '지원되는 모델 제공사를 선택하세요.' }, { status: 400 });
  }

  const integration = integrations[provider];
  if (!integration.key || !integration.model) {
    return Response.json({ error: '서버에 제공사 API 키와 모델 ID를 설정하세요.' }, { status: 503 });
  }

  try {
    const response = await fetch(integration.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...integration.headers(integration.key) },
      body: JSON.stringify(integration.input(integration.model)),
      signal: AbortSignal.timeout(20000),
      redirect: 'error',
    });
    if (!response.ok) throw new Error('Provider request failed');
    const data: VendorResponse = await response.json();
    const review = integration.extract(data)?.map(part => part.text ?? part.output_text ?? '').join('\n').trim();
    if (!review) throw new Error('Provider returned an empty review');
    return Response.json({ provider, model: integration.model, review }, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch {
    return Response.json({ error: '모델 검토 응답을 받지 못했습니다.' }, { status: 502 });
  }
}
