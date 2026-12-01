# 📍 PlaceLog (솔플레이스로그)

혼자 다녀온 장소를 사진과 지도로 기록하는 **개인 장소 기록 서비스**입니다.
Next.js 웹 앱을 만들고, Expo(React Native) WebView 앱으로 감싸서 **웹 ↔ 앱 브리지**로 기기 기능(위치, 알림, 권한 등)을 사용하도록 구성한 모노레포 프로젝트입니다.

> ⚠️ 포트폴리오/학습 목적의 비상업 프로젝트입니다. 백엔드는 강의(인프런/코드캠프)에서 제공한 **공용 연습용 GraphQL API**를 사용하므로 **실제 개인정보를 입력하지 말고 테스트 정보로만 가입**해 주세요.

## 🔗 Demo

- 웹 (Vercel 배포): https://place-log-ten.vercel.app
  - 모바일 화면 비율(세로)에 맞춘 UI라서 **브라우저 개발자 도구의 모바일 뷰** 또는 **스마트폰**에서 보는 것을 권장합니다.
- 테스트 계정: 직접 회원가입 후 사용해 주세요. (이메일 형식의 임의 값 + 임의 비밀번호, 실제 정보 사용 금지)
- 검색 엔진 색인은 막아 두었고(`noindex`), 포트폴리오 확인용으로만 운영합니다.

## 📸 Screenshots

| 로그인 | 목록 | 상세 |
| :---: | :---: | :---: |
| _이미지 추가_ | _이미지 추가_ | _이미지 추가_ |

| 등록/지도 | 수정 | 내 설정 |
| :---: | :---: | :---: |
| _이미지 추가_ | _이미지 추가_ | _이미지 추가_ |

🎥 시연 영상: _링크 추가_

## ✨ 주요 기능

**인증**
- 회원가입 / 로그인 (입력 검증, 가입 완료 모달)
- accessToken은 메모리, refreshToken은 저장소(앱: SecureStore, 브라우저: localStorage)에 보관
- 새로고침 시 세션 복원, 401(UNAUTHENTICATED) 시 토큰 1회 자동 재발급
- 비로그인 상태에서 `/solplace-logs*`, `/mypages` 접근 차단

**장소 로그**
- 목록: 2열 카드, 무한 스크롤, 당겨서 새로고침, 빈 상태 화면, 등록 FAB
- 상세: 사진 가로 스크롤, 원본 전체화면 뷰어(핀치 줌), 지도 아코디언, 수정/삭제(확인 모달)
- 등록/수정: 이미지 업로드·추가·삭제, 카카오맵 위치 선택(검색 + 중앙 고정 마커), 현재 위치에서 시작(앱)
- 쿼리스트링 기반 지도 선택 화면(`history.replaceState` shallow routing)

**내 설정**
- 위치/알림 권한 상태 표시 및 토글 → 기기 설정 화면으로 이동
- 로그아웃

**앱(모바일) 경험**
- 하단 고정 푸터, 페이지 전환 애니메이션(앞으로/뒤로/페이드)
- 안드로이드 뒤로가기 처리, 두 번 눌러 앱 종료 토스트
- 로그 등록 시 로컬 알림 예약 (알림 클릭 → 상세 이동)
- 노치/세이프에어리어 처리, 오프라인 화면

## 🛠 기술 스택

| 영역 | 사용 기술 |
| --- | --- |
| Web | Next.js 16 (App Router, Turbopack), React, TypeScript, CSS Modules, zustand |
| 데이터 | Apollo Client 4 (GraphQL), 멀티파트 파일 업로드 |
| 지도 | Kakao Maps JavaScript SDK (`services` 라이브러리) |
| Mobile | Expo SDK 58, expo-router, react-native-webview, react-native-safe-area-context |
| 기기 기능 | expo-location, expo-notifications, expo-secure-store, expo-device, expo-constants, NetInfo |
| 배포 | Vercel (web) |

## 🧩 아키텍처

```
┌───────────────────────────── Mobile (Expo) ─────────────────────────────┐
│  WebView 쉘  ←──────── postMessage ────────→  Next.js 웹 앱             │
│  useApis (기기 API 모음)                        fetchApp(query, vars)     │
│  · 위치 / 권한 / 설정 열기                                                │
│  · 로컬 알림 예약                                                         │
│  · SecureStore 토큰 저장                                                  │
│  · 노치 투명 토글 / 앱 종료                                               │
└──────────────────────────────────────────────────────────────────────────┘
```

- **웹 → 앱 요청**: `fetchApp(query, variables, timeout)` → `window.ReactNativeWebView.postMessage({ id, query, variables })`
- **앱 → 웹 응답**: `{ id, query, ok, data | error }`
- **앱 → 웹 이벤트**: `{ type: "event", name: "appActive" | "backPressed" }`
- 앱은 `APIS` 룩업 객체로 `query` 이름에 맞는 기기 기능을 실행합니다.
- 일반 브라우저에서는 앱 브리지가 없으므로 웹 자체 동작(폴백)으로 실행됩니다.

## 📁 폴더 구조

