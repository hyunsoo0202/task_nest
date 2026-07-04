# Task Nest

간단한 1인용 투두 앱입니다: 할 일은 특정 날짜에 속하며(제목 + 완료 여부만
있는 단순 구조), 날짜별로 생성/조회/수정/삭제하고 완료 처리할 수 있습니다.
메인 화면은 오늘 날짜의 할 일을 보여주고, 화살표나 날짜 선택기로 다른 날로
이동할 수 있습니다. 상단 탭으로 전환하는 통계 화면에서는 주/월/분기/년
단위로 완료율과 완료·전체 개수 추이를 차트로 볼 수 있습니다.

- **프론트엔드:** React + Vite + TypeScript
- **백엔드:** Supabase (Postgres) — `@supabase/supabase-js`를 통해 브라우저에서
  직접 접근합니다. 별도 서버나 인증 기능은 없습니다.
- **차트:** 별도 차트 라이브러리 없이 순수 SVG로 직접 구현했습니다.

## 프로젝트 구조

```
src/
  api/            타입이 지정된 Supabase 쿼리 (createTodo, listTodosByDate, listTodosByDateRange, ...) - Supabase와 직접 통신하는 유일한 파일
  hooks/          api 레이어를 호출하고 fetch/loading/error 상태를 관리하는 React 훅 (useTodos)
  components/     프레젠테이션/컨테이너 컴포넌트
                    TodoApp(하루 단위 CRUD 컨테이너), TodoForm, TodoList, TodoItem
                    StatsPage(통계 화면 컨테이너), RateLineChart, CountBarChart(순수 SVG 차트)
                    ConfigError
  lib/            supabase.ts(클라이언트+설정 확인), errors.ts(에러 포맷팅),
                    date.ts(날짜 포맷/파싱), period.ts(주/월/분기/년 기간 계산과 버킷 분할),
                    stats.ts(할 일 목록 → 버킷별 완료율/개수 집계)
  types/          공유 도메인 타입 (Todo, 입력 DTO)
supabase/
  schema.sql      Supabase 프로젝트에 한 번 실행할 SQL 스키마 + RLS 정책
```

데이터 접근은 의도적으로 `src/api/*`에만 격리되어 있습니다. 컴포넌트는
`@supabase/supabase-js`를 직접 임포트하지 않고, 훅도 쿼리를 직접 작성하지
않습니다 — 모두 api 레이어를 호출합니다.

## 설정: 실제 Supabase 프로젝트 연결하기

아직 Supabase 프로젝트가 없으므로 직접 만들고 연결해야 합니다.
약 5분 정도 걸립니다.

### 1. Supabase 프로젝트 생성

1. [supabase.com](https://supabase.com)에 접속해 로그인하거나 무료 계정을 만듭니다.
2. **New Project**를 클릭하고 조직을 선택한 뒤, 이름(예: `task-nest`)을
   입력하고, 데이터베이스 비밀번호를 설정하고, 리전을 선택합니다.
3. 프로젝트 프로비저닝이 끝날 때까지 기다립니다 (약 1~2분).

### 2. 스키마 실행

1. Supabase 프로젝트에서 왼쪽 사이드바의 **SQL Editor**를 엽니다.
2. 이 저장소의 `supabase/schema.sql` 파일을 열어 내용을 복사한 뒤, 새 쿼리에
   붙여넣고 **Run**을 클릭합니다.
3. 이 작업으로 `todos` 테이블(할 일이 속한 날짜를 나타내는 `date` 컬럼과
   조회 성능을 위한 인덱스 포함), `updated_at` 트리거, 그리고 (허용적인)
   row-level-security 정책이 생성됩니다. 이 앱은 인증이 없는 1인용 앱이라
   이렇게 두어도 안전합니다 (나중에 인증을 추가할 경우 SQL 파일의 주석을
   참고하세요).

### 3. API 자격 증명 가져오기

1. Supabase 대시보드에서 **Settings -> API**로 이동합니다.
2. **Project URL**과 **anon public** 키를 복사합니다.

### 4. 환경 변수 설정

1. 예시 env 파일을 복사합니다:
   ```bash
   cp .env.example .env.local
   ```
2. `.env.local` 파일을 열어 두 값을 채웁니다:
   ```
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```
   `.env.local`은 gitignore 처리되어 있어 키가 커밋될 일은 없습니다.

### 5. 설치 및 실행

```bash
npm install
npm run dev
```

출력된 로컬 URL(보통 http://localhost:5173)을 열면 투두 앱이 보입니다.
`VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`가 없거나 비어 있으면 앱이
크래시하는 대신 위와 동일한 설정 안내 화면을 보여줍니다.

## 사용 가능한 스크립트

- `npm run dev` - Vite 개발 서버 시작
- `npm run build` - 타입 체크(`tsc -b`) 후 프로덕션 빌드
- `npm run preview` - 프로덕션 빌드를 로컬에서 미리보기
- `npm run lint` - ESLint 실행

## 참고 사항 / 트레이드오프

- **인증 없음, 허용적인 RLS:** 아직 "사용자" 개념이 없어서 `todos` 테이블에
  RLS를 켜두고 `USING (true)` 정책 하나만 적용했습니다. 나중에 인증을
  추가한다면 이 정책을 `auth.uid()` 기준으로 범위를 좁힌 정책으로
  교체하세요.
- **Supabase 자동 생성 타입 미사용:** `src/api/*` 함수들은 `src/types`를
  기준으로 요청/응답 형태를 직접 작성했습니다. 이 정도 규모의 프로젝트에서는
  `supabase gen types`를 연결하는 것보다 이 방식이 더 단순합니다. 스키마가
  커지면 타입 자동 생성을 고려하세요.
