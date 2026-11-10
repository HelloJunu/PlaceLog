"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { fetchSolplaceLogs, type SolplaceLogItem } from "./mock";

const PAGE_SIZE = 10;

export default function useSolplaceLogsList() {
  const router = useRouter();

  const [items, setItems] = useState<SolplaceLogItem[]>([]);
  const [hasNext, setHasNext] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false); // 첫 페이지를 한 번이라도 받았는지

  const sentinelRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef(0);
  const loadingRef = useRef(false); // 중복 요청 방지
  const hasNextRef = useRef(true);

  const loadMore = useCallback(async () => {
    if (loadingRef.current || !hasNextRef.current) return;

    loadingRef.current = true;
    setIsLoading(true);
    setIsError(false);

    try {
      const result = await fetchSolplaceLogs(pageRef.current, PAGE_SIZE);
      pageRef.current += 1;
      hasNextRef.current = result.hasNext;

      setItems((prev) => [...prev, ...result.items]);
      setHasNext(result.hasNext);
      setIsLoaded(true);
    } catch (error) {
      console.error("[목록] 불러오기 실패:", error);
      setIsError(true);
    } finally {
      loadingRef.current = false;
      setIsLoading(false);
    }
  }, []);

  // 감시 요소가 화면 근처에 오면 다음 페이지 요청
  // items.length가 바뀔 때마다 다시 연결해서, 목록이 짧아 감시 요소가 계속 보이면 연달아 불러와요
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasNext || isError) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: "200px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore, hasNext, isError, items.length]);

  const isEmpty = isLoaded && items.length === 0;

  const handleAddClick = () => router.push("/solplace-logs/new");

  return {
    items,
    hasNext,
    isLoading,
    isError,
    isLoaded,
    isEmpty,
    sentinelRef,
    loadMore,
    handleAddClick,
  };
}