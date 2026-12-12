<script setup lang="ts">
import * as v from 'valibot'
import type { FormSubmitEvent } from '@nuxt/ui'
import {
  hasAllowedPasswordSpecialCharacter, hasOnlyAllowedPasswordCharacters,
  hasLowercase, hasUppercase, isValidResetPassword,
  RESET_PASSWORD_MAX_LENGTH
} from '~~/shared/utils/auth-validation'

const showNewPassword = ref(false)
const showConfirmPassword = ref(false)
const newPasswordTouched = ref(false)
const confirmPasswordTouched = ref(false)

/**
 * Verification schema for the reset password form using Valibot.
 * It checks that the new password meets the required criteria and that the confirmation password matches.
 */
const schema = v.object({
  newPassword: v.pipe(
    v.string(),
    v.check(value => !value || value.length >= 8, $t('passwordMinLength')),
    v.check(value => !value || value.length <= RESET_PASSWORD_MAX_LENGTH, $t('passwordMaxLength')),
    v.check(value => !value || hasUppercase(value), $t('passwordNeedsUppercase')),
    v.check(value => !value || hasLowercase(value), $t('passwordNeedsLowercase')),
    v.check(value => !value || hasAllowedPasswordSpecialCharacter(value), $t('passwordNeedsSpecialCharacter')),
    v.check(value => !value || hasOnlyAllowedPasswordCharacters(value), $t('passwordAllowedCharacters'))
  ),
  confirmPassword: v.string()
})
type Schema = v.InferOutput<typeof schema>

const state = reactive({
  newPassword: '',
  confirmPassword: ''
})

const isNewPasswordValid = computed(() => isValidResetPassword(state.newPassword))
const passwordsMismatch = computed(() =>
  state.confirmPassword.length > 0 && state.newPassword !== state.confirmPassword
)

/**
 * Change status passed in by parent component.
 * @param isSubmitting - Whether the form is currently submitting.
 * @param isResetPasswordError - Whether there is an error with the reset password.
 */
const props = withDefaults(defineProps<{
  resetPasswordError?: string
  isSubmitting?: boolean
}>(), {
  isSubmitting: false
})

const isSubmitDisabled = computed(() =>
  !state.newPassword
  || !state.confirmPassword
  || !isNewPasswordValid.value
  || passwordsMismatch.value
  || props.isSubmitting
)

/**
 * Submit callback to parent class information.
 * @event reset-password - Emits the new password to the parent component for processing.
 * @event cancel - Emits a cancel event to the parent component to handle cancellation.
 * @event clear-reset-password-error - Emits an event to clear any reset password errors in the parent component.
 */
const emit = defineEmits<{
  'reset-password': [payload: { newPassword: string }]
  'cancel': []
  'clear-reset-password-error': []
}>()

const onSubmit = (event: FormSubmitEvent<Schema>) => {
  if (
    !event.data.newPassword
    || !event.data.confirmPassword
    || !isValidResetPassword(event.data.newPassword)
    || event.data.newPassword !== event.data.confirmPassword
  ) {
    return
  }

  emit('reset-password', { newPassword: event.data.newPassword })
}

const onNewPasswordEntry = () => {
  newPasswordTouched.value = true
  emit('clear-reset-password-error')
}

