<script setup lang="ts">
import type { TocLink } from '@nuxt/content'

const { data: articles } = await useAsyncData('sidebar-links', () => {
  return queryCollection('content')
    .where('path', 'LIKE', '/article/%')
    .select('path', 'title', 'description', 'body')
    .all()
})

const articleLinks = computed(() =>
  (articles.value ?? []).map((article) => {
    const headings: Array<{ id: string, text: string, level: number }> = []
    const appendHeadings = (links: TocLink[], level = 0) => {
      for (const link of links) {
        headings.push({ id: link.id, text: link.text, level })
        if (link.children?.length) {
          appendHeadings(link.children, level + 1)
        }
      }
    }

    appendHeadings(article.body?.toc?.links ?? [])
    return { ...article, headings }
  }),
)
</script>

<template>
  <div class="sidebar w-full rounded-2xl border bg-black">
    <div
      v-for="article in articleLinks"
      :key="article.path"
      class="article-card"
    >
      <NuxtLink :to="article.path">
        <h3>{{ article.title }}</h3>
        <p>{{ article.description }}</p>
      </NuxtLink>
      <ul v-if="article.headings.length">
        <li
          v-for="heading in article.headings"
          :key="heading.id"
        >
          <NuxtLink
            :to="`${article.path}#${heading.id}`"
            class="block truncate text-xs"
            :style="{ paddingInlineStart: `${heading.level * 0.75}rem` }"
          >
            {{ heading.text }}
          </NuxtLink>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
</style>