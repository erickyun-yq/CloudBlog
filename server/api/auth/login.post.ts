import { backendFetch } from '~~/server/utils/backend'
import { API_SUCCESS_CODE } from '~~/shared/types/api'
import { isValidLoginAccount, isValidLoginPassword } from '~~/shared/utils/auth-validation'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export default defineEventHandler(async (event) => {
  const body: unknown = await readBody(event)
  if (!isRecord(body)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid login request.',
      data: { message: 'Invalid login request.' }
    })
  }

  if (
    body.loginType === 'account'
    && (
      typeof body.account !== 'string'
      || typeof body.password !== 'string'
      || !isValidLoginAccount(body.account)
      || !isValidLoginPassword(body.password)
    )
  ) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid login input.',
      data: { message: 'Invalid login input.' }
    })
  }

  const res = await backendFetch<{ token: string, username: string }>('/auth/login', {
    method: 'POST',
    body,
  })

  if (res.code !== API_SUCCESS_CODE) {
    setResponseStatus(event, 401)
    return res
  }

  setCookie(event, 'access_token', res.data.token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: !import.meta.dev,
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  })

  return { code: res.code, message: res.message, data: { username: res.data.username } }
})