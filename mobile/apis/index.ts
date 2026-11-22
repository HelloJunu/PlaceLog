import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import {
  AppState,
  BackHandler,
  Linking,
  Platform,
  ToastAndroid,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { WebView } from "react-native-webview";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";
import {
  clearRefreshToken,
  getRefreshToken,
  setAccessToken,
  setRefreshToken,
} from "./token";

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

// 앱이 웹에 먼저 알리는 이벤트 (응답이 아니라서 id가 없음)
export interface AppEvent {
  type: "event";
  name: "appActive" | "backPressed"; // 앱이 돌아왔을 때 / 안드로이드 백버튼이 눌렸을 때
}

// ───────── 기본 설정 ─────────
const NOTIFICATION_CHANNEL_ID = "default";
const DEFAULT_TITLE = "솔플레이스로그";
const DEFAULT_BODY = "신규 솔플레이스로그가 등록되었습니다.";
const EXIT_CONFIRM_INTERVAL = 2000; // 이 시간 안에 한 번 더 요청하면 종료 (ms)
const EXIT_MESSAGE = "한 번 더 누르면 종료됩니다";

// 앱이 열려 있을 때(포그라운드)도 알림을 보여줌
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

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

// 권한 상태 조회: 권한 창을 띄우지 않고 현재 허용 여부만 확인
const fetchDevicePermissionsForStatusSet = async () => {
  const [location, notification] = await Promise.all([
    Location.getForegroundPermissionsAsync(),
    Notifications.getPermissionsAsync(),
  ]);

  return {
    location: location.status === "granted",
    notification: notification.status === "granted",
  };
};

// ───────── 토큰 API ─────────
// accessToken은 메모리(앱이 종료되면 사라짐), refreshToken은 SecureStore(보안 저장소)에 보관
const saveAccessToken = (variables: Variables) => {
  const { accessToken } = variables;

  if (typeof accessToken !== "string" || accessToken === "") {
    throw new Error("accessToken이 필요해요.");
  }

  setAccessToken(accessToken);
  return null;
};

const saveRefreshToken = async (variables: Variables) => {
  const { refreshToken } = variables;

  if (typeof refreshToken !== "string" || refreshToken === "") {
    throw new Error("refreshToken이 필요해요.");
  }

  await setRefreshToken(refreshToken);
  return null;
};

// 웹이 accessToken을 재발급받을 때 사용
const fetchRefreshToken = async () => ({
  refreshToken: await getRefreshToken(),
});

// 로그아웃: 두 토큰 모두 삭제
const clearTokens = async () => {
  setAccessToken(null);
  await clearRefreshToken();
  return null;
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
  saveAccessToken,
  saveRefreshToken,
  fetchRefreshToken,
  clearTokens,
  createScheduleNotification,
} satisfies Record<string, ApiHandler>;

export const useApis = (webviewRef: RefObject<WebView | null>) => {
  const insets = useSafeAreaInsets();

  // 노치(상태바) 영역 투명 여부: index.tsx가 읽어서 SafeAreaView의 edges에 반영
  const [isNotchTransparent, setIsNotchTransparent] = useState(false);

  // API 안에서 "현재 값"을 정확히 읽기 위한 ref
  const notchRef = useRef(false);
  const topInsetRef = useRef(insets.top);
  const lastExitRequestRef = useRef(0); // 마지막 종료 요청 시각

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

    return () => subscription.remove(); // 클린업
  }, [webviewRef]);

  // 안드로이드 백버튼: 앱이 바로 종료되지 않게 막고, 웹에 눌렸음을 알림
  useEffect(() => {
    if (Platform.OS !== "android") return;

    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      const webview = webviewRef.current;
      if (!webview) return false; // 웹이 없으면(오프라인 화면 등) 기본 동작(앱 종료)

      const event: AppEvent = { type: "event", name: "backPressed" };
      webview.postMessage(JSON.stringify(event));
      return true; // 기본 동작(앱 종료)을 막음
    });

    return () => subscription.remove(); // 클린업: 리스너 해제
  }, [webviewRef]);

  // object-literal-lookup: 상태가 필요한 API는 여기서 함께 정의
  const apis = useMemo(
    () =>
      ({
        ...STATIC_APIS,

        // 디바이스 설정화면으로 이동
        openDeviceSettings: async () => {
          await Linking.openSettings();
          return null;
        },

        // 노치(상태바) 영역 투명 토글
        toggleNotchTransparent: (variables: Variables) => {
          const enabled = resolveToggle(variables.enabled, notchRef.current);
          notchRef.current = enabled;
          setIsNotchTransparent(enabled);

          // 웹이 노치를 피할 수 있도록 노치 높이를 같이 돌려줌
          return { enabled, topInset: topInsetRef.current };
        },

        // 종료 요청: 처음엔 안내 토스트, 2초 안에 한 번 더 요청하면 앱 종료 (안드로이드)
        requestAppExit: () => {
          if (Platform.OS !== "android") {
            return { exited: false, supported: false };
          }

          const now = Date.now();

          if (now - lastExitRequestRef.current <= EXIT_CONFIRM_INTERVAL) {
            BackHandler.exitApp();
            return { exited: true, supported: true };
          }

          lastExitRequestRef.current = now;
          ToastAndroid.show(EXIT_MESSAGE, ToastAndroid.SHORT);
          return { exited: false, supported: true };
        },
      }) satisfies Record<string, ApiHandler>,
    []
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

  return { onResponse, onRequest, isNotchTransparent };
};