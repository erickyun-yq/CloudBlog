import { useWebsiteStore } from '~/stores/WebSiteStore'

export default defineNuxtPlugin(async () => {
  const websiteStore = useWebsiteStore()
  const { locale } = useI18n()

  await websiteStore.fetchWebsiteInfo(locale.value)
})