```
PlaceLog/
├─ web/                       # Next.js
│  ├─ app/                    # 라우트 (onboarding, solplace-logs, mypages)
│  ├─ components/             # 화면 단위 컴포넌트 (index.tsx / hook.ts / styles.module.css / queries.ts)
│  ├─ commons/
│  │  ├─ components/          # button, input, toggle, toast, confirm-modal, map
│  │  ├─ layout/              # header, footer, Layout
│  │  ├─ settings/            # apollo / auth / device / routing 설정
│  │  ├─ libraries/           # 토큰 저장, 업로드, 이미지 URL 등
│  │  ├─ stores/              # zustand
│  │  └─ utils/
│  └─ public/                 # 아이콘 등 정적 파일
└─ mobile/                    # Expo
   ├─ app/                    # expo-router 진입점
   ├─ apis/                   # 기기 API (useApis, 토큰)
   ├─ components/             # WebView 쉘
   ├─ assets/
   └─ secret.tsx              # 개발용 접속 주소 (Expo hostUri 기반)
```

## 🚀 시작하기

### 사전 준비
- Node.js (LTS 권장), npm
- [Kakao Developers](https://developers.kakao.com)에서 **JavaScript 키** 발급 및 지도(Local) 사용 설정
- 카카오 앱 설정의 **JavaScript SDK 도메인**에 접속할 주소 등록
  - `http://localhost:3000`
  - 폰으로 테스트 시 `http://<PC의 IP>:3000`
  - 배포 시 Vercel 주소(`https://...vercel.app`)

### 웹 실행

```bash
cd web
npm install
```

`web/.env.local` 파일을 만들고 값을 채웁니다. (**git에 올리지 않습니다**)

```env
NEXT_PUBLIC_KAKAO_JS_KEY=발급받은_JavaScript_키
# 폰에서 개발 서버에 접속할 때만 (allowedDevOrigins 용)
DEV_HOST=PC의_IP
```

```bash
npm run dev -- -H 0.0.0.0   # 개발 서버
npm run build               # 프로덕션 빌드 확인
```

### 앱 실행 (Expo Go)

```bash
cd mobile
npm install
npx expo start -c
npx expo install --check    # SDK 호환 버전 점검
```

- PC와 폰이 **같은 Wi-Fi**에 있어야 합니다.
- 개발 중에는 `secret.tsx`가 Expo의 `hostUri`에서 PC 주소를 읽어 `http://<host>:3000`으로 WebView를 엽니다. (IP가 바뀌어도 코드 수정 불필요)
- **Expo Go 한계**: 알림 클릭 시 상세 이동, 알림 채널 생성은 제한되거나 동작하지 않을 수 있습니다. 전체 검증은 development build가 필요합니다.

## ☁️ 배포 (Vercel)

웹 앱(`web/`)은 Vercel에 배포되어 있습니다. 직접 배포하려면 아래 순서를 따릅니다.

1. Vercel에서 GitHub 저장소 Import (private 저장소는 Vercel GitHub 앱 설치 필요)
2. **Root Directory**: `web`, Framework: Next.js
3. Environment Variables: `NEXT_PUBLIC_KAKAO_JS_KEY` (Production / Preview)
4. Deploy 후, 발급된 `https://...vercel.app` 도메인을 카카오 **JavaScript SDK 도메인**에 추가
5. 회원가입 → 로그인 → 등록 → 수정 → 삭제 → 새로고침 후 세션 유지 확인

배포 사이트는 `robots: { index: false }`로 검색 엔진 색인을 막아 두었습니다.

## 🔌 백엔드 (GraphQL)

`https://main-hybrid.codebootcamp.co.kr/graphql` (강의 제공 연습용 서버)

| 구분 | 이름 |
| --- | --- |
| Query | `fetchSolplaceLog`, `fetchSolplaceLogs` |
| Mutation | `createSolplaceLog`, `updateSolplaceLog`, `deleteSolplaceLog`, `uploadFile`, `signup`, `login`, `restoreAccessToken` |

이미지는 `https://storage.googleapis.com/` + 반환된 경로로 표시합니다.

## 📝 참고 및 한계

- 공용 연습용 백엔드를 사용하므로 데이터가 예고 없이 초기화되거나 다른 사용자와 섞일 수 있습니다. **테스트 데이터만 사용하세요.**
- refreshToken을 브라우저에서는 localStorage에 저장하므로 XSS에 취약할 수 있습니다. 실서비스라면 httpOnly 쿠키 방식이 필요합니다.
- 앱의 알림 클릭 → 상세 이동은 Expo Go에서는 검증되지 않았습니다. (development build 필요)
- `NEXT_PUBLIC_*` 환경 변수는 빌드 시점에 반영되므로, 값을 바꾼 뒤에는 Vercel에서 **Redeploy**가 필요합니다.
- 카카오 지도는 등록된 도메인에서만 동작합니다. 도메인이 바뀌면 카카오 JavaScript SDK 도메인에 다시 등록해야 합니다.
- 모바일 앱은 현재 개발 PC의 웹 서버를 여는 개발용 구성입니다. 릴리스 빌드에서 배포된 웹 주소를 여는 설정은 아직 적용하지 않았습니다.
- 업로드 이미지는 5MB 이하로 제한합니다.

## 📄 License

개인 포트폴리오 및 학습 목적의 프로젝트입니다.