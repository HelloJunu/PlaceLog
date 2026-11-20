"use client";

import Button from "@/commons/components/button";
import { Input } from "@/commons/components/input";
import styles from "./styles.module.css";
import useSignup from "./hook";
import SuccessModal from "./successModal";

export default function Signup() {
  const {
    values,
    errors,
    isSubmitting,
    isSuccessOpen,
    handleChange,
    handleSubmit,
    handleLoginClick,
  } = useSignup();

  return (
    <div className={styles.container}>
      <div className={styles.heading}>
        <h1 className={styles.title}>회원가입</h1>
        <p className={styles.description}>
          회원가입을 위해 필요한 정보를 모두 입력해 주세요.
        </p>
      </div>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <Input
          label="이메일"
          required
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={handleChange("email")}
          placeholder="이메일을 입력해 주세요."
          error={errors.email}
        />
        <Input
          label="이름"
          required
          type="text"
          autoComplete="name"
          value={values.name}
          onChange={handleChange("name")}
          placeholder="이름을 입력해 주세요."
          error={errors.name}
        />
        <Input
          label="비밀번호"
          required
          type="password"
          autoComplete="new-password"
          value={values.password}
          onChange={handleChange("password")}
          placeholder="비밀번호를 입력해 주세요."
          error={errors.password}
        />
        <Input
          label="비밀번호 확인"
          required
          type="password"
          autoComplete="new-password"
          value={values.passwordConfirm}
          onChange={handleChange("passwordConfirm")}
          placeholder="비밀번호를 한 번 더 입력해 주세요."
          error={errors.passwordConfirm}
        />
        <Button type="submit" disabled={isSubmitting}>
          가입하기
        </Button>
      </form>

      {isSuccessOpen && <SuccessModal onConfirm={handleLoginClick} />}
    </div>
  );
}