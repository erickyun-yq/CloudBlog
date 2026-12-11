<script setup lang="ts">
import HTooltip from '~/components/common/utils/HTooltip.vue'

const open = ref(false)

defineShortcuts({
  o: () => open.value = !open.value
})
</script>

<template>
  <UModal
    v-model:open="open"
    :ui="{
      overlay: `bg-(--ui-mask)/60`,
      content: `ring-0 w-[88dvw] h-[82dvh] max-w-6xl`,
    }"
  >
    <HTooltip
      v-slot="{ triggerProps }"
      :text="$t('console')"
    >
      <UButton
        v-bind="triggerProps"
        class="rounded-full max-w-8.5 max-h-8.5 ring-0 bg-transparent hover:bg-(--ui-nav-cpt-bg)"
        color="neutral"
        variant="subtle"
        icon="solar:widget-6-bold"
        :ui="{ leadingIcon: 'h-5.5 w-5.5' }"
      />
    </HTooltip>
    <template #content>
      <div class="flex flex-col gap-2.5 p-2.5">
        <span class="text-sm font-medium text-(--ui-text-2) dark:text-(--ui-text-2-dark)">
          {{ $t('console') }}
        </span>
      </div>
    </template>
  </UModal>
</template>
