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

async function updateExpandableCodeBlocks() {
  await nextTick()
  document.querySelectorAll('.article-content pre').forEach((block) => {
    const code = block.querySelector('code')
    if (code) {
      addCodeLineNumbers(code)
    }

    let header = block.querySelector<HTMLElement>(':scope > .code-header')
    if (!header) {
      header = document.createElement('div')
      header.className = 'code-header'

      const language = document.createElement('span')
      language.className = 'code-language'
      header.append(language)

      const toolbar = block.querySelector<HTMLElement>(':scope > .code-toolbar') ?? document.createElement('div')
      toolbar.className = 'code-toolbar'
      const status = document.createElement('span')
      status.className = 'code-copy-status'
      status.setAttribute('aria-live', 'polite')
      toolbar.append(status)
      header.append(toolbar)
      block.prepend(header)
    }

    const language = header.querySelector<HTMLElement>('.code-language')
    if (language) {
      const languageClass = `${block.className} ${code?.className ?? ''}`
        .match(/(?:^|\s)(?:language|lang)-([^\s]+)/)?.[1]
      language.textContent = block.getAttribute('data-language')
        || block.getAttribute('data-lang')
        || code?.getAttribute('data-language')
        || code?.getAttribute('data-lang')
        || languageClass
        || 'text'
    }

    const toolbar = header.querySelector<HTMLElement>('.code-toolbar')
    if (!toolbar) {
      return
    }
    if (!toolbar.querySelector('[data-code-action="copy"]')) {
      toolbar.append(createCodeAction('copy', '复制代码', 'M8 8V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M6 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z'))
    }

    const isExpandable = !!code
      && (block.scrollHeight > block.clientHeight || code.scrollHeight > code.clientHeight)
    block.classList.toggle('is-expandable', isExpandable)
    let toggleButton = toolbar.querySelector<HTMLButtonElement>('[data-code-action="toggle"]')
    if (isExpandable && !toggleButton) {
      toggleButton = createCodeAction('toggle', '展开代码', 'M6 9l6 6 6-6')
      toolbar.append(toggleButton)
    }
    else if (!isExpandable && toggleButton) {
      toggleButton.remove()
      block.classList.remove('is-expanded')
    }

    let footer = block.querySelector<HTMLElement>(':scope > .code-footer')
    if (isExpandable && !footer) {
      footer = document.createElement('div')
      footer.className = 'code-footer'
      footer.append(createCodeAction('toggle', '展开代码', 'M6 9l6 6 6-6'))
      block.append(footer)
    }
    else if (!isExpandable && footer) {
      footer.remove()
    }

    if (isExpandable) {
      const isExpanded = block.classList.contains('is-expanded')
      block.querySelectorAll<HTMLButtonElement>('[data-code-action="toggle"]').forEach((button) => {
        const label = isExpanded ? '收起代码' : '展开代码'
        button.setAttribute('aria-label', label)
        button.title = label
        button.classList.toggle('is-expanded', isExpanded)
      })
    }
  })
}

function addCodeLineNumbers(code: HTMLElement) {
  let lines = Array.from(code.querySelectorAll<HTMLElement>(':scope > .line'))

  if (lines.length === 0) {
    const sourceLines = (code.textContent ?? '').replace(/\r\n/g, '\n').split('\n')
    const fragment = document.createDocumentFragment()
    lines = sourceLines.map((text, index) => {
      const line = document.createElement('span')
      line.className = 'line'
      line.setAttribute('line', String(index + 1))
      line.append(document.createTextNode(text))
      fragment.append(line)
      return line
    })
    code.replaceChildren(fragment)
  }

  lines.forEach((line, index) => {
    let number = line.querySelector<HTMLElement>(':scope > .line-number')
    let content = line.querySelector<HTMLElement>(':scope > .line-content')
    if (!content) {
      content = document.createElement('span')
      content.className = 'line-content'
      Array.from(line.childNodes).forEach((child) => {
        if (child !== number) {
          content?.append(child)
        }
      })
      line.append(content)
    }
    const indentation = content.textContent?.match(/^[\t ]*/)?.[0] ?? ''
    const indentColumns = indentation.replace(/\t/g, '    ').length
    content.style.setProperty('--code-indent', `${indentColumns}ch`)

    if (!number) {
      number = document.createElement('span')
      number.className = 'line-number'
      number.setAttribute('aria-hidden', 'true')
      number.textContent = line.getAttribute('line') || String(index + 1)
      line.prepend(number)
    }
  })
}

function createCodeAction(action: 'copy' | 'toggle', label: string, path: string) {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'code-action'
  button.dataset.codeAction = action
  button.setAttribute('aria-label', label)
  button.title = label

  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  icon.setAttribute('viewBox', '0 0 24 24')
  icon.setAttribute('fill', 'none')
  icon.setAttribute('stroke', 'currentColor')
  icon.setAttribute('stroke-width', '1.8')
  icon.setAttribute('stroke-linecap', 'round')
  icon.setAttribute('stroke-linejoin', 'round')
  icon.setAttribute('aria-hidden', 'true')

  const iconPath = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  iconPath.setAttribute('d', path)
  icon.append(iconPath)
  button.append(icon)
  return button
}

