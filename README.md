# Cafe-in. ☕

> 집중이 필요한 순간, 나만의 공간.

아주대학교 주변 개인 카페를 방문 목적과 체류 시간에 따라 탐색할 수 있는 카공 특화 웹서비스입니다.

2026학년도 2학기 실전 웹서비스 개발 프로젝트입니다.

## 서비스 URL

- Web: https://cafe-in-tau.vercel.app
- API: https://cafe-in-api.onrender.com
- GitHub: https://github.com/cseoyoon/cafe-in

## 1. 프로젝트 기획 배경

기존 카페 검색 서비스는 위치, 메뉴, 평점을 중심으로 정보를 제공합니다. 그러나 공부나 노트북 작업을 목적으로 방문하는 학생들에게는 소음, 콘센트, Wi-Fi, 좌석 편의성, 체류 가능 시간도 중요합니다.

Cafe-in은 이러한 공간 정보와 사용자 경험을 결합하여 아주대학교 학생들이 자신에게 적합한 카공 공간을 탐색하도록 기획되었습니다. 감성적인 매거진 디자인과 지도 기반 탐색을 결합하여 정보 검색과 새로운 공간 발견을 함께 제공합니다.

## 2. 주요 기능

### 카페 탐색
- 아주대학교 주변 개인 카페 9곳 등록
- 카페 이름 및 위치 검색
- 방문 목적 및 체류 시간별 필터링
- Wi-Fi, 콘센트, 소음, 장시간 체류 정보
- Kakao Maps API 기반 지도 탐색 및 상세 정보 조회

### 사용자 참여
- 좋아요 및 저장 목록, 인기 카페 TOP 5
- 카공 적합도 평가 및 레이더 차트
- 키워드 기반 방문 후기 및 한 줄 후기
- 사용자 평가 기반 점수 집계

### 카공 매거진
- 테마별 카페 탐색 콘텐츠
- 매거진과 검색 필터 연동
- Supabase Storage 기반 이미지 제공

### 회원 및 관리자
- 이메일 회원가입, 로그인 및 비밀번호 재설정
- Google 및 Naver OAuth 로그인
- 사용자 프로필 및 닉네임 관리
- 일반 사용자와 관리자 권한 구분
- 신규 카페 제보 및 처리 상태 확인
- 관리자 카페 관리, 제보 승인 및 거절, 사용자 계정 관리
- 서버 측 인증 및 권한 검증

## 3. 기술 스택

| 구분 | 기술 |
|---|---|
| Frontend | React 19, TypeScript, Vite 6, CSS |
| Backend | Node.js, Express 4 |
| Database | PostgreSQL, Supabase |
| Authentication | Supabase Auth, OAuth 2.0 |
| Storage | Supabase Storage |
| Map | Kakao Maps JavaScript API |
| Testing | Node.js Test Runner |
| Version Control | Git, GitHub |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |

## 4. 시스템 아키텍처

```mermaid
flowchart TD
    U[User Browser] --> F[React / Vercel]
    F -->|REST API / JSON| B[Express / Render]
    F -->|Authentication| A[Supabase Auth]
    A -->|OAuth| G[Google]
    A -->|Custom OAuth| N[Naver]
    F -->|Access Token| B
    B -->|Database Query / RPC| D[PostgreSQL]
    B -->|Token Verification| A
    F -->|Image URL| S[Supabase Storage]
    F --> K[Kakao Maps API]
```

React는 사용자 인터페이스를 담당하고 Express는 API 요청 처리, 데이터 검증, 인증 및 권한 검사를 담당합니다. Supabase는 데이터베이스, 인증 및 이미지 저장소를 제공합니다.

## 5. 프로젝트 구조

```text
cafe-in/
├── client/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── Admin.tsx
│   │   ├── KakaoMap.tsx
│   │   ├── api.ts
│   │   └── style.css
│   └── package.json
├── server/
│   ├── src/
│   │   ├── app.js
│   │   ├── server.js
│   │   ├── db.js
│   │   ├── service.js
│   │   └── service.test.js
│   └── package.json
├── database/
│   ├── schema.sql
│   └── seed.sql
├── render.yaml
├── start-local.sh
└── README.md
```

## 6. 데이터베이스 설계

| 테이블 | 역할 |
|---|---|
| profiles | 사용자 프로필, 역할, 활성 상태 |
| cafes | 카페 정보, 위치, 편의시설, 이미지 URL |
| reviews | 사용자 평가, 키워드, 방문 후기 |
| likes | 사용자별 카페 좋아요 |
| submissions | 카페 제보 및 관리자 검토 기록 |

```mermaid
erDiagram
    PROFILES ||--o{ REVIEWS : writes
    PROFILES ||--o{ LIKES : saves
    PROFILES ||--o{ SUBMISSIONS : submits
    CAFES ||--o{ REVIEWS : receives
    CAFES ||--o{ LIKES : receives
```

### 데이터 무결성
- Primary Key 및 Foreign Key
- 복합 기본키를 통한 중복 좋아요 및 후기 방지
- CHECK 제약조건을 통한 평가 점수 및 상태값 검증
- ON DELETE CASCADE를 통한 관련 데이터 관리
- 회원가입 시 프로필을 생성하는 Trigger
- 제보 승인을 처리하는 PostgreSQL RPC
- Row Level Security 활성화

## 7. 주요 REST API

