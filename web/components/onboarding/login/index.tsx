"use client";

import Button from "@/commons/components/button";
import { Input } from "@/commons/components/input";
import styles from "./styles.module.css";
import useLogin from "./hook";

export default function Login() {
  const {
    email,
    password,
    errors,
    isSubmitting,
    handleEmailChange,
    handlePasswordChange,
    handleSubmit,
    handleSignupClick,
  } = useLogin();

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>로그인</h1>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <Input
          label="이메일"
          required
          type="email"
          autoComplete="email"
          value={email}
          onChange={handleEmailChange}
          placeholder="이메일을 입력해 주세요."
          error={errors.email}
        />
        <Input
          label="비밀번호"
          required
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={handlePasswordChange}
          placeholder="비밀번호를 입력해 주세요."
          error={errors.password}
        />
        <Button type="submit" disabled={isSubmitting}>
          로그인
        </Button>
      </form>

      <button type="button" className={styles.link} onClick={handleSignupClick}>
        회원가입
      </button>
    </div>
  );
}