async function copyCodeBlock(block: HTMLElement, status: HTMLElement) {
  const code = block.querySelector('code')
  const lines = code?.querySelectorAll(':scope > .line')
  const source = lines?.length
    ? Array.from(lines, line => (line.querySelector(':scope > .line-content')?.textContent ?? '').replace(/\r?\n$/, '')).join('\n')
    : code?.textContent ?? ''

  try {
    await navigator.clipboard.writeText(source)
    status.textContent = '已复制'
  }
  catch (error) {
    status.textContent = '复制失败'
    console.error('Failed to copy code block', error)
  }

  window.setTimeout(() => {
    status.textContent = ''
  }, 1600)
}

async function handleCodeBlockClick(event: MouseEvent) {
  const target = event.target
  if (!(target instanceof Element)) {
    return
  }

  const button = target.closest<HTMLButtonElement>('button[data-code-action]')
  const block = button?.closest<HTMLElement>('pre')
  if (!button || !block) {
    return
  }

  if (button.dataset.codeAction === 'copy') {
    const status = button.closest('.code-toolbar')?.querySelector<HTMLElement>('.code-copy-status')
    if (status) {
      await copyCodeBlock(block, status)
    }
    return
  }

  if (button.dataset.codeAction === 'toggle') {
    const isExpanded = block.classList.toggle('is-expanded')
    const label = isExpanded ? '收起代码' : '展开代码'
    block.querySelectorAll<HTMLButtonElement>('[data-code-action="toggle"]').forEach((toggleButton) => {
      toggleButton.setAttribute('aria-label', label)
      toggleButton.title = label
      toggleButton.classList.toggle('is-expanded', isExpanded)
    })
  }
}

onMounted(updateExpandableCodeBlocks)
watch(() => page.value, updateExpandableCodeBlocks, { flush: 'post' })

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
    @click="handleCodeBlockClick"
  />
</template>

<style scoped>
.article-content :deep(h1),
.article-content :deep(h2),
.article-content :deep(h3),
.article-content :deep(h4),
.article-content :deep(h5),
.article-content :deep(h6) {
  scroll-margin-top: calc(3.625rem + 1.5rem);
}

.article-content {
  --md-text: #1f2328;
  --md-heading: var(--ui-text-highlighted);
  --md-link: #0969da;
  --md-muted: #59636e;
  --md-border: #d1d9e0;
  --md-inline-code: rgba(175, 184, 193, 0.2);
  --md-code-bg: #f6f8fa;
  --md-footer-shadow: rgba(31, 35, 40, 0.12);
  --md-table-row: #f6f8fa;
  --md-table-header: #f0f2f4;
  --md-surface: #fff;

  color: var(--md-text);
  font-size: 16px;
  line-height: 1.5;
  word-wrap: break-word;
  margin-top: 16px;
  margin-bottom: 16px;
  border-radius: calc(var(--ui-radius) * 3);
  background: var(--md-surface);
}

.dark .article-content {
  --md-text: #e6edf3;
  --md-link: #4493f8;
  --md-muted: #9198a1;
  --md-border: #3d444d;
  --md-inline-code: rgba(110, 118, 129, 0.4);
  --md-code-bg: #161b22;
  --md-footer-shadow: rgba(0, 0, 0, 0.28);
  --md-table-row: #151b23;
  --md-table-header: #1c2128;
  --md-surface: #0d1117;
}

/* GitHub 风格标题 */
.article-content :deep(h1),
.article-content :deep(h2),
.article-content :deep(h3),
.article-content :deep(h4),
.article-content :deep(h5),
.article-content :deep(h6) {
  margin-top: 24px;
  margin-bottom: 16px;
  font-weight: 600;
  line-height: 1.25;
  scroll-margin-top: 6rem;
  color: var(--md-heading);
}

.article-content :deep(h1),
.article-content :deep(h2) {
  padding-bottom: 0.3em;
  border-bottom: 1px solid var(--md-border);
}

.article-content :deep(h1) { font-size: 2em; }
.article-content :deep(h2) { font-size: 1.5em; }
.article-content :deep(h3) { font-size: 1.25em; }

.article-content :deep(p),
.article-content :deep(blockquote),
.article-content :deep(ul),
.article-content :deep(ol),
.article-content :deep(dl),
.article-content :deep(table),
.article-content :deep(pre) {
  margin-top: 0;
  margin-bottom: 16px;
}

.article-content :deep(p) {
  text-indent: 2em;
}

.article-content :deep(a) {
  color: var(--md-link);
  text-decoration: none;
}

.article-content :deep(a):hover {
  text-decoration: underline;
}

.article-content :deep(blockquote) {
  padding: 0 1em;
  color: var(--md-muted);
  border-left: 4px solid var(--md-border);
}

