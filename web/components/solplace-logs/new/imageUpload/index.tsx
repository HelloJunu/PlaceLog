import styles from "./styles.module.css";
import useImageUpload from "./hook";
import Image from "next/image";
import { CloseOutlined } from "@ant-design/icons";

export default function ImageUpload() {
  const {
    images,
    inputRef,
    logs,
    handleInputClick,
    handleImageChange,
    handleRemoveImage,
  } = useImageUpload();

  return (
    <div>
      {/* 디버깅용 (확인 끝나면 삭제) */}
      <div style={{ color: "red", fontSize: 20 }}>v6 반영 테스트</div>

      <div className={styles.imageSection}>
        <div className={styles.uploadBox}>
          <Image
            src="/images/add_image.png"
            alt="사진 추가"
            className={styles.uploadImage}
            width={100}
            height={100}
          />
          {/* 투명 input을 박스 전체에 겹쳐서 터치가 input에 직접 닿게 함 */}
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            onClick={handleInputClick}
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

      {/* 디버깅용 (확인 끝나면 삭제) */}
      <pre
        style={{
          color: "#00ff00",
          background: "#222",
          fontSize: 12,
          whiteSpace: "pre-wrap",
          minHeight: 40,
        }}
      >
        {logs.length ? logs.join("\n") : "(로그 없음)"}
      </pre>
    </div>
  );
}