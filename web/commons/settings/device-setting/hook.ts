declare global {
  interface Window {
    ReactNativeWebView?: { postMessage: (message: string) => void };
  }
}

interface AppResponse {
  id: string;
  query?: string;
  ok: boolean;
  data?: unknown;
  error?: string;
}

interface PendingRequest {
  resolve: (value: unknown) => void;
  reject: (reason: Error) => void;
  timer: ReturnType<typeof setTimeout>;
}

const DEFAULT_TIMEOUT = 30000; // 위치 권한 허용 창이 뜨는 시간을 고려

// 응답을 기다리는 요청들 (id → 요청). 모듈에 하나만 둠
const pending = new Map<string, PendingRequest>();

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

// 앱이 보낸 응답을 요청과 연결 (DeviceSetting의 리스너가 호출)
export function handleAppMessage(raw: unknown) {
  let message: AppResponse;

  try {
    message = typeof raw === "string" ? JSON.parse(raw) : (raw as AppResponse);
  } catch {
    return; // JSON이 아닌 메시지는 무시
  }

  if (!message || typeof message !== "object" || typeof message.id !== "string") {
    return; // 우리 형식이 아니면 무시
  }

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
  return { fetchApp, handleAppMessage };
};

export default useDeviceSetting;