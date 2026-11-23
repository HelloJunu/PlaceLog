export const IMAGE_BASE_URL = "https://storage.googleapis.com/";

export const toImageUrl = (path?: string | null) => {
  if (!path) return "";

  // 이미 완전한 주소(또는 미리보기 주소)면 그대로 사용
  if (/^(https?:|data:|blob:)/.test(path)) return path;

  // 한글, 공백, 괄호가 들어간 파일 이름도 열리도록 폴더 단위로 인코딩
  const encoded = path
    .replace(/^\//, "")
    .split("/")
    .map(encodeURIComponent)
    .join("/");

  return `${IMAGE_BASE_URL}${encoded}`;
};