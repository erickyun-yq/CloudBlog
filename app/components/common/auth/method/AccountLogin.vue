<script setup lang="ts">
import * as v from 'valibot'
import type { FormSubmitEvent } from '@nuxt/ui'
import {
  hasLowercase, hasUppercase, hasWhitespace,
  isValidLoginAccount, isValidLoginPassword
} from '~~/shared/utils/auth-validation'

/**
 * Verify login account and password
 */
const schema = v.object({
  account: v.pipe(
    v.string(),
    v.check(value => value.length === 0 || isValidLoginAccount(value), $t('invalidLoginAccount'))
  ),
  password: v.pipe(
    v.string(),
    v.check(value => value.length === 0 || hasUppercase(value), $t('passwordNeedsUppercase')),
    v.check(value => value.length === 0 || hasLowercase(value), $t('passwordNeedsLowercase')),
    v.check(value => !hasWhitespace(value), $t('passwordNoWhitespace'))
  )
})
type Schema = v.InferOutput<typeof schema>

/**
 * Parents component will handle the login process using account and password.
 * It provides form validation, error handling, and emits events for login actions.
 * @param loginError - Optional error message to display for login failures.
 */
const props = defineProps<{
  loginError?: string
}>()

/**
 * Emits events for the AccountLogin component.
 * @event 'login' - Emitted when the user submits the login form with account and password.
 * @event 'clear-errors' - Emitted to clear any existing error messages.
 */
const emit = defineEmits<{
  'login': [payload: { account: string, password: string }]
  'clear-errors': []
}>()

const state = reactive({
  account: '',
  password: ''
})

const showPassword = ref(false)
const isSubmitDisabled = computed(() => !state.account.trim() || !state.password.trim())

function onSubmit(event: FormSubmitEvent<Schema>) {
  if (!isValidLoginAccount(event.data.account) || !isValidLoginPassword(event.data.password)) {
    return
  }

  emit('login', event.data)
}
</script>

<template>
  <UForm
    :schema="schema"
    :state="state"
    class="space-y-4"
    @submit="onSubmit"
  >
    <UFormField
      name="account"
      size="sm"
      class="mx-auto w-[72%] min-w-36 max-sm:w-62"
      :ui="{ error: 'text-left' }"
    >
      <UInput
        v-model="state.account"
        name="username"
        autocomplete="username"
        maxlength="64"
        class="w-full"
        size="md"
        :placeholder="$t('account')"
        :ui="{
          base: `
            h-10 rounded-lg bg-transparent placeholder:text-[14px] ring-[0.34px]
          hover:ring-blue-500 focus-visible:ring-blue-500 focus-visible:outline-none`,
          trailing: `pe-1`,
        }"
        @update:model-value="emit('clear-errors')"
      />
    </UFormField>
    <UFormField
      name="password"
      size="sm"
      class="mx-auto w-[72%] min-w-36 max-sm:w-62"
      :ui="{ error: 'text-left' }"
    >
      <UInput
        v-model="state.password"
        name="password"
        autocomplete="current-password"
        maxlength="48"
        class="w-full"
        size="md"
        :placeholder="$t('password')"
        :type="showPassword ? 'text' : 'password'"
        :ui="{
          base: `
            h-10 rounded-lg bg-transparent placeholder:text-[14px] placeholder:tracking-normal
            ring-[0.34px] hover:ring-blue-500 focus-visible:ring-blue-500 focus-visible:outline-none
            ${showPassword ? '' : 'tracking-[-4px]'}`,
          trailing: `pe-1`,
        }"
        @update:model-value="emit('clear-errors')"
      >
        <template #trailing>
          <UButton
            type="button"
            color="neutral"
            variant="link"
            size="lg"
            :icon="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
            :aria-label="showPassword ? 'Hide password' : 'Show password'"
            :aria-pressed="showPassword"
            aria-controls="password"
            @click="showPassword = !showPassword"
          />
        </template>
      </UInput>
    </UFormField>
    <p
      v-if="props.loginError"
      class="text-left text-[.8rem] text-red-500 mx-auto w-[72%] min-w-36 max-sm:w-62"
    >
      {{ props.loginError }}
    </p>
    <UButton
      type="submit"
      :disabled="isSubmitDisabled"
      class="
        w-[72%] h-9 min-w-36 max-sm:w-62 rounded-full text-[1rem] max-sm:text-sm
        line-flex items-center justify-center bg-blue-600 text-white
        enabled:hover:bg-blue-700 active:bg-blue-700
        disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-blue-600
      "
    >
      {{ $t('login') }}
    </UButton>
  </UForm>
</template>

<style scoped>
:deep(input:-webkit-autofill),
:deep(input:-webkit-autofill:hover),
:deep(input:-webkit-autofill:focus),
:deep(input:-webkit-autofill:active),
:deep(input:autofill) {
  transition: background-color 999999s ease-out 0s;
  -webkit-text-fill-color: var(--ui-text) !important;
  caret-color: var(--ui-text);
}
</style>
