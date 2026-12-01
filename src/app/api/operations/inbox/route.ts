import { hasOperationsToken } from '@/lib/operations/auth';
import { decide, listTasks, receive } from '@/lib/operations/inbox-db';
import { parseObservation } from '@/lib/operations/inbox';

export const runtime = 'nodejs';

function reply(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } });
}

async function input(request: Request): Promise<unknown> {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let json = '';
  let bytes = 0;
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      bytes += chunk.value.byteLength;
      if (bytes > 2048) {
        await reader.cancel();
        return null;
      }
      json += decoder.decode(chunk.value, { stream: true });
    }
    return JSON.parse(json + decoder.decode());
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

const denied = () => reply({ error: '운영 API 접근 권한을 확인하세요.' }, 401);
const unavailable = () => reply({ error: '운영 저장소에 연결할 수 없습니다.' }, 503);

export function GET(request: Request) {
  if (!hasOperationsToken(request, process.env.OPERATIONS_TOKEN)) return denied();
  try {
    return reply({ tasks: listTasks() });
  } catch {
    return unavailable();
  }
}

export async function POST(request: Request) {
  const ingestToken = process.env.OPERATIONS_INGEST_TOKEN;
  if (!hasOperationsToken(request, ingestToken) && !hasOperationsToken(request, process.env.OPERATIONS_TOKEN)) return denied();
  const observation = parseObservation(await input(request));
  if (!observation) return reply({ error: '가상 관측 데이터 형식을 확인하세요.' }, 400);
  try {
    const result = receive(observation);
    return reply({ result }, result === 'conflict' ? 409 : result === 'created' ? 201 : 200);
  } catch {
    return unavailable();
  }
}

export async function PATCH(request: Request) {
  if (!hasOperationsToken(request, process.env.OPERATIONS_TOKEN)) return denied();
  const body = await input(request);
  if (!body || typeof body !== 'object' || !('eventId' in body) ||
      !('kind' in body) || !('decision' in body) || typeof body.eventId !== 'string' ||
      !/^[a-zA-Z0-9_-]{1,80}$/.test(body.eventId) || (body.kind !== 'heat' && body.kind !== 'robot') ||
      (body.decision !== 'approved' && body.decision !== 'rejected')) {
    return reply({ error: '업무 ID와 승인 또는 반려 상태를 확인하세요.' }, 400);
  }
  try {
    const result = decide(body.eventId, body.kind, body.decision);
    return reply({ result }, result === 'missing' ? 404 : result === 'conflict' ? 409 : 200);
  } catch {
    return unavailable();
  }
}
