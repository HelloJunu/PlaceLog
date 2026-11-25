import { fetchApp } from "@/commons/settings/device-setting/hook";

const STORAGE_KEY = "refreshToken";
const APP_TIMEOUT = 5000;

// 앱(WebView) 안인지 여부
const isInApp = () =>
  typeof window !== "undefined" && Boolean(window.ReactNativeWebView);

// 저장된 refreshToken 읽기: 앱은 SecureStore, 일반 브라우저는 localStorage
export async function readRefreshToken(): Promise<string | null> {
  if (isInApp()) {
    try {
      const { refreshToken } = await fetchApp<{ refreshToken: string | null }>(
        "fetchRefreshToken",
        {},
        APP_TIMEOUT
      );
      return refreshToken;
    } catch {
      return null;
    }
  }

  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null; // 저장소를 쓸 수 없는 환경
  }
}

export async function writeRefreshToken(token: string) {
  if (isInApp()) {
    await fetchApp("saveRefreshToken", { refreshToken: token }, APP_TIMEOUT).catch(
      () => {}
    );
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, token);
  } catch {
    // 저장소를 쓸 수 없는 환경
  }
}

// 앱은 두 토큰(메모리의 accessToken과 SecureStore의 refreshToken)을 모두 지움
export async function removeRefreshToken() {
  if (isInApp()) {
    await fetchApp("clearTokens", {}, APP_TIMEOUT).catch(() => {});
    return;
  }

  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // 저장소를 쓸 수 없는 환경
  }
}