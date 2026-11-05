"use client";

import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { getMockSolplaceLog } from "./mock";

export default function useSolplaceLogsDetail() {
  const params = useParams<{ solplaceLogId: string }>();
  const log = useMemo(
    () => getMockSolplaceLog(params.solplaceLogId),
    [params.solplaceLogId]
  );

  // 지도 아코디언 (기본: 접힘)
  const [isMapOpen, setIsMapOpen] = useState(false);
  const toggleMap = () => setIsMapOpen((prev) => !prev);

  return { log, isMapOpen, toggleMap };
}