<template>
  <NuxtRouteAnnouncer />
  <div class="blog-container">
    <UApp>
      <NuxtLayout :name="layoutName">
        <NuxtPage />
      </NuxtLayout>
    </UApp>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const layoutName = computed(() => {
  const pageLayout = route.meta.layout
  if (pageLayout === false || typeof pageLayout === 'string') {
    return pageLayout
  }

  return route.path === '/admin' || route.path.startsWith('/admin/')
    ? 'admin'
    : 'default'
})
</script>

<style>
@import '@/assets/main.css';
</style>