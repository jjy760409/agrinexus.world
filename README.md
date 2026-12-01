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

## 글로벌 운영 업무함 파일럿

`/operations#inbox`에서 운영 토큰으로 연결합니다. 한국 또는 유럽 모의 현장을 선택하고 장애를 전송하면 서버가 각 현장 관측값을 보존합니다. 시뮬레이션에서 30°C 이상은 재배 운영, 로봇 연결 끊김은 로봇 정비로 배정합니다. 두 조건이 맞으면 업무 두 건이 생성됩니다. 이 기준은 모의 환경 전용입니다. 운영 기록은 현장 ID와 UTC 서버 시각으로 저장되며 열려 있는 화면은 5초 간격으로 업데이트합니다. 목록에는 미결 우선으로 최대 100건을 표시합니다. 승인과 반려는 결정 기록이며 현장 장비를 작동시키지 않습니다.

### 실행 환경과 데이터 계약

- Node.js 24를 사용합니다. 장기 실행 서버에 지속 볼륨을 연결한 뒤 `OPERATIONS_DB_PATH`를 SQLite 파일의 절대 경로로 설정합니다. DB 파일과 WAL은 웹 공개 디렉터리 밖에 둡니다. 이 파일럿은 단일 서버 기준이며 임시 파일 시스템을 쓰는 서버리스 인스턴스에는 공용 저장소로 사용할 수 없습니다.
- 시크릿 저장소에서 `OPERATIONS_TOKEN`과 별도의 `OPERATIONS_INGEST_TOKEN`을 설정합니다. 전자는 전체 현장의 업무 조회·결정·모의 전송에 사용합니다. 후자는 관측 전송 전용입니다. 기기 간 이용 시 같은 HTTPS 서버를 사용합니다. 운영 앱은 매 실행 시 토큰을 다시 입력받습니다.
- 서버 수신 엔드포인트는 `POST /api/operations/inbox`입니다. `Authorization: Bearer <token>`과 JSON 본문 `{"id":"globally-unique-event","siteId":"kr-demo","temperature":32,"robotOnline":false}`를 받습니다. 발행자는 재전송 시 전역 이벤트 ID를 재사용합니다. 같은 내용은 중복으로 처리하고 ID가 같은 다른 내용은 HTTP 409를 반환합니다. 승인과 반려가 동시에 요청되면 최초 결정만 저장됩니다.
- 모바일 브라우저가 지원하는 경우 HTTPS에서 홈 화면에 추가할 수 있습니다. 앱을 닫아도 수신 엔드포인트가 실행 중이면 업무 생성이 계속됩니다. 서버에 연결하는 화면 동기화와 실제 업무 확인에는 네트워크가 필요합니다. 백그라운드 푸시를 제공하려면 별도 구독 관리와 발송 서비스가 필요합니다. [웹 앱 설치 조건](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable)

### 현장 확장 시 확인할 사항

| 적용 단계 | 적용 기준과 확인 자료 |
| --- | --- |
| 장비·현장 | 첫 현장에서 읽기 전용 데이터로 센서 단위·장비 상태와 연결 장애를 검증합니다. 이후 장비가 지원하는 OPC UA나 MQTT를 후보로 비교합니다. 현장별 계정과 접근 범위, 자격 증명 폐기, 시각 기준, 데이터 누락 및 재전송 정책을 마련합니다. [OPC Foundation](https://opcfoundation.org/about/opc-technologies/opc-ua/) · [OASIS MQTT 명세](https://docs.oasis-open.org/mqtt/mqtt/v5.0/mqtt-v5.0.html) |
| 농장·연구 데이터 | 농가 계약 또는 공개 데이터 이용 조건에 따라 사용할 수 있는 데이터만 연동합니다. 외부 코드·이미지·데이터는 출처와 버전, 상업 이용·재배포 조건, 고지 의무를 기록합니다. 품종별 생육과 수확 기록을 먼저 검증하며 작업자 영상·개인정보는 수집 목적, 최소 범위, 보관·삭제 기준을 정한 뒤 검토합니다. [저작권법 제46조](https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1033063209) · [개인정보 보호법 제16조](https://www.law.go.kr/LSW/lsLinkCommonInfo.do?lsJoLnkSeq=1006183947) |
| 로봇·제어 | 현장 제어기에 비상정지와 안전 조건을 두고 현장별 장비 유형, 제조·수입·설치 책임, 적용 법령을 확인합니다. 현장 시험에서 통신 장애, 중복 명령, 복구와 수동 개입을 검증한 뒤 반복 작업의 자동화를 확대합니다. [한국 농업기계화 촉진법 제9조](https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1029039185) · [EU 기계 규정](https://eur-lex.europa.eu/eli/reg/2023/1230/en) |
| 다국가 영업 | 한국 첫 현장의 도입 비용, 운영 시간, 상품 수율을 비교해 유료 파일럿 기준을 만든 후, 두 번째 국가에서 동일한 절차가 반복 가능한지 확인합니다. 실제 판매 전 시장별 장비·데이터·계약 조건과 설치 및 유지보수 담당자를 확정합니다. |

### 글로벌 기술 조사와 전문 에이전트

업무함에 연결하면 기술 조사에서 **스마트팜**, **식물 생육 연구**, **농업 로봇**을 선택할 수 있습니다. Crossref에서 주제별 검색 상위 6건의 제목과 DOI를 가져옵니다. 원문·전문 데이터베이스의 수집 범위와 이용 권한은 출처별로 다릅니다. World Bank에서는 9개 비교 대상국의 두 지표별 최신 공개값을 확인할 수 있습니다. 국가별 관측 시점이 달라 연도를 함께 표시합니다. 온실 사업성 검토에는 시설과 작물별 자료가 별도로 필요합니다. [Crossref API](https://api.crossref.org/) · [World Bank 농림어업 부가가치](https://data.worldbank.org/indicator/NV.AGR.TOTL.ZS) · [World Bank 곡물 수확량](https://data.worldbank.org/indicator/AG.YLD.CREL.KG)

논문의 **검토**를 선택하면 분야별 규칙 기반 에이전트가 원문에서 확인할 항목과 현장 파일럿을 제안합니다. 이 검토안의 증거 범위는 제목·DOI입니다. 분야를 추가할 때는 `researchTopics`와 `specialistAgents`에 검색 기준, 공식 공급원, 검토 항목, 파일럿을 등록하고 검색 API의 허용 범위를 함께 업데이트합니다. 사업 적용 전에는 원문 근거, 데이터·코드 이용 권한, 현장 시험 결과를 확인해 채택 여부를 결정합니다.
