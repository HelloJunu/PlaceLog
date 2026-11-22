import { fetchApp } from "@/commons/settings/device-setting/hook";
import { useAuthStore } from "@/commons/stores/auth";
import { saveAccessToken } from "./saveToken";


export const GRAPHQL_ENDPOINT =
  "https://main-hybrid.codebootcamp.co.kr/graphql";

// TokenDto의 필드 이름이 다르면 여기를 고치세요
const RESTORE_ACCESS_TOKEN_MUTATION = `
  mutation {
    restoreAccessToken {
      accessToken
    }
  }
`;

// 진행 중인 재발급 (동시에 여러 요청이 만료돼도 재발급은 한 번만)
let restoring: Promise<string | null> | null = null;

// refreshToken을 보내 accessToken을 재발급받음. 실패하면 null
export function restoreAccessToken(): Promise<string | null> {
  if (restoring) return restoring;

  restoring = (async () => {
    try {
      // 1. 앱의 보안 저장소에서 refreshToken 받아오기
      const { refreshToken } = await fetchApp<{ refreshToken: string | null }>(
        "fetchRefreshToken"
      );
      if (!refreshToken) return null;

      // 2. Apollo를 거치지 않고 직접 요청 (에러 링크가 다시 동작하는 것을 막기 위해)
      const response = await fetch(GRAPHQL_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${refreshToken}`,
        },
        body: JSON.stringify({ query: RESTORE_ACCESS_TOKEN_MUTATION }),
      });

      const json = await response.json();
      const accessToken: string | undefined =
        json?.data?.restoreAccessToken?.accessToken;
      if (!accessToken) return null;

      // 3. 웹(글로벌스테이트)과 앱(메모리)에 저장
      await saveAccessToken(accessToken);
      return accessToken;
    } catch {
      return null; // 앱이 아니거나 네트워크 오류
    } finally {
      restoring = null;
    }
  })();

  return restoring;
}

// 현재 accessToken을 돌려줌. 없으면 재발급을 시도
export async function getAccessToken() {
  return useAuthStore.getState().accessToken ?? (await restoreAccessToken());
}