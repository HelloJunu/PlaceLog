import styles from "./styles.module.css";
import { RightOutlined } from "@ant-design/icons";
import type { ChangeEvent } from "react";
import { MAX_CONTENT_LENGTH } from "./hook";

interface PlaceFormProps {
  name: string;
  content: string;
  location: { address: string; lat: number; lng: number };
  handleNameChange: (e: ChangeEvent<HTMLInputElement>) => void;
  handleContentChange: (e: ChangeEvent<HTMLTextAreaElement>) => void;
  onAddressClick?: () => void;
}

export default function PlaceForm({
  name,
  content,
  location,
  handleNameChange,
  handleContentChange,
  onAddressClick,
}: PlaceFormProps) {
  return (
    <div className={styles.form}>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="place-name">
          플레이스 이름 <span className={styles.required}>*</span>
        </label>
        <input
          id="place-name"
          className={styles.input}
          type="text"
          value={name}
          onChange={handleNameChange}
          placeholder="플레이스 이름을 입력해 주세요. (1자 이상)"
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="place-address">
          플레이스 주소
        </label>
        <div className={styles.addressBox} onClick={onAddressClick}>
          <input
            id="place-address"
            className={styles.addressInput}
            type="text"
            value={location.address}
            placeholder="플레이스 주소 입력"
            readOnly
          />
          <RightOutlined className={styles.arrow} />
        </div>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="place-content">
          플레이스 내용 <span className={styles.required}>*</span>
        </label>
        <div className={styles.textareaBox}>
          <textarea
            id="place-content"
            className={styles.textarea}
            value={content}
            onChange={handleContentChange}
            placeholder="플레이스 내용을 입력해 주세요. (1자 이상)"
            maxLength={MAX_CONTENT_LENGTH}
          />
          <span className={styles.counter}>
            {content.length}/{MAX_CONTENT_LENGTH}
          </span>
        </div>
      </div>
    </div>
  );
}