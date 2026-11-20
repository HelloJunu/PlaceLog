const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 로그인 실패 문구 (이메일, 비밀번호 어느 쪽이 틀렸는지 알려 주지 않음)
export const LOGIN_ERROR = "이메일 또는 비밀번호를 확인해 주세요.";

// 이메일: 비었거나 형식이 틀리면 오류 문구를 돌려줌 (통과하면 빈 문자열)
export const validateEmail = (value: string) => {
  const email = value.trim();

  if (!email) return "이메일을 입력해 주세요.";
  if (!EMAIL_PATTERN.test(email)) return "올바른 이메일 형식이 아니에요.";
  return "";
};

export const validateName = (value: string) =>
  value.trim() ? "" : "이름을 입력해 주세요.";

// 비밀번호 규칙: 영문과 숫자를 포함해 8자 이상 (서버 규칙에 맞춰 이 함수만 바꾸면 돼요)
export const validatePassword = (value: string) => {
  if (!value) return "비밀번호를 입력해 주세요.";

  if (value.length < 8 || !/[A-Za-z]/.test(value) || !/\d/.test(value)) {
    return "비밀번호는 영문과 숫자를 포함해 8자 이상이어야 해요.";
  }
  return "";
};

export const validatePasswordConfirm = (password: string, confirm: string) => {
  if (!confirm) return "비밀번호를 한 번 더 입력해 주세요.";
  if (password !== confirm) return "비밀번호가 일치하지 않아요.";
  return "";
};