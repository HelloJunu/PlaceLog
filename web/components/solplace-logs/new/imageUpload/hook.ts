"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";

type PreviewImage = {
  id: string;
  file: File;
  preview: string;
};

const MAX_SIZE = 20 * 1024 * 1024;
const LOG_KEY = "image-upload-debug-log";

const isImage = (file: File) =>
  file.type.startsWith("image/") ||
  /\.(jpe?g|png|gif|webp|heic|heif)$/i.test(file.name);

const createId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

const now = () => new Date().toTimeString().slice(0, 8);

// 디버깅용 (확인 끝나면 삭제)
const readSavedLogs = (): string[] => {
  try {
    return JSON.parse(sessionStorage.getItem(LOG_KEY) ?? "[]");
  } catch {
    return [];
  }
};

const saveLogs = (logs: string[]) => {
  try {
    sessionStorage.setItem(LOG_KEY, JSON.stringify(logs));
  } catch {}
};

export default function useImageUpload() {
  const [images, setImages] = useState<PreviewImage[]>([]);
  const [logs, setLogs] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const previewUrlsRef = useRef<Set<string>>(new Set());

  // 디버깅용: 로그 추가
  const addLog = useCallback((message: string) => {
    const next = [...readSavedLogs(), `[${now()}] ${message}`].slice(-15);
    saveLogs(next);
    setLogs(next);
  }, []);

  // 마운트 기록: 이 줄이 여러 번 보이면 페이지가 새로고침된 것
  useEffect(() => {
    addLog("★ 페이지 마운트");
  }, [addLog]);

  useEffect(() => {
    const urls = previewUrlsRef.current;

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  // 갤러리에서 돌아왔는지 확인 (디버깅용)
  useEffect(() => {
    const onVisibility = () => addLog(`visibility: ${document.visibilityState}`);
    const onFocus = () => addLog("window focus");
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", onFocus);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", onFocus);
    };
  }, [addLog]);

  // 디버깅용: input이 직접 터치됐는지 확인 (확인 끝나면 삭제)
  const handleInputClick = () => {
    addLog("input 직접 터치됨 → 파일 선택창 열림");
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const all = Array.from(input.files ?? []);

    addLog(
      `change 발생: ${all.length}장 ` +
        all.map((f) => `${f.name}(type="${f.type}", ${f.size}B)`).join(", ")
    );

    const files = all.filter((file) => isImage(file) && file.size <= MAX_SIZE);
    const rejected = all.length - files.length;

    if (rejected > 0) {
      addLog(`※ ${rejected}장은 이미지가 아니거나 20MB 초과로 제외됨`);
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
    logs,
    handleInputClick,
    handleImageChange,
    handleRemoveImage,
  };
}