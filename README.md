This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## AgriNexus 1인 기업 운영 콘솔

홈 화면에서 **운영 콘솔**을 선택하거나 `/operations`로 이동합니다. 상추 온실 한 곳을 첫 파일럿 가정으로 사용합니다. 여섯 가지 시나리오에서 관측값, 담당 역할, 우선순위와 창업자 결정을 확인할 수 있습니다. 승인과 반려는 화면 세션에 기록되며 시뮬레이션의 장비, 메시지, 결제 상태에는 영향을 주지 않습니다.

### 모델 및 MCP 연동

모델 검토를 활성화하려면 아래 설정을 로컬 서버의 `.env.local` 또는 배포 환경의 시크릿 설정에 입력합니다. 원하는 제공사의 키와 모델 ID만 설정하면 됩니다. 콘솔의 **운영 토큰**에 입력하는 값은 `OPERATIONS_TOKEN`입니다. 모델 제공사 API에는 가상 사례가 전달됩니다.

| 서버 변수 | 값 |
| --- | --- |
| `OPERATIONS_TOKEN` | 운영자가 생성한 임의 토큰 |
| `OPENAI_API_KEY`, `OPERATIONS_OPENAI_MODEL` | OpenAI API 키 및 Responses API 지원 모델 ID |
| `GEMINI_API_KEY`, `OPERATIONS_GOOGLE_MODEL` | Gemini API 키 및 generateContent 지원 모델 ID |
| `ANTHROPIC_API_KEY`, `OPERATIONS_ANTHROPIC_MODEL` | Anthropic API 키 및 Messages API 지원 모델 ID |

로컬 stdio를 지원하는 MCP 호스트에서 Node.js 24와 아래 설정을 사용합니다. 호스트의 설정 형식에 맞춰 서버 등록 항목을 적용합니다. `get_farm_scenario`는 가상 사례만 조회합니다.

```json
{
  "mcpServers": {
    "agrinexus-operations": {
      "command": "node",
      "args": ["/absolute/path/to/agrinexus/scripts/operations-mcp.mjs"]
    }
  }
}
```

### 운영 역할과 의사결정

| 담당 역할 | 에이전트 업무 범위 | 창업자 결정 |
| --- | --- | --- |
| 재배 운영 | 이상 징후 요약, 센서 교차 확인 요청 | 대응 우선순위와 현장 조치 승인 |
| 로봇 정비 | 상태 신호 평가, 정비 작업 초안 | 현장 점검 또는 복구 지시 |
| 식물 연구 | 품종별 생육, 수확량, 자원 사용량 비교 | 시험 범위와 평가 기준 확정 |
| 글로벌 영업 | 문의 분류, 영문 답변 및 파일럿 제안 초안 | 발송, 가격, 계약 확정 |
| 재무·품질 | 단위 생산비와 품질 편차 검토 | 지급, 대외 보고, 개선 계획 승인 |

### 상용화 순서

1. **현장 계측** — 온실 한 구역의 센서와 로봇 상태를 읽기 전용으로 수집합니다. 장치 ID, 관측 시각, 단위, 결측 사유를 기록합니다. 중복 이벤트, 통신 단절, 잘못된 시각과 이상치가 화면과 경보에 정확히 반영되는지 확인합니다.
2. **운영 기록** — 창업자 승인과 담당 업무를 영속 저장소에 기록합니다. 사건 ID, 근거 데이터, 모델과 버전, 승인자, 이전·이후 상태를 연결합니다. 동일 사건의 재수신과 동시 승인에서도 작업이 한 번만 처리되는지 검증합니다.
3. **현장 자동화** — 장치별 권한과 안전 조건을 검증한 뒤 사전 승인된 반복 업무부터 자동화합니다. 비상정지와 안전 인터록은 현장 제어기가 담당합니다. 단절 및 장애 시 복구 절차를 현장 운영자와 시험합니다.
4. **유료 파일럿** — 다품종 온실 운영자를 대상으로 원격 모니터링과 예외 대응을 판매합니다. 설치·온보딩과 구역별 구독료를 별도 가격 가설로 검증합니다. 기존 운영과 비교해 경보부터 확인까지 걸린 시간, 오경보율, 주간 인력 투입 시간, 상품 수율, 생산량당 전력·물 사용량을 기록합니다.
5. **글로벌 전개** — 파일럿 결과로 영문 영업 자료와 서비스 수준을 정합니다. 국가별 농기계·식품 기준, 데이터 처리와 계약 조건, 현장 설치·정비 파트너를 확인한 시장부터 확장합니다.

첫 제품의 차별화 가설은 재배·로봇·식물 시험·원가 데이터를 같은 사건에 연결해 한 사람이 예외를 처리할 수 있다는 점입니다. 성능 우위는 유료 파일럿에서 동일 조건의 기준 운영과 비교해 판단합니다.
