"use client";

import { useState } from "react";
import type { ChangeEvent } from "react";

export const DEFAULT_LOCATION = {
  address: "서울특별시 중구 세종대로 110",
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