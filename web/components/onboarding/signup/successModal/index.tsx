import Image from "next/image";
import Button from "@/commons/components/button";
import styles from "./styles.module.css";

interface SuccessModalProps {
  onConfirm: () => void;
}

export default function SuccessModal({ onConfirm }: SuccessModalProps) {
  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="회원가입 완료"
    >
      <div className={styles.card}>
        <p className={styles.message}>회원가입을 축하 드려요.</p>

        <div className={styles.logo}>
          <Image
            src="/images/logo.png"
            alt="로고"
            fill
            sizes="80px"
            className={styles.logoImage}
          />
        </div>

        <Button className={styles.button} onClick={onConfirm}>
          로그인 하기
        </Button>
      </div>
    </div>
  );
}