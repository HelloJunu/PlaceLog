/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { loadKakaoMaps } from "@/commons/components/map/kakao";
import { useEffect, useRef, useState } from "react";


// 시안의 검정 핀 마커
const MARKER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="#111"><path d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z"/></svg>`;
const MARKER_SRC = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  MARKER_SVG
)}`;

export default function usePlaceMap(lat: number, lng: number, isOpen: boolean) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">(
    "idle"
  );

  // 처음 펼칠 때 한 번만 지도를 만듦 (접힌 채로는 SDK를 부르지 않음)
  useEffect(() => {
    if (!isOpen || mapInstanceRef.current) return;

    let cancelled = false;
    setStatus("loading");

    loadKakaoMaps()
      .then(() => {
        if (cancelled || !mapRef.current) return;

        const { kakao } = window;
        const position = new kakao.maps.LatLng(lat, lng);

        const map = new kakao.maps.Map(mapRef.current, {
          center: position,
          level: 3,
          scrollwheel: false, // 페이지 스크롤과 충돌 방지 (끌기는 가능)
        });

        const markerImage = new kakao.maps.MarkerImage(
          MARKER_SRC,
          new kakao.maps.Size(32, 32),
          { offset: new kakao.maps.Point(16, 32) } // 핀 끝이 좌표에 오도록
        );

        markerRef.current = new kakao.maps.Marker({
          position,
          image: markerImage,
          map,
        });
        mapInstanceRef.current = map;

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
    // 좌표 변경은 아래 effect에서 처리
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // 좌표가 바뀌면(서버 데이터가 늦게 올 때 등) 지도와 마커 갱신
  useEffect(() => {
    const map = mapInstanceRef.current;
    const marker = markerRef.current;
    if (!map || !marker) return;

    const position = new window.kakao.maps.LatLng(lat, lng);
    map.setCenter(position);
    marker.setPosition(position);
  }, [lat, lng]);

  return { mapRef, status };
}