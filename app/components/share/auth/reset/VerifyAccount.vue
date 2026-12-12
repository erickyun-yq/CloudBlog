<script setup lang="ts">
import * as v from 'valibot'
import type { FormSubmitEvent } from '@nuxt/ui'
import { isValidEmail, isValidVerifyCode } from '~~/shared/utils/auth-validation'
import type { RequestCodeResult } from '~~/shared/types/auth'

/**
 * Valibot schema for form validation.
 * It checks that the email is valid and that the verification code is exactly 6 digits.
 */
const state = reactive({
  email: '',
  verifyCode: ''
})

const schema = v.object({
  email: v.pipe(
    v.string(),
    v.check(value => value.length === 0 || isValidEmail(value.trim()), $t('invalidEmail'))
  ),
  verifyCode: v.pipe(
    v.string(),
    v.check(value => value.length === 0 || isValidVerifyCode(value.trim()), $t('invalidVerifyCode'))
  )
})
type Schema = v.InferOutput<typeof schema>
const isEmailValid = computed(() => isValidEmail(state.email.trim()))
const isVerifyCodeValid = computed(() => isValidVerifyCode(state.verifyCode.trim()))
const isLoginDisabled = computed(() => !isEmailValid.value || !isVerifyCodeValid.value)

/**
 * Change status passed in by parent component.
 * @param verifyAccountErr - The error message for verification account issues.
 * @param requestCode - A function to request a verification code for the given email.
 */
const props = defineProps<{
  verifyAccountErr?: string
  requestCode: (email: string) => Promise<RequestCodeResult>
}>()

/**
 * Emits events to parent component.
 * @event verify-account - Emitted when the user submits the form with a valid email and verification code.
 * @event clear-errors - Emitted when the user starts typing in the email or verification code
 * @event cancel - Emitted when the user cancels the verification process.
 */
const emit = defineEmits<{
  'verify-account': [payload: { email: string, verifyCode: string }]
  'clear-errors': []
  'cancel': [payload: {
    isCancel: boolean
  }]
}>()

const requestCodeError = ref('')
const isRequestingCode = ref(false)

const clearEmailErrors = () => {
  requestCodeError.value = ''
  emit('clear-errors')
}

const getRequestCodeErrorMessage = (error: unknown) => {
  if (typeof error === 'object' && error !== null && 'data' in error) {
    const data = error.data
    if (typeof data === 'object' && data !== null && 'message' in data && typeof data.message === 'string') {
      return data.message
    }
  }

  return $t('requestCodeFailed')
}

/**
 * Handles the countdown timer for requesting a new verification code.
 */
const codeCountdown = ref(0)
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

const onRequestCode = async () => {
  if (!isEmailValid.value || isRequestingCode.value || codeCountdown.value > 0) {
    return
  }

  requestCodeError.value = ''
  const requestedEmail = state.email.trim()
  isRequestingCode.value = true
  try {
    const result = await props.requestCode(requestedEmail)
    if (!result.success) {
      requestCodeError.value = result.message
      return
    }

    if (state.email.trim() === requestedEmail) {
      startCodeCountdown()
    }
  }
  catch (error) {
    requestCodeError.value = getRequestCodeErrorMessage(error)
  }
  finally {
    isRequestingCode.value = false
  }
}

const onSubmit = (event: FormSubmitEvent<Schema>) => {
  const email = event.data.email.trim()
  const verifyCode = event.data.verifyCode.trim()
  if (!isValidEmail(email) || !isValidVerifyCode(verifyCode)) {
    return
  }

  emit('verify-account', { email, verifyCode })
}

const onCancel = () => {
  emit('cancel', { isCancel: true })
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
          focus-visible:ring-blue-500 focus-visible:outline-none  ring-[0.34px]`,
          trailing: `pe-1`,
        }"
        @update:model-value="clearEmailErrors"
      />
    </UFormField>

    <UFormField
      name="verifyCode"
      size="md"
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
        @update:model-value="emit('clear-errors')"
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

    <div class="mx-auto w-[72%] min-w-36 max-sm:w-62 space-y-1">
      <p
        v-if="requestCodeError"
        class="text-left text-[.8rem] text-red-500"
      >
        {{ requestCodeError }}
      </p>
      <p
        v-if="props.verifyAccountErr"
        class="text-left text-[.8rem] text-red-500"
      >
        {{ props.verifyAccountErr }}
      </p>
    </div>
    <div class="flex justify-center items-center">
      <UButton
        type="submit"
        :disabled="isLoginDisabled"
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