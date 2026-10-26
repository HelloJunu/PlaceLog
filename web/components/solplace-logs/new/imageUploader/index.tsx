import styles from "./styles.module.css";
import useImageUploader from "./hook";
import Image from "next/image";
import { CloseOutlined } from "@ant-design/icons";

export default function ImageUploader() {
  const { images, inputRef, handleImageChange, handleRemoveImage } =
    useImageUploader();

  return (
    <div className={styles.imageSection}>
      <div className={styles.uploadBox}>
        <Image
          src="/images/add_image.png"
          alt="사진 추가"
          className={styles.uploadImage}
          width={100}
          height={100}
        />
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleImageChange}
          className={styles.fileInput}
          aria-label="사진 추가"
        />
      </div>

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
  );
}