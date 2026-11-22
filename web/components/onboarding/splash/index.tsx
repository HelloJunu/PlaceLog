"use client";

import Image from "next/image";
import styles from "./styles.module.css";
import useSplash from "./hook";

export default function Splash() {
  useSplash();

  return (
    <div className={styles.container}>
      <Image
        src="/images/splash.png"
        alt="TRIP TRIP"
        fill
        priority
        sizes="100vw"
        className={styles.image}
      />
    </div>
  );
}