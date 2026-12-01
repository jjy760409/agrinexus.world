import { hasOperationsToken } from '@/lib/operations/auth';
import { indicators, type Statistic } from '@/lib/operations/research';

export const runtime = 'nodejs';
const headers = { 'Cache-Control': 'private, no-store' };
const countries = new Set(['AUS', 'BRA', 'DEU', 'JPN', 'KOR', 'NLD', 'SGP', 'USA', 'ZAF']);
const cache = new Map<string, { expires: number; rows: Statistic[] }>();

export async function GET(request: Request) {
  if (!hasOperationsToken(request, process.env.OPERATIONS_TOKEN)) {
    return Response.json({ error: '운영 토큰을 확인하세요.' }, { status: 401, headers });
  }

  const key = new URL(request.url).searchParams.get('indicator');
  if (key !== 'economy' && key !== 'yield') {
    return Response.json({ error: '지원하는 지표를 선택하세요.' }, { status: 400, headers });
  }

  const cached = cache.get(key);
  if (cached && cached.expires > Date.now()) return Response.json({ rows: cached.rows }, { headers });
  const upstream = `https://api.worldbank.org/v2/country/${[...countries].join(';')}/indicator/${indicators[key].id}?format=json&mrnev=1&per_page=20`;
  try {
    const response = await fetch(upstream, { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error('World Bank API unavailable');
    const payload = await response.json();
    if (!Array.isArray(payload) || !Array.isArray(payload[1])) throw new Error('World Bank response invalid');
    const rows: Statistic[] = payload[1].flatMap((row: {
      countryiso3code?: unknown; country?: { value?: unknown }; date?: unknown; value?: unknown;
    }) => {
      if (typeof row?.countryiso3code !== 'string' || !countries.has(row.countryiso3code) ||
          typeof row.country?.value !== 'string' || typeof row.date !== 'string' ||
          !/^\d{4}$/.test(row.date) || typeof row.value !== 'number' || !Number.isFinite(row.value)) return [];
      return [{ code: row.countryiso3code, country: row.country.value, year: row.date, value: row.value }];
    });
    cache.set(key, { expires: Date.now() + 3600000, rows });
    return Response.json({ rows }, { headers });
  } catch {
    return Response.json({ error: 'World Bank 통계를 불러오지 못했습니다. 지표 원문을 확인하세요.' }, { status: 502, headers });
  }
}
