<script setup lang="ts">
import BasicPageShell from '~/components/basic/front/BasicPageShell.vue'

const { t } = useI18n()
definePageMeta({ alias: ['/privacy'] })
useHead(() => ({ title: t('footerPrivacyPolicy') }))
</script>

<template>
  <BasicPageShell
    :title="t('footerPrivacyPolicy')"
    :description="t('privacyPageIntro')"
  />
</template>
