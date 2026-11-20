"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useToastStore } from "@/commons/components/toast/store";
import {
  validateEmail,
  validateName,
  validatePassword,
  validatePasswordConfirm,
} from "../validation";

type Field = "email" | "name" | "password" | "passwordConfirm";
type Values = Record<Field, string>;
type Errors = Record<Field, string>;

const EMPTY_VALUES: Values = {
  email: "",
  name: "",
  password: "",
  passwordConfirm: "",
};

const NO_ERRORS: Errors = {
  email: "",
  name: "",
  password: "",
  passwordConfirm: "",
};

const validate = (values: Values): Errors => ({
  email: validateEmail(values.email),
  name: validateName(values.name),
  password: validatePassword(values.password),
  passwordConfirm: validatePasswordConfirm(
    values.password,
    values.passwordConfirm
  ),
});

const hasError = (errors: Errors) => Object.values(errors).some(Boolean);

// TODO: 서버 연결 시 signup mutation 호출로 교체 (실패: throw)
async function requestSignup(payload: {
  email: string;
  name: string;
  password: string;
}) {
  console.log("회원가입 요청", { email: payload.email, name: payload.name });
}

export default function useSignup() {
  const router = useRouter();
  const showToast = useToastStore((s) => s.show);

  const [values, setValues] = useState<Values>(EMPTY_VALUES);
  const [errors, setErrors] = useState<Errors>(NO_ERRORS);
  const [isSubmitted, setIsSubmitted] = useState(false); // 버튼을 한 번이라도 눌렀는지
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccessOpen, setIsSuccessOpen] = useState(false);

  // 버튼을 한 번 누른 뒤에는 입력할 때마다 다시 검증해서 오류가 바로 사라지게 함
  const handleChange = (field: Field) => (e: ChangeEvent<HTMLInputElement>) => {
    const next = { ...values, [field]: e.target.value };
    setValues(next);
    if (isSubmitted) setErrors(validate(next));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitted(true);
    const next = validate(values);
    setErrors(next);
    if (hasError(next)) return;

    setIsSubmitting(true);
    try {
      await requestSignup({
        email: values.email.trim(),
        name: values.name.trim(),
        password: values.password,
      });
      setIsSuccessOpen(true); // 가입 성공 모달
    } catch {
      showToast("회원가입에 실패했어요. 다시 시도해 주세요.");
      setIsSubmitting(false);
    }
  };

  // 모달의 "로그인 하기": 로그인 페이지로 이동
  const handleLoginClick = () => router.replace("/onboarding/login");

  return {
    values,
    errors,
    isSubmitting,
    isSuccessOpen,
    handleChange,
    handleSubmit,
    handleLoginClick,
  };
}