import type { ButtonHTMLAttributes } from "react";
import styles from "./styles.module.css";

export default function Button({
  className = "",
  type = "button",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      className={`${styles.button} ${className}`}
      {...rest}
    />
  );
}