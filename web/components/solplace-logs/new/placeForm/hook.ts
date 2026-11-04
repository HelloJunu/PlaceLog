"use client";

import type { ChangeEvent } from "react";
import { MAX_CONTENT_LENGTH, useSolplaceLogsNewStore } from "../store";

export { MAX_CONTENT_LENGTH };

export default function usePlaceForm() {
  const name = useSolplaceLogsNewStore((s) => s.name);
  const content = useSolplaceLogsNewStore((s) => s.content);
  const location = useSolplaceLogsNewStore((s) => s.location);
  const setName = useSolplaceLogsNewStore((s) => s.setName);
  const setContent = useSolplaceLogsNewStore((s) => s.setContent);
  const setLocation = useSolplaceLogsNewStore((s) => s.setLocation);

  const handleNameChange = (e: ChangeEvent<HTMLInputElement>) =>
    setName(e.target.value);

  const handleContentChange = (e: ChangeEvent<HTMLTextAreaElement>) =>
    setContent(e.target.value);

  return {
    name,
    content,
    location,
    setLocation,
    handleNameChange,
    handleContentChange,
  };
}