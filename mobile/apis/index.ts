import { useCallback, useMemo } from "react";
import type { RefObject } from "react";
import { Platform } from "react-native";
import type { WebView } from "react-native-webview";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";

// ───────── 웹 ↔ 앱 메시지 형식 ─────────
type Variables = Record<string, unknown>;

export interface AppRequest {
  id: string;
  query: string;
  variables?: Variables;
}

export interface AppResponse {
  id: string;
  query: string;
  ok: boolean;
  data?: unknown;
  error?: string;
}

// ───────── 알림 기본 설정 ─────────
const NOTIFICATION_CHANNEL_ID = "default";
const DEFAULT_TITLE = "솔플레이스로그";
const DEFAULT_BODY = "신규 솔플레이스로그가 등록되었습니다.";

// 앱이 열려 있을 때(포그라운드)도 알림을 보여줌
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

// ───────── 디바이스 API (값만 돌려줌. 응답은 useApis가 처리) ─────────
// 앱 시스템정보 (expo-constants)
const fetchDeviceSystemForAppSet = () => ({
  appName: Constants.expoConfig?.name ?? null,
  appVersion: Constants.expoConfig?.version ?? null,
  executionEnvironment: Constants.executionEnvironment,
});

// 기기 시스템정보 (expo-device)
const fetchDeviceSystemForPlatformSet = () => ({
  platform: Platform.OS,
  modelName: Device.modelName,
  brand: Device.brand,
  manufacturer: Device.manufacturer,
  osName: Device.osName,
  osVersion: Device.osVersion,
  isDevice: Device.isDevice,
});

// 위치정보 (expo-location)
const fetchDeviceLocationForLatLngSet = async () => {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== "granted") {
    throw new Error("위치 권한이 거부되었어요.");
  }

  if (!(await Location.hasServicesEnabledAsync())) {
    throw new Error("기기의 위치 서비스가 꺼져 있어요.");
  }

  const { coords } = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });

  return { lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy };
};

// 스케줄알림 생성 (expo-notifications)
// variables: { logId: string | number, title?: string, body?: string, seconds?: number }
// seconds가 없으면 즉시, 있으면 그만큼 뒤에 알림이 떠요
const createScheduleNotification = async (variables: Variables) => {
  const { logId, title, body, seconds } = variables;

  if (typeof logId !== "string" && typeof logId !== "number") {
    throw new Error("logId가 필요해요.");
  }

  // Android 알림 채널: 만들 수 없는 환경(Expo Go 등)에서도 알림은 계속 시도
  let channelId: string | undefined;

  if (Platform.OS === "android") {
    try {
      await Notifications.setNotificationChannelAsync(NOTIFICATION_CHANNEL_ID, {
        name: "솔플레이스로그",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#FF231F7C",
      });
      channelId = NOTIFICATION_CHANNEL_ID;
    } catch (error) {
      console.warn("[알림] 채널 생성 실패, 기본 채널로 진행:", error);
    }
  }

  const current = await Notifications.getPermissionsAsync();
  const permission =
    current.status === "granted"
      ? current
      : await Notifications.requestPermissionsAsync();

  if (permission.status !== "granted") {
    throw new Error("알림 권한이 거부되었어요.");
  }

  const delay = typeof seconds === "number" && seconds > 0 ? seconds : 0;

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: typeof title === "string" ? title : DEFAULT_TITLE,
      body: typeof body === "string" ? body : DEFAULT_BODY,
      data: { logId: String(logId) }, // 알림 클릭 시 상세페이지 이동에 사용
    },
    trigger:
      delay > 0
        ? {
            type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
            seconds: delay,
            channelId,
          }
        : channelId
          ? { channelId }
          : null,
  });

  return { notificationId };
};

// ───────── object-literal-lookup ─────────
type ApiHandler = (variables: Variables) => unknown | Promise<unknown>;

const APIS = {
  fetchDeviceSystemForAppSet,
  fetchDeviceSystemForPlatformSet,
  fetchDeviceLocationForLatLngSet,
  createScheduleNotification,
} satisfies Record<string, ApiHandler>;

export type AppQuery = keyof typeof APIS;

// 객체에 원래 있는 이름(toString 등)은 걸러내고, 우리가 등록한 이름만 통과
const isAppQuery = (query: string): query is AppQuery =>
  Object.prototype.hasOwnProperty.call(APIS, query);

export const useApis = (webviewRef: RefObject<WebView | null>) => {
  // 웹으로 응답 보내기
  const onResponse = useCallback(
    (result: AppResponse) => {
      webviewRef.current?.postMessage(JSON.stringify(result));
    },
    [webviewRef]
  );

  // 모든 API에 응답 처리를 forEach로 한 번에 연결
  const responders = useMemo(() => {
    const result = {} as Record<AppQuery, (request: AppRequest) => Promise<void>>;

    (Object.entries(APIS) as [AppQuery, ApiHandler][]).forEach(
      ([query, api]) => {
        result[query] = async ({ id, variables }) => {
          try {
            const data = await api(variables ?? {});
            onResponse({ id, query, ok: true, data });
          } catch (error) {
            onResponse({
              id,
              query,
              ok: false,
              error: error instanceof Error ? error.message : String(error),
            });
          }
        };
      }
    );

    return result;
  }, [onResponse]);

  // 웹의 요청 처리
  const onRequest = useCallback(
    async (request: AppRequest) => {
      if (!isAppQuery(request.query)) {
        onResponse({
          id: request.id,
          query: request.query,
          ok: false,
          error: `지원하지 않는 요청이에요: ${request.query}`,
        });
        return;
      }

      await responders[request.query](request);
    },
    [onResponse, responders]
  );

  return { onResponse, onRequest };
};