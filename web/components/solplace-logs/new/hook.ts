"use client";

import usePlaceForm from "./placeForm/hook";

export default function useSolplaceLogsNew() {
  const placeForm = usePlaceForm();

  const canSubmit =
    placeForm.name.trim().length >= 1 && placeForm.content.trim().length >= 1;

  return { placeForm, canSubmit };
}