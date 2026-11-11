import { useCallback } from "react";
import type { RefObject } from "react";
import { Platform } from "react-native";
import type { WebView } from "react-native-webview";
import * as Application from "expo-application";
import * as Device from "expo-device";
import * as Location from "expo-location";

export interface AppRequest {
  id: string;
  query: string;
}

export interface AppResponse {
  id: string;
  query: string;
  ok: boolean;
  data?: unknown;
  error?: string;
}

// 웹의 query 이름 → 앱이 돌려줄 값
const HANDLERS: Record<string, () => unknown | Promise<unknown>> = {
  // 앱 버전
  fetchDeviceSystemForAppSet: () => ({
    appVersion: Application.nativeApplicationVersion, // 예: "1.0.0"
    buildVersion: Application.nativeBuildVersion, // 예: "12"
  }),

  // 기기 정보
  fetchDeviceSystemForPlatformSet: () => ({
    modelName: Device.modelName,
    brand: Device.brand,
    osName: Device.osName,
    osVersion: Device.osVersion,
    platform: Platform.OS,
  }),

  // 현재 위치
  fetchDeviceLocationForLatLngSet: async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      throw new Error("위치 권한이 거부되었어요.");
    }

    const { coords } = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return { lat: coords.latitude, lng: coords.longitude };
  },
};

export const useApis = (webviewRef: RefObject<WebView | null>) => {
  // 웹으로 응답 보내기
  const onResponse = useCallback(
    (result: AppResponse) => {
      webviewRef.current?.postMessage(JSON.stringify(result));
    },
    [webviewRef]
  );

  // 웹의 요청 처리
  const onRequest = useCallback(
    async (request: AppRequest) => {
      const handler = HANDLERS[request.query];

      if (!handler) {
        onResponse({
          id: request.id,
          query: request.query,
          ok: false,
          error: `지원하지 않는 요청이에요: ${request.query}`,
        });
        return;
      }

      try {
        const data = await handler();
        onResponse({ id: request.id, query: request.query, ok: true, data });
      } catch (error) {
        onResponse({
          id: request.id,
          query: request.query,
          ok: false,
          error: error instanceof Error ? error.message : String(error),
        });
      }
    },
    [onResponse]
  );

  return { onResponse, onRequest };
};