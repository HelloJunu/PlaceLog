"use client";

import { useRef } from "react";
import type { ChangeEvent } from "react";
import { useSolplaceLogsEditStore } from "../store";
import { useToastStore } from "@/commons/components/toast/store";

const MAX_SIZE = 5 * 1024 * 1024;

// 앱(WebView)에서는 type이 빈 문자열로 오는 경우가 있어 확장자도 함께 확인
const isImage = (file: File) =>
  file.type.startsWith("image/") ||
  /\.(jpe?g|png|gif|webp|heic|heif)$/i.test(file.name);

export default function useImageEditor() {
  const images = useSolplaceLogsEditStore((s) => s.images);
  const addImages = useSolplaceLogsEditStore((s) => s.addImages);
  const removeImage = useSolplaceLogsEditStore((s) => s.removeImage);
  const showToast = useToastStore((s) => s.show);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const all = Array.from(input.files ?? []);

    const files = all.filter((file) => isImage(file) && file.size <= MAX_SIZE);
    const rejected = all.length - files.length;

    if (rejected > 0) {
      showToast(`${rejected}장은 이미지가 아니거나 용량(5MB)이 커서 제외됐어요.`);
    }

    addImages(files);
    input.value = "";
  };

  return {
    images,
    inputRef,
    handleImageChange,
    handleRemoveImage: removeImage,
  };
}