// server/utils/backend.ts
import type { NitroFetchOptions, NitroFetchRequest } from 'nitropack'
import type { ApiResult } from '~~/shared/types/api.ts'

export function backendFetch<T>(path: string, opts: NitroFetchOptions<NitroFetchRequest> = {}, token?: string) {
  return $fetch<ApiResult<T>>(path, {
    baseURL: useRuntimeConfig().backendUrl,
    ...opts,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...opts.headers,
    },
  })
}