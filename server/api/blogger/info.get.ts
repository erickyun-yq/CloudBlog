import type { BloggerInfo } from '~~/shared/types/blogger'
import { toStringArray } from '~~/server/utils/array'

const CACHE_TTL_MS = 60 * 60 * 1000 * 2
const DEFAULT_LOCALE = 'zh-CN'

type Locale = 'zh-CN' | 'en-US'

interface BloggerInfoRow extends Record<string, unknown> {
  blogger_name: unknown
  avatar: unknown
  motto: unknown
  small_motto: unknown
  online_icon: unknown
  icons: unknown
  encouragement: unknown
  description: unknown
}

interface CacheEntry {
  value: BloggerInfo
  cachedAt: number
}

const cache = new Map<Locale, CacheEntry>()
const pendingQueries = new Map<Locale, Promise<BloggerInfo>>()

function getLocale(value: unknown): Locale {
  if (value === undefined || value === null || value === '') {
    return DEFAULT_LOCALE
  }
  if (typeof value !== 'string') {
    throw createError({ statusCode: 400, statusMessage: 'Invalid locale.' })
  }

  const locale = value.toLowerCase()
  if (locale === 'zh' || locale === 'zh-cn') return 'zh-CN'
  if (locale === 'en' || locale === 'en-us') return 'en-US'
  throw createError({ statusCode: 400, statusMessage: 'Unsupported locale.' })
}

function toString(value: unknown): string {
  if (value instanceof Date) {
    return value.toISOString()
  }
  return value == null ? '' : String(value)
}

function toIconInfo(value: string): BloggerInfo['icons'][number] {
  const separatorIndex = value.indexOf('|')
  if (separatorIndex <= 0 || separatorIndex === value.length - 1) {
    throw createError({ statusCode: 500, statusMessage: 'Invalid blogger icon entry.' })
  }

  return {
    icon: value.slice(0, separatorIndex),
    link: value.slice(separatorIndex + 1),
  }
}

export default defineEventHandler(async (event) => {
  const locale = getLocale(getQuery(event).locale)
  const cached = cache.get(locale)
  if (cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
    return cached.value
  }

  const pending = pendingQueries.get(locale)
  if (pending) {
    return pending
  }

  const query = (async () => {
    try {
      const { rows } = await useDatabase().sql`
        SELECT
          c.blogger_name, 
          c.avatar, 
          c.online_icon,
          c.motto, 
          c.small_motto, 
          c.icons,
          c.encouragement, 
          c.description
        FROM card_blogger_i18n AS c
        WHERE c.locale = ${locale}
      `

      const row = rows?.[0] as BloggerInfoRow | undefined
      const info: BloggerInfo = row
        ? {
            bloggerName: toString(row.blogger_name),
            avatar: toString(row.avatar),
            motto: toString(row.motto),
            smallMotto: toString(row.small_motto),
            onlineIcon: toString(row.online_icon),
            icons: toStringArray(row.icons).map(toIconInfo),
            encouragement: toStringArray(row.encouragement),
            description: toStringArray(row.description),
          }
        : { ...DEFAULT_BLOGGER_INFO }

      cache.set(locale, { value: info, cachedAt: Date.now() })
      return info
    }
    finally {
      pendingQueries.delete(locale)
    }
  })()

  pendingQueries.set(locale, query)
  return query
})