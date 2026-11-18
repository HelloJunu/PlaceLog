const BASE = "width=device-width, initial-scale=1, viewport-fit=cover";

// 기본: 핀치줌 불가
export const VIEWPORT_LOCKED = `${BASE}, maximum-scale=1, user-scalable=no`;

// 사진 원본 보기: 핀치줌 가능
export const VIEWPORT_ZOOMABLE = `${BASE}, maximum-scale=5, user-scalable=yes`;

// 페이지의 viewport 설정을 바꿈
export const setViewport = (content: string) => {
  document
    .querySelector('meta[name="viewport"]')
    ?.setAttribute("content", content);
};