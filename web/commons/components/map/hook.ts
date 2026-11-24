/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { fetchApp } from "@/commons/settings/device-setting/hook";
import { loadKakaoMaps } from "./kakao";
import { readPlaceQuery, sanitizeRedirect } from "./query";

export interface SearchResult {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
}

type SearchState = "idle" | "loading" | "done" | "empty" | "error";

// 현재 위치를 기다리는 최대 시간 (권한 창이 뜨는 시간을 고려)
const LOCATION_TIMEOUT = 8000;

// 샬로우 라우팅: 페이지 이동 없이 주소창의 쿼리만 교체 (useSearchParams가 리렌더)
const writeLocationToUrl = (lat: number, lng: number, address: string) => {
  const params = new URLSearchParams(window.location.search);
  params.set("lat", lat.toFixed(6)); // URL이 길어지지 않게 소수 6자리까지
  params.set("lng", lng.toFixed(6));
  params.set("address", address);

  window.history.replaceState(
    null,
    "",
    `${window.location.pathname}?${params.toString()}`
  );
};

export default function useMapPicker() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // 주소는 URL이 단일 출처 (setState 대신 URL을 읽음)
  const { address } = readPlaceQuery(searchParams);

  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const updateAddressRef = useRef<(() => void) | null>(null);
  const editingRef = useRef(false);
  const userMovedRef = useRef(false);

  // 아래는 주소와 무관한 일시적인 화면 상태라 useState 그대로 사용
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading"
  );
  const [isEditing, setIsEditing] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searchState, setSearchState] = useState<SearchState>("idle");

  useEffect(() => {
    let cancelled = false;
    let requestSeq = 0;
    const mapPath = window.location.pathname;
    // 처음 한 번만 URL에서 읽음 (이후 URL이 바뀌어도 지도를 다시 만들지 않음)
    const initial = readPlaceQuery(new URLSearchParams(window.location.search));

    // 시작 위치: 좌표가 정해져 있으면 그 위치, 아니면 기기의 현재 위치. 실패하면 서울시청
    const getStartCenter = async () => {
      if (initial.hasLocation) return { lat: initial.lat, lng: initial.lng };

      try {
        const current = await fetchApp<{ lat: number; lng: number }>(
          "fetchDeviceLocationForLatLngSet",
          {},
          LOCATION_TIMEOUT
        );
        return { lat: current.lat, lng: current.lng };
      } catch {
        // 앱이 아니거나, 권한 거부, 위치 서비스 꺼짐 등
        return { lat: initial.lat, lng: initial.lng };
      }
    };

    Promise.all([loadKakaoMaps(), getStartCenter()])
      .then(([, center]) => {
        if (cancelled || !mapRef.current) return;

        const { kakao } = window;
        const map = new kakao.maps.Map(mapRef.current, {
          center: new kakao.maps.LatLng(center.lat, center.lng),
          level: 3,
        });
        const geocoder = new kakao.maps.services.Geocoder();

        // 중앙(마커) 좌표 → 주소 → URL에 반영
        const updateAddress = () => {
          const c = map.getCenter();
          const lat = c.getLat();
          const lng = c.getLng();
          const seq = ++requestSeq;

          geocoder.coord2Address(lng, lat, (result: any, st: string) => {
            // 오래된 응답이거나 이미 다른 페이지로 이동했으면 무시
            if (
              cancelled ||
              seq !== requestSeq ||
              window.location.pathname !== mapPath
            ) {
              return;
            }

            const found =
              st === kakao.maps.services.Status.OK && result[0]
                ? (result[0].road_address?.address_name ??
                  result[0].address.address_name)
                : "";

            writeLocationToUrl(lat, lng, found);

            // 입력 모드에서 손으로 움직였다면 입력창도 새 주소로
            if (userMovedRef.current) {
              userMovedRef.current = false;
              if (editingRef.current) {
                setKeyword(found);
                setResults([]);
                setSearchState("idle");
              }
            }
          });
        };

        mapInstanceRef.current = map;
        updateAddressRef.current = updateAddress;

        // 손으로 끌었을 때만 표시 (검색 결과 선택으로 이동할 때는 발생하지 않음)
        kakao.maps.event.addListener(map, "dragend", () => {
          userMovedRef.current = true;
        });
        kakao.maps.event.addListener(map, "idle", updateAddress);
        updateAddress();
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
  }, []);

  const startEditing = () => {
    if (editingRef.current) return;
    editingRef.current = true;
    setIsEditing(true);
    setKeyword("");
    setResults([]);
    setSearchState("idle");
  };

  const cancelEditing = () => {
    editingRef.current = false;
    setIsEditing(false);
    setKeyword("");
    setResults([]);
    setSearchState("idle");
  };

  const handleKeywordChange = (value: string) => {
    setKeyword(value);
    if (value.trim() === "") {
      setResults([]);
      setSearchState("idle");
    }
  };

  // 장소 이름 검색 → 결과 없으면 주소 검색
  const handleSearch = () => {
    const query = keyword.trim();
    if (!query || status !== "ready") return;

    const { kakao } = window;
    const Status = kakao.maps.services.Status;
    setSearchState("loading");

    const searchByAddress = () => {
      const geocoder = new kakao.maps.services.Geocoder();
      geocoder.addressSearch(query, (data: any[], st: string) => {
        if (st === Status.OK) {
          setResults(
            data.map((item, index) => ({
              id: `addr-${index}`,
              name: item.road_address?.address_name ?? item.address_name,
              address: item.address_name,
              lat: Number(item.y),
              lng: Number(item.x),
            }))
          );
          setSearchState("done");
        } else if (st === Status.ZERO_RESULT) {
          setResults([]);
          setSearchState("empty");
        } else {
          setResults([]);
          setSearchState("error");
        }
      });
    };

    const places = new kakao.maps.services.Places();
    places.keywordSearch(query, (data: any[], st: string) => {
      if (st === Status.OK) {
        setResults(
          data.map((item) => ({
            id: item.id,
            name: item.place_name,
            address: item.road_address_name || item.address_name,
            lat: Number(item.y),
            lng: Number(item.x),
          }))
        );
        setSearchState("done");
      } else if (st === Status.ZERO_RESULT) {
        searchByAddress();
      } else {
        setResults([]);
        setSearchState("error");
      }
    });
  };

  // 검색 결과를 누르면 그 위치로 이동 → idle 이벤트가 URL을 갱신
  const handleSelectResult = (result: SearchResult) => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const { kakao } = window;
    map.setLevel(3);
    map.setCenter(new kakao.maps.LatLng(result.lat, result.lng));
    updateAddressRef.current?.();

    cancelEditing();
  };

  const canConfirm =
    status === "ready" &&
    address !== "" &&
    (!isEditing || keyword === "" || keyword === address);

  // redirect 경로로 샬로우 라우팅 (최신 주소·좌표가 담긴 쿼리를 그대로 전달)
  const handleConfirm = () => {
    if (!canConfirm) return;

    const params = new URLSearchParams(window.location.search);
    const redirect = sanitizeRedirect(params.get("redirect"));
    params.delete("redirect");

    router.replace(`${redirect}?${params.toString()}`);
  };

  return {
    mapRef,
    address,
    status,
    canConfirm,
    handleConfirm,
    isEditing,
    keyword,
    results,
    searchState,
    startEditing,
    cancelEditing,
    handleKeywordChange,
    handleSearch,
    handleSelectResult,
  };
}