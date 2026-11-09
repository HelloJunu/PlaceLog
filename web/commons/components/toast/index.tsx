"use client";

import styles from "./styles.module.css";
import { useToastStore } from "./store";

export default function Toast() {
  const message = useToastStore((s) => s.message);

  if (!message) return null;

  return (
    <div className={styles.toast} role="status">
      {message}
    </div>
  );
}