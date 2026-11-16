"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./styles.module.css";
import { FOOTER_VISIBLE_PATHS } from "./constants";

const TABS = [
  {
    href: "/solplace-logs",
    label: "플레이스",
    icon: {
      active: "/icons/myLocation.png",
      inactive: "/icons/location.png",
    },
  },
  {
    href: "/mypages",
    label: "내 설정",
    icon: {
      active: "/icons/mypage.png",
      inactive: "/icons/person.png",
    },
  },
];

export function Footer() {
  const pathname = usePathname();

  // 보여줄 경로가 아니면 푸터를 그리지 않음
  if (!FOOTER_VISIBLE_PATHS.includes(pathname)) return null;

  return (
    <footer className={styles.footer}>
      {TABS.map((tab) => {
        const active = pathname === tab.href;

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`${styles.tab} ${active ? styles.active : ""}`}
          >
            <Image
              src={active ? tab.icon.active : tab.icon.inactive}
              alt=""
              width={24}
              height={24}
            />
            <span className={styles.label}>{tab.label}</span>
          </Link>
        );
      })}
    </footer>
  );
}