.article-content :deep(code) {
  padding: 0.2em 0.4em;
  font-size: 85%;
  background: var(--md-inline-code);
  border-radius: 6px;
}

.article-content :deep(pre) {
  --md-code-header-height: 56px;
  --md-code-footer-height: 24px;

  position: relative;
  box-sizing: border-box;
  max-height: 256px;
  padding: var(--md-code-header-height) 16px 16px;
  overflow-x: auto;
  overflow-y: clip;
  font-size: 1em;
  line-height: 1.45;
  background: var(--md-code-bg);
  border-radius: calc(var(--ui-radius) * 3);
}

.article-content :deep(.code-header) {
  position: absolute;
  z-index: 1;
  top: 0;
  right: 0;
  left: 0;
  display: flex;
  min-height: 40px;
  align-items: center;
  justify-content: space-between;
  padding: 4px 8px 4px 16px;
  border-bottom: 1px solid var(--md-border);
}

.article-content :deep(.code-language) {
  color: var(--md-text);
  font-size: 0.9em;
  font-weight: 600;
}

.article-content :deep(.code-toolbar) {
  display: flex;
  align-items: center;
  gap: 4px;
}

.article-content :deep(.code-action) {
  display: inline-flex;
  width: 30px;
  height: 30px;
  align-items: center;
  justify-content: center;
  padding: 0;
  color: var(--md-muted);
  background: transparent;
  border: 0;
  border-radius: 6px;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: color 140ms ease;
}

.article-content :deep(.code-action:hover),
.article-content :deep(.code-action:active) {
  color: var(--md-heading);
  background: transparent;
}

.article-content :deep(.code-action:focus-visible) {
  outline: 2px solid var(--md-link);
  outline-offset: 2px;
}

.article-content :deep(.code-action svg) {
  display: block;
  width: 19px;
  height: 19px;
  transition: transform 220ms ease, opacity 180ms ease;
}

.article-content :deep(.code-action[data-code-action="toggle"].is-expanded svg) {
  transform: rotate(180deg);
  opacity: 0.75;
}

.article-content :deep(.code-action:hover svg) {
  opacity: 0.75;
}

.article-content :deep(.code-copy-status) {
  color: var(--md-muted);
  font-size: 12px;
}

.article-content :deep(pre.is-expandable) {
  padding-bottom: 24px;
}

.article-content :deep(pre.is-expandable.is-expanded) {
  max-height: none;
  padding-bottom: calc(var(--md-code-footer-height) + 16px);
  overflow: visible;
}

.article-content :deep(pre.is-expandable:not(.is-expanded) code) {
  max-height: calc(256px - var(--md-code-header-height) - var(--md-code-footer-height) - 2px);
  overflow: hidden;
}

.article-content :deep(pre.is-expanded code) {
  max-height: none;
  overflow: visible;
}

.article-content :deep(.code-footer) {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 1;
  display: grid;
  box-sizing: border-box;
  height: 24px;
  place-items: center;
  background: transparent;
  box-shadow: 0 -2px 8px var(--md-footer-shadow);
}

.article-content :deep(.code-footer .code-action) {
  width: 22px;
  height: 22px;
  margin: 0;
}

.article-content :deep(pre.is-expanded .code-footer) {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 24px;
  margin: 0;
  padding: 0;
  background: transparent;
}

.article-content :deep(pre code) {
  display: block;
  box-sizing: border-box;
  max-width: 100%;
  font-size: inherit;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  padding: 0;
  background: transparent;
}

.article-content :deep(pre code > .line) {
  display: grid;
  grid-template-columns: 3em minmax(0, 1fr);
  column-gap: 1em;
  align-items: stretch;
}

.article-content :deep(.line-content) {
  display: block;
  min-width: 0;
  padding-left: var(--code-indent, 0ch);
  text-indent: calc(0ch - var(--code-indent, 0ch));
  tab-size: 4;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.article-content :deep(.line-number) {
  display: flex;
  box-sizing: border-box;
  align-items: flex-start;
  justify-content: flex-end;
  padding-right: 0.75em;
  color: var(--md-muted);
  text-align: right;
  user-select: none;
  border-right: 1px solid var(--md-border);
}

.article-content :deep(table) {
  width: 100%;
  border-spacing: 0;
  border-collapse: collapse;
}

.article-content :deep(th),
.article-content :deep(td) {
  padding: 6px 13px;
  border: 1px solid var(--md-border);
}

.article-content :deep(th) {
  font-weight: 600;
  background: var(--md-table-header);
  border-bottom-width: 2px;
}

.article-content :deep(tr:nth-child(2n)) {
  background: var(--md-table-row);
}

.article-content :deep(hr) {
  height: 1px;
  margin: 24px 0;
  background: var(--md-border);
  border: 0;
}

.article-content :deep(img) {
  max-width: 100%;
  border-radius: 6px;
}

@media (prefers-reduced-motion: reduce) {
  .article-content :deep(.code-action svg) {
    transition: none;
  }
}
</style>
