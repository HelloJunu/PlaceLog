"use client";

import { useMutation } from "@apollo/client/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { saveTokens } from "@/commons/libraries/saveToken";
import { LOGIN, type LoginData, type LoginVariables } from "../queries";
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

export default function useLogin() {
  const router = useRouter();
  const [login] = useMutation<LoginData, LoginVariables>(LOGIN);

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
      const { data } = await login({
        variables: { loginInput: { email: email.trim(), password } },
      });

      const accessToken = data?.login.accessToken;
      if (!accessToken) throw new Error("토큰을 받지 못했어요.");

      // accessToken은 메모리, refreshToken은 앱의 보안 저장소에 저장
      await saveTokens({ accessToken, refreshToken: data?.login.refreshToken });

      router.replace("/solplace-logs"); // 로그인 성공: 목록으로 (뒤로 가기로 로그인에 돌아오지 않게 replace)
    } catch (error) {
      console.error("[로그인] 실패:", error);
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