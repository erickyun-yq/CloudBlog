<script setup lang="ts">
import BasicPageShell from '~/components/basic/front/BasicPageShell.vue'

const { t } = useI18n()
definePageMeta({ alias: ['/donate'] })
useHead(() => ({ title: t('footerDonate') }))
</script>

<template>
  <BasicPageShell
    :title="t('footerDonate')"
    :description="t('donatePageIntro')"
  />
</template>
