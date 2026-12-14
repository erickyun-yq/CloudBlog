<script setup lang="ts">
const logoProps = defineProps<{
  type: string
}>()
</script>

<template>
  <div class="flex justify-center items-center">
    <Icon
      name="my-icon:logo-auth"
      class="h-24 w-22"
      aria-hidden="true"
    />
    <div
      v-if="logoProps.type === 'login-type'"
      class="text-center"
    >
      <p class="text-xl">
        {{ $t('authLogo') }}
      </p>
    </div>
    <div
      v-if="logoProps.type === 'forget-type'"
      class="text-center"
    >
      <p class="text-xl">
        {{ $t('forgetLogo') }}
      </p>
    </div>
    <div
      v-if="logoProps.type === 'register-type'"
      class="text-center"
    >
      <p class="text-xl">
        {{ $t('signUpLogo') }}
      </p>
    </div>
  </div>
</template>
