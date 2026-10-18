"use client";

import Image from "next/image";
import logo from "../../images/logo.png";
import leftArrow from "../../icons/left_arrow.png";
import styles from "./styles.module.css";
import { useParams, usePathname } from "next/navigation";
import { HEADER_OPTIONS } from "./constants";

const HeaderBase = ({children, hasLogo, hasBack, title, isTransparent}) => {
    return (
        <>
            <header className={`${styles.headerGlobal} ${isTransparent ? styles.transparent : ""}`}>
                {hasLogo && (
                    <div className={styles.logo}>
                        <Image src={logo} alt="Logo" sizes="52px" fill />
                    </div>
                )}
                {hasBack && (
                    <div className={styles.icon}>
                        <Image src={leftArrow} alt="Left Arrow" sizes="24px" fill />
                    </div>
                )}
                {title && <div className={styles.title}>{title}</div>}
                {children ? <>{children}</> : <></>}
            </header>

            {isTransparent ? <></> : <div className={styles.emptyDiv}></div>}
        </>
    )
}

export function HeaderGlobal() {
    const pathname = usePathname();
    const params = useParams();

    const options = HEADER_OPTIONS.GLOBAL(params)[pathname]

    return (
        <div style={{ display: options ? "block" : "none" }}>
            <HeaderBase {...options}/>
        </div>
    );
}

export function Header({children, ...rest}) {
    const pathname = usePathname();
    const params = useParams();

    const options = HEADER_OPTIONS.LOCAL(params)[pathname]

    return (
        <div style={{ display: options ? "block" : "none" }}>
            <HeaderBase {...options} {...rest}>
                {children}
            </HeaderBase>
        </div>
    );
}
