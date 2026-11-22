import * as SecureStore from "expo-secure-store";

const REFRESH_TOKEN_KEY = "refreshToken";

// accessToken: 메모리에만 보관 (앱이 종료되면 사라짐)
let accessToken: string | null = null;

// 앱의 react-native 페이지에서 사용
export const getAccessToken = () => accessToken;

export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

// refreshToken: 기기의 보안 저장소(SecureStore)에 보관
export const getRefreshToken = () =>
  SecureStore.getItemAsync(REFRESH_TOKEN_KEY);

export const setRefreshToken = (token: string) =>
  SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);

export const clearRefreshToken = () =>
  SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);