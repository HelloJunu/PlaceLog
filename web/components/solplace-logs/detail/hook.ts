"use client";

import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { getMockSolplaceLog } from "./mock";

export default function useSolplaceLogsDetail() {
  const router = useRouter();
  const params = useParams<{ solplaceLogId: string }>();
  const log = useMemo(
    () => getMockSolplaceLog(params.solplaceLogId),
    [params.solplaceLogId]
  );

  // 지도 아코디언 (기본: 접힘)
  const [isMapOpen, setIsMapOpen] = useState(false);
  const toggleMap = () => setIsMapOpen((prev) => !prev);

  // 수정 화면으로 이동
  const handleEditClick = () => router.push(`/solplace-logs/${log.id}/edit`);

  return { log, isMapOpen, toggleMap, handleEditClick };
}