<script setup lang="ts">
import type { StepperItem } from '@nuxt/ui'
import VerifyAccount from '~/components/common/auth/reset/VerifyAccount.vue'
import { API_SUCCESS_CODE } from '~~/shared/types/api'
import type { ApiResult } from '~~/shared/types/api'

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

const emit = defineEmits<{
  component: [payload: {
    componentType: string
  }]
}>()

const verifyAccountError = ref('')

const getVerifyAccountErrorMessage = (error: unknown) => {
  if (typeof error === 'object' && error !== null && 'data' in error) {
    const data = error.data
    if (typeof data === 'object' && data !== null && 'message' in data && typeof data.message === 'string') {
      return data.message
    }
  }

  return $t('invalidVerifyCode')
}

const handleVerifyAccount = async (payload: { email: string, verifyCode: string }) => {
  verifyAccountError.value = ''

  try {
    const result = await $fetch<ApiResult<unknown>>('/api/verify/account', {
      method: 'POST',
      body: payload
    })

    if (result.code !== API_SUCCESS_CODE) {
      verifyAccountError.value = result.message || $t('invalidVerifyCode')
      return
    }

    verifyAccountError.value = ''
  }
  catch (error) {
    verifyAccountError.value = getVerifyAccountErrorMessage(error)
  }
}

const handleRequestCode = (request: {
  email: string
  onSuccess: () => void
  onError: (message: string) => void
}) => {
  // Demo only: replace this block with the password-reset code API request.
  console.log('[demo] request password reset code', request.email)
  request.onSuccess()
}

const clearVerifyAccountError = () => {
  verifyAccountError.value = ''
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
    disabled
    :items="items"
    :ui="{
      root: 'w-66 mx-auto mt-2.5 mb-8',
      icon: 'size-6',
      separator: 'insert-e-[calc(50%+28px)] insert-t-[calc(-50%+28px)]',
      title: 'text-[1rem]',
    }"
  />
  <VerifyAccount
    :verify-account-err="verifyAccountError"
    @verify-account="handleVerifyAccount"
    @request-code="handleRequestCode"
    @clear-errors="clearVerifyAccountError"
    @cancel="onCancel"
  />
</template>