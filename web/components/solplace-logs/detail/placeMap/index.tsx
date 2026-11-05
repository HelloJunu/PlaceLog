"use client";

import styles from "./styles.module.css";
import usePlaceMap from "./hook";

interface PlaceMapProps {
  lat: number;
  lng: number;
  isOpen: boolean;
}

export default function PlaceMap({ lat, lng, isOpen }: PlaceMapProps) {
  const { mapRef, status } = usePlaceMap(lat, lng, isOpen);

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