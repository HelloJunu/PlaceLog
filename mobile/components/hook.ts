import { useCallback, useEffect, useRef, useState } from "react";
import NetInfo from "@react-native-community/netinfo";
import type { WebView, WebViewMessageEvent } from "react-native-webview";
import { useApis } from "@/apis";

export default function useHome() {
  const [isConnected, setIsConnected] = useState(true);
  const webviewRef = useRef<WebView>(null);
  const { onRequest } = useApis(webviewRef);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected ?? false);
    });
    return unsubscribe;
  }, []);

  // 웹에서 온 메시지를 처리
  const handleMessage = useCallback(
    (event: WebViewMessageEvent) => {
      if (!event.nativeEvent.data) return;

      try {
        const request = JSON.parse(event.nativeEvent.data);
        if (!request?.id || !request?.query) return; // 우리 형식이 아니면 무시

        console.log("[WEB → APP]", request);
        onRequest(request);
      } catch {
        // JSON이 아닌 메시지는 무시
      }
    },
    [onRequest]
  );

  return { isConnected, webviewRef, handleMessage };
}