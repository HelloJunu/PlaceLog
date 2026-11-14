"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { useDeviceSetting } from "./hook";

export default function DeviceSetting({ children }: { children?: ReactNode }) {
  const { handleAppMessage } = useDeviceSetting();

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

  return <>{children}</>;
}