<script setup lang="ts">
defineProps<{
  title: string
  description: string
}>()
</script>

<template>
  <section class="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:py-16">
    <div class="rounded-2xl border border-neutral-200 bg-white/70 p-6 shadow-sm dark:border-neutral-700 dark:bg-neutral-900/40 sm:p-8">
      <p class="mb-2 text-sm text-neutral-500 dark:text-neutral-400">
        SmallStack
      </p>
      <h1 class="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
        {{ title }}
      </h1>
      <p class="mt-4 leading-7 text-neutral-600 dark:text-neutral-300">
        {{ description }}
      </p>
    </div>
  </section>
</template>
