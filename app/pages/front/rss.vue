<script setup lang="ts">
import BasicPageShell from '~/components/front/BasicPageShell.vue'

const { t } = useI18n()
definePageMeta({ alias: ['/rss'] })
useHead(() => ({ title: t('footerSubscribe') }))
</script>

<template>
  <BasicPageShell
    :title="t('footerSubscribe')"
    :description="t('rssPageIntro')"
  />
</template>
