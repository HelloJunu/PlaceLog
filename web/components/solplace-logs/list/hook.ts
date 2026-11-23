"use client";

import { useApolloClient } from "@apollo/client/react";
import type { ApolloClient } from "@apollo/client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useToastStore } from "@/commons/components/toast/store";
import {
  FETCH_SOLPLACE_LOGS,
  toItem,
  type FetchSolplaceLogsData,
  type FetchSolplaceLogsVariables,
  type SolplaceLogItem,
} from "./queries";

const FIRST_PAGE = 1;

// 손가락 움직임을 따라가는 값이라 px로 둠
const PULL_THRESHOLD = 70; // 이만큼 당기고 놓으면 새로고침
const PULL_MAX = 110; // 최대로 늘어나는 높이
const REFRESHING_HEIGHT = 48; // 새로고침 중에 스피너가 차지하는 높이
const MIN_REFRESH_TIME = 500; // 스피너가 깜빡이지 않도록 최소로 보여주는 시간(ms)

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchPage(
  client: ApolloClient,
  page: number
): Promise<SolplaceLogItem[]> {
  const result = await client.query<
    FetchSolplaceLogsData,
    FetchSolplaceLogsVariables
  >({
    query: FETCH_SOLPLACE_LOGS,
    variables: { page },
    fetchPolicy: "network-only",
  });

  if (result.error) throw result.error;
  return (result.data?.fetchSolplaceLogs ?? []).map(toItem);
}

export default function useSolplaceLogsList() {
  const router = useRouter();
  const client = useApolloClient();
  const showToast = useToastStore((s) => s.show);

  const [items, setItems] = useState<SolplaceLogItem[]>([]);
  const [hasNext, setHasNext] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false); // 첫 페이지를 한 번이라도 받았는지
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pull, setPull] = useState({ distance: 0, isPulling: false });

  const sentinelRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef(FIRST_PAGE); // 다음에 받을 페이지
  const idsRef = useRef(new Set<string>()); // 이미 받은 항목 (중복 방지)
  const loadingRef = useRef(false); // 중복 요청 방지
  const refreshingRef = useRef(false);
  const hasNextRef = useRef(true);
  const generationRef = useRef(0); // 새로고침하면 올라감 (이전 요청의 응답을 버리기 위해)
  const pullDistanceRef = useRef(0);

  // 다음 페이지 받기
  const loadMore = useCallback(async () => {
    if (loadingRef.current || refreshingRef.current || !hasNextRef.current) {
      return;
    }

    const generation = generationRef.current;
    loadingRef.current = true;
    setIsLoading(true);
    setIsError(false);

    try {
      const logs = await fetchPage(client, pageRef.current);
      if (generation !== generationRef.current) return; // 새로고침이 끼어들었으면 버림

      pageRef.current += 1;

      // 이미 받은 항목은 빼고, 새 항목이 하나도 없으면 끝으로 봄
      const fresh = logs.filter((log) => !idsRef.current.has(log.id));
      fresh.forEach((log) => idsRef.current.add(log.id));

      if (fresh.length === 0) {
        hasNextRef.current = false;
        setHasNext(false);
      } else {
        setItems((prev) => [...prev, ...fresh]);
      }
      setIsLoaded(true);
    } catch (error) {
      if (generation !== generationRef.current) return;

      console.error("[목록] 불러오기 실패:", error);
      setIsError(true);
    } finally {
      if (generation === generationRef.current) {
        loadingRef.current = false;
        setIsLoading(false);
      }
    }
  }, [client]);

  // 풀투리프레시: 첫 페이지부터 다시 받아서 목록을 바꿈
  const refresh = useCallback(async () => {
    if (refreshingRef.current) return;

    refreshingRef.current = true;
    setIsRefreshing(true);
    setIsError(false);

    // 진행 중이던 "다음 페이지" 요청의 응답은 버림
    generationRef.current += 1;
    loadingRef.current = false;
    setIsLoading(false);

    try {
      const [logs] = await Promise.all([
        fetchPage(client, FIRST_PAGE),
        wait(MIN_REFRESH_TIME),
      ]);

      idsRef.current = new Set(logs.map((log) => log.id));
      pageRef.current = FIRST_PAGE + 1;
      hasNextRef.current = logs.length > 0;

      setItems(logs);
      setHasNext(logs.length > 0);
      setIsLoaded(true);
    } catch (error) {
      console.error("[목록] 새로고침 실패:", error);
      showToast("새로고침에 실패했어요. 다시 시도해 주세요."); // 기존 목록은 그대로 둠
    } finally {
      refreshingRef.current = false;
      setIsRefreshing(false);
    }
  }, [client, showToast]);

  // 감시 요소가 화면 근처에 오면 다음 페이지 요청
  // items.length가 바뀔 때마다 다시 연결해서, 목록이 짧아 감시 요소가 계속 보이면 연달아 불러와요
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasNext || isError || isRefreshing) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: "200px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore, hasNext, isError, isRefreshing, items.length]);

  // 풀투리프레시 터치 처리
  useEffect(() => {
    let startY: number | null = null;
    let pulling = false;

    const onTouchStart = (e: TouchEvent) => {
      // 맨 위가 아니거나 새로고침 중이면 일반 스크롤
      if (refreshingRef.current || window.scrollY > 0) {
        startY = null;
        return;
      }
      startY = e.touches[0].clientY;
      pulling = false;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (startY === null) return;

      const delta = e.touches[0].clientY - startY;

      // 위로 밀거나 스크롤이 맨 위를 벗어나면 일반 스크롤로 돌려보냄
      if (delta <= 0 || window.scrollY > 0) {
        if (pulling) {
          pulling = false;
          pullDistanceRef.current = 0;
          setPull({ distance: 0, isPulling: false });
        }
        if (window.scrollY > 0) startY = null;
        return;
      }

      pulling = true;
      e.preventDefault(); // 브라우저의 기본 바운스, 새로고침을 막음

      // 당길수록 덜 늘어나게 해서 고무줄 느낌을 줌
      const distance = Math.min(delta * 0.5, PULL_MAX);
      pullDistanceRef.current = distance;
      setPull({ distance, isPulling: true });
    };

    const onTouchEnd = () => {
      const wasPulling = pulling;
      pulling = false;
      startY = null;
      if (!wasPulling) return;

      if (pullDistanceRef.current >= PULL_THRESHOLD) refresh();

      pullDistanceRef.current = 0;
      setPull({ distance: 0, isPulling: false });
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    // preventDefault를 쓰려면 passive: false여야 해요
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("touchcancel", onTouchEnd);

    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [refresh]);

  // 이 화면에서만 브라우저의 당겨서 새로고침을 끔
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.style.overscrollBehaviorY;
    root.style.overscrollBehaviorY = "contain";

    return () => {
      root.style.overscrollBehaviorY = previous;
    };
  }, []);

  const isEmpty = isLoaded && items.length === 0;
  const pullHeight = isRefreshing ? REFRESHING_HEIGHT : pull.distance;
  const pullProgress = Math.min(pull.distance / PULL_THRESHOLD, 1);

  const handleAddClick = () => router.push("/solplace-logs/new");

  return {
    items,
    hasNext,
    isLoading,
    isError,
    isLoaded,
    isEmpty,
    isRefreshing,
    isPulling: pull.isPulling,
    pullHeight,
    pullProgress,
    sentinelRef,
    loadMore,
    handleAddClick,
  };
}