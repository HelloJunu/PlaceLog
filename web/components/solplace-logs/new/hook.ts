"use client";

import useImageUpload from "./imageUploader/hook";
import usePlaceForm from "./placeForm/hook";

export default function useSolplaceLogsNew() {
  const imageUploader = useImageUpload();
  const placeForm = usePlaceForm();

  // 이름, 내용이 모두 1자 이상일 때 등록 버튼 활성화
  const canSubmit =
    placeForm.name.trim().length >= 1 && placeForm.content.trim().length >= 1;

  return { imageUploader, placeForm, canSubmit };
}