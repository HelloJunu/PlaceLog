// 뒤로가기 대신 앱 종료를 요청하는 메인 페이지
export const MAIN_PATHS: string[] = [
  "/onboarding/splash",
  "/onboarding/login",
  "/solplace-logs",
  "/mypages",
];

// 탭처럼 오가는 화면: 서로 이동할 때는 좌우로 밀지 않고 부드럽게 나타남
export const TAB_PATHS: string[] = ["/solplace-logs", "/mypages"];

// 이 화면에서 나갈 때는 부드럽게 나타남 (스플래시 → 로그인)
export const FADE_FROM_PATHS: string[] = ["/onboarding/splash"];