"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToastStore } from "@/commons/components/toast/store";
import { useDeviceSetting } from "@/commons/settings/device-setting/hook";
import usePlaceForm from "./placeForm/hook";
import { useSolplaceLogsNewStore } from "./store";

const NEW_LOG_MESSAGE = "신규 솔플레이스로그가 등록되었습니다.";

// TODO: 서버 연결 시 createSolplaceLog 호출로 교체하고, 응답의 id를 돌려주세요
async function createSolplaceLog(payload: unknown): Promise<{ id: string }> {
  console.log("등록 데이터", payload);
  return { id: "1" };
}

export default function useSolplaceLogsNew() {
  const router = useRouter();
  const { fetchApp } = useDeviceSetting();
  const showToast = useToastStore((s) => s.show);

  const placeForm = usePlaceForm();
  const images = useSolplaceLogsNewStore((s) => s.images);
  const reset = useSolplaceLogsNewStore((s) => s.reset);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { name, content, location } = placeForm;

  const canSubmit =
    name.trim().length >= 1 && content.trim().length >= 1 && !isSubmitting;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setIsSubmitting(true);

    try {
      const { id } = await createSolplaceLog({
        name: name.trim(),
        content,
        address: location.address,
        lat: location.lat,
        lng: location.lng,
        images: images.map((image) => image.file),
      });

      // 휴대폰에 알림 즉시 전송. 기다리지 않고, 실패해도 등록에는 영향 없음
      fetchApp("createScheduleNotification", {
        logId: id,
        body: NEW_LOG_MESSAGE,
        seconds: 10,
      }).catch((error) => console.warn("[알림] 요청 실패:", error.message));

      reset(); // 등록한 사진 비우기
      router.replace(`/solplace-logs/${id}`); // 등록한 로그의 상세페이지로 이동
    } catch (error) {
      console.error(error);
      showToast("등록에 실패했어요. 다시 시도해 주세요.");
      setIsSubmitting(false);
    }
  };

  return { placeForm, canSubmit, handleSubmit };
}