<script setup lang="ts">
import NavigationBar from '~/layouts/front/NavigationBar.vue'
import Footer from '~/layouts/front/Footer.vue'
import SideBar from './front/SideBar.vue';
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <NavigationBar />
    <main class="flex-1 mx-auto w-full max-w-7xl px-2">
      <slot />
      <SideBar />
    </main>
    <Footer />
  </div>
</template>
