"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useDeviceSetting } from "@/commons/settings/device-setting/hook";

interface Params {
  startIndex: number;
  onClose: () => void;
}

export default function useImageViewer({ startIndex, onClose }: Params) {
  const { fetchApp } = useDeviceSetting();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [topInset, setTopInset] = useState(0); // 앱이 알려 주는 노치 높이(px)

  // 열리면 노치 투명, 닫히면 노치 활성
  useEffect(() => {
    fetchApp<{ enabled: boolean; topInset: number }>("toggleNotchTransparent", {
      enabled: true,
    })
      .then((result) => setTopInset(result.topInset ?? 0))
      .catch(() => {
        // 앱이 아니면(PC 브라우저) 무시
      });

    return () => {
      fetchApp("toggleNotchTransparent", { enabled: false }).catch(() => {});
    };
  }, [fetchApp]);

  // 클릭한 사진부터 보이게 시작 위치 맞추기
  useLayoutEffect(() => {
    const el = scrollerRef.current;
    if (el) el.scrollLeft = startIndex * el.clientWidth;
  }, [startIndex]);

  // 열려 있는 동안 뒤 화면 스크롤 막기
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  // PC: Esc로 닫기, 방향키로 사진 넘기기
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }

      const el = scrollerRef.current;
      if (!el) return;

      if (e.key === "ArrowRight") {
        el.scrollBy({ left: el.clientWidth, behavior: "smooth" });
      } else if (e.key === "ArrowLeft") {
        el.scrollBy({ left: -el.clientWidth, behavior: "smooth" });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return { scrollerRef, topInset };
}