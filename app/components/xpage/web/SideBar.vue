<script setup lang="ts">
import ArticlePoints from '~/components/basic/web/sidebar/ArticlePoints.vue'
import InfoCard from '~/components/basic/web/sidebar/InfoCard.vue'
</script>

<template>
  <div class="sticky top-16 z-20 flex w-72 h-full flex-col justify-around self-start overflow-y-auto">
    <InfoCard color="#C75A6B" />
    <ArticlePoints class="mt-2" />
  </div>
</template>