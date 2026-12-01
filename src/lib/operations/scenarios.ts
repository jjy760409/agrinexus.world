export const scenarios = {
  normal: { label: '정상 운영', agent: '재배 운영', temperature: 23, humidity: 65, robot: '대기', priority: '일반', action: '일일 점검 기록을 검토합니다.' },
  heat: { label: '고온 감지', agent: '재배 운영', temperature: 32, humidity: 53, robot: '대기', priority: '긴급', action: '보조 센서로 교차 확인하고 현장 환기 상태를 점검합니다.' },
  robot: { label: '로봇 상태 신호 누락', agent: '로봇 정비', temperature: 23, humidity: 65, robot: '신호 끊김', priority: '긴급', action: '현장에 로봇 상태 확인과 안전 점검을 요청합니다.' },
  trial: { label: '식물 생육 시험 검토', agent: '식물 연구', temperature: 23, humidity: 65, robot: '대기', priority: '검토', action: '상추 품종별 생육 기록과 평가 기준을 검토합니다.' },
  sales: { label: '해외 고객 문의', agent: '글로벌 영업', temperature: 23, humidity: 65, robot: '대기', priority: '검토', action: '영문 답변 초안과 시범 운영 범위를 검토합니다.' },
  finance: { label: '전력비 편차', agent: '재무·품질', temperature: 23, humidity: 65, robot: '대기', priority: '검토', action: '전력 계량 기록을 대조하고 단위 생산비 편차를 검토합니다.' },
} as const;

export type Scenario = keyof typeof scenarios;

export function isScenario(value: unknown): value is Scenario {
  return typeof value === 'string' && Object.hasOwn(scenarios, value);
}

export const providers = ['openai', 'google', 'anthropic'] as const;
