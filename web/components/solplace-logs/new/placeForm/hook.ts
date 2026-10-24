"use client";

import { useState } from "react";
import type { ChangeEvent } from "react";

export const MAX_CONTENT_LENGTH = 100;

export const DEFAULT_LOCATION = {
  address: "",
  lat: 37.5662952,
  lng: 126.9779451,
};

export default function usePlaceForm() {
  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [location, setLocation] = useState(DEFAULT_LOCATION);

  const handleNameChange = (e: ChangeEvent<HTMLInputElement>) =>
    setName(e.target.value);

  const handleContentChange = (e: ChangeEvent<HTMLTextAreaElement>) =>
    setContent(e.target.value.slice(0, MAX_CONTENT_LENGTH));

  return {
    name,
    content,
    location,
    setLocation,
    handleNameChange,
    handleContentChange,
  };
}