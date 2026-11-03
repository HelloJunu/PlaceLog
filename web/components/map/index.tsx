"use client";

import { useRouter } from "next/navigation";
import styles from "./styles.module.css";
import useAddressMap, { type Location } from "./hook";
import { useSolplaceLogsNewStore } from "@/components/solplace-logs/new/store";

export default function AddressMap() {
  const router = useRouter();
  const location = useSolplaceLogsNewStore((s) => s.location);
  const setLocation = useSolplaceLogsNewStore((s) => s.setLocation);

  const handleSelect = (selected: Location) => {
    setLocation(selected);
    router.back(); // 등록 화면으로 복귀 (입력값은 store에 남아 있음)
  };

  const { mapRef, address, status, canConfirm, handleConfirm } = useAddressMap(
    location,
    handleSelect
  );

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
        <div className={styles.addressPill}>
          {address || "주소를 찾는 중이에요"}
        </div>
        <button
          type="button"
          className={styles.confirmButton}
          onClick={handleConfirm}
          disabled={!canConfirm}
        >
          이 위치로 등록
        </button>
      </div>
    </div>
  );
}