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
  const { phase, scrollerRef, topInset, controlsStyle, requestClose } =
    useImageViewer({ startIndex, onClose });

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="사진 원본 보기"
    >
      {phase === "ready" ? (
        <>
          <div ref={scrollerRef} className={styles.scroller}>
            {images.map((src, index) => (
              <div key={`${src}-${index}`} className={styles.slide}>
                <Image
                  src={src}
                  alt={`사진 ${index + 1}`}
                  fill
                  unoptimized
                  sizes="100vw"
                  className={styles.image}
                  draggable={false}
                />
              </div>
            ))}
          </div>

          {/* 확대해도 화면에 고정되도록 보이는 영역을 따라다님 */}
          <div className={styles.controls} style={controlsStyle}>
            <button
              type="button"
              className={styles.closeButton}
              style={{
                top: `calc(max(env(safe-area-inset-top), ${topInset}px) + 0.75rem)`,
              }}
              onClick={requestClose}
              aria-label="닫기"
            >
              <CloseOutlined />
            </button>
          </div>
        </>
      ) : (
        // 열리는 중, 닫히는 중: 레이아웃이 바뀌는 동안 검은 화면으로 덮음
        <div className={styles.loading}>
          <span className={styles.spinner} />
        </div>
      )}
    </div>
  );
}