<script setup lang="ts">
import NavigationBar from '@/layout/front/NavigationBar.vue'
import Footer from '~/layout/front/Footer.vue'
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <NavigationBar />
    <main class="flex-1">
      <slot />
    </main>
    <Footer />
  </div>
</template>
