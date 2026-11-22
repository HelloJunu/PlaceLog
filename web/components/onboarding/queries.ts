import { gql } from "@apollo/client";

// ───────── 로그인 ─────────
export const LOGIN = gql`
  mutation login($loginInput: LoginInput!) {
    login(loginInput: $loginInput) {
      accessToken
      refreshToken
    }
  }
`;

export interface LoginVariables {
  loginInput: { email: string; password: string };
}

export interface LoginData {
  login: { accessToken: string | null; refreshToken: string | null };
}

// ───────── 회원가입 ─────────
export const SIGNUP = gql`
  mutation signup($signupInput: SignupInput!) {
    signup(signupInput: $signupInput) {
      id
      email
      name
    }
  }
`;

export interface SignupVariables {
  signupInput: { email: string; name: string; password: string };
}

export interface SignupData {
  signup: { id: string; email: string; name: string };
}