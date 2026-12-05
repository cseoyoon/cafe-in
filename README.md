# Cafe-in — Olive Magazine / 통합 개발 버전
기존 React 디자인 유지. 환경변수가 없으면 브라우저 데모 모드, 설정하면 Express + Supabase 모드.

## 설정 순서
1. Supabase 무료 프로젝트 생성. SQL Editor에서 database/schema.sql 실행 후 database/seed.sql 실행 (새 프로젝트에서 1회만).
2. server/.env.example을 server/.env로 복사하고 URL, 서버 secret key 입력. 절대 GitHub에 올리지 않기.
3. client/.env.example을 client/.env로 복사하고 URL, publishable key 입력. 서버 secret은 클라이언트에 넣지 않기.
4. 터미널 1: cd server && npm install && npm run dev
5. 터미널 2: cd client && npm install && npm run dev
6. http://localhost:5173 접속. http://localhost:3001/health 확인.
7. 이메일 회원가입 후 이메일 확인. 관리자 지정은 SQL Editor에서 자신의 UUID 확인 후 `update public.profiles set role='admin' where id='본인 UUID';` 실행. 로그아웃 후 재로그인.
8. Google OAuth는 Supabase Auth Providers에서 설정 및 redirect URL 등록 필요. Naver 버튼은 제공자 연결이 별도로 필요한 미완성 기능 (Supabase 기본 provider 지원 여부 확인 및 커스텀 OIDC/중계 구현 필요).

## 배포
Render: server 디렉터리, npm install, npm start, 서버 환경변수 입력. Vercel: client 디렉터리, npm run build, dist, VITE_* 환경변수 입력. CLIENT_URL을 Vercel 주소로 변경. Supabase Auth Site URL/redirect URL 설정. 무료 요금제 조건 확인.

## 테스트
server에서 npm test (평가 집계 및 검증 단위 테스트). client에서 npm run build. 실제 Supabase 연결 및 API 통합 테스트는 사용자 프로젝트 설정 후 진행.

## 주의
카페 및 사진은 가상 예시. 실제 정보 조사 후 교체. 공개 OSM 타일 정책 준수. 실시간 푸시 알림은 없고 제보 상태 표시만 제공. 강의의 전체 실습과 일치하는지는 추가 검수 필요. 서버는 JS ESM, 클라이언트는 TS. 대규모 데이터에서는 집계 쿼리 페이지네이션 또는 SQL 집계 필요.

## 업데이트 실행 (기존 DB 유지)
압축 해제 후 Mac 터미널에서 프로젝트 폴더로 이동하여 `bash start-local.sh` 실행. 기존 .env 포함: ZIP 및 .env는 공개하지 마세요. DB schema/seed 재실행 불필요.

배포: Render Blueprint 또는 server 루트에서 npm ci / npm start, Vercel client 루트에서 npm run build / dist. 각 서비스 환경변수를 기존 .env.example 기준으로 등록하고 CLIENT_URL 및 VITE_API_BASE_URL을 실제 배포 주소로 변경. Supabase Auth URL Configuration에 로컬 및 배포 주소의 /auth/callback 추가. Google은 Supabase Provider 설정 필요. Naver는 기본 OAuth 지원 여부 및 별도 연동 설정 확인 필요 (현재 버튼은 기존 코드 유지, 작동 미검증). 비밀번호 재설정은 이메일 발송 한도 및 redirect 설정 필요. 실제 카페 데이터는 검증 후 등록하며 기존 DB는 변경하지 않음.

검증: 서버 단위 테스트 2개 통과, JS/TSX 구문 검사 통과. 의존성 오프라인 캐시 부족으로 전체 프론트 빌드 및 브라우저 테스트 미실행. 체류 시간 필터는 기존 longStay 정보에 기반한 근사치.