| Method | Endpoint | 설명 |
|---|---|---|
| GET | /health | 서버 상태 확인 |
| GET | /api/cafes | 카페 목록 및 평가 집계 |
| GET | /api/me | 개인 활동 정보 조회 |
| PUT | /api/users/profile | 본인 프로필 수정 |
| PUT | /api/cafes/:id/review | 방문 후기 저장 |
| POST | /api/submissions | 신규 카페 제보 |
| GET | /api/admin/submissions | 관리자 제보 목록 |
| POST | /api/admin/submissions/:id/approve | 제보 승인 |
| POST | /api/admin/submissions/:id/reject | 제보 거절 |
| POST | /api/admin/cafes | 카페 등록 |
| PUT | /api/admin/cafes/:id | 카페 수정 |
| GET | /api/admin/users | 사용자 목록 조회 |

## 8. 인증 및 권한 관리

Supabase Auth를 통해 사용자 인증을 처리합니다. 로그인한 사용자의 API 요청에는 Bearer Access Token을 포함하며 Express 서버에서 토큰과 사용자 프로필을 검증합니다. 관리자 기능은 서버에서 admin 역할을 확인한 후 실행합니다.

서버 전용 Secret Key는 백엔드 환경변수로 관리합니다. Naver 로그인은 Supabase Custom OAuth Provider와 Edge Function 기반 사용자 정보 변환을 통해 연동했습니다.

소셜 로그인은 등록된 계정으로 동작을 확인했으며, 외부 사용자 전체 공개를 위한 게시 및 검수 절차는 추후 진행할 예정입니다.

## 9. 이미지 관리

Supabase Storage의 `cafe-images` 버킷을 사용합니다. 카페별 이미지 URL은 운영 DB의 `cafes.image_url` 컬럼에서 관리하며, 메인 화면과 매거진 이미지도 Storage에서 제공합니다.

카페별 이미지 URL을 변경하거나 기존 이미지 파일을 교체할 수 있습니다. 메인 및 매거진 이미지는 기존 파일명으로 교체합니다. 동일 파일명으로 교체하면 캐시로 인해 반영이 지연될 수 있습니다.

현재 이미지는 매거진 분위기를 위한 AI 생성 참고 이미지이며 실제 카페 내부를 촬영한 사진이 아닙니다.

## 10. 로컬 실행 방법

### 환경 설정
- Node.js 및 npm 설치
- Supabase 프로젝트 준비
- `server/.env.example`을 참고하여 `server/.env` 설정
- `client/.env.example`을 참고하여 `client/.env` 설정
- Kakao Maps JavaScript API 키 설정

새로운 DB를 구축할 경우 `database/schema.sql`을 실행한 후 필요에 따라 `database/seed.sql`을 실행합니다. 기존 운영 DB에서는 schema.sql과 seed.sql을 재실행하지 않습니다.

운영 DB에 추가된 이미지 컬럼이 저장소의 초기 스키마에 아직 반영되지 않았다면 신규 DB에서 다음 SQL을 실행합니다.

```sql
alter table public.cafes add column if not exists image_url text;
```

### Backend

```bash
cd server
npm install
npm run dev
```

### Frontend

```bash
cd client
npm install
npm run dev
```

또는 프로젝트 루트에서 다음 명령어를 실행합니다.

```bash
bash start-local.sh
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001
- Health Check: http://localhost:3001/health

## 11. 테스트

Backend 단위 테스트:

```bash
cd server
npm test
```

Frontend TypeScript 검사 및 빌드:

```bash
cd client
npm run build
```

## 12. 배포 환경

| 서비스 | 플랫폼 |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | Supabase |
| Authentication | Supabase Auth |
| Image Storage | Supabase Storage |
| Source Code | GitHub |

GitHub 저장소와 Vercel 및 Render를 연결하여 코드 변경 사항을 배포 환경에 반영합니다. OAuth 서비스에는 배포 도메인과 Supabase Callback URL을 등록하여 인증을 처리합니다.

## 13. 강의 실습 내용 적용

| 강의 | 프로젝트 적용 내용 |
|---|---|
| Lecture 05 - React | Component, Props, State, Hooks, 목록, 필터, 좋아요, TOP 5, 제보, Vercel |
| Lecture 06 - Express | REST API, 비동기 처리, 오류 처리, 서비스 모듈 분리, 단위 테스트, Render |
| Lecture 07 - Database | PostgreSQL, Supabase, 관계형 테이블, SQL, 제약조건 |
| Lecture 08 - Authentication | 이메일 및 OAuth 인증, Bearer Token, 권한 검사, 관리자 기능, RPC |

강의의 캠퍼스 푸드맵 실습을 카공 특화 카페 탐색 서비스로 확장하여 구현했습니다.

## 14. 제한 사항 및 향후 개선

- 카페 이미지는 실제 매장 사진이 아닌 AI 참고 이미지입니다.
- 체류 시간 필터는 등록된 장시간 체류 정보를 기반으로 합니다.
- 카페 운영 정보는 실제 매장 상황에 따라 달라질 수 있습니다.
- 제보 알림은 처리 상태를 표시하며 실시간 푸시는 제공하지 않습니다.
- 소셜 로그인 전체 공개 절차는 추후 진행합니다.
- 데이터 증가 시 페이지네이션 및 DB 집계 최적화가 필요합니다.

---

Cafe-in. — Your Local Study Spot
