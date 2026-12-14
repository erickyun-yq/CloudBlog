<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'
import { storeToRefs } from 'pinia'
import { useWebsiteStore } from '#imports'

const { locale } = useI18n()
const items = computed<NavigationMenuItem[]>(() => [
  {
    label: $t('footerFriends'),
    to: '/friends',
    target: '_blank'
  },
  {
    label: $t('footerMessage'),
    to: '/message',
    target: '_blank'
  },
  {
    label: $t('footerDonate'),
    to: '/donate',
    target: '_blank'
  },
  {
    label: $t('footerTheme'),
    to: '/theme',
    target: '_blank'
  },
  {
    label: $t('footerSubscribe'),
    to: '/rss',
    target: '_blank'
  },
  {
    label: $t('footerPrivacyPolicy'),
    to: '/privacy',
    target: '_blank'
  },
  {
    label: ''
  },
  {
    label: $t('footerChangelog'),
    to: '/changelog',
    target: '_blank'
  }
])

const { websiteInfo } = storeToRefs(useWebsiteStore())
</script>

<template>
  <UFooter
    class="bg-(--footer-bgc)/20 border-t-[.2px] border-(--footer-br-bgc) min-h-28 lg:h-28"
    :ui="{
      root: `text-[1rem]`,
      container: `h-full flex items-center justify-between gap-x-3 px-2! max-w-7xl max-md:flex-col flex-row`,
      left: `flex flex-col items-start justify-center max-md:items-center gap-y-1 mt-0 lg:flex-1 order-1 pl-6.5 max-md:pl-0`,
      center: `mt-0 flex items-center justify-center order-2`,
      right: `mt-0 lg:flex-1 flex items-center justify-end gap-x-1.5 order-3`,
    }"
  >
    <template #left>
      <div class="flex min-w-0 flex-row gap-1 justify-start overflow-hidden mb-1 font-medium">
        <p class="min-w-0 truncate pt-1.25 pb-0.75">
          ©{{ websiteInfo.establishedTime }} - {{ new Date().getFullYear() }} By
        </p>
        <NuxtLink
          :href="websiteInfo.websiteUrl"
          target="_blank"
          class="min-w-0 truncate hover:text-(--footer-text-hover) px-2 pt-1.25 pb-0.75 rounded-full hover:bg-(--footer-btn-hover)/20"
        >{{ websiteInfo.copyright }}</NuxtLink>
      </div>
      <div
        v-if="websiteInfo.icpNumber"
        class="
            flex min-w-0 flex-row overflow-hidden text-xs cursor-pointer
            text-(--beian-bgc)/60 font-medium mb-1
            "
      >
        <NuxtImg
          src="/beian.png"
          alt="national emblem"
          class="w-3.5 h-3.5 shrink-0"
        />
        <NuxtLink
          :href="websiteInfo.icpLink"
          target="_blank"
          class="min-w-0 truncate hover:text-(--footer-text-hover)"
        >{{ websiteInfo.icpNumber }}</NuxtLink>
        <NuxtLink
          :href="websiteInfo.policeLink"
          target="_blank"
          class="min-w-0 truncate pl-1 hover:text-(--footer-text-hover)"
        >{{ websiteInfo.policeNumber }}</NuxtLink>
      </div>
    </template>

    <template #right>
      <UNavigationMenu
        :items="items"
        variant="link"
        :ui="{
          list: [`grid w-fit grid-cols-5 max-md:[&>li:nth-child(6)]:col-start-2
            [&>li:nth-child(6)]:col-start-3 md:[&>li:nth-child(6)]:justify-end
            md:[&>li:nth-child(8)]:justify-end`,
                 locale == 'en'
                   ? 'md:[&>li:nth-child(8)]:translate-x-0'
                   : 'md:[&>li:nth-child(8)]:-translate-x-7',
          ],
          item: `m-0 p-0 h-fit min-w-18`,
          link: [`p-0 justify-start max-md:justify-center text-default text-sm
            hover:text-(--footer-text-hover) `,
                 locale == 'en' ? 'max-xl:text-[13px]' : '',
          ],
          linkLabelExternalIcon: 'hidden',
          linkLabel: `px-2 pt-1.25 pb-0.75 rounded-full hover:bg-(--footer-btn-hover)/20`,
        }"
      />
    </template>
  </UFooter>
</template>