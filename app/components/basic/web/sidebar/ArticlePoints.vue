<script setup lang="ts">
import type { TocLink } from '@nuxt/content'

const route = useRoute()

const { data: articles } = await useAsyncData('sidebar-links', () => {
  return queryCollection('content')
    .where('path', 'LIKE', '/article/%')
    .select('path', 'title', 'description', 'body')
    .all()
})

const articleLinks = computed(() =>
  (articles.value ?? [])
    .filter(article => decodeURI(article.path) === decodeURI(route.path))
    .map((article) => {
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
  <div class="sidebar w-full rounded-xl border bg-white py-3 px-4" v-if="articleLinks.length">
    <div class="flex flex-row justify-start items-center py-1.5">
      <UIcon name="arcticons:bookcatalogue" size="18"></UIcon>
      <p>{{ $t('catalogue') }}</p>
    </div>
    <div
      v-for="article in articleLinks"
      :key="article.path"
      class="article-card"
    >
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