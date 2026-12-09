import { DEFAULT_WEBSITE_INFO, type WebsiteInfo } from '~~/shared/types/website'

export const useWebsiteStore = defineStore('website', {
  state: () => ({
    websiteInfo: { ...DEFAULT_WEBSITE_INFO },
    locale: null as string | null,
  }),
  actions: {
    async fetchWebsiteInfo(locale = 'zh-CN') {
      if (this.locale === locale) {
        return this.websiteInfo
      }

      const websiteInfo = await $fetch<WebsiteInfo>('/api/website/info', {
        query: { locale },
      })

      this.websiteInfo = websiteInfo
      this.locale = locale
      return websiteInfo
    },
  },
})