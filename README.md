# 📍 PlaceLog (솔플레이스로그)

혼자 다녀온 장소를 사진과 지도로 기록하는 **개인 장소 기록 서비스**입니다.
Next.js 웹 앱을 만들고, Expo(React Native) WebView 앱으로 감싸서 **웹 ↔ 앱 브리지**로 기기 기능(위치, 알림, 권한 등)을 사용하도록 구성한 모노레포 프로젝트입니다.

> ⚠️ 포트폴리오/학습 목적의 비상업 프로젝트입니다. 백엔드는 강의(인프런/코드캠프)에서 제공한 **공용 연습용 GraphQL API**를 사용하므로 **실제 개인정보를 입력하지 말고 테스트 정보로만 가입**해 주세요.

## 🔗 Demo

- 웹 (Vercel 배포): https://place-log-ten.vercel.app
  - 모바일 화면 비율(세로)에 맞춘 UI라서 **브라우저 개발자 도구의 모바일 뷰** 또는 **스마트폰**에서 보는 것을 권장합니다.
- 테스트 계정: 직접 회원가입 후 사용해 주세요. (이메일 형식의 임의 값 + 임의 비밀번호, 실제 정보 사용 금지)
- 검색 엔진 색인은 막아 두었고(`noindex`), 포트폴리오 확인용으로만 운영합니다.
- Android 앱(APK)은 요청 시 제공합니다.

## 📸 Screenshots

| 로그인 | 목록 | 상세 |
| :---: | :---: | :---: |
|  <img src="docs/screenshots/login.png" width="200" /> | <img src="docs/screenshots/list.png" width="200" /> | <img src="docs/screenshots/detail.png" width="200" />

| 등록/지도 | 수정 | 내 설정 |
| :---: | :---: | :---: |
| <img src="docs/screenshots/create.png" width="200" /> | <img src="docs/screenshots/edit.png" width="200" /> | <img src="docs/screenshots/settings.png" width="200" /> |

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

## 🚀 로컬 실행

> 배포된 링크로 바로 확인할 수 있어서 **로컬 실행은 선택 사항**입니다.

```bash
cd web
npm install
npm run dev
```

`web/.env.local`에 카카오 JavaScript 키가 필요합니다. (git에 올리지 않음)

```env
NEXT_PUBLIC_KAKAO_JS_KEY=발급받은_JavaScript_키
```

카카오 개발자 앱의 **JavaScript SDK 도메인**에 `http://localhost:3000`을 등록해야 지도가 보입니다.

<details>
<summary>📱 모바일 앱(Expo Go)으로 실행하기</summary>

```bash
cd mobile
npm install
npx expo start -c
```

- PC와 폰이 **같은 Wi-Fi**에 있어야 합니다.
- 폰에서 PC의 개발 서버에 접속하려면 `npm run dev -- -H 0.0.0.0`으로 실행하고, `web/.env.local`에 `DEV_HOST=PC의_IP`를 추가합니다. 카카오 도메인에도 `http://<PC의 IP>:3000`을 등록합니다.
- 개발 중에는 `mobile/secret.tsx`가 Expo의 `hostUri`에서 PC 주소를 읽어 `http://<host>:3000`으로 WebView를 엽니다.
- **Expo Go 한계**: 알림 클릭 시 상세 이동, 알림 채널 생성은 제한되거나 동작하지 않을 수 있습니다. 전체 검증은 development build가 필요합니다.

</details>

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
- Expo Go에서는 알림 클릭 → 상세 이동이 제한됩니다. EAS로 빌드한 Android APK에서는 알림, 권한 토글, 뒤로가기 등 앱 기능을 실기기에서 확인했습니다.
- `NEXT_PUBLIC_*` 환경 변수는 빌드 시점에 반영되므로, 값을 바꾼 뒤에는 Vercel에서 **Redeploy**가 필요합니다.
- 카카오 지도는 등록된 도메인에서만 동작합니다. 도메인이 바뀌면 카카오 JavaScript SDK 도메인에 다시 등록해야 합니다.
- 모바일 앱은 개발 모드(`__DEV__`)에서는 개발 PC의 웹 서버를, 빌드된 앱에서는 배포된 웹 주소를 엽니다.
- 앱은 스토어에 등록하지 않았고 Android(APK)만 빌드했습니다. iOS는 Apple Developer 계정이 필요해 빌드하지 않았습니다.
- 업로드 이미지는 5MB 이하로 제한합니다.

## 📄 License

개인 포트폴리오 및 학습 목적의 프로젝트입니다.