const onConfirmPasswordEntry = () => {
  confirmPasswordTouched.value = true
  emit('clear-reset-password-error')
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
      v-auto-animate
      name="newPassword"
      size="sm"
      class="mx-auto w-[72%] min-w-36 max-sm:w-62"
      :ui="{ error: 'text-left' }"
    >
      <UInput
        v-model="state.newPassword"
        name="new-password"
        autocomplete="new-password"
        class="w-full"
        size="md"
        :placeholder="$t('newPassword')"
        :maxlength="RESET_PASSWORD_MAX_LENGTH"
        :type="showNewPassword ? 'text' : 'password'"
        :ui="{
          base: `
            h-10 rounded-lg bg-transparent placeholder:text-[14px] placeholder:tracking-normal
            ring-[0.34px] hover:ring-blue-500 focus-visible:ring-blue-500 focus-visible:outline-none
            ${showNewPassword ? '' : 'tracking-[-4px]'}`,
          trailing: 'pe-1',
        }"
        @update:model-value="onNewPasswordEntry"
        @blur="newPasswordTouched = true"
      >
        <template #trailing>
          <UButton
            type="button"
            color="neutral"
            variant="link"
            size="lg"
            :icon="showNewPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
            :aria-label="showNewPassword ? 'Hide password' : 'Show password'"
            :aria-pressed="showNewPassword"
            aria-controls="new-password"
            @click="showNewPassword = !showNewPassword"
          />
        </template>
      </UInput>
      <div v-auto-animate>
        <p
          v-if="newPasswordTouched && !state.newPassword"
          class="text-left text-[.8rem] text-red-500"
        >
          {{ $t('newPassword') }}
        </p>
      </div>
    </UFormField>

    <UFormField
      v-auto-animate
      name="confirmPassword"
      size="sm"
      class="mx-auto w-[72%] min-w-36 max-sm:w-62"
      :ui="{ error: 'text-left' }"
    >
      <UInput
        v-model="state.confirmPassword"
        name="confirm-new-password"
        autocomplete="new-password"
        class="w-full"
        size="md"
        :placeholder="$t('confirmNewPassword')"
        :maxlength="RESET_PASSWORD_MAX_LENGTH"
        :type="showConfirmPassword ? 'text' : 'password'"
        :ui="{
          base: `
            h-10 rounded-lg bg-transparent placeholder:text-[14px] placeholder:tracking-normal
            ring-[0.34px] hover:ring-blue-500 focus-visible:ring-blue-500 focus-visible:outline-none
            ${showConfirmPassword ? '' : 'tracking-[-4px]'}`,
          trailing: 'pe-1',
        }"
        @update:model-value="onConfirmPasswordEntry"
        @blur="confirmPasswordTouched = true"
      >
        <template #trailing>
          <UButton
            type="button"
            color="neutral"
            variant="link"
            size="lg"
            :icon="showConfirmPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
            :aria-label="showConfirmPassword ? 'Hide password' : 'Show password'"
            :aria-pressed="showConfirmPassword"
            aria-controls="confirm-new-password"
            @click="showConfirmPassword = !showConfirmPassword"
          />
        </template>
      </UInput>
      <div v-auto-animate>
        <p
          v-if="confirmPasswordTouched && !state.confirmPassword"
          class="text-left text-[.8rem] text-red-500"
        >
          {{ $t('confirmNewPassword') }}
        </p>
        <p
          v-if="passwordsMismatch"
          class="text-left text-[.8rem] text-red-500"
        >
          {{ $t('passwordsDoNotMatch') }}
        </p>
        <p
          v-if="props.resetPasswordError"
          class="text-left text-[.8rem] text-red-500"
        >
          {{ props.resetPasswordError }}
        </p>
      </div>
    </UFormField>

    <div class="flex justify-center items-center">
      <UButton
        type="submit"
        :disabled="isSubmitDisabled"
        class="
          w-[24%] h-9 min-w-14 rounded-full text-[1rem] max-sm:text-sm
          line-flex items-center justify-center bg-blue-600 text-white
          enabled:hover:bg-blue-700 active:bg-blue-700 mx-2
          disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-blue-600
        "
      >
        {{ $t('confirm') }}
      </UButton>
      <UButton
        type="button"
        class="
          w-[24%] h-9 min-w-14 rounded-full text-[1rem] max-sm:text-sm
          line-flex items-center justify-center bg-transparent text-blue-500
          active:bg-transparent mx-2 border border-blue-500 hover:text-blue-600
          disabled:cursor-not-allowed disabled:opacity-50 hover:border-blue-600
          hover:bg-transparent
        "
        @click="emit('cancel')"
      >
        {{ $t('cancel') }}
      </UButton>
    </div>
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
