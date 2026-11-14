"use client";

import { RightOutlined } from "@ant-design/icons";
import type { ChangeEvent } from "react";
import { Input, Textarea } from "@/commons/components/input";
import styles from "./styles.module.css";
import { MAX_CONTENT_LENGTH } from "./hook";

interface PlaceFormProps {
  name: string;
  content: string;
  location: { address: string; lat: number; lng: number };
  handleNameChange: (e: ChangeEvent<HTMLInputElement>) => void;
  handleContentChange: (e: ChangeEvent<HTMLTextAreaElement>) => void;
  onAddressClick: () => void;
}

export default function PlaceForm({
  name,
  content,
  location,
  handleNameChange,
  handleContentChange,
  onAddressClick,
}: PlaceFormProps) {
  return (
    <div className={styles.form}>
      <Input
        label="플레이스 이름"
        required
        type="text"
        value={name}
        onChange={handleNameChange}
        placeholder="플레이스 이름을 입력해 주세요. (1자 이상)"
      />
      <Input
        label="플레이스 주소"
        type="text"
        value={location.address}
        readOnly
        placeholder="플레이스 주소 입력"
        suffix={<RightOutlined />}
        onFieldClick={onAddressClick}
      />
      <Textarea
        label="플레이스 내용"
        required
        value={content}
        maxLength={MAX_CONTENT_LENGTH}
        onChange={handleContentChange}
        placeholder="플레이스 내용을 입력해 주세요. (1자 이상)"
      />
    </div>
  );
}