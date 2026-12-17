<script setup lang="ts">
const route = useRoute()
const contentPath = decodeURI(route.path)
const slug = Array.isArray(route.params.slug)
  ? route.params.slug.join('/')
  : route.params.slug
const contentStem = `article/${slug}`

const { data: page } = await useAsyncData('page-' + contentPath, async () => {
  const pageByPath = await queryCollection('content').path(contentPath).first()
  if (pageByPath) {
    return pageByPath
  }

  return queryCollection('content')
    .where('stem', '=', contentStem)
    .first()
})

if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

watch(
  () => route.hash,
  async (hash) => {
    if (!import.meta.client || !hash) {
      return
    }

    await nextTick()
    const id = decodeURIComponent(hash.slice(1))
    document.getElementById(id)?.scrollIntoView({ block: 'start' })
  },
  { immediate: true },
)
</script>

<template>
  <ContentRenderer
    v-if="page"
    class="article-content w-full mr-6 ml-2 px-8 ring-1"
    :value="page"
  />
</template>

<style scoped>
.article-content :deep(h5),
.article-content :deep(h6) {
  scroll-margin-top: calc(24px + 45px + var(--ui-header-height));
}

@media (min-width: 1024px) {
  .article-content :deep(h5),
  .article-content :deep(h6) {
    scroll-margin-top: calc(24px + var(--ui-header-height));
  }
}
</style>
