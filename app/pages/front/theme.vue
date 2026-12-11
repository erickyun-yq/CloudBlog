<script setup lang="ts">
import BasicPageShell from '~/components/basic/front/BasicPageShell.vue'

const { t } = useI18n()
definePageMeta({ alias: ['/theme'] })
useHead(() => ({ title: t('footerTheme') }))
</script>

<template>
  <BasicPageShell
    :title="t('footerTheme')"
    :description="t('themePageIntro')"
  />
</template>
