"use client";

import styles from "./styles.module.css";
import useEditMap from "./hook";

interface EditMapProps {
  lat: number;
  lng: number;
}

export default function EditMap({ lat, lng }: EditMapProps) {
  const { mapRef, status } = useEditMap(lat, lng);

  return (
    <div className={styles.wrap}>
      <div ref={mapRef} className={styles.map} />
      {status === "loading" && (
        <div className={styles.message}>지도를 불러오는 중...</div>
      )}
      {status === "error" && (
        <div className={styles.message}>지도를 불러오지 못했어요</div>
      )}
    </div>
  );
}