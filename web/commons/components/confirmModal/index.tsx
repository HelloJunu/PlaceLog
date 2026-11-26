"use client";

import Button from "@/commons/components/button";
import styles from "./styles.module.css";
import useConfirmModal from "./hook";

interface ConfirmModalProps {
  message: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loadingLabel?: string;
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({
  message,
  description,
  confirmLabel = "확인",
  cancelLabel = "취소",
  loadingLabel = "처리 중...",
  isLoading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  useConfirmModal(onCancel);

  return (
    <div
      className={styles.overlay}
      role="alertdialog"
      aria-modal="true"
      aria-label={message}
      onClick={onCancel}
    >
      <div className={styles.card} onClick={(e) => e.stopPropagation()}>
        <p className={styles.message}>{message}</p>
        {description && <p className={styles.description}>{description}</p>}

        <div className={styles.actions}>
          <Button
            className={styles.cancel}
            onClick={onCancel}
            disabled={isLoading}
          >
            {cancelLabel}
          </Button>
          <Button
            className={styles.confirm}
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? loadingLabel : confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}