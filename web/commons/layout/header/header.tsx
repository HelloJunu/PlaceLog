"use client";

import Image from "next/image";
import logo from "../../images/logo.png";
import leftArrow from "../../icons/left_arrow.png";
import styles from "./styles.module.css";
import { usePathname } from "next/navigation";
import { HEADER_OPTIONS } from "./constants";



export default function HeaderGlobal() {
    const pathname = usePathname();

    const options = HEADER_OPTIONS.GLOBAL[pathname]

    return (
        <header className={styles.headerGlobal}>
            {options?.hasLogo && (
                <div className={styles.logo}>
                    <Image src={logo} alt="Logo" sizes="52px" fill />
                </div>
            )}
            {options?.hasBack && (
                <div className={styles.icon}>
                    <Image src={leftArrow} alt="Left Arrow" sizes="24px" fill />
                </div>
            )}
            {options?.title && <div className={styles.title}>{options?.title}</div>}
        </header>
    );
}