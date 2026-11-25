export const LOGIN_PATH = "/onboarding/login";

// 로그인해야 볼 수 있는 경로 (이 경로로 시작하는 모든 주소)
export const PROTECTED_PATHS: string[] = ["/solplace-logs", "/mypages"];

export const isProtectedPath = (pathname: string) =>
  PROTECTED_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );