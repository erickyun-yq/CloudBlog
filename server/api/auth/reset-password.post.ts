import { backendFetch } from '~~/server/utils/backend'
import { API_SUCCESS_CODE } from '~~/shared/types/api'
import { isValidResetPassword } from '~~/shared/utils/auth-validation'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export default defineEventHandler(async (event) => {
  const body: unknown = await readBody(event)

  if (!isRecord(body) || typeof body.newPassword !== 'string' || !isValidResetPassword(body.newPassword)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid password reset request.',
      data: { message: 'Invalid password reset request.' }
    })
  }

  const res = await backendFetch<unknown>('/auth/reset-password', {
    method: 'POST',
    body: { newPassword: body.newPassword }
  })

  if (res.code !== API_SUCCESS_CODE) {
    setResponseStatus(event, 400)
  }

  return res
})
