"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { fetchApp } from "../device-setting/hook";
import { FADE_FROM_PATHS, MAIN_PATHS, TAB_PATHS } from "./constants";

// ───────── 페이지 이동 애니메이션 방향 ─────────
export type TransitionDirection = "forward" | "back" | "fade" | "none";

const SIGNAL_VALID_MS = 2500; // 이동 신호가 유효한 시간 (이 시간 안에 주소가 바뀌어야 사용)

// "곧 뒤로(앞으로) 이동해요"라는 표시 (예: 헤더 화살표, 지도에서 확정 후 복귀)
let hint: { direction: "forward" | "back"; at: number } | null = null;

// 마지막으로 popstate(뒤로가기 등)가 일어난 시각
let lastPopAt = 0;

export function markNavigation(direction: "forward" | "back") {
  hint = { direction, at: Date.now() };
}

const isRecent = (at: number) => at > 0 && Date.now() - at <= SIGNAL_VALID_MS;

// 이전 주소와 새 주소로 애니메이션 방향을 정함
const resolveDirection = (from: string, to: string): TransitionDirection => {
  if (hint && isRecent(hint.at)) return hint.direction;
  if (isRecent(lastPopAt)) return "back"; // 브라우저/안드로이드 뒤로가기

  const isTabMove = TAB_PATHS.includes(from) && TAB_PATHS.includes(to);
  if (isTabMove || FADE_FROM_PATHS.includes(from)) return "fade";

  return "forward";
};

// 주소(pathname)가 바뀌는 것을 감지해서 방향을 알려줌
export function usePageTransition() {
  const pathname = usePathname();
  const [state, setState] = useState<{
    pathname: string;
    direction: TransitionDirection;
  }>({ pathname, direction: "none" }); // 처음 열 때는 애니메이션 없음

  useEffect(() => {
    const onPopState = () => {
      lastPopAt = Date.now();
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState); // 클린업
  }, []);

  // 주소가 바뀐 그 렌더에서 방향을 정함
  if (state.pathname !== pathname) {
    setState({ pathname, direction: resolveDirection(state.pathname, pathname) });
  }

  // 사용한 신호는 지움
  useEffect(() => {
    hint = null;
    lastPopAt = 0;
  }, [pathname]);

  return {
    pathname,
    direction: state.pathname === pathname ? state.direction : "none",
  };
}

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

  const goBack = useCallback(() => {
    // 1. 열려 있는 모달 등이 먼저 처리 (나중에 열린 것부터)
    for (let i = interceptors.length - 1; i >= 0; i--) {
      if (interceptors[i]()) return;
    }

    // 2. 메인 페이지: 뒤로가기 대신 종료 요청 (토스트와 종료는 앱이 처리)
    if (MAIN_PATHS.includes(pathname)) {
      fetchApp("requestAppExit").catch(() => {
        // 앱이 아니면(PC 브라우저) 무시
      });
      return;
    }

    markNavigation("back"); // 뒤로 가는 애니메이션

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