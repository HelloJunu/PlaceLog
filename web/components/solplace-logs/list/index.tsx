"use client";

import { PlusOutlined } from "@ant-design/icons";
import styles from "./styles.module.css";
import useSolplaceLogsList from "./hook";
import PlaceCard from "./placeCard";

export default function SolplaceLogsList() {
  const {
    items,
    hasNext,
    isLoading,
    isError,
    isLoaded,
    isEmpty,
    isRefreshing,
    isPulling,
    pullHeight,
    pullProgress,
    sentinelRef,
    loadMore,
    handleAddClick,
  } = useSolplaceLogsList();

  return (
    <div className={styles.page}>
      {/* 풀투리프레시: 당기는 만큼 늘어나는 영역 */}
      <div
        className={`${styles.pullArea} ${isPulling ? styles.pulling : ""}`}
        style={{ height: pullHeight }}
        aria-hidden={pullHeight === 0}
      >
        <span
          className={`${styles.spinner} ${isRefreshing ? styles.spin : ""}`}
          style={
            isRefreshing
              ? undefined
              : {
                  opacity: pullProgress,
                  transform: `rotate(${pullProgress * 270}deg)`,
                }
          }
        />
      </div>

      <div className={styles.container}>
        {isEmpty ? (
          <p className={styles.empty}>등록된 플레이스가 없습니다.</p>
        ) : (
          <ul className={styles.grid}>
            {items.map((item) => (
              <li key={item.id}>
                <PlaceCard item={item} />
              </li>
            ))}
          </ul>
        )}

        {/* 스크롤 감시 요소 + 로딩 표시 */}
        {hasNext && !isError && (
          <div ref={sentinelRef} className={styles.sentinel}>
            {(isLoading || !isLoaded) && "불러오는 중..."}
          </div>
        )}

        {isError && (
          <div className={styles.error}>
            <p>목록을 불러오지 못했어요.</p>
            <button type="button" className={styles.retry} onClick={loadMore}>
              다시 시도
            </button>
          </div>
        )}
      </div>

      {/* 등록 버튼 (푸터 위에 고정) */}
      <button
        type="button"
        className={styles.fab}
        onClick={handleAddClick}
        aria-label="플레이스 등록"
      >
        <PlusOutlined />
      </button>
    </div>
  );
}