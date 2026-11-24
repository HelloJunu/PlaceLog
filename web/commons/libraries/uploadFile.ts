import { useAuthStore } from "@/commons/stores/auth";
import { GRAPHQL_ENDPOINT, restoreAccessToken } from "./getAccessToken";

const UPLOAD_FILE_MUTATION = `
  mutation uploadFile($file: Upload!) {
    uploadFile(file: $file) {
      url
    }
  }
`;

interface UploadResponse {
  data?: { uploadFile?: { url?: string } | null } | null;
  errors?: { message: string; extensions?: Record<string, unknown> }[];
}

// 토큰 만료로 실패한 경우를 구분하기 위한 에러
class UploadError extends Error {
  isAuthError: boolean;

  constructor(message: string, isAuthError: boolean) {
    super(message);
    this.isAuthError = isAuthError;
  }
}

// GraphQL multipart request spec: operations, map, 파일 순서로 FormData를 만들어 보냄
async function post(file: File, accessToken: string | null): Promise<string> {
  const form = new FormData();
  form.append(
    "operations",
    JSON.stringify({ query: UPLOAD_FILE_MUTATION, variables: { file: null } })
  );
  form.append("map", JSON.stringify({ "0": ["variables.file"] }));
  form.append("0", file, file.name);

  const response = await fetch(GRAPHQL_ENDPOINT, {
    method: "POST",
    headers: {
      // multipart는 서버의 CSRF 방어에 걸릴 수 있어서 이 헤더를 같이 보냄
      "Apollo-Require-Preflight": "true",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      // Content-Type은 브라우저가 경계값(boundary)과 함께 정하도록 비워 둠
    },
    body: form,
  });

  let json: UploadResponse | null = null;
  try {
    json = await response.json();
  } catch {
    // JSON이 아닌 응답
  }

  const url = json?.data?.uploadFile?.url;
  if (response.ok && url) return url;

  const errors = json?.errors ?? [];
  const isAuthError =
    response.status === 401 ||
    errors.some(
      ({ message, extensions }) =>
        extensions?.code === "UNAUTHENTICATED" ||
        /unauthorized|expired/i.test(message)
    );

  throw new UploadError(
    errors[0]?.message ?? `사진 업로드에 실패했어요. (${response.status})`,
    isAuthError
  );
}

// 사진 한 장을 올리고 서버가 돌려주는 url을 받음
// 토큰이 만료됐으면 재발급받아 한 번 다시 시도 (만료 판단 기준은 apollo-setting과 같아요)
export async function uploadFile(file: File): Promise<string> {
  try {
    return await post(file, useAuthStore.getState().accessToken);
  } catch (error) {
    if (!(error instanceof UploadError) || !error.isAuthError) throw error;

    const accessToken = await restoreAccessToken();
    if (!accessToken) throw error;

    return post(file, accessToken);
  }
}