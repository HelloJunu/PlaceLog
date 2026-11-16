import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import { AppState, Linking, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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

// 앱이 웹에 먼저 알리는 이벤트 (응답이 아니라서 id가 없어요)
export interface AppEvent {
  type: "event";
  name: "appActive"; // 앱이 백그라운드에서 돌아왔을 때
}

// ───────── 기본 설정 ─────────
const NOTIFICATION_CHANNEL_ID = "default";
const DEFAULT_TITLE = "솔플레이스로그";
const DEFAULT_BODY = "신규 솔플레이스로그가 등록되었습니다.";
const DEFAULT_PINCH_ZOOM = false; // 핀치줌 기본값 (꺼짐)

// 앱이 열려 있을 때(포그라운드)도 알림을 보여줌
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

// 핀치줌 on/off: viewport 설정을 바꿈 (iOS는 이 방법만 가능). viewport-fit=cover는 유지
const createZoomScript = (enabled: boolean) => {
  const content = enabled
    ? "width=device-width, initial-scale=1, maximum-scale=5, user-scalable=yes, viewport-fit=cover"
    : "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover";

  return `
    (function () {
      var meta = document.querySelector('meta[name="viewport"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'viewport');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', ${JSON.stringify(content)});
    })();
    true;
  `;
};

// enabled를 주면 그 값, 없으면 현재 값의 반대
const resolveToggle = (value: unknown, current: boolean) =>
  typeof value === "boolean" ? value : !current;

// ───────── 디바이스 API (상태가 필요 없는 것) ─────────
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

// // 권한 상태 조회: 권한 창을 띄우지 않고 현재 허용 여부만 확인
// const fetchDevicePermissionsForStatusSet = async () => {
//   const [location, notification] = await Promise.all([
//     Location.getForegroundPermissionsAsync(),
//     Notifications.getPermissionsAsync(),
//   ]);

//   return {
//     location: location.status === "granted",
//     notification: notification.status === "granted",
//   };
// };

// 권한 상태 조회: 권한 창을 띄우지 않고 현재 허용 여부만 확인
const fetchDevicePermissionsForStatusSet = async () => {
  const [location, notification] = await Promise.all([
    Location.getForegroundPermissionsAsync(),
    Notifications.getPermissionsAsync(),
  ]);

  return {
    location: location.status === "granted",
    notification: notification.status === "granted",
    // 확인용: 기기가 알려준 원래 값 (원인을 찾은 뒤 지워도 돼요)
    details: {
      location: {
        status: location.status,
        granted: location.granted,
        canAskAgain: location.canAskAgain,
        android: location.android,
        ios: location.ios,
      },
      notification: {
        status: notification.status,
        granted: notification.granted,
        canAskAgain: notification.canAskAgain,
      },
    },
  };
};

// 스케줄알림 생성 (expo-notifications)
// variables: { logId: string | number, title?: string, body?: string, seconds?: number }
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

type ApiHandler = (variables: Variables) => unknown | Promise<unknown>;

const STATIC_APIS = {
  fetchDeviceSystemForAppSet,
  fetchDeviceSystemForPlatformSet,
  fetchDeviceLocationForLatLngSet,
  fetchDevicePermissionsForStatusSet,
  createScheduleNotification,
} satisfies Record<string, ApiHandler>;

export const useApis = (webviewRef: RefObject<WebView | null>) => {
  const insets = useSafeAreaInsets();

  // 화면 상태: index.tsx가 읽어서 화면에 반영
  const [isNotchTransparent, setIsNotchTransparent] = useState(false);
  const [isPinchZoomEnabled, setIsPinchZoomEnabled] = useState(DEFAULT_PINCH_ZOOM);

  // API 안에서 "현재 값"을 정확히 읽기 위한 ref
  const notchRef = useRef(false);
  const pinchRef = useRef(DEFAULT_PINCH_ZOOM);
  const topInsetRef = useRef(insets.top);

  useEffect(() => {
    topInsetRef.current = insets.top;
  }, [insets.top]);

  // 웹으로 응답 보내기
  const onResponse = useCallback(
    (result: AppResponse) => {
      webviewRef.current?.postMessage(JSON.stringify(result));
    },
    [webviewRef]
  );

  // 설정 화면에 다녀오는 등 앱이 다시 활성화되면 웹에 알림
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") return;

      const event: AppEvent = { type: "event", name: "appActive" };
      webviewRef.current?.postMessage(JSON.stringify(event));
    });

    return () => subscription.remove();
  }, [webviewRef]);

  // object-literal-lookup: 상태가 필요한 API는 여기서 함께 정의
  const apis = useMemo(
    () =>
      ({
        ...STATIC_APIS,

        // 디바이스 설정화면으로 이동
        // (Expo Go에서는 Expo Go의 설정, 개발/스토어 빌드에서는 이 앱의 설정이 열려요)
        openDeviceSettings: async () => {
          await Linking.openSettings();
          return null;
        },

        // 노치(상태바) 영역 투명 토글: 웹이 노치 뒤까지 그려지도록 위쪽 안전 영역을 없앰
        toggleNotchTransparent: (variables: Variables) => {
          const enabled = resolveToggle(variables.enabled, notchRef.current);
          notchRef.current = enabled;
          setIsNotchTransparent(enabled);

          // 웹이 노치를 피할 수 있도록 노치 높이를 같이 돌려줌
          return { enabled, topInset: topInsetRef.current };
        },

        // 핀치줌 토글
        togglePinchZoom: (variables: Variables) => {
          const enabled = resolveToggle(variables.enabled, pinchRef.current);
          pinchRef.current = enabled;
          setIsPinchZoomEnabled(enabled);
          webviewRef.current?.injectJavaScript(createZoomScript(enabled));

          return { enabled };
        },
      }) satisfies Record<string, ApiHandler>,
    [webviewRef]
  );

  // 모든 API에 응답 처리를 forEach로 한 번에 연결
  const responders = useMemo(() => {
    const result: Record<string, (request: AppRequest) => Promise<void>> = {};

    (Object.entries(apis) as [string, ApiHandler][]).forEach(([query, api]) => {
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
    });

    return result;
  }, [apis, onResponse]);

  // 웹의 요청 처리
  const onRequest = useCallback(
    async (request: AppRequest) => {
      // 객체에 원래 있는 이름(toString 등)은 걸러내고, 우리가 등록한 이름만 통과
      if (!Object.prototype.hasOwnProperty.call(responders, request.query)) {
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

  // WebView에 그대로 펼쳐서 쓰는 속성 (핀치줌)
  const webViewProps = useMemo(
    () => ({
      setBuiltInZoomControls: isPinchZoomEnabled, // Android 핀치줌
      setDisplayZoomControls: false, // 화면의 +/- 버튼은 숨김
      injectedJavaScript: createZoomScript(isPinchZoomEnabled), // 페이지를 새로 열 때마다 적용
    }),
    [isPinchZoomEnabled]
  );

  return { onResponse, onRequest, isNotchTransparent, webViewProps };
};