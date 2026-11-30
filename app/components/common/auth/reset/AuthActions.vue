<script setup lang="ts">
type AuthAction = 'forgetPassword' | 'signUp'

const emit = defineEmits<{
  component: [payload: { componentType: AuthAction }]
}>()

const onAction = (componentType: AuthAction) => {
  emit('component', { componentType })
}
</script>

<template>
  <div class="flex justify-between text-left text-sm mx-auto w-[72%] min-w-36 max-sm:w-62 mt-6">
    <p
      class="text-blue-700 cursor-pointer"
      @click="onAction('forgetPassword')"
    >
      {{ $t('forgetPassword') }}
    </p>
    <p>
      {{ $t('noAccount') }}
      <span
        class="text-blue-700 cursor-pointer"
        @click="onAction('signUp')"
      >
        {{ $t('signUp') }}
      </span>
    </p>
  </div>
</template>
