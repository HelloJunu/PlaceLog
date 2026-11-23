"use client";

import Image from "next/image";
import styles from "./styles.module.css";
import usePhotoScroller from "./hook";

interface PhotoScrollerProps {
  images?: string[];
  onImageClick?: (index: number) => void;
}

export default function PhotoScroller({
  images = [],
  onImageClick,
}: PhotoScrollerProps) {
  const { currentIndex, handleScroll } = usePhotoScroller();

  if (images.length === 0) {
    return <div className={styles.empty} />;
  }

  return (
    <div className={styles.wrap}>
      <div className={styles.scroller} onScroll={handleScroll}>
        {images.map((src, index) => (
          <div
            key={`${src}-${index}`}
            className={`${styles.photo} ${onImageClick ? styles.clickable : ""}`}
            role="button"
            tabIndex={0}
            aria-label="사진 크게 보기"
            onClick={() => onImageClick?.(index)}
            onKeyDown={(e) => {
              if (e.key === "Enter") onImageClick?.(index);
            }}
          >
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

      {images.length > 1 && (
        <span className={styles.counter}>
          {currentIndex + 1} / {images.length}
        </span>
      )}
    </div>
  );
}