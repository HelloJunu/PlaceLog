import Image from "next/image";
import { CloseOutlined, PlusOutlined } from "@ant-design/icons";
import type { ChangeEvent, RefObject } from "react";
import styles from "./styles.module.css";
import type { EditImage } from "../store";

interface ImageEditorProps {
  images: EditImage[];
  inputRef: RefObject<HTMLInputElement | null>;
  handleImageChange: (e: ChangeEvent<HTMLInputElement>) => void;
  handleRemoveImage: (id: string) => void;
}

export default function ImageEditor({
  images,
  inputRef,
  handleImageChange,
  handleRemoveImage,
}: ImageEditorProps) {
  return (
    <div className={styles.imageSection}>
      <div className={styles.addBox}>
        <div className={styles.addFace}>
          <PlusOutlined />
          <span>사진 등록</span>
        </div>
        {/* 투명 input을 박스 전체에 겹침 (앱 WebView에서도 안정적) */}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleImageChange}
          className={styles.fileInput}
          aria-label="사진 등록"
        />
      </div>

      {images.map((image) => (
        <div key={image.id} className={styles.imageItem}>
          <Image
            src={image.src}
            alt="첨부 사진"
            width={100}
            height={100}
            unoptimized
          />
          <button
            type="button"
            className={styles.removeButton}
            onClick={() => handleRemoveImage(image.id)}
            aria-label="사진 삭제"
          >
            <CloseOutlined />
          </button>
        </div>
      ))}
    </div>
  );
}