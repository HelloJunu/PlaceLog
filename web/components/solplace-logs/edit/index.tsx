"use client";

import Button from "@/commons/components/button";
import styles from "./styles.module.css";
import useSolplaceLogsEdit from "./hook";
import ImageEditor from "./imageEditor";
import EditForm from "./editForm";

export default function SolplaceLogsEdit() {
  const { isReady, imageEditor, form, canSubmit, handleSubmit } =
    useSolplaceLogsEdit();

  // 초기값이 채워지기 전에는 그리지 않음 (빈 화면이 깜빡이는 것 방지)
  if (!isReady) return null;

  return (
    <div className={styles.container}>
      <ImageEditor {...imageEditor} />
      <EditForm {...form} />
      <Button disabled={!canSubmit} onClick={handleSubmit}>
        수정
      </Button>
    </div>
  );
}