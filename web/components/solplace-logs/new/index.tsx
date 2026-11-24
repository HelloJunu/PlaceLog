"use client";

import Button from "@/commons/components/button";
import styles from "./styles.module.css";
import useSolplaceLogsNew from "./hook";
import ImageUploader from "./imageUploader";
import PlaceForm from "./placeForm";

export default function SolplaceLogsNew() {
  const { placeForm, canSubmit, isSubmitting, handleSubmit } =
    useSolplaceLogsNew();

  return (
    <div className={styles.container}>
      <ImageUploader />
      <PlaceForm {...placeForm} />
      <Button disabled={!canSubmit} onClick={handleSubmit}>
        {isSubmitting ? "등록 중..." : "로그 등록"}
      </Button>
    </div>
  );
}