"use client";

import Image from "next/image";
import { CloseOutlined } from "@ant-design/icons";
import styles from "./styles.module.css";
import useImageViewer from "./hook";

interface ImageViewerProps {
  images: string[];
  startIndex: number;
  onClose: () => void;
}

export default function ImageViewer({
  images,
  startIndex,
  onClose,
}: ImageViewerProps) {
  const { scrollerRef, topInset } = useImageViewer({ startIndex, onClose });

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="사진 원본 보기"
    >
      <div ref={scrollerRef} className={styles.scroller}>
        {images.map((src, index) => (
          <div key={`${src}-${index}`} className={styles.slide}>
            <Image
              src={src}
              alt={`사진 ${index + 1}`}
              fill
              sizes="100vw"
              className={styles.image}
              draggable={false}
            />
          </div>
        ))}
      </div>

      {/* 닫기: 노치 아래에 오도록 브라우저 값과 앱이 알려 준 값 중 큰 쪽을 사용 */}
      <button
        type="button"
        className={styles.closeButton}
        style={{
          top: `calc(max(env(safe-area-inset-top), ${topInset}px) + 0.75rem)`,
        }}
        onClick={onClose}
        aria-label="닫기"
      >
        <CloseOutlined />
      </button>
    </div>
  );
}