"use client";

import { useEffect, useRef, useState } from "react";
import { loadKakaoMaps } from "@/components/map/kakao";

export default function useEditMap(lat: number, lng: number) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading"
  );

  useEffect(() => {
    let cancelled = false;

    loadKakaoMaps()
      .then(() => {
        if (cancelled || !mapRef.current) return;

        const { kakao } = window;
        const position = new kakao.maps.LatLng(lat, lng);

        const map = new kakao.maps.Map(mapRef.current, {
          center: position,
          level: 3,
          draggable: false, // 읽기 전용
          scrollwheel: false,
          disableDoubleClick: true,
          disableDoubleClickZoom: true,
          keyboardShortcuts: false,
        });

        new kakao.maps.Marker({ position, map });

        setStatus("ready");
        setTimeout(() => map.relayout(), 0);
      })
      .catch((error) => {
        console.error("[지도] 로드 실패:", error);
        if (!cancelled) setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [lat, lng]);

  return { mapRef, status };
}