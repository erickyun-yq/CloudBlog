<script setup lang="ts">
import ArticlePoints from '~/components/basic/web/sidebar/ArticlePoints.vue'
import InfoCard from '~/components/basic/web/sidebar/InfoCard.vue'
</script>

<template>
  <div class="sticky top-16 z-20 flex w-72 max-h-[calc(100vh-5rem)] flex-col self-start overflow-y-auto">
    <InfoCard color="#C75A6B" />
    <ArticlePoints />
  </div>
</template>