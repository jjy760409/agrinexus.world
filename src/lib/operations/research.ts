export const researchTopics = {
  farm: {
    label: '스마트팜',
    query: 'controlled environment agriculture greenhouse crop sensor monitoring',
    sources: [
      { title: 'FAOSTAT', url: 'https://www.fao.org/faostat/en/', use: '국가별 생산 통계로 초기 시장과 작물 후보를 비교합니다.' },
      { title: 'Priva 온실 제어', url: 'https://www.priva.com/horticulture/solutions/climate-and-process-computers', use: '온실 구획별 운영, 관수, 기후 제어의 요구사항을 비교합니다.' },
      { title: 'OPC UA', url: 'https://opcfoundation.org/about/opc-technologies/opc-ua/', use: '장비 제조사에 센서와 상태 데이터의 읽기 연동을 확인합니다.' },
    ],
  },
  plant: {
    label: '식물 생육 연구',
    query: 'controlled environment lettuce plant phenotyping growth imaging',
    sources: [
      { title: 'International Plant Phenotyping Network', url: 'https://www.plant-phenotyping.org/', use: '식물 표현형과 생육 관측 기준을 비교해 품종 시험에 적용합니다.' },
    ],
  },
  robot: {
    label: '농업 로봇',
    query: 'greenhouse agricultural robot crop monitoring field evaluation',
    sources: [
      { title: 'FarmDroid', url: 'https://farmdroid.com/', use: '노지 파종·제초 장비 사례로 작업 범위와 유지보수 요건을 비교합니다.' },
      { title: 'ROS 2 Jazzy', url: 'https://docs.ros.org/en/jazzy/', use: '장비가 지원하는 경우 읽기 전용 로봇 상태 연동을 검토합니다.' },
      { title: 'OASIS MQTT', url: 'https://docs.oasis-open.org/mqtt/mqtt/v5.0/mqtt-v5.0.html', use: '게이트웨이의 관측 전송과 재연결 요구사항을 검토합니다.' },
    ],
  },
} as const;

export type Topic = keyof typeof researchTopics;
export interface ResearchItem { title: string; url: string }

export const specialistAgents = {
  farm: {
    name: '온실 시스템 에이전트',
    evidence: ['어떤 작물과 시설에서 측정했는가?', '센서 교정과 결측에 대한 기준이 있는가?', '기존 관리 방식과 비교할 수 있는가?'],
    pilot: '한 구역을 읽기 전용으로 연동하고, 관측 결측률과 오경보율을 기존 기록과 비교합니다.',
  },
  plant: {
    name: '식물 생육 연구 에이전트',
    evidence: ['품종, 재배 조건, 표본 수가 명시됐는가?', '대조군과 반복 측정이 있는가?', '생육 지표와 원자료를 확인할 수 있는가?'],
    pilot: '상추 품종별 관측 조건을 고정하고 생체중, 상품 수율, 기준 시점의 잎 면적을 비교합니다.',
  },
  robot: {
    name: '현장 로봇 연동 에이전트',
    evidence: ['어떤 환경과 작업에서 검증했는가?', '상태 연동 규격과 장애 시 동작을 공개했는가?', '현장 장비의 제조사 지원과 정비 조건을 확인했는가?'],
    pilot: '장비 상태 신호를 읽고, 통신 중단 감지와 복구 이후 상태 일치 여부를 확인합니다.',
  },
} satisfies Record<Topic, { name: string; evidence: string[]; pilot: string }>;

export const indicators = {
  economy: {
    id: 'NV.AGR.TOTL.ZS', label: '농림어업 부가가치의 GDP 비중', unit: '%',
    scope: '국가 경제 구조를 비교하는 지표입니다. 온실 시장의 규모나 수익률은 별도 자료에서 확인합니다.',
  },
  yield: {
    id: 'AG.YLD.CREL.KG', label: '곡물 수확량', unit: 'kg/ha',
    scope: '국가별 곡물 수확량 지표입니다. 시설 채소 생산성을 비교하려면 작물·시설별 관측값이 필요합니다.',
  },
} as const;

export interface Statistic { code: string; country: string; year: string; value: number }
