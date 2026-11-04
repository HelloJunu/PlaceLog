"use client";

import { useRouter } from "next/navigation";
import styles from "./styles.module.css";
import useSolplaceLogsNew from "./hook";
import ImageUploader from "./imageUploader";
import PlaceForm from "./placeForm";

export default function SolplaceLogsNew() {
  const router = useRouter();
  const { imageUploader, placeForm, canSubmit } = useSolplaceLogsNew();

  return (
    <div className={styles.container}>
      <ImageUploader {...imageUploader} />
      <PlaceForm {...placeForm} onAddressClick={() => router.push("/map")} />
      <button type="button" className={styles.submitButton} disabled={!canSubmit}>
        로그 등록
      </button>
    </div>
  );
}