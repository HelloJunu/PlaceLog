"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import { fetchApp } from "../device-setting/hook";
import { MAIN_PATHS } from "./constants";
import { useToastStore } from "@/commons/components/toast/store";

// ───────── 뒤로가기 가로채기 ─────────
// 풀스크린 사진처럼 "주소는 그대로인데 닫아야 하는 화면"이 먼저 뒤로가기를 처리하게 함
type BackInterceptor = () => boolean; // true: 처리 완료 (화면 이동 안 함)

const interceptors: BackInterceptor[] = [];

export function useBackInterceptor(handler: BackInterceptor) {
  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    const interceptor: BackInterceptor = () => handlerRef.current();
    interceptors.push(interceptor);

    return () => {
      const index = interceptors.indexOf(interceptor);
      if (index !== -1) interceptors.splice(index, 1); // 클린업
    };
  }, []);
}

// ───────── 뒤로가기 처리 ─────────
export function useRoutingSetting() {
  const router = useRouter();
  const pathname = usePathname();
  const showToast = useToastStore((s) => s.show);

  const goBack = useCallback(() => {
    // 1. 열려 있는 모달 등이 먼저 처리 (나중에 열린 것부터)
    for (let i = interceptors.length - 1; i >= 0; i--) {
      if (interceptors[i]()) return;
    }

    // 2. 메인 페이지: 뒤로가기 대신 종료 요청 (토스트와 종료는 앱이 처리)
    if (MAIN_PATHS.includes(pathname)) {
      fetchApp("requestAppExit").catch((error) =>
        showToast(`종료 요청 실패: ${error.message}`) // 임시
      );
      return;
    }

    // 3. 이전 기록이 없으면(알림을 눌러 바로 열린 경우 등) 목록으로
    if (window.history.length <= 1) {
      router.replace("/solplace-logs");
      return;
    }

    router.back();
  }, [pathname, router]);

  return { goBack };
}

export default useRoutingSetting;