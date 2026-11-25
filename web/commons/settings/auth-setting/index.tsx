"use client";

import type { ReactNode } from "react";
import styles from "./styles.module.css";
import useAuthSetting from "./hook";

export default function AuthSetting({ children }: { children: ReactNode }) {
  const { isAllowed } = useAuthSetting();

  if (!isAllowed) {
    return <div className={styles.loading}>불러오는 중...</div>;
  }

  return <>{children}</>;
}