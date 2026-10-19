
"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";

export default function useSolplaceLogsNew() {
  const [images, setImages] = useState<
    { id: string; file: File; preview: string }[]
  >([]);

  const inputRef = useRef<HTMLInputElement>(null);
  const previewUrlsRef = useRef<string[]>([]);

  const handleImageChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(event.target.files ?? []);

    const newImages = files.map((file) => {
      const preview = URL.createObjectURL(file);
      previewUrlsRef.current.push(preview);

      return {
        id: crypto.randomUUID(),
        file,
        preview,
      };
    });

    setImages((prev) => [...prev, ...newImages]);

    // 같은 사진을 다시 선택해도 change 이벤트가 발생하도록 초기화
    event.target.value = "";
  };

  const handleRemoveImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((image) => image.id === id);

      if (target) {
        URL.revokeObjectURL(target.preview);
        previewUrlsRef.current = previewUrlsRef.current.filter(
          (url) => url !== target.preview
        );
      }

      return prev.filter((image) => image.id !== id);
    });
  };

  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) =>
        URL.revokeObjectURL(url)
      );
    };
  }, []);

  return {
    images,
    inputRef,
    handleImageChange,
    handleRemoveImage,
  };
}
