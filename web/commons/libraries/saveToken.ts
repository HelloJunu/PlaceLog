import { fetchApp } from "@/commons/settings/device-setting/hook";
import { useAuthStore } from "@/commons/stores/auth";
import { removeRefreshToken, writeRefreshToken } from "./tokenStorage";

const APP_TIMEOUT = 5000; // 앱이 응답하지 않아도 5초 뒤에는 다음으로 넘어감

// accessToken 저장: 웹은 글로벌스테이트(메모리), 앱도 메모리(앱의 react-native 페이지에서 사용)
export async function saveAccessToken(accessToken: string) {
  useAuthStore.getState().setAccessToken(accessToken);
  await fetchApp("saveAccessToken", { accessToken }, APP_TIMEOUT).catch(() => {
    // 앱이 아니면(PC 브라우저) 무시
  });
}

// 로그인 성공 시: refreshToken을 먼저 저장하고 accessToken을 설정
// (accessToken이 생기는 순간 보호된 화면이 열리고, 그때 이미 refreshToken이 있어야 하므로)
export async function saveTokens(tokens: {
  accessToken: string;
  refreshToken?: string | null;
}) {
  if (tokens.refreshToken) await writeRefreshToken(tokens.refreshToken);
  await saveAccessToken(tokens.accessToken);
}

// 로그아웃 시: refreshToken을 먼저 지워야 accessToken이 비는 순간 다시 재발급되지 않음
export async function clearTokens() {
  await removeRefreshToken();
  useAuthStore.getState().setAccessToken(null);
}