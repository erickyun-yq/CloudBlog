const usernamePattern = /^[\p{Script=Han}A-Za-z0-9_-]+$/u
const emailPattern = /^[A-Za-z0-9._+-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/

export const isValidLoginAccount = (account: string) =>
  usernamePattern.test(account) || emailPattern.test(account)

export const hasUppercase = (value: string) => /[A-Z]/.test(value)
export const hasLowercase = (value: string) => /[a-z]/.test(value)
export const hasWhitespace = (value: string) => /\s/.test(value)

export const isValidLoginPassword = (password: string) =>
  hasUppercase(password) && hasLowercase(password) && !hasWhitespace(password)
