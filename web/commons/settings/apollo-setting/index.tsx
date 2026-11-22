"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import {
  ApolloClient,
  ApolloLink,
  HttpLink,
  InMemoryCache,
} from "@apollo/client";
import { SetContextLink } from "@apollo/client/link/context";
import { ErrorLink } from "@apollo/client/link/error";
import { ApolloProvider } from "@apollo/client/react";
import { from, mergeMap, throwError } from "rxjs";
import {
  GRAPHQL_ENDPOINT,
  restoreAccessToken,
} from "@/commons/libraries/getAccessToken";
import { useAuthStore } from "@/commons/stores/auth";

// 로그인, 회원가입은 토큰 재발급 대상이 아님
const SKIP_REFRESH_OPERATIONS = ["login", "signup"];

// 이미 재발급 후 다시 보낸 요청 (같은 요청을 두 번 재시도하지 않기 위해)
const retriedOperations = new WeakSet<object>();

interface GraphQLErrorLike {
  message: string;
  extensions?: Record<string, unknown>;
}

// GraphQL 에러 목록을 꺼냄 (Apollo 버전에 따라 이름이 달라서 둘 다 확인)
const getGraphQLErrors = (error: unknown): readonly GraphQLErrorLike[] => {
  const e = error as {
    errors?: readonly GraphQLErrorLike[];
    graphQLErrors?: readonly GraphQLErrorLike[];
  };

  return e?.errors ?? e?.graphQLErrors ?? [];
};

// accessToken이 만료된 에러인지 판단 (서버가 주는 에러 모양에 맞춰 조정하세요)
const isUnauthenticated = (error: unknown) => {
  if ((error as { statusCode?: number })?.statusCode === 401) return true;

  return getGraphQLErrors(error).some(
    ({ message, extensions }) =>
      extensions?.code === "UNAUTHENTICATED" ||
      /unauthorized|expired/i.test(message)
  );
};

const createClient = () => {
  const httpLink = new HttpLink({ uri: GRAPHQL_ENDPOINT });

  // 요청마다 글로벌스테이트의 accessToken을 헤더에 넣음
  const authLink = new SetContextLink((prevContext) => {
    const accessToken = useAuthStore.getState().accessToken;
    const headers = (prevContext as { headers?: Record<string, string> })
      .headers;

    return {
      headers: {
        ...headers,
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
    };
  });

  // accessToken 만료를 감지하면 재발급받고 같은 요청을 한 번 다시 보냄
  const errorLink = new ErrorLink(({ error, operation, forward }) => {
    if (SKIP_REFRESH_OPERATIONS.includes(operation.operationName ?? "")) return;
    if (!isUnauthenticated(error)) return; // 다른 에러는 그대로 전달
    if (retriedOperations.has(operation)) return; // 재시도는 한 번만

    return from(restoreAccessToken()).pipe(
      mergeMap((accessToken) => {
        if (!accessToken) return throwError(() => error); // 재발급 실패: 원래 에러 전달

        retriedOperations.add(operation);
        return forward(operation); // authLink가 새 토큰을 다시 읽어서 재요청
      })
    );
  });

  return new ApolloClient({
    link: ApolloLink.from([errorLink, authLink, httpLink]),
    cache: new InMemoryCache(),
  });
};

export default function ApolloSetting({ children }: { children: ReactNode }) {
  const [client] = useState(createClient);

  return <ApolloProvider client={client}>{children}</ApolloProvider>;
}