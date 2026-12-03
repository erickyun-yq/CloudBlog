<script setup lang="ts">
type AuthAction = 'forget-type' | 'register-type'

const emit = defineEmits<{
  component: [payload: { componentType: AuthAction }]
}>()

const onAction = (componentType: AuthAction) => {
  emit('component', { componentType })
}
</script>

<template>
  <div
    class="
      flex justify-between text-left text-sm mx-auto w-[72%]
      min-w-36 max-sm:w-62 mt-2.5 max-sm:justify-end"
  >
    <p
      class="text-blue-700 cursor-pointer"
      @click="onAction('forget-type')"
    >
      {{ $t('forgetPassword') }}
    </p>
    <p class="max-sm:hidden block">
      {{ $t('noAccount') }}
      <span
        class="text-blue-700 cursor-pointer"
        @click="onAction('register-type')"
      >
        {{ $t('signUp') }}
      </span>
    </p>
  </div>
  <div class="flex justify-center mt-6">
    <UButton
      type="submit"
      class="
        w-[72%] h-9 min-w-36 max-sm:w-62 rounded-full text-[1rem] max-sm:text-sm
        line-flex items-center justify-center text-blue-600 sm:hidden
        flex border border-blue-600 bg-transparent active:bg-transparent
      "
      @click="onAction('register-type')"
    >
      {{ $t('signUp') }}
    </UButton>
  </div>
</template>
