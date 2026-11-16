declare global {
  interface Window {
    ReactNativeWebView?: { postMessage: (message: string) => void };
  }
}

// 앱이 보내는 메시지: 요청에 대한 응답(id 있음) 또는 앱이 먼저 알리는 이벤트(type: "event")
interface AppMessage {
  id?: string;
  query?: string;
  ok?: boolean;
  data?: unknown;
  error?: string;
  type?: string;
  name?: string;
}

interface PendingRequest {
  resolve: (value: unknown) => void;
  reject: (reason: Error) => void;
  timer: ReturnType<typeof setTimeout>;
}

const DEFAULT_TIMEOUT = 30000; // 권한 허용 창이 뜨는 시간을 고려

// 응답을 기다리는 요청들 (id → 요청). 모듈에 하나만 둠
const pending = new Map<string, PendingRequest>();

// 앱이 먼저 보내는 이벤트를 받는 곳
const eventListeners = new Set<(name: string) => void>();

// http(비보안 컨텍스트)에서도 동작하는 id 생성
const createId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

// 앱에 요청을 보내고 응답을 Promise로 돌려줌 (await, .then() 모두 가능)
export function fetchApp<T = unknown>(
  query: string,
  variables: Record<string, unknown> = {},
  timeout = DEFAULT_TIMEOUT
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const bridge = window.ReactNativeWebView;

    // PC 브라우저처럼 앱(WebView)이 아닌 곳
    if (!bridge) {
      reject(new Error("앱(WebView)에서만 사용할 수 있어요."));
      return;
    }

    const id = createId();
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error("앱 응답 시간이 초과되었어요."));
    }, timeout);

    pending.set(id, {
      resolve: resolve as (value: unknown) => void,
      reject,
      timer,
    });

    bridge.postMessage(JSON.stringify({ id, query, variables }));
  });
}

// 앱이 먼저 보내는 이벤트 구독 (예: "appActive" = 앱이 다시 활성화됨). 해제 함수를 돌려줌
export function subscribeAppEvent(listener: (name: string) => void) {
  eventListeners.add(listener);
  return () => {
    eventListeners.delete(listener);
  };
}

// 앱이 보낸 메시지를 처리 (DeviceSetting의 리스너가 호출)
export function handleAppMessage(raw: unknown) {
  let message: AppMessage;

  try {
    message = typeof raw === "string" ? JSON.parse(raw) : (raw as AppMessage);
  } catch {
    return; // JSON이 아닌 메시지는 무시
  }

  if (!message || typeof message !== "object") return;

  // 앱이 먼저 알려 주는 이벤트
  if (message.type === "event" && typeof message.name === "string") {
    const name = message.name;
    eventListeners.forEach((listener) => listener(name));
    return;
  }

  if (typeof message.id !== "string") return; // 우리 형식이 아니면 무시

  const request = pending.get(message.id);
  // 내 요청이 아니거나 이미 처리된 응답이면 무시 (iOS/Android 중복 수신 대비)
  if (!request) return;

  clearTimeout(request.timer);
  pending.delete(message.id);

  if (message.ok) {
    request.resolve(message.data);
  } else {
    request.reject(new Error(message.error ?? "앱 요청에 실패했어요."));
  }
}

export const useDeviceSetting = () => {
  return { fetchApp, handleAppMessage, subscribeAppEvent };
};

export default useDeviceSetting;