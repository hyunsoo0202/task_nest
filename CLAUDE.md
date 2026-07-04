# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 개요

Task Nest는 1인용 Todo 앱입니다 (제목 + 완료 여부만 있는 단순 구조 — 설명/
카테고리/태그 없음). 할 일은 특정 날짜에 귀속되며, 하루 단위 화면(기본값:
오늘)과 주/월/분기/년 통계 페이지 두 화면으로 구성됩니다. React + Vite +
TypeScript 프론트엔드가 별도 서버 없이 브라우저에서 `@supabase/supabase-js`로
Supabase(Postgres)에 직접 접근합니다. 인증은 없습니다. UI 텍스트는 전부
한글입니다.

## 명령어

- `npm run dev` / `npm run build` (`tsc -b && vite build`, 타입체크 포함) / `npm run lint`
- 테스트 스위트 없음

## 아키텍처

- **`src/api/todos.ts`만 Supabase를 직접 호출**합니다. 컴포넌트/훅에서 직접
  쿼리를 작성하지 않고 항상 이 레이어를 거칩니다. 날짜 단건 조회는
  `listTodosByDate(date)`, 통계용 기간 조회는 `listTodosByDateRange(start, end)`
  두 함수로 나뉘어 있습니다.
- `src/lib/supabase.ts`의 `isSupabaseConfigured`를 `App.tsx`가 체크해서,
  환경변수가 없으면 `ConfigError`를 보여줍니다 (크래시 대신 안내). `App.tsx`는
  앱 셸로서 "오늘의 할 일"(`TodoApp`)과 "통계"(`StatsPage`) 두 화면을 로컬
  state로 전환합니다 (라우팅 라이브러리 없음, URL 라우팅 불필요).
- `src/hooks/useTodos.ts`는 선택된 날짜(`date: string`)를 받아 그 날짜의
  할 일만 불러옵니다. `TodoApp.tsx`(컨테이너)가 날짜 선택 상태(기본값 오늘)를
  들고 이전/다음 날짜 이동과 날짜 선택(`input[type=date]`)을 처리하고,
  `TodoForm`/`TodoList`/`TodoItem`(프레젠테이션)에 내려줍니다. 할 일의 `date`는
  생성 시점에 고정되며 수정 시에도 바뀌지 않습니다 (재조정/이동 기능 없음).
- 통계는 `src/lib/period.ts`(기간 범위·이전/다음 기간·버킷 계산: 주→일,
  월→일, 분기→월, 년→월 단위)와 `src/lib/stats.ts`(버킷별 완료/전체 집계)가
  순수 함수로 담당하고, `StatsPage.tsx`가 이를 조합해 `RateLineChart`/
  `CountBarChart`(둘 다 라이브러리 없이 손으로 만든 SVG 컴포넌트)에 넘깁니다.
  차트에 새 값 범위를 다룰 때는 축 눈금 계산이 정수 값 충돌(중복 반올림)을
  일으키지 않는지 주의하세요 (`CountBarChart.tsx`의 `tickCount` 계산 참고).
- 타입은 `src/types/index.ts` 한 곳에 모아둠 (`Todo`, `NewTodoInput`,
  `UpdateTodoInput`). `Todo.date`는 `YYYY-MM-DD` 문자열입니다.
- DB 스키마는 `supabase/schema.sql`에서 관리하며 마이그레이션 도구가
  없으므로, 수정하면 실제 Supabase 프로젝트 SQL Editor에도 수동으로 다시
  실행해야 합니다.
- 에러는 항상 `throw`하고, 사용자에게 보여줄 때만 `toErrorMessage()`로
  변환합니다 (컴포넌트에서 `error.message` 직접 접근 금지).
- `eslint.config.js`의 `react-hooks/set-state-in-effect` 비활성화는 의도된
  것입니다 (데이터 페칭 라이브러리 없이 useEffect로 mount 시 fetch) — 고치지
  마세요.

## 주의사항

- 실제 Supabase 키 없이는 CRUD를 직접 실행해 검증할 수 없습니다 —
  `npm run build`/`lint`로 검증하고, 실제 DB 동작 확인이 필요하면 사용자에게
  안내하세요.
- `.env.local`은 gitignore 대상이며 실제 프로젝트 키가 들어있을 수 있습니다 —
  커밋하지 마세요.
- 이 앱은 의도적으로 최소 기능(제목만)입니다. 요청받지 않은 필드/기능(설명,
  카테고리, 태그, 우선순위 등)을 미리 만들지 마세요.
