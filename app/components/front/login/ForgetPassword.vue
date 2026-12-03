<script setup lang="ts">
import type { StepperItem } from '@nuxt/ui'

const items = ref<StepperItem[]>([
  {
    title: $t('forgetIdentity'),
    icon: 'healthicons:1'
  },
  {
    title: $t('forgetReset'),
    icon: 'healthicons:2'
  },
])
</script>

<template>
  <UStepper
    size="md"
    disabled
    :items="items"
    :ui="{
      root: 'w-66 mx-auto mt-2.5',
      icon: 'size-6',
      separator: 'insert-e-[calc(50%+28px)] insert-t-[calc(-50%+28px)]',
      title: 'text-[1rem]',
    }"
  />
  
</template>