"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import styles from "./styles.module.css";
import useAddressMap, { type Location } from "./hook";
import { useSolplaceLogsNewStore } from "@/components/solplace-logs/new/store";

interface LocationPickerProps {
  initialLocation: Location;
  confirmLabel: string;
  onConfirm: (location: Location) => void;
}

// 위치 선택 화면 (등록, 수정이 함께 사용)
export function LocationPicker({
  initialLocation,
  confirmLabel,
  onConfirm,
}: LocationPickerProps) {
  const {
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
  } = useAddressMap(initialLocation, onConfirm);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleSearch();
  };

  return (
    <div className={styles.container}>
      <div className={styles.mapArea}>
        <div ref={mapRef} className={styles.map} />

        <div className={styles.pin}>
          <span className={styles.pinLabel}>플레이스 위치</span>
          <svg width="36" height="36" viewBox="0 0 24 24" fill="#111">
            <path d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z" />
          </svg>
        </div>

        {isEditing && searchState !== "idle" && (
          <div className={styles.searchPanel}>
            {searchState === "loading" && (
              <div className={styles.searchMessage}>검색 중...</div>
            )}
            {searchState === "empty" && (
              <div className={styles.searchMessage}>검색 결과가 없어요</div>
            )}
            {searchState === "error" && (
              <div className={styles.searchMessage}>
                검색에 실패했어요. 잠시 후 다시 시도해 주세요
              </div>
            )}
            {searchState === "done" && results.length > 0 && (
              <ul className={styles.results}>
                {results.map((result) => (
                  <li key={result.id}>
                    <button
                      type="button"
                      className={styles.resultItem}
                      onClick={() => handleSelectResult(result)}
                    >
                      <span className={styles.resultName}>{result.name}</span>
                      <span className={styles.resultAddress}>
                        {result.address}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {status === "loading" && (
          <div className={styles.message}>지도를 불러오는 중...</div>
        )}
        {status === "error" && (
          <div className={styles.message}>
            지도를 불러오지 못했어요. 키와 도메인 설정을 확인해 주세요.
          </div>
        )}
      </div>

      <div className={styles.sheet}>
        <form className={styles.addressRow} onSubmit={handleSubmit}>
          <input
            className={`${styles.addressInput} ${
              isEditing ? styles.editing : ""
            }`}
            type="text"
            enterKeyHint="search"
            value={isEditing ? keyword : address}
            onChange={(e) => handleKeywordChange(e.target.value)}
            onFocus={startEditing}
            placeholder={
              isEditing
                ? "장소 이름이나 주소를 검색해 주세요"
                : "주소를 찾는 중이에요"
            }
          />
          {isEditing && (
            <>
              <button type="submit" className={styles.searchButton}>
                검색
              </button>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={cancelEditing}
              >
                취소
              </button>
            </>
          )}
        </form>

        <button
          type="button"
          className={styles.confirmButton}
          onClick={handleConfirm}
          disabled={!canConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  );
}

// 등록 화면용: 등록 스토어와 연결 (기존 동작 그대로)
export default function AddressMap() {
  const router = useRouter();
  const location = useSolplaceLogsNewStore((s) => s.location);
  const setLocation = useSolplaceLogsNewStore((s) => s.setLocation);

  const handleSelect = (selected: Location) => {
    setLocation(selected);
    router.back();
  };

  return (
    <LocationPicker
      initialLocation={location}
      confirmLabel="이 위치로 등록"
      onConfirm={handleSelect}
    />
  );
}