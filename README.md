# 포항예원상조 · Cloudflare D1 연동

## 다른 기기에서 이어서 작업하기

[K 저장소의 Codespaces](https://github.com/codespaces?repository_id=1493730295)에서 작업 공간을 열면 처음 생성할 때 Node와 패키지가 준비됩니다. 같은 작업 공간을 다시 열면 편집 중인 파일도 이어서 사용할 수 있습니다.

- 메인 화면을 편집할 때는 터미널에서 `npm run dev`를 실행하고 **Ports → 3000**을 엽니다. 저장하면 미리보기에 반영됩니다.
- 전환 기록과 부고장까지 확인할 때는 `npm run preview:local`을 실행하고 **Ports → 8787**을 엽니다. 이 명령은 정적 빌드와 개발용 D1 마이그레이션을 실행합니다. 관리자 기능에는 해당 작업 공간의 `.dev.vars`에 설정한 `ADMIN_TOKEN`이 필요합니다.
- 다른 체크아웃에서도 변경 사항을 받으려면 작업이 끝날 때 커밋하고 푸시하세요.

Next.js App Router + Tailwind CSS + React 프론트를 정적 export로 빌드하고, Cloudflare Worker가 `/api/*`를 처리합니다. DB 바인딩은 `DB`입니다. Workers Static Assets와 Pages Advanced Mode 배포를 모두 지원합니다. SSR·Next API Route·OpenNext 어댑터는 사용하지 않습니다.

## 구현 화면

- `/`: 기존 브랜드 메인, UTM 세션 저장, 전화/상담 클릭 기록, 명시적인 견적 완료 버튼.
- `/admin/dashboard/`: 관리자 키 인증 후 기간별 KPI·검색어별 이벤트·최근 30건. 15초 간격으로 갱신하며 숨겨진 탭은 일시 정지합니다.
- `/obituary/create/`: 관리자 인증을 통한 부고장 생성, 공유 링크 복사 및 열기.
- `/obituary/:id`: Worker가 `/obituary/view/` 정적 셸로 내부 재작성하고 ID를 이용해 API를 조회합니다. 새로고침·직접 접속도 지원합니다. 링크는 일반 `<a>`로 이동하므로 Next 클라이언트 라우터가 동적 페이지를 찾지 않도록 했습니다.

## 로컬 실행

Node.js 22.13 이상을 사용하세요(검증 환경 Node 26). npm 패키지는 lockfile로 고정되어 있습니다.

```powershell
npm ci
Copy-Item .env.example .env.local
Copy-Item .dev.vars.example .dev.vars
```

`.env.local`의 `NEXT_PUBLIC_PHONE`을 실제 전화번호로 바꾸세요. 비어 있으면 전화 연결 및 전화 이벤트 기록을 수행하지 않습니다. `NEXT_PUBLIC_` 값은 빌드 시 포함되므로 변경 후 다시 빌드해야 합니다.

`.dev.vars`의 `ADMIN_TOKEN`을 32~512자의 무작위 비밀 값으로 바꾸세요. 비밀키에는 `NEXT_PUBLIC_`를 붙이지 마세요. 관리자 키는 관리자 화면에서만 입력하며 브라우저 저장소에 보관하지 않습니다. 운영에는 HTTPS를 사용하세요.

```powershell
npm run build
npm run db:migrate:local
npm run preview
```

Worker 주소에서 프론트와 API를 함께 확인할 수 있습니다. `npm run dev`는 Next 프론트만 실행하므로 D1 API는 제공하지 않습니다. 통합 확인은 `preview`로 하세요.

## Workers 배포

```powershell
npx wrangler login
npx wrangler d1 create pohang-yewon-db
```

출력된 실제 DB UUID를 `wrangler.jsonc`의 `database_id`에 입력하세요. 현재 0으로 채운 값은 자리표시자입니다.

```powershell
npm run db:migrate:remote
npx wrangler secret put ADMIN_TOKEN
npm run deploy
```

관리자 화면에서 위 비밀 값으로 접속합니다. 실제 Cloudflare 계정 생성·원격 DB 마이그레이션·비밀키 등록·배포는 이 저장소 작성 과정에서 수행하지 않았습니다.

## Pages 배포 (대안)

`wrangler.pages.jsonc`의 `database_id`에도 같은 실제 UUID를 입력하세요. Workers 배포 설정과 Pages 배포 설정은 별도 파일입니다.

```powershell
npx wrangler pages project create pohang-yewon
npx wrangler d1 migrations apply DB --remote --config wrangler.pages.jsonc
npx wrangler pages secret put ADMIN_TOKEN --project-name pohang-yewon --config wrangler.pages.jsonc
npm run deploy:pages
```

Pages용 명령은 Next 빌드 후 `out/_worker.js`에 공용 Worker 코드를 번들합니다. `public/_routes.json`은 API와 부고 경로를 Functions로 전달합니다. Git 연동을 쓰면 빌드 명령은 `npm run build:pages`, 출력 폴더는 `out`으로 지정하고 Pages 설정에 D1 `DB` 바인딩과 `ADMIN_TOKEN`을 등록하세요. Pages 정적 파일 드래그 앤 드롭 대신 Functions를 지원하는 Wrangler/Git 배포를 사용하세요. Workers 정적 파일 업로드에서는 `.assetsignore`가 Pages 서버 번들을 제외합니다.

## API 계약

모든 응답은 JSON이며 `Cache-Control: no-store`를 사용합니다. 오류는 `{ "ok": false, "error": { "code": "...", "message": "..." } }` 형식입니다. 입력 오류는 400, 미인증은 401, 없는 부고는 404, DB 장애는 500입니다. 관리자 키 미설정은 503으로 접근을 차단합니다.

| 메서드 / 경로 | 인증 | 반환 |
| --- | --- | --- |
| `POST /api/conversions` | 공개 | `{ ok: true, id }` (201) |
| `GET /api/conversions/summary?days=7` | `Authorization: Bearer <ADMIN_TOKEN>` | `{ ok: true, days, period, totals, terms, recent }` |
| `POST /api/obituaries` | 동일 관리자 인증 | `{ ok: true, id, shareUrl }` (201) |
| `GET /api/obituaries/:id` | 공유 링크 | `{ ok: true, obituary }` |

`days`는 1~365의 정수이고 기본 7입니다. 현재 시각부터 지정 일수 이전까지의 KST 구간을 조회합니다. `totals`와 `terms`에는 `phone_clicks`, `estimate_completes`, `consult_requests`, `total_events`가 포함됩니다. `recent`에는 해당 기간 내 최근 30건과 파싱된 `meta`가 포함됩니다.

전환 요청은 `{ event_type, utm_source?, utm_medium?, utm_term?, device_type?, page_path?, stay_seconds?, meta? }`입니다. `event_type`은 `phone_click`, `estimate_complete`, `consult_request` 중 하나입니다. `meta`는 JSON 객체이며 DB에는 문자열로 저장합니다. 전체 JSON 본문은 16KB로 제한합니다. 입력 문자열 길이·숫자 범위·기기 유형을 검증하고 모든 SQL 값은 `.bind()`로 전달합니다.

부고 요청은 `deceased_name`, `funeral_home`이 필수이며 나머지는 `lib/contracts.ts`를 참고하세요. `chief_mourners`는 `[{ relation, name }]`, `accounts_json`은 `[{ bank, holder, account }]` 배열로 보내며 서버가 JSON 문자열로 저장합니다. 조회 시에는 다시 배열로 반환합니다. 날짜는 `2026-12-12T08:00:00+09:00`처럼 시간대가 있는 ISO 8601을 사용합니다. 등록 화면의 시각 입력은 한국 시간으로 해석합니다.

## 집계 의미와 공유 범위

- UTM이 있는 방문에서 URL 값을 `sessionStorage`에 기록합니다. 새 UTM이 들어오면 교체하며, UTM 없는 이동에서는 기존 값을 유지합니다. 저장소가 차단된 경우 메모리로 동작합니다.
- `utm_term`은 광고 URL 등에 명시적으로 전달된 값이며 실제 검색어를 자동으로 알아내는 기능은 아닙니다.
- 현재 테이블에는 페이지뷰·방문 세션이 없으므로 검색어별 **전환 이벤트**만 집계합니다. 유입 방문자 수·전환율을 표시하지 않습니다.
- 전화는 `phone_click`, 견적 카드 상담 버튼은 `consult_request`로 각각 기록합니다. 실제 통화 성립·상담 접수 완료를 의미하지 않습니다. 견적은 사용자가 ‘계산 완료’를 눌렀을 때만 기록합니다.
- 기록 요청은 최대 800ms 기다린 후 성공 여부와 관계없이 전화 앱으로 이동합니다. 오프라인·차단·네트워크 장애 시 이벤트가 누락될 수 있습니다. 전화·견적 금액 표시를 추적 실패로 막지 않습니다.
- 부고장 링크는 비밀번호 없는 공유 링크입니다. 링크를 아는 사람에게 상주·계좌 등이 공개됩니다. 등록 화면에서 유가족 동의를 확인하며 검색엔진에는 `noindex`를 전달합니다. 이는 접근 인증을 대체하지 않습니다.
- 공개 전 상호·전화·실제 상품·개인정보 처리 주체와 보유기간 등 운영 정보를 확정하세요.

## 검증

```powershell
npm run typecheck
npm test
npm run build
npx wrangler deploy --dry-run
```

API 테스트는 실제 SQLite에서 SQL을 실행하며 파라미터 바인딩, 기간/KST 집계, 최근 30건 제한, JSON 왕복, 관리자 인증, 잘못된 요청, DB 오류를 확인합니다. D1 결과 형태만 테스트 어댑터로 제공합니다. 브라우저에서는 아래 임시 SQLite 서버로 UTM 포함 견적 완료 → 관리자 대시보드 집계, 부고장 등록 → 공유 URL 열기 → 새로고침 흐름을 확인했습니다. 실제 Cloudflare D1을 사용한 브라우저 검증은 아닙니다.

이 PC에서는 `workerd`가 Windows 접근 위반으로 종료되어 Wrangler 로컬 D1 통합 실행을 확인하지 못했습니다. SQL/API 테스트와 Next 프로덕션 빌드, Workers dry-run 및 Pages 번들 생성은 별도로 검증합니다. 해당 문제가 있는 PC에서 UI만 확인하려면 빌드 후 `npx tsx tests/preview.ts`를 사용할 수 있습니다. 이 서버는 `127.0.0.1:8788`에만 바인딩하며 테스트용 메모리 SQLite를 사용합니다. 테스트 관리자 키는 `tests/preview.ts`에 명시되어 있고 실제 운영 인증과 관계없습니다. 종료 시 모든 테스트 데이터가 사라집니다.

공식 참고: [Workers 정적 자산 바인딩](https://developers.cloudflare.com/workers/static-assets/binding/), [Pages Advanced Mode](https://developers.cloudflare.com/pages/functions/advanced-mode/).
