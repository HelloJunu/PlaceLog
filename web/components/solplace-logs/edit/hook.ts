"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import type { ChangeEvent } from "react";
import { useToastStore } from "@/commons/components/toast/store";
import { getMockSolplaceLog } from "../detail/mock";
import useImageEditor from "./imageEditor/hook";
import { MAX_CONTENT_LENGTH, useSolplaceLogsEditStore } from "./store";

export default function useSolplaceLogsEdit() {
  const router = useRouter();
  const params = useParams<{ solplaceLogId: string }>();
  const id = params.solplaceLogId;
  const showToast = useToastStore((s) => s.show);

  // TODO: 서버 연결 시 실제 데이터로 교체
  const log = useMemo(() => getMockSolplaceLog(id), [id]);

  const imageEditor = useImageEditor();

  const logId = useSolplaceLogsEditStore((s) => s.logId);
  const name = useSolplaceLogsEditStore((s) => s.name);
  const content = useSolplaceLogsEditStore((s) => s.content);
  const location = useSolplaceLogsEditStore((s) => s.location);
  const setName = useSolplaceLogsEditStore((s) => s.setName);
  const setContent = useSolplaceLogsEditStore((s) => s.setContent);
  const startPickingLocation = useSolplaceLogsEditStore(
    (s) => s.startPickingLocation
  );

  useEffect(() => {
    const store = useSolplaceLogsEditStore.getState();

    if (store.isPickingLocation) {
      // 지도 화면에 다녀온 경우: 입력 중이던 값을 그대로 유지
      store.finishPickingLocation();
    } else {
      // 처음 들어온 경우: 등록했던 값으로 채움
      store.init(log);
    }

    return () => {
      // 지도 화면으로 가는 경우가 아니면 화면을 벗어날 때 비움
      const latest = useSolplaceLogsEditStore.getState();
      if (!latest.isPickingLocation) latest.reset();
    };
  }, [id, log]);

  const isReady = logId === id;

  const handleNameChange = (e: ChangeEvent<HTMLInputElement>) =>
    setName(e.target.value);

  const handleContentChange = (e: ChangeEvent<HTMLTextAreaElement>) =>
    setContent(e.target.value);

  const handleAddressClick = () => {
    startPickingLocation();
    router.push(`/solplace-logs/${id}/edit/map`);
  };

  const canSubmit = name.trim().length >= 1 && content.trim().length >= 1;

  const handleSubmit = () => {
    if (!canSubmit) return;

    const { images } = useSolplaceLogsEditStore.getState();
    const payload = {
      id,
      name: name.trim(),
      content,
      address: location.address,
      lat: location.lat,
      lng: location.lng,
      // 삭제하지 않은 기존 사진
      keptImages: images.filter((image) => !image.file).map((i) => i.src),
      // 새로 추가한 사진
      newImages: images.filter((image) => image.file).map((i) => i.file),
    };

    // TODO: 서버 연결 시 교체 (FormData 전송)
    console.log("수정 데이터", payload);

    showToast("플레이스 수정 완료");
    router.replace(`/solplace-logs/${id}`); // replace: 뒤로 가기로 수정 화면에 돌아오지 않게
  };

  return {
    isReady,
    imageEditor,
    form: {
      name,
      content,
      address: location.address,
      maxContentLength: MAX_CONTENT_LENGTH,
      handleNameChange,
      handleContentChange,
      handleAddressClick,
    },
    canSubmit,
    handleSubmit,
  };
}