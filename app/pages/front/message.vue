<script setup lang="ts">
import BasicPageShell from '~/components/basic/front/BasicPageShell.vue'

const { t } = useI18n()
definePageMeta({ alias: ['/message'] })
useHead(() => ({ title: t('footerMessage') }))
</script>

<template>
  <BasicPageShell
    :title="t('footerMessage')"
    :description="t('messagePageIntro')"
  />
</template>
