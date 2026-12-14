<script setup lang="ts">
import BasicPageShell from '~/components/basic/web/BasicPageShell.vue'

const { t } = useI18n()
useHead(() => ({ title: $t('footerChangelog') }))
</script>

<template>
  <BasicPageShell
    :title="t('footerChangelog')"
    :description="t('changelogPageIntro')"
  />
</template>
