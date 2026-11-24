"use client";

import { useMutation } from "@apollo/client/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToastStore } from "@/commons/components/toast/store";
import { uploadFile } from "@/commons/libraries/uploadFile";
import { useDeviceSetting } from "@/commons/settings/device-setting/hook";
import usePlaceForm from "./placeForm/hook";
import {
  CREATE_SOLPLACE_LOG,
  type CreateSolplaceLogData,
  type CreateSolplaceLogVariables,
} from "./queries";
import { useSolplaceLogsNewStore } from "./store";

const NEW_LOG_MESSAGE = "신규 솔플레이스로그가 등록되었습니다.";

export default function useSolplaceLogsNew() {
  const router = useRouter();
  const { fetchApp } = useDeviceSetting();
  const showToast = useToastStore((s) => s.show);
  const [createSolplaceLog] = useMutation<
    CreateSolplaceLogData,
    CreateSolplaceLogVariables
  >(CREATE_SOLPLACE_LOG);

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
      // 1. 사진을 올려서 주소를 받음 (선택한 순서 그대로)
      const imageUrls = await Promise.all(
        images.map((image) => uploadFile(image.file))
      );

      // 2. 글 등록 (주소를 고르지 않았으면 주소와 좌표는 보내지 않음)
      const hasPlace = location.hasLocation && location.address !== "";

      const { data } = await createSolplaceLog({
        variables: {
          createSolplaceLogInput: {
            title: name.trim(),
            contents: content,
            images: imageUrls,
            ...(hasPlace
              ? {
                  address: location.address,
                  lat: location.lat,
                  lng: location.lng,
                }
              : {}),
          },
        },
      });

      const id = data?.createSolplaceLog.id;
      if (!id) throw new Error("등록 결과를 받지 못했어요.");

      // 3. 휴대폰에 알림 즉시 전송. 기다리지 않고, 실패해도 등록에는 영향 없음
      fetchApp("createScheduleNotification", {
        logId: id,
        body: NEW_LOG_MESSAGE,
      }).catch((error) => console.warn("[알림] 요청 실패:", error.message));

      reset(); // 등록한 사진 비우기
      router.replace(`/solplace-logs/${id}`); // 등록한 로그의 상세페이지로 이동
    } catch (error) {
      console.error("[등록] 실패:", error);
      showToast(
        error instanceof Error && error.message
          ? error.message
          : "등록에 실패했어요. 다시 시도해 주세요."
      );
      setIsSubmitting(false);
    }
  };

  return { placeForm, canSubmit, isSubmitting, handleSubmit };
}