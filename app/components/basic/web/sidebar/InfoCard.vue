<script setup lang="ts">
import Card from '~/components/share/utils/Card.vue'
import { storeToRefs } from 'pinia'
import { useBlogInfoStore } from '#imports'
import type { AutoAnimationPlugin } from '@formkit/auto-animate'

const { bloggerInfo } = storeToRefs(useBlogInfoStore())
const isShow = ref(true)
const funEvent = ref()

const props = defineProps<{
  color: string
}>()

const clickSwitchFun = () => {
  const encouragement = bloggerInfo.value.encouragement
  console.log(encouragement)
  if (encouragement.length === 0) {
    funEvent.value = ''
    return
  }

  const currentIndex = encouragement.indexOf(funEvent.value)
  funEvent.value = encouragement[(currentIndex + 1) % encouragement.length]
}

const avatarAnimation: AutoAnimationPlugin = (element, action) => {
  const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 0
    : 280
  const keyframes = action === 'add'
    ? [
        {
          opacity: 0,
          transform: 'translate(1.25rem, 1.25rem) scale(0.6)',
          transformOrigin: 'right bottom',
        },
        {
          opacity: 1,
          transform: 'translate(0, 0) scale(1)',
          transformOrigin: 'right bottom',
        },
      ]
    : action === 'remove'
      ? [
          {
            opacity: 1,
            transform: 'translate(0, 0) scale(1)',
            transformOrigin: 'right bottom',
          },
          {
            opacity: 0,
            transform: 'translate(1.25rem, 1.25rem) scale(0.7)',
            transformOrigin: 'right bottom',
          },
        ]
      : [{ opacity: 1 }, { opacity: 1 }]

  return new KeyframeEffect(element, keyframes, {
    duration,
    easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
    fill: 'both',
  })
}

onMounted(() => {
  clickSwitchFun()
})
</script>

<template>
  <div
    class="w-full h-82 select-none"
  >
    <Card
      class="w-full h-full flex flex-col justify-center py-2.5! px-5! shadow-none rounded-xl! ring-0!"
      :style="{ backgroundColor: props.color }"
      theme="dark"
      spotlight-color="#ffffff"
      :intensity="0.1"
      :spotlight-size="144"
      :softness="0.7"
      shape="circle"
      :border-glow="0.35"
      :proximity="80"
      :smoothing="0.3"
      :grain="0"
      :ambient="false"
      :flare="true"
      @mouseenter="isShow = false"
      @mouseleave="isShow = true"
    >
      <div class="w-full h-1/5 flex items-center justify-center">
        <div
          class="
        text-sm font-medium cursor-pointer rounded-full hover:bg-gray-200/80 active:scale-85
        hover:scale-115 hover:text-(--info-card-hover-color) px-4 pt-1 pb-0.5 bg-amber-200/20 backdrop-blur-xl"
          :style="{ '--info-card-hover-color': props.color }"
          @click="clickSwitchFun"
        >
          {{ funEvent }}
        </div>
      </div>
      <div
        v-auto-animate="avatarAnimation"
        class="w-full h-3/5 flex"
        :class="isShow ? 'items-center justify-center' : 'flex-col items-start justify-start'"
      >
        <template v-if="isShow">
          <UChip
            size="3xl"
            :ui="{ root: 'ring-7 rounded-full text-white', base: 'bg-transparent text-2xl ring-0 rounded-full' }"
            position="bottom-right"
            inset
          >
            <UAvatar
              :src="bloggerInfo.avatar"
              alt="blogger"
              class="w-34 h-34"
              loading="lazy"
            />
            <template #content>
              <span class="relative -top-2 inline-flex rounded-full text-white ring-7">
                <UIcon
                  :name="bloggerInfo.onlineIcon"
                  class="h-5.5 w-5.5 scale-125"
                />
              </span>
            </template>
          </UChip>
        </template>

        <template v-else>
          <div
            v-for="(value, index) in bloggerInfo.description"
            :key="`${index}-${value}`"
            class="text-[1rem]"
          >
            {{ value }}
          </div>
        </template>
      </div>

      <div class="w-full h-1/5 flex items-center justify-start">
        <div class="flex flex-col items-start w-1/2">
          <NuxtLink to="/about">
            <div class="text-lg font-medium">
              {{ bloggerInfo.bloggerName }}
            </div>
            <div class="text-xs">
              {{ bloggerInfo.smallMotto }}
            </div>
          </NuxtLink>
        </div>
        <div class="flex flex-row items-center justify-end w-1/2">
          <NuxtLink
            v-for="value in bloggerInfo.icons"
            :key="value.link"
            class="
              cursor-pointer w-9 h-9 rounded-full flex items-center justify-center
              ml-2 bg-amber-200/20 transition-all duration-150 active:scale-75
              hover:bg-mist-50/80 hover:scale-110 hover:text-(--info-card-hover-color)
              "
            :style="{ '--info-card-hover-color': props.color }"
            :href="value.link"
            target="_blank"
          >
            <UIcon
              :name="value.icon"
              class="w-5.5 h-5.5"
            />
          </NuxtLink>
        </div>
      </div>
    </Card>
  </div>
</template>