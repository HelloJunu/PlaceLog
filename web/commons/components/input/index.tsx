"use client";

import { useId } from "react";
import type {
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
} from "react";
import styles from "./styles.module.css";

interface FieldProps {
  label: string;
  required?: boolean;
}

function Label({ id, label, required }: FieldProps & { id: string }) {
  return (
    <label className={styles.label} htmlFor={id}>
      {label}
      {required && <span className={styles.required}> *</span>}
    </label>
  );
}

interface InputProps
  extends FieldProps,
    Omit<InputHTMLAttributes<HTMLInputElement>, "required"> {
  suffix?: ReactNode; // 오른쪽에 붙는 아이콘 (예: 화살표)
  onFieldClick?: () => void; // 칸 전체를 눌렀을 때 (버튼처럼 쓰는 입력창)
}

export function Input({
  label,
  required,
  readOnly,
  suffix,
  onFieldClick,
  className = "",
  ...rest
}: InputProps) {
  const id = useId();
  const isAction = Boolean(onFieldClick);

  return (
    <div className={styles.field}>
      <Label id={id} label={label} required={required} />
      <div
        className={`${styles.control} ${isAction ? styles.action : ""}`}
        onClick={onFieldClick}
      >
        <input
          id={id}
          className={`${styles.input} ${readOnly ? styles.readOnly : ""} ${className}`}
          readOnly={readOnly}
          onKeyDown={
            isAction
              ? (e) => {
                  if (e.key === "Enter") onFieldClick?.();
                }
              : undefined
          }
          {...rest}
        />
        {suffix && <span className={styles.suffix}>{suffix}</span>}
      </div>
    </div>
  );
}

export function Textarea({
  label,
  required,
  value,
  maxLength,
  className = "",
  ...rest
}: FieldProps &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "required"> & {
    value: string;
  }) {
  const id = useId();

  return (
    <div className={styles.field}>
      <Label id={id} label={label} required={required} />
      <div className={styles.textareaBox}>
        <textarea
          id={id}
          className={`${styles.textarea} ${className}`}
          value={value}
          maxLength={maxLength}
          {...rest}
        />
        {maxLength && (
          <span className={styles.counter}>
            {value.length}/{maxLength}
          </span>
        )}
      </div>
    </div>
  );
}