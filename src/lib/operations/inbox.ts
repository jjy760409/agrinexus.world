export const taskTypes = {
  heat: { team: '재배 운영', title: '온실 고온 확인' },
  robot: { team: '로봇 정비', title: '로봇 통신 상태 확인' },
} as const;

export type TaskKind = keyof typeof taskTypes;
export type Decision = 'approved' | 'rejected';

export interface Observation {
  id: string;
  siteId: string;
  temperature: number;
  robotOnline: boolean;
}

export interface Task {
  eventId: string;
  siteId: string;
  kind: TaskKind;
  temperature: number;
  robotOnline: number;
  receivedAt: string;
  decision: Decision | null;
  decidedAt: string | null;
}

export function parseObservation(data: unknown): Observation | null {
  if (!data || typeof data !== 'object' || !('id' in data) ||
      !('siteId' in data) || !('temperature' in data) || !('robotOnline' in data)) return null;
  const { id, siteId, temperature, robotOnline } = data;
  if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(id) ||
      typeof siteId !== 'string' || !/^[a-zA-Z0-9_-]{1,48}$/.test(siteId) ||
      typeof temperature !== 'number' || !Number.isFinite(temperature) ||
      temperature < -50 || temperature > 80 || typeof robotOnline !== 'boolean') return null;
  return { id, siteId, temperature, robotOnline };
}
