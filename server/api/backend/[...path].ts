// server/api/backend/[...path].ts
export default defineEventHandler((event) => {
  const path = event.context.params?.path ?? ''
  const query = getRequestURL(event).search
  const token = getCookie(event, 'access_token')

  return proxyRequest(event, `${useRuntimeConfig(event).backendUrl}/${path}${query}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    fetch: async (input, init) => {
      const response = await globalThis.fetch(input, init)
      if (response.status === 401) {
        deleteCookie(event, 'access_token', { path: '/' })
      }
      return response
    },
    fetchOptions: {
    },
  })
})