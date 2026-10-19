"use client";

import { useState } from "react";
import type { ChangeEvent } from "react";

export default function useSolplaceLogsNew() {
  const [images, setImages] = useState<string[]>([]);
  
  const handleImageChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const input = event.currentTarget;

    const files = Array.from(input.files ?? []);
    
    const imageFiles = files.filter((file) =>
      file.type.startsWith("image/")
    );

    const imageUrls = imageFiles.map((file) =>
      URL.createObjectURL(file)
    );

    setImages((prevImages) => [...prevImages, ...imageUrls]);

    input.value = "";
  };

  const handleRemoveImage = (src: string) => {
    URL.revokeObjectURL(src);
    setImages((prevImages) =>
      prevImages.filter((image) => image !== src)
    );
  };

  return {
    images,
    handleImageChange,
    handleRemoveImage,
  };
}
