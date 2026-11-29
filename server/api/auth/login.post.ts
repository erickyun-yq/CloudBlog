import { backendFetch } from '~~/server/utils/backend'
import { API_SUCCESS_CODE } from '~~/shared/types/api'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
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