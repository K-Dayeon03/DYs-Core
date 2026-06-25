# DY's Core

> 개발자 포트폴리오 — 프로젝트를 실제 기기 프레임 안에서 인터랙티브하게 시연하는 풀스택 앱

---

## 주요 기능

- **기기 프레임 미리보기** — Phone / Tablet / Desktop 프레임 안에서 실제 사이트를 iframe으로 체험
- **내장 데모** — Aria AI · Ledger · Nomad 3종 인터랙티브 시뮬레이션 기본 제공
- **핫스팟 어노테이션** — 화면 위 번호 마커를 클릭하면 기술 구현 설명 팝업
- **API 로그 패널** — 데모 조작 시 실시간 API 호출 로그 시뮬레이션
- **프로젝트 CRUD** — 이름 · URL · 기술 스택 · 역할 · 데모 계정 등 자유롭게 편집
- **소개 페이지** — 경력 · 학력 · 기술 스택 · 링크 · 재직 상태 관리
- **서버 영속성** — SQLite 기반 백엔드로 새로고침해도 데이터 유지

---

## 기술 스택

| 레이어 | 사용 기술 |
|--------|-----------|
| Frontend | React 18 · TypeScript · Vite · Tailwind CSS v4 |
| UI | shadcn/ui · Radix UI · Recharts · Motion |
| Backend | Node.js · Express 5 |
| Database | SQLite (better-sqlite3) |

---

## 시작하기

### 요구 사항

- Node.js 18+
- npm 9+

### 설치

```bash
npm install
```

### 개발 서버 실행

터미널 두 개를 열어 각각 실행합니다.

```bash
# 백엔드 (포트 3001)
npm run dev:server

# 프론트엔드 (포트 5173)
npm run dev
```

브라우저에서 `http://localhost:5173` 접속

---

## 스크립트

| 명령어 | 설명 |
|--------|------|
| `npm run dev` | Vite 개발 서버 시작 |
| `npm run dev:server` | Express 백엔드 시작 (파일 변경 감지) |
| `npm run server` | Express 백엔드 시작 |
| `npm run build` | 프로덕션 빌드 |

---

## API

| 메서드 | 엔드포인트 | 설명 |
|--------|-----------|------|
| `GET` | `/api/projects` | 프로젝트 전체 조회 |
| `POST` | `/api/projects` | 프로젝트 생성 |
| `PUT` | `/api/projects/:id` | 프로젝트 수정 |
| `DELETE` | `/api/projects/:id` | 프로젝트 삭제 |
| `GET` | `/api/about` | 소개 정보 조회 |
| `PUT` | `/api/about` | 소개 정보 수정 |

---

## 프로젝트 구조

```
DY's Core/
├── server/
│   ├── index.js          # Express 서버 · API 라우트
│   ├── db.js             # SQLite 스키마 · 쿼리
│   └── portfolio.db      # 데이터베이스 (자동 생성)
├── src/
│   └── app/
│       ├── App.tsx        # 메인 컴포넌트
│       └── components/ui/ # shadcn/ui 컴포넌트
├── vite.config.ts         # Vite + /api 프록시 설정
└── package.json
```

---

## 라이브 URL 등록

프로젝트 편집 → **라이브 URL** 필드에 배포된 사이트 주소를 입력하면 기기 프레임 안에서 실제 사이트를 체험할 수 있습니다.

> `X-Frame-Options` 또는 `Content-Security-Policy`가 설정된 사이트는 iframe에 표시되지 않을 수 있습니다.

---

## 내장 데모 프로젝트

| 프로젝트 | 카테고리 | 설명 |
|----------|----------|------|
| **Aria AI** | AI / ML | RAG 파이프라인 기반 대화형 AI · 스트리밍 응답 시뮬레이션 |
| **Ledger** | 대시보드 | TimescaleDB 기반 SaaS 재무 분석 · 실시간 매출 차트 |
| **Nomad** | 모바일 앱 | NLP 자연어 검색 + Stripe 결제 여행 플랫폼 |
