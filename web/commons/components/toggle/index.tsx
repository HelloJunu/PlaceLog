import styles from "./styles.module.css";

interface ToggleProps {
  checked: boolean;
  label: string;
  onClick?: () => void;
}

export default function Toggle({ checked, label, onClick }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`${styles.toggle} ${checked ? styles.on : ""}`}
      onClick={onClick}
    >
      <span className={styles.knob} />
    </button>
  );
}