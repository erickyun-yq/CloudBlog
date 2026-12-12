import { DEFAULT_BLOGGER_INFO, type BloggerInfo } from '~~/shared/types/blogger'

export const useBlogInfoStore = defineStore('blogInfo', {
  state: () => ({
    bloggerInfo: { ...DEFAULT_BLOGGER_INFO },
    locale: null as string | null,
  }),
  actions: {
    async fetchBloggerInfo(locale = 'zh-CN') {
      if (this.locale === locale) {
        return this.bloggerInfo
      }

      const bloggerInfo = await $fetch<BloggerInfo>('/api/blogger/info', {
        query: { locale },
      })

      this.bloggerInfo = bloggerInfo
      this.locale = locale
      return bloggerInfo
    },
  },
})