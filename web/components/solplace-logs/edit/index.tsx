"use client";

import Button from "@/commons/components/button";
import styles from "./styles.module.css";
import useSolplaceLogsEdit, { useEditLog } from "./hook";
import ImageEditor from "./imageEditor";
import EditForm from "./editForm";
import type { EditLog } from "./queries";

// 서버에서 받은 글로 폼을 채움
function EditContent({ log }: { log: EditLog }) {
  const { isReady, imageEditor, form, canSubmit, isSubmitting, handleSubmit } =
    useSolplaceLogsEdit(log);

  // 사진 상태가 채워지기 전에는 그리지 않음 (빈 화면이 깜빡이는 것 방지)
  if (!isReady) return null;

  return (
    <div className={styles.container}>
      <ImageEditor {...imageEditor} />
      <EditForm {...form} />
      <Button disabled={!canSubmit} onClick={handleSubmit}>
        {isSubmitting ? "수정 중..." : "수정"}
      </Button>
    </div>
  );
}

export default function SolplaceLogsEdit() {
  const { status, log, retry } = useEditLog();

  // 서버에서 받아오는 동안, 또는 실패했을 때
  if (!log) {
    return (
      <div className={styles.state}>
        {status === "error" ? (
          <>
            <p>플레이스를 불러오지 못했어요.</p>
            <button type="button" className={styles.retry} onClick={retry}>
              다시 시도
            </button>
          </>
        ) : (
          <p>불러오는 중...</p>
        )}
      </div>
    );
  }

  return <EditContent key={log.id} log={log} />;
}