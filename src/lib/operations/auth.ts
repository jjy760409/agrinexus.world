import { timingSafeEqual } from 'node:crypto';

export function hasOperationsToken(request: Request, token?: string) {
  if (!token) return false;
  const actual = Buffer.from(request.headers.get('authorization') ?? '');
  const expected = Buffer.from(`Bearer ${token}`);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
