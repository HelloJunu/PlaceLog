/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window {
    kakao: any;
  }
}

let loadingPromise: Promise<void> | null = null;

// 카카오맵 SDK를 한 번만 불러옴
export function loadKakaoMaps(): Promise<void> {
  if (loadingPromise) return loadingPromise;

  const key = process.env.NEXT_PUBLIC_KAKAO_JS_KEY;

  loadingPromise = new Promise((resolve, reject) => {
    if (!key) {
      reject(new Error("NEXT_PUBLIC_KAKAO_JS_KEY가 없어요."));
      return;
    }

    const script = document.createElement("script");
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${key}&libraries=services&autoload=false`;
    script.async = true;
    script.onload = () => window.kakao.maps.load(() => resolve());
    script.onerror = () => {
      console.error("SDK 요청 주소:", script.src);
      reject(new Error("카카오맵 SDK 로드 실패"));
    };
    document.head.appendChild(script);
  });

  // 실패하면 다음에 다시 시도할 수 있게 초기화
  loadingPromise.catch(() => {
    loadingPromise = null;
  });

  return loadingPromise;
}