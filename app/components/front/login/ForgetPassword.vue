<script setup lang="ts">
import type { StepperItem } from '@nuxt/ui'
import RestPwd from '~/components/common/auth/reset/RestPwd.vue'
import VerifyAccount from '~/components/common/auth/reset/VerifyAccount.vue'
import type { RequestCodeResult } from '~~/shared/types/auth'
import { API_SUCCESS_CODE } from '~~/shared/types/api'
import type { ApiResult } from '~~/shared/types/api'

/**
 * Stepper items for the password reset process.
 * Each item represents a step in the process, with a title and an icon.
 */
const items = ref<StepperItem[]>([
  {
    title: $t('forgetIdentity'),
    icon: 'healthicons:1'
  },
  {
    title: $t('forgetReset'),
    icon: 'healthicons:2'
  },
])

/**
 * Handles the verification of the account using the provided email and verification code.
 * @param payload - An object containing the email and verification code.
 */
const emit = defineEmits<{
  component: [payload: {
    componentType: string
  }]
}>()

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
 * handles the request for a verification code and form submission or cancellation events.
 */
const progress = ref(false)
const verifyAccountError = ref('')
const resetPasswordError = ref('')
const isSubmittingPassword = ref(false)

const handleRequestCode = async (email: string): Promise<RequestCodeResult> => {
  // Demo only: replace this block with the password-reset code API request.
  console.log('[demo] request password reset code', email)
  return { success: true }
}

const handleVerifyAccount = async (payload: { email: string, verifyCode: string }) => {
  verifyAccountError.value = ''
  progress.value = true

  try {
    const result = await $fetch<ApiResult<unknown>>('/api/verify/account', {
      method: 'POST',
      body: payload
    })

    if (result.code !== API_SUCCESS_CODE) {
      verifyAccountError.value = result.message || $t('invalidVerifyCode')
      return
    }

    progress.value = true
    verifyAccountError.value = ''
  }
  catch (error) {
    verifyAccountError.value = getRequestErrorMessage(error, $t('invalidVerifyCode'))
  }
}

const clearVerifyAccountError = () => {
  verifyAccountError.value = ''
}

const handleResetPassword = async (payload: { newPassword: string }) => {
  resetPasswordError.value = ''
  isSubmittingPassword.value = true
  try {
    const result = await $fetch<ApiResult<unknown>>('/api/auth/reset-password', {
      method: 'POST',
      body: payload
    })

    if (result.code !== API_SUCCESS_CODE) {
      resetPasswordError.value = result.message || $t('resetPasswordFailed')
      return
    }

    emit('component', { componentType: 'login-type' })
  }
  catch (error) {
    resetPasswordError.value = getRequestErrorMessage(error, $t('resetPasswordFailed'))
  }
  finally {
    isSubmittingPassword.value = false
  }
}

/**
 * Handles the cancellation of the reset password process.
 * Resets the error state and progress indicator.
 */
const onCancelResetPassword = () => {
  resetPasswordError.value = ''
  progress.value = false
}

const onCancel = (payload: { isCancel: boolean }) => {
  if (payload.isCancel) {
    emit('component', {
      componentType: 'login-type'
    })
  }
}
</script>

<template>
  <UStepper
    size="md"
    :model-value="progress ? 2 : 1"
    disabled
    :items="items"
    :ui="{
      root: 'w-66 mx-auto mt-2.5 mb-8',
      trigger: `
        focus-visible:outline-none focus-visible:ring-0 ring-0
        group-data-[state=active]:bg-transparent
        group-data-[state=completed]:bg-transparent
      `,
      indicator: !progress
        ? `rounded-full ring-0 border-none group-data-[state=completed]:bg-blue-600
         group-data-[state=active]:bg-blue-300 dark:group-data-[state=active]:bg-blue-900`
        : `rounded-full ring-0 border-none group-data-[state=active]:bg-blue-600
         group-data-[state=completed]:bg-blue-600`,
      icon: 'size-6',
      separator: progress
        ? `insert-e-[calc(50%+28px)] insert-t-[calc(-50%+28px)] bg-gray-600
         group-data-[state=completed]:bg-gray-600`
        : `insert-e-[calc(50%+28px)] insert-t-[calc(-50%+28px)] bg-gray-300
         group-data-[state=completed]:bg-gray-300`,
      title: 'text-[1rem]',
    }"
  />
  <VerifyAccount
    v-if="!progress"
    :verify-account-err="verifyAccountError"
    :request-code="handleRequestCode"
    @verify-account="handleVerifyAccount"
    @clear-errors="clearVerifyAccountError"
    @cancel="onCancel"
  />
  <RestPwd
    v-if="progress"
    :reset-password-error="resetPasswordError"
    :is-submitting="isSubmittingPassword"
    @reset-password="handleResetPassword"
    @clear-reset-password-error="resetPasswordError = ''"
    @cancel="onCancelResetPassword"
  />
</template>