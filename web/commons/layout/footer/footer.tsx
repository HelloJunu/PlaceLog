"use client";

import { useState } from "react";
import Image from "next/image";
import styles from "./styles.module.css";

const TABS = [
  {
    key: "place",
    label: "플레이스",
    icon: {
      active: "/images/icons/myLocation.png",
      inactive: "/images/icons/location.png",
    },
  },
  {
    key: "settings",
    label: "내 설정",
    icon: {
      active: "/images/icons/mypage.png",
      inactive: "/images/icons/person.png",
    },
  },
];

export function Footer() {
  const [activeTab, setActiveTab] = useState("place");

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