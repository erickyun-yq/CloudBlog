<script setup lang="ts">
import * as v from 'valibot'
import type { FormSubmitEvent } from '@nuxt/ui'
import {
  hasAllowedPasswordSpecialCharacter, hasOnlyAllowedPasswordCharacters,
  hasLowercase, hasUppercase, isValidEmail, isValidResetPassword,
  isValidUsername, isValidVerifyCode, RESET_PASSWORD_MAX_LENGTH
} from '~~/shared/utils/auth-validation'
import type { RequestCodeResult } from '~~/shared/types/auth'
import { API_SUCCESS_CODE } from '~~/shared/types/api'
import type { ApiResult } from '~~/shared/types/api'

/**
 * Emits events for the RegisterAccount component.
 * @event 'component' - Emitted to switch the auth panel (e.g. back to login after registering).
 */
const emit = defineEmits<{
  'component': [payload: {
    componentType: string
  }]
}>()

const state = reactive({
  username: '',
  email: '',
  verifyCode: '',
  password: '',
  confirmPassword: ''
})

/**
 * Valibot schema for the registration form.
 * It checks the username, email, verification code, password strength and confirmation.
 */
const schema = v.object({
  username: v.pipe(
    v.string(),
    v.check(value => value.length === 0 || isValidUsername(value.trim()), $t('invalidLoginAccount'))
  ),
  email: v.pipe(
    v.string(),
    v.check(value => value.length === 0 || isValidEmail(value.trim()), $t('invalidEmail'))
  ),
  verifyCode: v.pipe(
    v.string(),
    v.check(value => value.length === 0 || isValidVerifyCode(value.trim()), $t('invalidVerifyCode'))
  ),
  password: v.pipe(
    v.string(),
    v.check(value => !value || value.length >= 8, $t('passwordMinLength')),
    v.check(value => !value || value.length <= RESET_PASSWORD_MAX_LENGTH, $t('passwordMaxLength')),
    v.check(value => !value || hasUppercase(value), $t('passwordNeedsUppercase')),
    v.check(value => !value || hasLowercase(value), $t('passwordNeedsLowercase')),
    v.check(value => !value || hasAllowedPasswordSpecialCharacter(value), $t('passwordNeedsSpecialCharacter')),
    v.check(value => !value || hasOnlyAllowedPasswordCharacters(value), $t('passwordAllowedCharacters'))
  ),
  confirmPassword: v.pipe(
    v.string(),
    v.check(value => !value || value === state.password, $t('passwordsDoNotMatch'))
  )
})
type Schema = v.InferOutput<typeof schema>

const showPassword = ref(false)
const showConfirmPassword = ref(false)
const passwordTouched = ref(false)
const confirmPasswordTouched = ref(false)

const isEmailValid = computed(() => isValidEmail(state.email.trim()))
const passwordsMismatch = computed(() =>
  state.confirmPassword.length > 0 && state.password !== state.confirmPassword
)

/**
 * Verification code request state and countdown timer.
 * It prevents multiple requests within a short period and provides user feedback.
 */
const codeCountdown = ref(0)
const isRequestingCode = ref(false)
let codeCountdownTimer: ReturnType<typeof setInterval> | undefined
const stopCodeCountdown = () => {
  if (codeCountdownTimer) {
    clearInterval(codeCountdownTimer)
    codeCountdownTimer = undefined
  }
  codeCountdown.value = 0
}

const startCodeCountdown = () => {
  stopCodeCountdown()
  codeCountdown.value = 60
  codeCountdownTimer = setInterval(() => {
    if (codeCountdown.value <= 1) {
      stopCodeCountdown()
      return
    }

    codeCountdown.value -= 1
  }, 1000)
}

const requestCodeError = ref('')
const registerError = ref('')
const isSubmitting = ref(false)

const isSubmitDisabled = computed(() =>
  !state.username.trim()
  || !isEmailValid.value
  || !isValidVerifyCode(state.verifyCode.trim())
  || !isValidResetPassword(state.password)
  || !state.confirmPassword
  || passwordsMismatch.value
  || isRequestingCode.value
  || isSubmitting.value
)

