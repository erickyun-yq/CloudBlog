import { backendFetch } from '~~/server/utils/backend'
import { API_SUCCESS_CODE } from '~~/shared/types/api'
import {
  isValidEmail, isValidResetPassword, isValidUsername, isValidVerifyCode
} from '~~/shared/utils/auth-validation'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export default defineEventHandler(async (event) => {
  const body: unknown = await readBody(event)

  if (
    !isRecord(body)
    || typeof body.username !== 'string'
    || typeof body.email !== 'string'
    || typeof body.verifyCode !== 'string'
    || typeof body.password !== 'string'
    || !isValidUsername(body.username.trim())
    || !isValidEmail(body.email.trim())
    || !isValidVerifyCode(body.verifyCode.trim())
    || !isValidResetPassword(body.password)
  ) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid register request.',
      data: { message: 'Invalid register request.' }
    })
  }

  const res = await backendFetch<unknown>('/auth/register', {
    method: 'POST',
    body: {
      username: body.username.trim(),
      email: body.email.trim(),
      verifyCode: body.verifyCode.trim(),
      password: body.password,
    },
  })

  if (res.code !== API_SUCCESS_CODE) {
    setResponseStatus(event, 400)
  }

  return res
})
