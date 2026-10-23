import styles from "./styles.module.css";
import type { ChangeEvent } from "react";

interface PlaceFormProps {
  name: string;
  content: string;
  location: { address: string; lat: number; lng: number };
  handleNameChange: (e: ChangeEvent<HTMLInputElement>) => void;
  handleContentChange: (e: ChangeEvent<HTMLTextAreaElement>) => void;
}

export default function PlaceForm({
  name,
  content,
  location,
  handleNameChange,
  handleContentChange,
}: PlaceFormProps) {
  return (
    <div className={styles.form}>
      <label className={styles.field}>
        <span className={styles.label}>플레이스 이름</span>
        <input
          className={styles.input}
          type="text"
          value={name}
          onChange={handleNameChange}
          placeholder="플레이스 이름을 입력해주세요 (1자 이상)"
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>플레이스 주소</span>
        <input
          className={`${styles.input} ${styles.readOnly}`}
          type="text"
          value={location.address}
          readOnly
        />
        <span className={styles.coords}>
          lat {location.lat}, lng {location.lng}
        </span>
      </label>

      <label className={styles.field}>
        <span className={styles.label}>플레이스 내용</span>
        <textarea
          className={styles.textarea}
          value={content}
          onChange={handleContentChange}
          placeholder="플레이스 내용을 입력해주세요"
          rows={5}
        />
      </label>
    </div>
  );
}