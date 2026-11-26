"use client";

import { useEffect } from "react";
import { useBackInterceptor } from "@/commons/settings/routing-setting/hook";

export default function useConfirmModal(onCancel: () => void) {
  // 안드로이드 백버튼: 화면 이동 대신 확인 창을 닫음
  useBackInterceptor(() => {
    onCancel();
    return true;
  });

  // PC: Esc로 닫기
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown); // 클린업
  }, [onCancel]);
}