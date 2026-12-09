import { useWebsiteStore } from '~/stores/WebSiteStore'

export default defineNuxtPlugin(async () => {
  const websiteStore = useWebsiteStore()
  const { $i18n } = useNuxtApp()

  await websiteStore.fetchWebsiteInfo($i18n.locale.value)
  watch($i18n.locale, locale => websiteStore.fetchWebsiteInfo(locale))
})
