"use client";

import { useMutation, useQuery } from "@apollo/client/react";
import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent } from "react";
import {
  buildMapUrl,
  readPlaceQuery,
  toQueryString,
  type PlaceQueryInput,
} from "@/commons/components/map/query";
import { useToastStore } from "@/commons/components/toast/store";
import { uploadFile } from "@/commons/libraries/uploadFile";
import useImageEditor from "./imageEditor/hook";
import {
  FETCH_SOLPLACE_LOG_FOR_EDIT,
  UPDATE_SOLPLACE_LOG,
  toEditLog,
  type EditLog,
  type FetchSolplaceLogForEditData,
  type FetchSolplaceLogForEditVariables,
  type UpdateSolplaceLogData,
  type UpdateSolplaceLogVariables,
} from "./queries";
import { MAX_CONTENT_LENGTH, useSolplaceLogsEditStore } from "./store";

// ───────── 서버에서 수정할 글 받아오기 ─────────
export function useEditLog() {
  const params = useParams<{ solplaceLogId: string }>();
  const id = params.solplaceLogId;

  const { data, error, refetch } = useQuery<
    FetchSolplaceLogForEditData,
    FetchSolplaceLogForEditVariables
  >(FETCH_SOLPLACE_LOG_FOR_EDIT, {
    variables: { id },
    fetchPolicy: "cache-and-network",
  });

  const log = useMemo(
    () => (data?.fetchSolplaceLog ? toEditLog(data.fetchSolplaceLog) : null),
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

  return { status, log, retry };
}

// ───────── 받은 글로 폼 만들고 저장 ─────────
export default function useSolplaceLogsEdit(log: EditLog) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const showToast = useToastStore((s) => s.show);
  const [updateSolplaceLog] = useMutation<
    UpdateSolplaceLogData,
    UpdateSolplaceLogVariables
  >(UPDATE_SOLPLACE_LOG);

  const id = log.id;
  const imageEditor = useImageEditor();
  const logId = useSolplaceLogsEditStore((s) => s.logId);
  const startPickingLocation = useSolplaceLogsEditStore(
    (s) => s.startPickingLocation
  );

  const [isSubmitting, setIsSubmitting] = useState(false);

  // 내용이 100자를 넘는 글도 잘리지 않게, 제한은 100자와 원래 글 길이 중 큰 값
  const maxContentLength = Math.max(MAX_CONTENT_LENGTH, log.contents.length);

  // 지도에 다녀온 경우(쿼리스트링이 있음)는 그 값으로, 처음 들어온 경우는 서버에 저장된 값으로 시작
  const hasQuery = searchParams.has("name");
  const query = readPlaceQuery(searchParams);

  const [name, setName] = useState(() => (hasQuery ? query.name : log.title));
  const [content, setContent] = useState(() =>
    hasQuery ? query.content : log.contents
  );

  // 주소/좌표: URL이 단일 출처 (지도 화면에서만 바뀜). 위치가 없으면 lat, lng는 없음
  const location: { address: string; lat?: number; lng?: number } = hasQuery
    ? {
        address: query.address,
        ...(query.hasLocation ? { lat: query.lat, lng: query.lng } : {}),
      }
    : { address: log.address, lat: log.lat, lng: log.lng };

  // 사진: 처음 들어오면 서버의 사진으로 채우고, 지도에 다녀온 경우는 입력 중이던 사진을 그대로 유지
  // (서버에서 다시 받아도 입력 중인 사진을 덮어쓰지 않도록 id가 바뀔 때만 실행)
  useEffect(() => {
    const store = useSolplaceLogsEditStore.getState();

    if (store.isPickingLocation && store.logId === id) {
      store.finishPickingLocation();
    } else {
      store.init(id, log.images);
    }

    return () => {
      // 지도 화면으로 가는 경우가 아니면 화면을 벗어날 때 비움
      const latest = useSolplaceLogsEditStore.getState();
      if (!latest.isPickingLocation) latest.reset();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const isReady = logId === id;

  const handleNameChange = (e: ChangeEvent<HTMLInputElement>) =>
    setName(e.target.value);

  const handleContentChange = (e: ChangeEvent<HTMLTextAreaElement>) =>
    setContent(e.target.value.slice(0, maxContentLength));

  const handleAddressClick = () => {
    startPickingLocation();

    const values: PlaceQueryInput = { name, content, ...location };

    // 지도에서 뒤로 가기로 돌아와도 입력값이 복원되도록 현재 주소에도 저장 (샬로우 라우팅)
    window.history.replaceState(null, "", `${pathname}?${toQueryString(values)}`);

    router.push(buildMapUrl(`/solplace-logs/${id}/edit/map`, pathname, values));
  };

  const canSubmit =
    name.trim().length >= 1 && content.trim().length >= 1 && !isSubmitting;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setIsSubmitting(true);

    try {
      const { images } = useSolplaceLogsEditStore.getState();

      // 1. 새로 추가한 사진만 올리고, 기존 사진은 서버에 저장된 원래 값을 그대로 사용 (순서 유지)
      const imageValues = await Promise.all(
        images.map((image) =>
          image.file ? uploadFile(image.file) : Promise.resolve(image.raw ?? "")
        )
      );

      // 2. 수정 (위치가 없으면 주소와 좌표는 보내지 않음)
      await updateSolplaceLog({
        variables: {
          id,
          updateSolplaceLogInput: {
            title: name.trim(),
            contents: content,
            images: imageValues.filter(Boolean),
            ...(location.address ? { address: location.address } : {}),
            ...(location.lat !== undefined && location.lng !== undefined
              ? { lat: location.lat, lng: location.lng }
              : {}),
          },
        },
      });

      showToast("플레이스 수정 완료");
      router.replace(`/solplace-logs/${id}`);
    } catch (error) {
      console.error("[수정] 실패:", error);
      showToast(
        error instanceof Error && error.message
          ? error.message
          : "수정에 실패했어요. 다시 시도해 주세요."
      );
      setIsSubmitting(false);
    }
  };

  return {
    isReady,
    imageEditor,
    form: {
      name,
      content,
      address: location.address,
      maxContentLength,
      handleNameChange,
      handleContentChange,
      handleAddressClick,
    },
    canSubmit,
    isSubmitting,
    handleSubmit,
  };
}