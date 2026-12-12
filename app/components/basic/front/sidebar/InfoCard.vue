<script setup lang="ts">
import Card from '~/components/share/utils/Card.vue'
import { storeToRefs } from 'pinia'
import { useBlogInfoStore } from '#imports'

const { bloggerInfo } = storeToRefs(useBlogInfoStore())
</script>

<script setup lang="ts">
</script>

<template>
  <div class="w-full h-88">
    <Card
      class="w-full h-full flex flex-col justify-center py-2! px-7!"
      theme="dark"
      spotlight-color="#ffffff"
      :intensity="0.05"
      :spotlight-size="144"
      :softness="0.7"
      shape="circle"
      :border-glow="0.35"
      :proximity="80"
      :smoothing="0.3"
      :grain="0"
      :ambient="false"
      :flare="true"
    >
      <div class="w-full h-1/6 flex items-center justify-center">
        <div class="text-lg font-medium">
          {{ bloggerInfo.motto }}
        </div>
      </div>
      <div class="w-full h-2/3 flex items-center justify-center">
        <UAvatar
          :src="bloggerInfo.avatar"
          alt="blogger"
          class="w-34 h-34 rounded-full"
          loading="lazy"
        />
      </div>

      <div class="w-full h-1/3 flex items-center justify-start">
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
            class="cursor-pointer w-9 h-9 rounded-full flex items-center justify-center ml-2 bg-amber-200"
            :href="value.link"
            target="_blank"
          >
            <UIcon
              :name="value.icon"
              class="w-6 h-6"
            />
          </NuxtLink>
        </div>
      </div>
    </Card>
  </div>
</template>