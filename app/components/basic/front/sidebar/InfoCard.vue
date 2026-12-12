<script setup lang="ts">
import Card from '~/components/share/utils/Card.vue'
</script>

<script setup lang="ts">
</script>

<template>
  <div class="w-full h-88">
    <Card
      class="w-full h-full flex justify-center"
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
      <NuxtImg
        src="/preview.webp"
        alt="blogger"
        class="w-34 h-34 rounded-full"
      />
    </Card>
  </div>
</template>