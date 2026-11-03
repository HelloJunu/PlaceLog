"use client";

import { useEffect, useRef, useState } from "react";
import { loadKakaoMaps } from "./kakao";

export interface Location {
  address: string;
  lat: number;
  lng: number;
}

export default function useMap(
  initialLocation: Location,
  onConfirm: (location: Location) => void
) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [address, setAddress] = useState(initialLocation.address);
  const [center, setCenter] = useState({
    lat: initialLocation.lat,
    lng: initialLocation.lng,
  });
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading"
  );

  useEffect(() => {
    let cancelled = false;

    loadKakaoMaps()
      .then(() => {
        if (cancelled || !mapRef.current) return;

        const { kakao } = window;
        const map = new kakao.maps.Map(mapRef.current, {
          center: new kakao.maps.LatLng(
            initialLocation.lat,
            initialLocation.lng
          ),
          level: 3,
        });
        const geocoder = new kakao.maps.services.Geocoder();

        // 지도 중심 좌표 → 주소 변환 (핀은 화면 중앙에 고정)
        const updateAddress = () => {
          const c = map.getCenter();
          const lat = c.getLat();
          const lng = c.getLng();
          setCenter({ lat, lng });

          geocoder.coord2Address(lng, lat, (result: any, st: string) => {
            if (cancelled) return;
            if (st === kakao.maps.services.Status.OK && result[0]) {
              setAddress(
                result[0].road_address?.address_name ??
                  result[0].address.address_name
              );
            } else {
              setAddress("");
            }
          });
        };

        // 드래그/줌이 끝났을 때 주소 갱신
        kakao.maps.event.addListener(map, "idle", updateAddress);
        updateAddress();
        setStatus("ready");
      })
      .catch((error) => {
        console.error("[지도] 로드 실패:", error);
        if (!cancelled) setStatus("error");
      });

    return () => {
      cancelled = true;
    };
    // 지도는 열릴 때 한 번만 만듦
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const canConfirm = status === "ready" && address !== "";

  const handleConfirm = () => {
    if (!canConfirm) return;
    onConfirm({ address, ...center });
  };

  return { mapRef, address, status, canConfirm, handleConfirm };
}