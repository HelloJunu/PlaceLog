"use client";

import { useMutation, useQuery } from "@apollo/client/react";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useToastStore } from "@/commons/components/toast/store";
import { markNavigation } from "@/commons/settings/routing-setting/hook";
import {
  DELETE_SOLPLACE_LOG,
  FETCH_SOLPLACE_LOG,
  toDetail,
  type DeleteSolplaceLogData,
  type DeleteSolplaceLogVariables,
  type FetchSolplaceLogData,
  type FetchSolplaceLogVariables,
} from "./queries";

export default function useSolplaceLogsDetail() {
  const router = useRouter();
  const params = useParams<{ solplaceLogId: string }>();
  const id = params.solplaceLogId;
  const showToast = useToastStore((s) => s.show);

  // 수정 후 돌아왔을 때 최신 내용이 보이도록 캐시를 먼저 보여주고 서버에서 다시 받음
  const { data, error, refetch } = useQuery<
    FetchSolplaceLogData,
    FetchSolplaceLogVariables
  >(FETCH_SOLPLACE_LOG, {
    variables: { id },
    fetchPolicy: "cache-and-network",
  });

  const [deleteSolplaceLog] = useMutation<
    DeleteSolplaceLogData,
    DeleteSolplaceLogVariables
  >(DELETE_SOLPLACE_LOG);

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
      // 실패하면 에러 화면이 그대로 유지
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

  // 삭제: 확인 창을 거친 뒤 서버에 요청
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const openDelete = () => setIsDeleteOpen(true);
  const closeDelete = () => {
    if (!isDeleting) setIsDeleteOpen(false); // 삭제 중에는 닫지 않음
  };

  const handleDelete = async () => {
    if (isDeleting) return;
    setIsDeleting(true);

    try {
      const { data: result } = await deleteSolplaceLog({ variables: { id } });
      if (!result?.deleteSolplaceLog) throw new Error("삭제하지 못했어요.");

      showToast("플레이스가 삭제되었어요.");

      // 목록으로 이동 (수정 후 돌아온 경우 이전 기록이 삭제된 글일 수 있어서 back 대신 replace)
      markNavigation("back");
      router.replace("/solplace-logs");
    } catch (error) {
      console.error("[삭제] 실패:", error);
      showToast(
        error instanceof Error && error.message
          ? error.message
          : "삭제에 실패했어요. 다시 시도해 주세요."
      );
      setIsDeleting(false);
      setIsDeleteOpen(false);
    }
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
    isDeleteOpen,
    isDeleting,
    openDelete,
    closeDelete,
    handleDelete,
  };
}