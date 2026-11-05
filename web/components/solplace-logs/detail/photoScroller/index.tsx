"use client";

import Image from "next/image";
import styles from "./styles.module.css";
import usePhotoScroller from "./hook";

interface PhotoScrollerProps {
  images?: string[];
}

export default function PhotoScroller({ images = [] }: PhotoScrollerProps) {
  const { scrollerRef, currentIndex, handleScroll, handleClick } =
    usePhotoScroller(images.length);

  if (images.length === 0) {
    return <div className={styles.empty} />;
  }

  return (
    <div className={styles.wrap}>
      <div
        ref={scrollerRef}
        className={`${styles.scroller} ${
          images.length > 1 ? styles.clickable : ""
        }`}
        onScroll={handleScroll}
        onClick={handleClick}
      >
        {images.map((src, index) => (
          <div key={`${src}-${index}`} className={styles.photo}>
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

      {images.length > 1 && (
        <span className={styles.counter}>
          {currentIndex + 1} / {images.length}
        </span>
      )}
    </div>
  );
}