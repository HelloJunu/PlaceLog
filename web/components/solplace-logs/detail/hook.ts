"use client";

import { useQuery } from "@apollo/client/react";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  FETCH_SOLPLACE_LOG,
  toDetail,
  type FetchSolplaceLogData,
  type FetchSolplaceLogVariables,
} from "./queries";

export default function useSolplaceLogsDetail() {
  const router = useRouter();
  const params = useParams<{ solplaceLogId: string }>();
  const id = params.solplaceLogId;

  // 수정 후 돌아왔을 때 최신 내용이 보이도록 캐시를 먼저 보여주고 서버에서 다시 받음
  const { data, error, refetch } = useQuery<
    FetchSolplaceLogData,
    FetchSolplaceLogVariables
  >(FETCH_SOLPLACE_LOG, {
    variables: { id },
    fetchPolicy: "cache-and-network",
  });

  const log = useMemo(
    () => (data?.fetchSolplaceLog ? toDetail(data.fetchSolplaceLog) : null),
    [data]
  );

  const status: "loading" | "error" | "ready" = log
    ? "ready"
    : error
      ? "error"
      : "loading";

  const retry = () => {
    refetch().catch(() => {
      // 실패하면 에러 화면이 그대로 유지돼요
    });
  };

  // 지도 아코디언 (기본: 접힘)
  const [isMapOpen, setIsMapOpen] = useState(false);
  const toggleMap = () => setIsMapOpen((prev) => !prev);

  // 사진 풀스크린 (null이면 닫힘, 숫자면 그 번째 사진부터 열림)
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const openViewer = (index: number) => setViewerIndex(index);
  const closeViewer = () => setViewerIndex(null);

  // 수정 화면으로 이동
  const handleEditClick = () => {
    if (log) router.push(`/solplace-logs/${log.id}/edit`);
  };

  return {
    status,
    log,
    retry,
    isMapOpen,
    toggleMap,
    handleEditClick,
    viewerIndex,
    openViewer,
    closeViewer,
  };
}