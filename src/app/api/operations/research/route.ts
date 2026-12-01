import { hasOperationsToken } from '@/lib/operations/auth';
import { researchTopics } from '@/lib/operations/research';

export const runtime = 'nodejs';
const headers = { 'Cache-Control': 'private, no-store' };
const upstreamCache = new Map<string, { expires: number; items: { title: string; url: string }[] }>();

export async function GET(request: Request) {
  if (!hasOperationsToken(request, process.env.OPERATIONS_TOKEN)) {
    return Response.json({ error: '운영 토큰을 확인하세요.' }, { status: 401, headers });
  }

  const topic = new URL(request.url).searchParams.get('topic');
  if (topic !== 'farm' && topic !== 'plant' && topic !== 'robot') {
    return Response.json({ error: '지원하는 연구 분야를 선택하세요.' }, { status: 400, headers });
  }

  const cached = upstreamCache.get(topic);
  if (cached && cached.expires > Date.now()) return Response.json({ items: cached.items }, { headers });

  const upstream = new URL('https://api.crossref.org/works');
  upstream.search = new URLSearchParams({ 'query.bibliographic': researchTopics[topic].query, rows: '6', select: 'DOI,title' }).toString();
  try {
    const response = await fetch(upstream, {
      cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error('Crossref unavailable');
    const payload: { message?: { items?: { DOI?: unknown; title?: unknown }[] } } = await response.json();
    if (!Array.isArray(payload.message?.items)) throw new Error('Crossref response invalid');
    const items = payload.message.items.slice(0, 6).flatMap(item => {
      const doi = item?.DOI;
      const title: unknown = Array.isArray(item?.title) ? item.title[0] : null;
      if (typeof doi !== 'string' || !/^10\.\d{4,9}\/\S{1,225}$/.test(doi) ||
          typeof title !== 'string' || !title.trim()) return [];
      return [{ title: title.trim().slice(0, 350), url: `https://doi.org/${encodeURIComponent(doi)}` }];
    });
    upstreamCache.set(topic, { expires: Date.now() + 300000, items });
    return Response.json({ items }, { headers });
  } catch {
    return Response.json({ error: 'Crossref 검색에 연결하지 못했습니다. 아래 공식 출처를 이용하세요.' }, { status: 502, headers });
  }
}
