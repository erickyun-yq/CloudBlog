<script setup lang="ts">
import BasicPageShell from '~/components/basic/web/BasicPageShell.vue'

const { t } = useI18n()
useHead(() => ({ title: t('footerFriends') }))
</script>

<template>
  <BasicPageShell
    :title="t('footerFriends')"
    :description="t('friendsPageIntro')"
  />
</template>
