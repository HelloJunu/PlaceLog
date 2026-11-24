"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import type { ChangeEvent } from "react";
import {
  buildMapUrl,
  readPlaceQuery,
  toQueryString,
  type PlaceQueryInput,
} from "@/commons/components/map/query";

export const MAX_CONTENT_LENGTH = 100;

export default function usePlaceForm() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // 이름/내용: 지도에 다녀온 경우 쿼리스트링 값으로 시작
  const [name, setName] = useState(() => readPlaceQuery(searchParams).name);
  const [content, setContent] = useState(() =>
    readPlaceQuery(searchParams).content.slice(0, MAX_CONTENT_LENGTH)
  );

  // 주소/좌표: URL이 단일 출처 (지도 화면에서만 바뀜)
  const { address, lat, lng, hasLocation } = readPlaceQuery(searchParams);
  const location = { address, lat, lng, hasLocation };

  const handleNameChange = (e: ChangeEvent<HTMLInputElement>) =>
    setName(e.target.value);

  const handleContentChange = (e: ChangeEvent<HTMLTextAreaElement>) =>
    setContent(e.target.value.slice(0, MAX_CONTENT_LENGTH));

  const onAddressClick = () => {
    // 좌표가 정해지지 않았으면 lat, lng를 빼서 지도가 현재 위치로 시작하게 함
    const values: PlaceQueryInput = {
      name,
      content,
      address,
      ...(hasLocation ? { lat, lng } : {}),
    };

    // 지도에서 뒤로 가기로 돌아와도 입력값이 복원되도록 현재 주소에도 저장 (샬로우 라우팅)
    window.history.replaceState(null, "", `${pathname}?${toQueryString(values)}`);

    router.push(buildMapUrl("/solplace-logs/new/map", pathname, values));
  };

  return {
    name,
    content,
    location,
    handleNameChange,
    handleContentChange,
    onAddressClick,
  };
}