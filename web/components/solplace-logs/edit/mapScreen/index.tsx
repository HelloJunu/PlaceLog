"use client";

import { LocationPicker } from "@/components/addressMap";
import useEditMapScreen from "./hook";

export default function EditMapScreen() {
  const { location, handleConfirm } = useEditMapScreen();

  return (
    <LocationPicker
      initialLocation={location}
      confirmLabel="이 위치로 수정"
      onConfirm={handleConfirm}
    />
  );
}