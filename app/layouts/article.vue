<script setup lang="ts">
import NavigationBar from '~/components/xpage/web/NavigationBar.vue'
import Footer from '~/components/xpage/web/Footer.vue'
import SideBar from '~/components/xpage/web/SideBar.vue'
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