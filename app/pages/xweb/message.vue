<script setup lang="ts">
import BasicPageShell from '~/components/basic/web/BasicPageShell.vue'

const { t } = useI18n()
useHead(() => ({ title: t('footerMessage') }))
</script>

<template>
  <BasicPageShell
    :title="t('footerMessage')"
    :description="t('messagePageIntro')"
  />
</template>
