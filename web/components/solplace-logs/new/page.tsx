"use client";

import styles from "./styles.module.css";
import Image from "next/image";
import useSolplaceLogsNew from "./hook";

export default function SolplaceLogsNew() {
  const {
    images,
    handleImageChange,
    handleRemoveImage,
  } = useSolplaceLogsNew();

  return (
    <div className={styles.container}>
      <div className={styles.imageSection}>
        {images.map((src, index) => (
          <div className={styles.imageItem} key={src}>
            <Image
              src={src}
              alt={`Uploaded image ${index + 1}`}
              fill
              unoptimized
              sizes="100px"
              className={styles.preview}
            />

            <button
              type="button"
              className={styles.removeButton}
              onClick={() => handleRemoveImage(src)}
              aria-label={`사진 ${index + 1} 삭제`}
            >
              x
            </button>
          </div>
        ))}

        <label className={styles.addButton}>
          <span>+</span>
          <span>사진 추가</span>

          <input
            type="file"
            accept="image/*"
            multiple
            className={styles.fileInput}
            onChange={handleImageChange}
          />
        </label>
      </div>

      <div>
        <div>플레이스 이름</div>
        <div>플레이스 이름을 입력해주세요 (1자 이상)</div>
      </div>

      <div>
        <div>플레이스 주소</div>
        <div>플레이스 주소를 입력</div>
      </div>

      <div>
        <div>플레이스 내용</div>
        <div>플레이스 내용을 입력해주세요</div>
      </div>

      <div>
        <div>로그 등록</div>
      </div>
    </div>
  );
}
