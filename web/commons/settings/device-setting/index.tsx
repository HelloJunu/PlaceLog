"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { useDeviceSetting } from "./hook";

export default function DeviceSetting({ children }: { children?: ReactNode }) {
  const { fetchApp, handleAppMessage } = useDeviceSetting();

  useEffect(() => {
    const messageHandler = (event: Event) => {
      handleAppMessage((event as MessageEvent).data);
    };

    document.addEventListener("message", messageHandler); // 1. Android에서 수신 대기
    window.addEventListener("message", messageHandler); // 2. iOS에서 수신 대기

    return () => {
      document.removeEventListener("message", messageHandler);
      window.removeEventListener("message", messageHandler);
    };
  }, [handleAppMessage]);

  // 페이지가 (새로) 열릴 때 노치를 기본(불투명)으로 되돌림
  useEffect(() => {
    fetchApp("toggleNotchTransparent", { enabled: false }).catch(() => {
      // 앱이 아니면(PC 브라우저) 무시
    });
  }, [fetchApp]);

  return <>{children}</>;
}