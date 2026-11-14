"use client";

import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent } from "react";
import { useToastStore } from "@/commons/components/toast/store";
import {
  buildMapUrl,
  readPlaceQuery,
  toQueryString,
} from "@/commons/components/map/query";
import { getMockSolplaceLog } from "../detail/mock";
import useImageEditor from "./imageEditor/hook";
import { MAX_CONTENT_LENGTH, useSolplaceLogsEditStore } from "./store";

export default function useSolplaceLogsEdit() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const params = useParams<{ solplaceLogId: string }>();
  const id = params.solplaceLogId;
  const showToast = useToastStore((s) => s.show);

  // TODO: 서버 연결 시 실제 데이터로 교체
  const log = useMemo(() => getMockSolplaceLog(id), [id]);

  const imageEditor = useImageEditor();
  const logId = useSolplaceLogsEditStore((s) => s.logId);
  const startPickingLocation = useSolplaceLogsEditStore(
    (s) => s.startPickingLocation
  );

  // 지도에 다녀온 경우(쿼리스트링에 좌표가 있음)는 그 값으로, 처음 들어온 경우는 등록한 값으로 시작
  const hasQuery = searchParams.has("lat");
  const query = readPlaceQuery(searchParams);

  const [name, setName] = useState(() => (hasQuery ? query.name : log.name));
  const [content, setContent] = useState(() =>
    (hasQuery ? query.content : log.content).slice(0, MAX_CONTENT_LENGTH)
  );

  // 주소/좌표: URL이 단일 출처 (지도 화면에서만 바뀜)
  const location = hasQuery
    ? { address: query.address, lat: query.lat, lng: query.lng }
    : { address: log.address, lat: log.lat, lng: log.lng };

  // 이미지: 처음 들어오면 등록한 사진으로 채우고, 지도에 다녀온 경우는 그대로 유지
  useEffect(() => {
    const store = useSolplaceLogsEditStore.getState();

    if (store.isPickingLocation && store.logId === id) {
      store.finishPickingLocation();
    } else {
      store.init(id, log.images);
    }

    return () => {
      const latest = useSolplaceLogsEditStore.getState();
      if (!latest.isPickingLocation) latest.reset();
    };
  }, [id, log]);

  const isReady = logId === id;

  const handleNameChange = (e: ChangeEvent<HTMLInputElement>) =>
    setName(e.target.value);

  const handleContentChange = (e: ChangeEvent<HTMLTextAreaElement>) =>
    setContent(e.target.value.slice(0, MAX_CONTENT_LENGTH));

  const handleAddressClick = () => {
    startPickingLocation();

    const values = { name, content, ...location };

    // 지도에서 뒤로 가기로 돌아와도 입력값이 복원되도록 현재 주소에도 저장 (샬로우 라우팅)
    window.history.replaceState(null, "", `${pathname}?${toQueryString(values)}`);

    router.push(buildMapUrl(`/solplace-logs/${id}/edit/map`, pathname, values));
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
      keptImages: images.filter((image) => !image.file).map((i) => i.src),
      newImages: images.filter((image) => image.file).map((i) => i.file),
    };

    // TODO: 서버 연결 시 교체 (FormData 전송)
    console.log("수정 데이터", payload);

    showToast("플레이스 수정 완료");
    router.replace(`/solplace-logs/${id}`);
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