"use client";

import { useRef, useState } from "react";
import type { UIEvent } from "react";

export default function usePhotoScroller(count: number) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  // 스크롤 위치로 현재 몇 번째 사진인지 계산
  const handleScroll = (e: UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (el.clientWidth === 0) return;
    setCurrentIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  // 클릭하면 다음 사진으로 (마지막이면 처음으로). 마우스 환경에서만 동작
  const handleClick = () => {
    const el = scrollerRef.current;
    if (!el || count <= 1) return;

    const isMouse = window.matchMedia("(hover: hover) and (pointer: fine)")
      .matches;
    if (!isMouse) return; // 폰은 손가락으로 밀어서 넘김

    const current = Math.round(el.scrollLeft / el.clientWidth);
    const next = (current + 1) % count;

    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  };

  return { scrollerRef, currentIndex, handleScroll, handleClick };
}