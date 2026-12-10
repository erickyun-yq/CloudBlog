<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'
import { storeToRefs } from 'pinia'
import { useWebsiteStore } from '#imports'

const { t } = useI18n()
const items = computed<NavigationMenuItem[]>(() => [
  {
    label: t('footerFriends'),
    to: '/friends',
    target: '_blank'
  },
  {
    label: t('footerMessage'),
    to: '/message',
    target: '_blank'
  },
  {
    label: t('footerDonate'),
    to: '/donate',
    target: '_blank'
  },
  {
    label: t('footerPrivacyPolicy'),
    to: '/privacy',
    target: '_blank'
  },
  {
    label: t('footerSubscribe'),
    to: '/rss',
    target: '_blank'
  },
  {
    label: t('footerTheme'),
    to: '/theme',
    target: '_blank'
  },
  {
    label: t('footerChangelog'),
    to: '/changelog',
    target: '_blank'
  }
])

const { websiteInfo } = storeToRefs(useWebsiteStore())
console.log(websiteInfo)
</script>

<template>
  <UFooter
    class="
      bg-neutral-200/20 dark:bg-neutral-800/20 border-t-[.2px]
    border-stone-200 dark:border-stone-800 min-h-28 lg:h-28
    "

    :ui="{
      root: `text-[1rem]`,
      container: `h-full flex items-center justify-between gap-x-3 px-2! max-w-7xl`,
      left: `flex flex-col items-start justify-center gap-y-1 mt-0 lg:flex-1 lg:order-1`,
      center: `mt-0 lg:order-2 flex items-center justify-center`,
      right: `mt-0 lg:flex-1 flex items-center justify-end gap-x-1.5 lg:order-3`,
    }"
  >
    <template #left>
      <div class="flex flex-row gap-1 justify-start mb-1 font-medium">
        <p>©{{ websiteInfo.establishedTime }} - {{ new Date().getFullYear() }} By</p>
        <NuxtLink
          to="/"
          class="hover:text-highlighted"
        >{{ websiteInfo.title }}</NuxtLink>
      </div>
      <div
        v-if="websiteInfo.icpNumber"
        class="
            flex flex-row text-xs cursor-pointer dark:text-mauve-300/60 text-mauve-800/60 font-medium"
      >
        <NuxtImg
          src="/beian.png"
          alt="national emblem"
          class="w-3.5 h-3.5"
        />
        <NuxtLink
          :href="websiteInfo.icpLink"
          target="_blank"
          class="hover:text-highlighted"
        >{{ websiteInfo.icpNumber }}</NuxtLink>
        <NuxtLink
          :href="websiteInfo.policeLink"
          target="_blank"
          class="pl-1 hover:text-highlighted"
        >{{ websiteInfo.policeNumber }}</NuxtLink>
      </div>
    </template>

    <template #right>
      <UNavigationMenu
        :items="items"
        variant="link"
        :ui="{
          list: 'grid w-fit grid-cols-4',
          item: 'm-0 p-0 h-fit py-1',
          link: 'p-0 text-sm items-end',
          linkLabelExternalIcon: 'hidden',
        }"
      />
    </template>
  </UFooter>
</template>