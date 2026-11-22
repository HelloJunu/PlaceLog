import { fetchApp } from "@/commons/settings/device-setting/hook";
import { useAuthStore } from "@/commons/stores/auth";

const APP_TIMEOUT = 5000; // 앱이 응답하지 않아도 5초 뒤에는 다음으로 넘어감

// accessToken 저장: 웹은 글로벌스테이트(메모리), 앱도 메모리(앱의 react-native 페이지에서 사용)
export async function saveAccessToken(accessToken: string) {
  useAuthStore.getState().setAccessToken(accessToken);
  await fetchApp("saveAccessToken", { accessToken }, APP_TIMEOUT).catch(() => {
    // 앱이 아니면(PC 브라우저) 무시
  });
}

// 로그인 성공 시: accessToken은 메모리, refreshToken은 앱의 보안 저장소(SecureStore)
export async function saveTokens(tokens: {
  accessToken: string;
  refreshToken?: string | null;
}) {
  const { accessToken, refreshToken } = tokens;

  await Promise.all([
    saveAccessToken(accessToken),
    refreshToken
      ? fetchApp("saveRefreshToken", { refreshToken }, APP_TIMEOUT).catch(
          () => {}
        )
      : Promise.resolve(),
  ]);
}

// 로그아웃 시: 웹과 앱의 토큰을 모두 삭제
export async function clearTokens() {
  useAuthStore.getState().setAccessToken(null);
  await fetchApp("clearTokens", {}, APP_TIMEOUT).catch(() => {});
}