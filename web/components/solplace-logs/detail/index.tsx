"use client";

import Image from "next/image";
import {
  CaretDownOutlined,
  CaretUpOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import ConfirmModal from "@/commons/components/confirmModal";
import { Header } from "@/commons/layout/header/header";
import styles from "./styles.module.css";
import useSolplaceLogsDetail from "./hook";
import ImageViewer from "./imageViewer";
import PhotoScroller from "./photoScroller";
import PlaceMap from "./placeMap";

export default function SolplaceLogsDetail() {
  const {
    status,
    log,
    retry,
    isMapOpen,
    toggleMap,
    handleEditClick,
    viewerIndex,
    openViewer,
    closeViewer,
    isDeleteOpen,
    isDeleting,
    openDelete,
    closeDelete,
    handleDelete,
  } = useSolplaceLogsDetail();

  // 서버에서 받아오는 동안, 또는 실패했을 때
  if (!log) {
    return (
      <div className={styles.container}>
        <Header />

        <div className={styles.state}>
          {status === "error" ? (
            <>
              <p>플레이스를 불러오지 못했어요.</p>
              <button type="button" className={styles.retry} onClick={retry}>
                다시 시도
              </button>
            </>
          ) : (
            <p>불러오는 중...</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* 로컬 헤더 (투명, 사진 위에 겹침) */}
      <Header />

      <PhotoScroller images={log.images} onImageClick={openViewer} />

      <section className={styles.info}>
        <div className={styles.titleRow}>
          <h1 className={styles.name}>{log.name}</h1>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.editButton}
              aria-label="수정"
              onClick={handleEditClick}
            >
              <Image src="/icons/edit.png" alt="" width={20} height={20} />
            </button>
            <button
              type="button"
              className={styles.deleteButton}
              aria-label="삭제"
              onClick={openDelete}
            >
              <DeleteOutlined />
            </button>
          </div>
        </div>

        <div className={styles.addressRow}>
          <Image
            src="/icons/location.png"
            alt=""
            width={12}
            height={12}
            className={styles.pinIcon}
          />
          <span className={styles.address}>{log.address}</span>
          <button
            type="button"
            className={styles.mapToggle}
            onClick={toggleMap}
            aria-expanded={isMapOpen}
          >
            {isMapOpen ? "지도 접기" : "지도 보기"}
            {isMapOpen ? <CaretUpOutlined /> : <CaretDownOutlined />}
          </button>
        </div>

        <div className={`${styles.accordion} ${isMapOpen ? styles.open : ""}`}>
          <div className={styles.accordionInner}>
            <PlaceMap lat={log.lat} lng={log.lng} isOpen={isMapOpen} />
          </div>
        </div>
      </section>

      <div className={styles.divider} />

      <p className={styles.content}>{log.content}</p>

      {viewerIndex !== null && (
        <ImageViewer
          images={log.images}
          startIndex={viewerIndex}
          onClose={closeViewer}
        />
      )}

      {isDeleteOpen && (
        <ConfirmModal
          message="이 플레이스를 삭제할까요?"
          description="삭제하면 되돌릴 수 없어요."
          confirmLabel="삭제"
          loadingLabel="삭제 중..."
          isLoading={isDeleting}
          onConfirm={handleDelete}
          onCancel={closeDelete}
        />
      )}
    </div>
  );
}