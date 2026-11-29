import { API_SUCCESS_CODE } from '~~/shared/types/api'
import type { ApiResult } from '~~/shared/types/api'
import type { NitroFetchOptions, NitroFetchRequest } from 'nitropack'

const http = $fetch.create({
  baseURL: '/api/backend',
  onResponseError({ response }) {
    if (response.status === 401) {
      navigateTo('/auth/login')
    }
  },
})

export async function api<T>(path: string, opts: NitroFetchOptions<NitroFetchRequest> = {}): Promise<T> {
  const res = await http<ApiResult<T>>(path, opts)
  if (res.code !== API_SUCCESS_CODE) {
    throw createError({ statusCode: 400, statusMessage: res.message, fatal: false })
  }
  return res.data
}