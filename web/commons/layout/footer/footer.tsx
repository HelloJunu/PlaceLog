"use client";

import { useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import styles from "./styles.module.css";
import { FOOTER_HIDDEN_PATHS, FOOTER_VISIBLE_PATHS } from "./constants";

const TABS = [
  {
    key: "place",
    label: "플레이스",
    icon: {
      active: "/icons/myLocation.png",
      inactive: "/icons/location.png",
    },
  },
  {
    key: "settings",
    label: "내 설정",
    icon: {
      active: "/icons/mypage.png",
      inactive: "/icons/person.png",
    },
  },
];

export function Footer() {
  const [activeTab, setActiveTab] = useState("place");
  const pathname = usePathname();

  if (FOOTER_HIDDEN_PATHS.includes(pathname)) return null;
  if (!FOOTER_VISIBLE_PATHS.includes(pathname)) return null;

  return (
    <>
      <div style={{ flex: 1 }} />
      <footer className={styles.footer}>
        {TABS.map((tab) => {
          const active = tab.key === activeTab;

          return (
            <button
              key={tab.key}
              type="button"
              className={`${styles.tab} ${active ? styles.active : ""}`}
              onClick={() => setActiveTab(tab.key)}
            >
              <Image
                src={active ? tab.icon.active : tab.icon.inactive}
                alt=""
                width={24}
                height={24}
              />
              <span className={styles.label}>{tab.label}</span>
            </button>
          );
        })}
      </footer>
    </>
  );
}