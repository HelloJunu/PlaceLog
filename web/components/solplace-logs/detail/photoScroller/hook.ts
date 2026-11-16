"use client";

import { useState } from "react";
import type { UIEvent } from "react";

export default function usePhotoScroller() {
  const [currentIndex, setCurrentIndex] = useState(0);

  // 스크롤 위치로 현재 몇 번째 사진인지 계산
  const handleScroll = (e: UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (el.clientWidth === 0) return;
    setCurrentIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  return { currentIndex, handleScroll };
}