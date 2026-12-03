import { backendFetch } from '~~/server/utils/backend'
import { API_SUCCESS_CODE } from '~~/shared/types/api'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export default defineEventHandler(async (event) => {
  const body: unknown = await readBody(event)

  if (
    !isRecord(body)
    || typeof body.email !== 'string'
    || typeof body.verifyCode !== 'string'
  ) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid account verification request.',
      data: { message: 'Invalid account verification request.' }
    })
  }

  const email = body.email.trim()
  const verifyCode = body.verifyCode.trim()

  if (!email || !/^\d{6}$/.test(verifyCode)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid account verification input.',
      data: { message: 'Invalid account verification input.' }
    })
  }

  const res = await backendFetch<unknown>('/verify/account', {
    method: 'POST',
    body: { email, verifyCode }
  })

  if (res.code !== API_SUCCESS_CODE) {
    setResponseStatus(event, 401)
  }

  return res
})
