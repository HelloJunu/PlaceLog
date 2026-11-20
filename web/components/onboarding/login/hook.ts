"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { LOGIN_ERROR, validateEmail } from "../validation";

interface Errors {
  email: string;
  password: string;
}

const NO_ERRORS: Errors = { email: "", password: "" };

const validate = (email: string, password: string): Errors => ({
  email: validateEmail(email) ? LOGIN_ERROR : "",
  password: password ? "" : LOGIN_ERROR,
});

// TODO: 서버 연결 시 login mutation 호출로 교체 (성공: 토큰 저장, 실패: throw)
async function requestLogin(payload: { email: string; password: string }) {
  console.log("로그인 요청", { email: payload.email });
}

export default function useLogin() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>(NO_ERRORS);
  const [isSubmitted, setIsSubmitted] = useState(false); // 버튼을 한 번이라도 눌렀는지
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 버튼을 한 번 누른 뒤에는 입력할 때마다 다시 검증해서 오류가 바로 사라지게 함
  const handleEmailChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    if (isSubmitted) setErrors(validate(value, password));
  };

  const handlePasswordChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setPassword(value);
    if (isSubmitted) setErrors(validate(email, value));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitted(true);
    const next = validate(email, password);
    setErrors(next);
    if (next.email || next.password) return;

    setIsSubmitting(true);
    try {
      await requestLogin({ email: email.trim(), password });
      router.replace("/solplace-logs"); // 로그인 성공: 목록으로 (뒤로 가기로 로그인에 돌아오지 않게 replace)
    } catch {
      setErrors({ email: LOGIN_ERROR, password: LOGIN_ERROR });
      setIsSubmitting(false);
    }
  };

  const handleSignupClick = () => router.push("/onboarding/signup");

  return {
    email,
    password,
    errors,
    isSubmitting,
    handleEmailChange,
    handlePasswordChange,
    handleSubmit,
    handleSignupClick,
  };
}