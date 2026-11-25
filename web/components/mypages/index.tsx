"use client";

import Toggle from "@/commons/components/toggle";
import styles from "./styles.module.css";
import useMypages, { ITEMS } from "./hook";

export default function Mypages() {
  const { permissions, handleRowClick, isLoggingOut, handleLogout } =
    useMypages();

  return (
    <div className={styles.container}>
      <ul className={styles.list}>
        {ITEMS.map((item) => (
          <li key={item.key} className={styles.row} onClick={handleRowClick}>
            <span className={styles.label}>{item.label}</span>
            <Toggle checked={permissions[item.key]} label={item.label} />
          </li>
        ))}
      </ul>

      <button
        type="button"
        className={styles.logout}
        onClick={handleLogout}
        disabled={isLoggingOut}
      >
        로그아웃
      </button>
    </div>
  );
}