"use client";

import styles from "./styles.module.css";
import useSolplaceLogsNew from "./hook";
import ImageUpload from "./imageUpload";

export default function SolplaceLogsNew() {
  const {

  } = useSolplaceLogsNew();

  return (
    <div className={styles.container}>
      <ImageUpload />

      <div>
        <div>플레이스 이름</div>
        <div>플레이스 이름을 입력해주세요 (1자 이상)</div>
      </div>

      <div>
        <div>플레이스 주소</div>
        <div>플레이스 주소를 입력</div>
      </div>

      <div>
        <div>플레이스 내용</div>
        <div>플레이스 내용을 입력해주세요</div>
      </div>

      <div>
        <div>로그 등록</div>
      </div>
    </div>
  );
}
