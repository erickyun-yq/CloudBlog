<script setup lang="ts">
import NavigationBar from '~/layouts/front/NavigationBar.vue'
import Footer from '~/layouts/front/Footer.vue'
import SideBar from './front/SideBar.vue'
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <NavigationBar />
    <main class="flex-1 mx-auto w-full max-w-7xl px-2">
      <div class="flex flex-row">
        <slot />
        <SideBar class="max-lg:hidden block min-w-72" />
      </div>
    </main>
    <Footer />
  </div>
</template>