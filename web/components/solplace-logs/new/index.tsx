"use client";

import styles from "./styles.module.css";
import useSolplaceLogsNew from "./hook";
import PlaceForm from "./placeForm";
import ImageUploader from "./imageUploader";

export default function SolplaceLogsNew() {
  const { imageUploader, placeForm, canSubmit } = useSolplaceLogsNew();

  return (
    <div className={styles.container}>
      <ImageUploader {...imageUploader} />
      <PlaceForm {...placeForm} />
      <button
        type="button"
        className={styles.submitButton}
        disabled={!canSubmit}
      >
        로그 등록
      </button>
    </div>
  );
}