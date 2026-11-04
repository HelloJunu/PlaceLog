/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useRef, useState } from "react";
import { loadKakaoMaps } from "./kakao";

export interface Location {
  address: string;
  lat: number;
  lng: number;
}

export interface SearchResult {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
}

type SearchState = "idle" | "loading" | "done" | "empty" | "error";

export default function useAddressMap(
  initialLocation: Location,
  onConfirm: (location: Location) => void
) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const updateAddressRef = useRef<(() => void) | null>(null);

  // 지도 이벤트는 한 번만 등록해서, 최신 상태는 ref로 읽음
  const editingRef = useRef(false);
  const userMovedRef = useRef(false);

  const [address, setAddress] = useState(initialLocation.address);
  const [center, setCenter] = useState({
    lat: initialLocation.lat,
    lng: initialLocation.lng,
  });
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading"
  );

  const [isEditing, setIsEditing] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searchState, setSearchState] = useState<SearchState>("idle");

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

            const found =
              st === kakao.maps.services.Status.OK && result[0]
                ? (result[0].road_address?.address_name ??
                  result[0].address.address_name)
                : "";

            setAddress(found);

            // 사용자가 지도를 직접 움직였고 입력 모드라면 입력창도 새 주소로 바꿈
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
        // 컨테이너 크기가 확정된 뒤 다시 계산
        setTimeout(() => map.relayout(), 0);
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

  // 주소 칸을 눌러 입력 모드 시작
  const startEditing = () => {
    if (editingRef.current) return;
    editingRef.current = true;
    setIsEditing(true);
    setKeyword("");
    setResults([]);
    setSearchState("idle");
  };

  // 입력 모드 종료 (취소 또는 결과 선택 후)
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

  // 검색 결과를 누르면 그 위치로 이동하고 입력 모드 종료
  const handleSelectResult = (result: SearchResult) => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const { kakao } = window;
    map.setLevel(3);
    map.setCenter(new kakao.maps.LatLng(result.lat, result.lng));
    updateAddressRef.current?.();

    cancelEditing();
  };

  // 입력 모드에서도 등록 가능: 입력창이 비었거나 현재 주소와 같을 때
  // (검색어만 입력해 둔 상태로 등록되는 실수를 막음)
  const canConfirm =
    status === "ready" &&
    address !== "" &&
    (!isEditing || keyword === "" || keyword === address);

  const handleConfirm = () => {
    if (!canConfirm) return;
    onConfirm({ address, ...center });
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