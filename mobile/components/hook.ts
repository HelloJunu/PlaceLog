import { useCallback, useEffect, useRef, useState } from "react";
import NetInfo from "@react-native-community/netinfo";
import * as Notifications from "expo-notifications";
import type { Edge } from "react-native-safe-area-context";
import type { WebView, WebViewMessageEvent } from "react-native-webview";
import { useApis } from "@/apis";
import { uri } from "@/secret";

// 웹 주소에서 http://호스트:포트 부분만 추출 (React Native에서는 URL.origin이 불완전해서 정규식 사용)
const ORIGIN = uri.match(/^https?:\/\/[^/]+/)?.[0] ?? "";

// 앱을 처음 열 때 보여줄 화면 (스플래시)
const START_URL = `${ORIGIN}/onboarding/splash`;

// 알림에 담긴 logId → 상세페이지 주소
const toDetailUrl = (response: Notifications.NotificationResponse | null) => {
  const logId = response?.notification.request.content.data?.logId;
  if (typeof logId !== "string" && typeof logId !== "number") return null;

  return `${ORIGIN}/solplace-logs/${encodeURIComponent(String(logId))}`;
};

// 화면 모드: 노치 영역을 어떻게 다룰지 한 곳에서 정함
const SCREEN_MODES = {
  normal: {
    edges: ["top"] as Edge[], // 위쪽 안전 영역을 비워 둠 (iOS, Android 동일)
    statusBarStyle: "dark" as const,
    backgroundColor: "#fff",
  },
  fullscreen: {
    edges: [] as Edge[], // 안전 영역을 없애서 웹이 노치 뒤까지 그려짐
    statusBarStyle: "light" as const,
    backgroundColor: "#000",
  },
};

export default function useHome() {
  const [isConnected, setIsConnected] = useState(true);
  const webviewRef = useRef<WebView>(null);
  const { onRequest, isNotchTransparent } = useApis(webviewRef);

  // 앱이 꺼진 상태에서 알림을 눌러 실행된 경우 (처음 한 번만 확인)
  const [launchResponse] = useState(() =>
    Notifications.getLastNotificationResponse()
  );
  const handledRef = useRef<string | null>(
    launchResponse?.notification.request.identifier ?? null
  );

  // WebView가 열 주소. nonce가 바뀌면 WebView를 새로 열어서 항상 이동시킴
  const [target, setTarget] = useState({
    url: toDetailUrl(launchResponse) ?? START_URL,
    nonce: 0,
  });

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected ?? false);
    });
    return unsubscribe;
  }, []);

  // 앱이 켜져 있거나 백그라운드일 때 알림을 누른 경우
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const id = response.notification.request.identifier;
        if (handledRef.current === id) return; // 같은 알림을 두 번 처리하지 않음
        handledRef.current = id;

        const url = toDetailUrl(response);
        if (url) setTarget((prev) => ({ url, nonce: prev.nonce + 1 }));
      }
    );

    return () => subscription.remove();
  }, []);

  // 웹에서 온 메시지를 처리
  const handleMessage = useCallback(
    (event: WebViewMessageEvent) => {
      if (!event.nativeEvent.data) return;

      try {
        const request = JSON.parse(event.nativeEvent.data);
        if (!request?.id || !request?.query) return; // 우리 형식이 아니면 무시

        onRequest(request);
      } catch {
        // JSON이 아닌 메시지는 무시
      }
    },
    [onRequest]
  );

  return {
    isConnected,
    webviewRef,
    handleMessage,
    webUrl: target.url,
    webKey: target.nonce,
    screen: isNotchTransparent ? SCREEN_MODES.fullscreen : SCREEN_MODES.normal,
  };
}