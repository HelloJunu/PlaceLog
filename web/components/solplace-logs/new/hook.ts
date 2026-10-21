"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";

type PreviewImage = {
  id: string;
  file: File;
  preview: string;
};

const MAX_SIZE = 5 * 1024 * 1024;

export default function useSolplaceLogsNew() {
  const [images, setImages] = useState<PreviewImage[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const previewUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const urls = previewUrlsRef.current;

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    alert(`선택된 파일 수: ${event.currentTarget.files?.length ?? 0}`);
    
    const input = event.currentTarget;
    const files = Array.from(input.files ?? []).filter(
      (file) => file.type.startsWith("image/") && file.size <= MAX_SIZE
    );

    const newImages = files.map((file) => {
      const preview = URL.createObjectURL(file);
      previewUrlsRef.current.add(preview);

      return { id: crypto.randomUUID(), file, preview };
    });

    setImages((prev) => [...prev, ...newImages]);
    input.value = "";
  };

  const handleRemoveImage = useCallback((id: string) => {
    setImages((prev) => {
      const target = prev.find((image) => image.id === id);

      if (target) {
        URL.revokeObjectURL(target.preview);
        previewUrlsRef.current.delete(target.preview);
      }

      return prev.filter((image) => image.id !== id);
    });
  }, []);

  return {
    images,
    inputRef,
    handleImageChange,
    handleRemoveImage,
  };
}