"use client";

import { useRouter } from "next/navigation";
import { useSolplaceLogsEditStore } from "../store";
import { Location } from "@/components/addressMap/hook";

export default function useEditMapScreen() {
  const router = useRouter();
  const location = useSolplaceLogsEditStore((s) => s.location);
  const setLocation = useSolplaceLogsEditStore((s) => s.setLocation);

  const handleConfirm = (selected: Location) => {
    setLocation(selected);
    router.back(); // 수정 화면으로 복귀 (입력값은 스토어에 남아 있음)
  };

  return { location, handleConfirm };
}