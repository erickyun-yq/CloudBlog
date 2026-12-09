export function redisStorage() {
    return useStorage('redis')
}

export function redisCache() {
    return useStorage('cache')
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  return await redisCache().getItem<T>(key)
}

export async function cacheSet<T>(key: string, value: T, ttl?: number): Promise<void> {
  await redisCache().setItem(key, value as never, ttl ? { ttl } : undefined)
}

export async function cacheDel(key: string): Promise<void> {
  await redisCache().removeItem(key)
}

export async function cacheWrap<T>(key: string, ttl: number, loader: () => Promise<T>): Promise<T> {
  const cached = await cacheGet<T>(key)
  if (cached !== null) return cached
  const value = await loader()
  await cacheSet(key, value, ttl)
  return value
}