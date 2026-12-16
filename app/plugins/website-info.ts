import { useWebsiteStore } from '~/stores/WebSiteStore'
import { useBlogInfoStore } from '~/stores/BloggerInfoStore'

export default defineNuxtPlugin(async () => {
  const websiteStore = useWebsiteStore()
  const bloggerInfoStore = useBlogInfoStore()
  const { $i18n } = useNuxtApp()

  await Promise.all([
    websiteStore.fetchWebsiteInfo($i18n.locale.value),
    bloggerInfoStore.fetchBloggerInfo($i18n.locale.value),
  ])
  watch($i18n.locale, locale => Promise.all([
    websiteStore.fetchWebsiteInfo(locale),
    bloggerInfoStore.fetchBloggerInfo(locale),
  ]))
})
