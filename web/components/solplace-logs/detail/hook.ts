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

  // 사진 풀스크린 (null이면 닫힘, 숫자면 그 번째 사진부터 열림)
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const openViewer = (index: number) => setViewerIndex(index);
  const closeViewer = () => setViewerIndex(null);

  // 수정 화면으로 이동
  const handleEditClick = () => router.push(`/solplace-logs/${log.id}/edit`);

  return {
    log,
    isMapOpen,
    toggleMap,
    handleEditClick,
    viewerIndex,
    openViewer,
    closeViewer,
  };
}