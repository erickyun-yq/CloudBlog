const usernamePattern = /^[\p{Script=Han}A-Za-z0-9_-]+$/u
const emailPattern = /^[A-Za-z0-9._+-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/

export const isValidEmail = (email: string) => emailPattern.test(email)
export const isValidVerifyCode = (code: string) => /^\d{6}$/.test(code)
export const isValidUsername = (username: string) => usernamePattern.test(username)

export const isValidLoginAccount = (account: string) =>
  isValidUsername(account) || isValidEmail(account)

export const hasUppercase = (value: string) => /[A-Z]/.test(value)
export const hasLowercase = (value: string) => /[a-z]/.test(value)
export const hasWhitespace = (value: string) => /\s/.test(value)
export const hasAllowedPasswordSpecialCharacter = (value: string) => /[!@$&]/.test(value)
export const hasOnlyAllowedPasswordCharacters = (value: string) => /^[A-Za-z0-9!@$&]+$/.test(value)
export const RESET_PASSWORD_MAX_LENGTH = 48

export const isValidLoginPassword = (password: string) =>
  hasUppercase(password) && hasLowercase(password) && !hasWhitespace(password)

export const isValidResetPassword = (password: string) =>
  password.length >= 8
  && password.length <= RESET_PASSWORD_MAX_LENGTH
  && hasUppercase(password)
  && hasLowercase(password)
  && hasAllowedPasswordSpecialCharacter(password)
  && hasOnlyAllowedPasswordCharacters(password)
