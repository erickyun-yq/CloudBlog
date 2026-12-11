<script setup lang="ts">
import BasicPageShell from '~/components/basic/front/BasicPageShell.vue'

const { t } = useI18n()
definePageMeta({ alias: ['/friends'] })
useHead(() => ({ title: t('footerFriends') }))
</script>

<template>
  <BasicPageShell
    :title="t('footerFriends')"
    :description="t('friendsPageIntro')"
  />
</template>
