"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const SPLASH_DURATION = 3000; // ms

export default function useSplash() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      // 이미 로그인되어 있어도 매번 로그인 화면으로 이동
      router.replace("/onboarding/login");
    }, SPLASH_DURATION);

    return () => clearTimeout(timer);
  }, [router]);
}