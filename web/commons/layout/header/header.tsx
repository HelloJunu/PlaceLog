"use client";

import Image from "next/image";
import styles from "./styles.module.css";
import { useParams, usePathname } from "next/navigation";
import { HEADER_OPTIONS } from "./constants";

const HeaderBase = ({children, hasLogo, hasBack, title, isTransparent}) => {
    return (
        <>
            <header className={`${styles.headerGlobal} ${isTransparent ? styles.transparent : ""}`}>
                {hasLogo && (
                    <div className={styles.logo}>
                       <Image src="/images/logo.png" alt="Logo" sizes="52px" fill />
                    </div>
                )}
                {hasBack && (
                    <div className={styles.icon}>
                        <Image
                            src="/icons/left_arrow.png"
                            alt="뒤로 가기"
                            sizes="24px"
                            fill
                        />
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

    const options = HEADER_OPTIONS(params).GLOBAL[pathname]

    return (
        <div style={{ display: options ? "block" : "none" }}>
            <HeaderBase {...options}/>
        </div>
    );
}

export function Header({children, ...rest}) {
    const pathname = usePathname();
    const params = useParams();

    const options = HEADER_OPTIONS(params).LOCAL[pathname]

    return (
        <div style={{ display: options ? "block" : "none" }}>
            <HeaderBase {...options} {...rest}>
                {children}
            </HeaderBase>
        </div>
    );
}
