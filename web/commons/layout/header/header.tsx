"use client";

import Image from "next/image";
import styles from "./styles.module.css";
import { useParams, usePathname, useRouter } from "next/navigation";
import { HEADER_OPTIONS } from "./constants";

interface HeaderBaseProps {
  children?: React.ReactNode;
  hasLogo?: boolean;
  hasBack?: boolean;
  title?: string;
  isTransparent?: boolean;
}

const HeaderBase = ({children, hasLogo, hasBack, title, isTransparent}:  HeaderBaseProps) => {
    const router = useRouter();

    return (
        <>
            <header className={`${styles.headerGlobal} ${isTransparent ? styles.transparent : ""}`}>
                {hasLogo && (
                    <div className={styles.logo}>
                       <Image src="/images/logo.png" alt="Logo" sizes="52px" fill />
                    </div>
                )}
                {hasBack && (
                    <button
                        type="button"
                        className={styles.icon}
                        aria-label="뒤로 가기"
                        onClick={() => router.back()}
                    >
                        <Image src="/icons/left_arrow.png" alt="" sizes="24px" fill />
                    </button>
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

export function Header({children, ...rest}: HeaderBaseProps) {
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
