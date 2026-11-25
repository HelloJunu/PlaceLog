"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { restoreAccessToken } from "@/commons/libraries/getAccessToken";
import { useAuthStore } from "@/commons/stores/auth";
import { LOGIN_PATH, isProtectedPath } from "./constants";

export default function useAuthSetting() {
  const router = useRouter();
  const pathname = usePathname();
  const accessToken = useAuthStore((s) => s.accessToken);

  const isAllowed = !isProtectedPath(pathname) || Boolean(accessToken);

  useEffect(() => {
    if (isAllowed) return;

    let cancelled = false;

    restoreAccessToken().then((restored) => {
      // 복원되면 글로벌스테이트가 바뀌어 화면이 열려요
      if (cancelled || restored) return;

      router.replace(LOGIN_PATH);
    });

    return () => {
      cancelled = true; // 클린업
    };
  }, [isAllowed, pathname, router]);

  return { isAllowed };
}