import { useAuthStore } from "@/commons/stores/auth";
import { saveAccessToken } from "./saveToken";
import { readRefreshToken, writeRefreshToken } from "./tokenStorage";

export const GRAPHQL_ENDPOINT =
  "https://main-hybrid.codebootcamp.co.kr/graphql";

const RESTORE_ACCESS_TOKEN_MUTATION = `
  mutation {
    restoreAccessToken {
      accessToken
      refreshToken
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
      // 1. 저장된 refreshToken 읽기 (앱: SecureStore, 브라우저: localStorage)
      const refreshToken = await readRefreshToken();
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
      const restored = json?.data?.restoreAccessToken;
      const accessToken: string | undefined = restored?.accessToken ?? undefined;

      if (!accessToken) {
        // 서버가 refreshToken을 받아 주지 않음(만료 등): 로그인이 풀린 상태로 만듦
        useAuthStore.getState().setAccessToken(null);
        return null;
      }

      // 3. 서버가 새 refreshToken을 주면 함께 저장
      if (restored?.refreshToken && restored.refreshToken !== refreshToken) {
        await writeRefreshToken(restored.refreshToken);
      }

      // 4. 웹(글로벌스테이트)과 앱(메모리)에 저장
      await saveAccessToken(accessToken);
      return accessToken;
    } catch {
      return null; // 네트워크 오류 등: 로그인 상태는 건드리지 않음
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