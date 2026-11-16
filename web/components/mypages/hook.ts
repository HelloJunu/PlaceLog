"use client";

import { useCallback, useEffect, useState } from "react";
import { useToastStore } from "@/commons/components/toast/store";
import { useDeviceSetting } from "@/commons/settings/device-setting/hook";

export type PermissionKey = "location" | "notification";

export const ITEMS: { key: PermissionKey; label: string }[] = [
  { key: "location", label: "위치권한" },
  { key: "notification", label: "알림권한" },
];

export default function useMypages() {
  const { fetchApp, subscribeAppEvent } = useDeviceSetting();
  const showToast = useToastStore((s) => s.show);

  const [permissions, setPermissions] = useState<
    Record<PermissionKey, boolean>
  >({ location: false, notification: false });

// 디바이스에 현재 권한 상태를 물어봄 (권한 창은 뜨지 않음)
const refresh = useCallback(async () => {
  try {
    const result = await fetchApp<{ location: boolean; notification: boolean }>(
      "fetchDevicePermissionsForStatusSet"
    );
    setPermissions({
      location: result.location,
      notification: result.notification,
    });
  } catch {
    // 앱이 아니면(PC 브라우저) 토글은 꺼진 채로 둠
  }
}, [fetchApp]);

// 화면이 열릴 때 확인
useEffect(() => {
  refresh();
}, [refresh]);

// 설정 화면에 다녀와서 앱이 다시 활성화되면 다시 확인 (앱이 보내주는 이벤트)
useEffect(
  () =>
    subscribeAppEvent((name) => {
      if (name === "appActive") refresh();
    }),
  [subscribeAppEvent, refresh]
);

// 이벤트를 못 받는 경우를 대비: 화면이 다시 보이거나 포커스를 받을 때도 확인
useEffect(() => {
  const onVisible = () => {
    if (document.visibilityState === "visible") refresh();
  };

  window.addEventListener("focus", refresh);
  document.addEventListener("visibilitychange", onVisible);

  return () => {
    window.removeEventListener("focus", refresh);
    document.removeEventListener("visibilitychange", onVisible);
  };
}, [refresh]);

  // 위치권한, 알림권한 어느 쪽을 눌러도 디바이스 설정화면으로 이동
  const handleRowClick = async () => {
    try {
      await fetchApp("openDeviceSettings");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "설정을 열 수 없어요.");
    }
  };

  return { permissions, handleRowClick };
}