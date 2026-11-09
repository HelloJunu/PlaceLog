import { RightOutlined } from "@ant-design/icons";
import type { ChangeEvent } from "react";
import { Input, Textarea } from "@/commons/components/input";
import styles from "./styles.module.css";

interface EditFormProps {
  name: string;
  content: string;
  address: string;
  maxContentLength: number;
  handleNameChange: (e: ChangeEvent<HTMLInputElement>) => void;
  handleContentChange: (e: ChangeEvent<HTMLTextAreaElement>) => void;
  handleAddressClick: () => void;
}

export default function EditForm({
  name,
  content,
  address,
  maxContentLength,
  handleNameChange,
  handleContentChange,
  handleAddressClick,
}: EditFormProps) {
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
        value={address}
        readOnly
        placeholder="플레이스 주소 입력"
        suffix={<RightOutlined />}
        onFieldClick={handleAddressClick}
      />

      <Textarea
        label="플레이스 내용"
        required
        value={content}
        maxLength={maxContentLength}
        onChange={handleContentChange}
        placeholder="플레이스 내용을 입력해 주세요. (1자 이상)"
      />
    </div>
  );
}