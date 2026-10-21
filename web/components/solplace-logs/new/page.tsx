"use client";

import styles from "./styles.module.css";
import useSolplaceLogsNew from "./hook";
import Image from "next/image";
import { CloseOutlined } from "@ant-design/icons";

export default function SolplaceLogsNew() {
  const {
    images,
    inputRef,
    handleImageChange,
    handleRemoveImage,
  } = useSolplaceLogsNew();

  return (
    <div className={styles.container}>
        <div className={styles.imageSection}>
            <label className={styles.uploadBox}>
                <input
                    ref={inputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageChange}
                    className={styles.fileInput}
                />

                <Image
                    src="/images/add_image.png"
                    alt="사진 추가"
                    className={styles.uploadImage}
                    width={100}
                    height={100}
                />
            </label>

            {images.map((image) => (
                <div key={image.id} className={styles.imagePreview}>
                <Image 
                    src={image.preview} 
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
