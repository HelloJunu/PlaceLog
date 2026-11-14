import { Suspense } from "react";
import MapPicker from "@/commons/components/map";

export default function Page() {
  return (
    <Suspense>
      <MapPicker confirmLabel="이 위치로 등록" />
    </Suspense>
  );
}