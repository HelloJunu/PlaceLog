"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";

type PreviewImage = {
  id: string;
  file: File;
  preview: string;
};

const MAX_SIZE = 5 * 1024 * 1024;

const isImage = (file: File) =>
  file.type.startsWith("image/") ||
  /\.(jpe?g|png|gif|webp|heic|heif)$/i.test(file.name);

const createId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

export default function useImageUploader() {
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
    const input = event.currentTarget;
    const all = Array.from(input.files ?? []);

    const files = all.filter((file) => isImage(file) && file.size <= MAX_SIZE);
    const rejected = all.length - files.length;

    if (rejected > 0) {
      alert(`${rejected}장은 이미지가 아니거나 용량이 커서 제외합니다.`);
    }

    const newImages = files.map((file) => {
      const preview = URL.createObjectURL(file);
      previewUrlsRef.current.add(preview);

      return { id: createId(), file, preview };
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