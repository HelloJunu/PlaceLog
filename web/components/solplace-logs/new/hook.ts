"use client";

import useImageUploader from "./imageUploader/hook";
import usePlaceForm from "./placeForm/hook";

export default function useSolplaceLogsNew() {
  const imageUploader = useImageUploader();
  const placeForm = usePlaceForm();
  
  const canSubmit =
    placeForm.name.trim().length >= 1 &&
    placeForm.content.trim().length >= 1;

  return { imageUploader, placeForm, canSubmit };
}