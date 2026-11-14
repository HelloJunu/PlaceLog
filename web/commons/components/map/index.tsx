"use client";

import type { FormEvent } from "react";
import styles from "./styles.module.css";
import useMapPicker from "./hook";

interface MapPickerProps {
  confirmLabel: string; // "이 위치로 등록" / "이 위치로 수정"
}

// 지도등록, 지도수정이 함께 쓰는 공통 지도 컴포넌트
export default function MapPicker({ confirmLabel }: MapPickerProps) {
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
  } = useMapPicker();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleSearch();
  };

  return (
    <div className={styles.container}>
      <div className={styles.mapArea}>
        <div ref={mapRef} className={styles.map} />

        {/* 중앙 마커는 고정, 아래 지도만 움직임 */}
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