"use client";

import type { ReactNode } from "react";
import styles from "./styles.module.css";
import { usePageTransition } from "./hook";

export default function RoutingSetting({ children }: { children: ReactNode }) {
  const { pathname, direction } = usePageTransition();

  return (
    <div className={styles.viewport}>
      <div key={pathname} className={`${styles.page} ${styles[direction]}`}>
        {children}
      </div>
    </div>
  );
}