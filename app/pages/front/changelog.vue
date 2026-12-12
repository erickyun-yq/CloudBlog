<script setup lang="ts">
import BasicPageShell from '~/components/basic/front/BasicPageShell.vue'

const { t } = useI18n()
definePageMeta({ alias: ['/changelog'] })
useHead(() => ({ title: $t('footerChangelog') }))
</script>

<template>
  <BasicPageShell
    :title="t('footerChangelog')"
    :description="t('changelogPageIntro')"
  />
</template>
