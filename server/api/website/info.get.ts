const CACHE_TTL_MS = 60 * 60 * 1000 * 2
const DEFAULT_LOCALE = 'zh-CN'

type Locale = 'zh-CN' | 'en-US'

interface WebsiteInfoRow extends Record<string, unknown> {
  website: unknown
  logo: unknown
  favicon: unknown
  title: unknown
  description: unknown
  website_url: unknown
  icp_number: unknown
  icp_link: unknown
  police_number: unknown
  police_link: unknown
  established_time: unknown
  copyright: unknown
  created_at: unknown
  updated_at: unknown
}

interface CacheEntry {
  value: WebsiteInfo
  cachedAt: number
}

const cache = new Map<Locale, CacheEntry>()
const pendingQueries = new Map<Locale, Promise<WebsiteInfo>>()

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
          w.website,
          w.logo,
          w.favicon,
          COALESCE(localized.title, fallback.title, '') AS title,
          COALESCE(localized.description, fallback.description, '') AS description,
          w.website_url,
          w.icp_number,
          w.icp_link,
          w.police_number,
          w.police_link,
          w.established_time,
          COALESCE(localized.copyright, fallback.copyright, '') AS copyright,
          w.created_at,
          w.updated_at
        FROM website_info AS w
        LEFT JOIN website_info_i18n AS localized
          ON localized.website = w.website AND localized.locale = ${locale}
        LEFT JOIN website_info_i18n AS fallback
          ON fallback.website = w.website AND fallback.locale = ${DEFAULT_LOCALE}
        LIMIT 1
      `

      const row = rows?.[0] as WebsiteInfoRow | undefined
      const info: WebsiteInfo = row
        ? {
            website: toString(row.website),
            logo: toString(row.logo),
            favicon: toString(row.favicon),
            title: toString(row.title),
            description: toString(row.description),
            websiteUrl: toString(row.website_url),
            icpNumber: toString(row.icp_number),
            icpLink: toString(row.icp_link),
            policeNumber: toString(row.police_number),
            policeLink: toString(row.police_link),
            establishedTime: toString(row.established_time),
            copyright: toString(row.copyright),
            createdAt: toString(row.created_at),
            updatedAt: toString(row.updated_at),
          }
        : { ...DEFAULT_WEBSITE_INFO }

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