const getRequestErrorMessage = (error: unknown, fallback: string) => {
  if (typeof error === 'object' && error !== null && 'data' in error) {
    const data = error.data
    if (typeof data === 'object' && data !== null && 'message' in data && typeof data.message === 'string') {
      return data.message
    }
  }

  return fallback
}

/**
 * Requests a registration verification code for the provided email.
 * The request is handled inside this component, not by the parent modal.
 */
const requestCode = async (email: string): Promise<RequestCodeResult> => {
  // Demo only: replace this block with the register verification code API request.
  console.log('[demo] request register verification code', email)
  return { success: true }
}

const onRequestCode = async () => {
  if (!isEmailValid.value || isRequestingCode.value || codeCountdown.value > 0) {
    return
  }

  requestCodeError.value = ''
  const requestedEmail = state.email.trim()
  isRequestingCode.value = true
  try {
    const result = await requestCode(requestedEmail)
    if (!result.success) {
      requestCodeError.value = result.message
      return
    }

    if (state.email.trim() === requestedEmail) {
      startCodeCountdown()
    }
  }
  catch (error) {
    requestCodeError.value = getRequestErrorMessage(error, $t('requestCodeFailed'))
  }
  finally {
    isRequestingCode.value = false
  }
}

/**
 * Submits the registration request.
 * The request is handled inside this component, not by the parent modal.
 */
const handleRegister = async (payload: {
  username: string
  email: string
  verifyCode: string
  password: string
}) => {
  registerError.value = ''
  isSubmitting.value = true
  try {
    const result = await $fetch<ApiResult<unknown>>('/api/auth/register', {
      method: 'POST',
      body: payload
    })

    if (result.code !== API_SUCCESS_CODE) {
      registerError.value = result.message || $t('registerFailed')
      return
    }

    emit('component', { componentType: 'login-type' })
  }
  catch (error) {
    registerError.value = getRequestErrorMessage(error, $t('registerFailed'))
  }
  finally {
    isSubmitting.value = false
  }
}

const onSubmit = (event: FormSubmitEvent<Schema>) => {
  const username = event.data.username.trim()
  const email = event.data.email.trim()
  const verifyCode = event.data.verifyCode.trim()
  if (
    !isValidUsername(username)
    || !isValidEmail(email)
    || !isValidVerifyCode(verifyCode)
    || !isValidResetPassword(event.data.password)
    || event.data.password !== event.data.confirmPassword
  ) {
    return
  }

  handleRegister({ username, email, verifyCode, password: event.data.password })
}

const clearRegisterError = () => {
  registerError.value = ''
}

const clearEmailErrors = () => {
  requestCodeError.value = ''
  registerError.value = ''
}

const onCancel = () => {
  emit('component', { componentType: 'login-type' })
}

onBeforeUnmount(stopCodeCountdown)
</script>

