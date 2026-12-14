<script setup lang="ts">
import BasicPageShell from '~/components/basic/web/BasicPageShell.vue'

const { t } = useI18n()
useHead(() => ({ title: t('footerDonate') }))
</script>

<template>
  <BasicPageShell
    :title="t('footerDonate')"
    :description="t('donatePageIntro')"
  />
</template>
