<script setup>
import { storeToRefs } from 'pinia'
import TopBack from '~/components/share/utils/TopBack.vue'
import Language from '~/components/share/utils/Language.vue'
import Theme from '~/components/share/utils/Theme.vue'
import Search from '~/components/share/utils/Search.vue'
import Console from '~/components/basic/web/navbar/Console.vue'
import Station from '~/components/basic/web/navbar/Station.vue'
import StationAll from '~/components/basic/web/navbar/StationAll.vue'
import Sign from '~/components/basic/web/navbar/Sign.vue'
import { useWebsiteStore } from '#imports'

const { websiteInfo } = storeToRefs(useWebsiteStore())
</script>

<template>
  <div class="h-14.5">
    <div class="fixed inset-x-0 top-0 z-50 bg-white/60 dark:bg-stone-800/20 backdrop-blur-xl">
      <div class="mx-auto flex h-14.5 w-full max-w-7xl items-center justify-between gap-2 px-2">
        <div class="flex min-w-0 items-center gap-2">
          <Station class="h-5.5 w-5.5 shrink-0 md:flex hidden" />
          <StationAll class="h-5.5 w-5.5 shrink-0 md:hidden flex" />
          <div class="text-xl px-1 whitespace-nowrap">
            {{ websiteInfo.title }}
          </div>
          <nav class="max-sm:hidden flex items-center gap-1">
            <button class="text-base px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors hover:bg-(--ui-nav-cpt-bg)">
              {{ $t('navArticles') }}
            </button>
            <button class="text-base px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors hover:bg-(--ui-nav-cpt-bg)">
              {{ $t('navColumns') }}
            </button>
            <button class="text-base px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors hover:bg-(--ui-nav-cpt-bg)">
              {{ $t('navProjects') }}
            </button>
            <button class="text-base px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors hover:bg-(--ui-nav-cpt-bg)">
              {{ $t('navAbout') }}
            </button>
            <button class="text-base px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors hover:bg-(--ui-nav-cpt-bg)">
              {{ $t('navGallery') }}
            </button>
          </nav>
        </div>
        <div class="flex shrink-0 items-center gap-2">
          <Search />

          <!-- hover:bg-(--ui-nav-cpt-bg)
               :button-style="'hover:bg-orange-500'"
          -->
          <Theme class="lg:flex hidden" />

          <!-- hover:bg-(--ui-nav-fyi-bg)2 bg-(--ui-nav-fyi-bg)
               :button-style="'hover:bg-orange-500'"
               :item-style="'hover:bg-orange-500'"
               :select-style="'bg-orange-500'"
           -->
          <Language class="lg:flex hidden" />

          <Console class="md:flex hidden" />
          <Sign />

          <div class="[&>button]:translate-x-0! [@media(width>1120px)]:block hidden">
            <!-- bg-(--ui-nav-cpt-bg)/70 hover:bg-(--ui-top-back) active:bg-(--ui-top-back) -->
            <TopBack :show-top="false" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