<template>
  <UForm
    :schema="schema"
    :state="state"
    class="space-y-4"
    @submit="onSubmit"
  >
    <UFormField
      name="username"
      size="sm"
      class="mx-auto w-[72%] min-w-36 max-sm:w-62"
      :ui="{ error: 'text-left' }"
    >
      <UInput
        v-model="state.username"
        name="username"
        autocomplete="username"
        maxlength="64"
        class="w-full"
        size="md"
        :placeholder="$t('username')"
        :ui="{
          base: `
            h-10 rounded-lg bg-transparent placeholder:text-[14px] ring-[0.34px]
          hover:ring-blue-500 focus-visible:ring-blue-500 focus-visible:outline-none`,
          trailing: `pe-1`,
        }"
        @update:model-value="clearRegisterError"
      />
    </UFormField>

    <UFormField
      name="email"
      size="sm"
      class="mx-auto w-[72%] min-w-36 max-sm:w-62"
      :ui="{ error: 'text-left' }"
    >
      <UInput
        v-model="state.email"
        name="email"
        autocomplete="email"
        maxlength="64"
        class="w-full"
        type="email"
        size="md"
        :disabled="isRequestingCode"
        :placeholder="$t('email')"
        :ui="{
          base: `
            h-10 rounded-lg bg-transparent placeholder:text-[14px] hover:ring-blue-500
          focus-visible:ring-blue-500 focus-visible:outline-none ring-[0.34px]`,
          trailing: `pe-1`,
        }"
        @update:model-value="clearEmailErrors"
      />
    </UFormField>

    <UFormField
      name="verifyCode"
      size="sm"
      class="mx-auto w-[72%] min-w-36 max-sm:w-62"
      :ui="{ error: 'text-left' }"
    >
      <UInput
        v-model="state.verifyCode"
        name="one-time-code"
        autocomplete="one-time-code"
        class="w-full"
        inputmode="numeric"
        maxlength="6"
        size="md"
        :placeholder="$t('code')"
        :ui="{
          base: `
            h-10 rounded-lg bg-transparent placeholder:text-[14px] hover:ring-blue-500
          focus-visible:ring-blue-500 focus-visible:outline-none ring-[0.34px]`,
          trailing: 'pe-1',
        }"
        @update:model-value="clearRegisterError"
      >
        <template #trailing>
          <UButton
            type="button"
            :color="isEmailValid && codeCountdown === 0 && !isRequestingCode ? 'info' : 'neutral'"
            variant="link"
            class="px-2"
            :disabled="!isEmailValid || codeCountdown > 0 || isRequestingCode"
            @click="onRequestCode"
          >
            {{
              codeCountdown > 0
                ? $t('resendCodeCountdown', { seconds: codeCountdown })
                : isRequestingCode
                  ? $t('sendingCode')
                  : $t('getCode')
            }}
          </UButton>
        </template>
      </UInput>
    </UFormField>

    <UFormField
      v-auto-animate
      name="password"
      size="sm"
      class="mx-auto w-[72%] min-w-36 max-sm:w-62"
      :ui="{ error: 'text-left' }"
    >
      <UInput
        v-model="state.password"
        name="new-password"
        autocomplete="new-password"
        class="w-full"
        size="md"
        :placeholder="$t('password')"
        :maxlength="RESET_PASSWORD_MAX_LENGTH"
        :type="showPassword ? 'text' : 'password'"
        :ui="{
          base: `
            h-10 rounded-lg bg-transparent placeholder:text-[14px] placeholder:tracking-normal
            ring-[0.34px] hover:ring-blue-500 focus-visible:ring-blue-500 focus-visible:outline-none
            ${showPassword ? '' : 'tracking-[-4px]'}`,
          trailing: 'pe-1',
        }"
        @update:model-value="clearRegisterError"
        @blur="passwordTouched = true"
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
            aria-controls="new-password"
            @click="showPassword = !showPassword"
          />
        </template>
      </UInput>
      <div v-auto-animate>
        <p
          v-if="passwordTouched && !state.password"
          class="text-left text-[.8rem] text-red-500"
        >
          {{ $t('password') }}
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
        name="confirm-password"
        autocomplete="new-password"
        class="w-full"
        size="md"
        :placeholder="$t('confirmPassword')"
        :maxlength="RESET_PASSWORD_MAX_LENGTH"
        :type="showConfirmPassword ? 'text' : 'password'"
        :ui="{
          base: `
            h-10 rounded-lg bg-transparent placeholder:text-[14px] placeholder:tracking-normal
            ring-[0.34px] hover:ring-blue-500 focus-visible:ring-blue-500 focus-visible:outline-none
            ${showConfirmPassword ? '' : 'tracking-[-4px]'}`,
          trailing: 'pe-1',
        }"
        @update:model-value="clearRegisterError"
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
            aria-controls="confirm-password"
            @click="showConfirmPassword = !showConfirmPassword"
          />
        </template>
      </UInput>
      <div v-auto-animate>
        <p
          v-if="confirmPasswordTouched && !state.confirmPassword"
          class="text-left text-[.8rem] text-red-500"
        >
          {{ $t('confirmPassword') }}
        </p>
        <p
          v-if="passwordsMismatch"
          class="text-left text-[.8rem] text-red-500"
        >
          {{ $t('passwordsDoNotMatch') }}
        </p>
      </div>
    </UFormField>

    <div class="mx-auto w-[72%] min-w-36 max-sm:w-62 space-y-1">
      <p
        v-if="requestCodeError"
        class="text-left text-[.8rem] text-red-500"
      >
        {{ requestCodeError }}
      </p>
      <p
        v-if="registerError"
        class="text-left text-[.8rem] text-red-500"
      >
        {{ registerError }}
      </p>
    </div>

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
        {{ $t('register') }}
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
        @click="onCancel"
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
