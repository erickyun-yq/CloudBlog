<script setup lang="ts">
import type { ToggleGroupItem } from '@nuxt/ui/components/ToggleGroup.vue'
import AccountLogin from '~/components/common/auth/method/AccountLogin.vue'
import PasskeyLogin from '~/components/common/auth/method/PasskeyLogin.vue'
import VerifyLogin from '~/components/common/auth/method/VerifyLogin.vue'
import AuthActions from '~/components/common/auth/AuthActions.vue'
import { API_SUCCESS_CODE } from '~~/shared/types/api'
import type { ApiResult } from '~~/shared/types/api'
import type { PasskeyAssertionPayload, PasskeyRequestOptionsResult } from '~~/shared/types/passkey'
import type { RequestCodeResult } from '~~/shared/types/auth'

type LoginPayload = {
  account: string
  password: string
  verifyCode: string
  loginType: string
}

const items = ref<ToggleGroupItem[]>([
  {
    label: $t('accountLogin'),
    value: 'account'
  },
  {
    label: $t('verifyCode'),
    value: 'verify'
  },
  {
    label: $t('passKey'),
    value: 'passkey'
  }
])

const onComponent = (payload: { componentType: 'forget-type' | 'register-type' }) => {
  emit('component', payload)
}


const loginType = ref('account')
const loginError = ref('')
const passkeyStatus = ref('')

const emit = defineEmits<{
  'component': [payload: {
    componentType: string
  }]
  'login-success': []
}>()

const getLoginErrorMessage = (error: unknown) => {
  if (typeof error === 'object' && error !== null && 'data' in error) {
    const data = error.data
    if (typeof data === 'object' && data !== null && 'message' in data && typeof data.message === 'string') {
      return data.message
    }
  }

  return $t('loginFailed')
}

const handleLogin = async (payload: LoginPayload) => {
  loginError.value = ''

  try {
    const result = await $fetch<ApiResult<{ username: string }>>('/api/auth/login', {
      method: 'POST',
      body: payload
    })

    if (result.code !== API_SUCCESS_CODE) {
      loginError.value = result.message || $t('loginFailed')
      return
    }

    emit('login-success')
  }
  catch (error) {
    loginError.value = getLoginErrorMessage(error)
  }
}

const requestCode = async (email: string): Promise<RequestCodeResult> => {
  // Demo only: replace this with the login-code API request.
  console.log('[demo] request login verification code', email)
  return { success: true }
}

const requestPasskeyOptions = async (): Promise<PasskeyRequestOptionsResult> => {
  passkeyStatus.value = ''
  if (typeof window === 'undefined' || !window.isSecureContext) {
    return { success: false, message: $t('passkeyUnavailable') }
  }

  // Demo only: production must obtain a fresh challenge from the authentication server.
  try {
    const challenge = new ArrayBuffer(32)
    window.crypto.getRandomValues(new Uint8Array(challenge))
    return {
      success: true,
      options: {
        challenge,
        rpId: window.location.hostname,
        timeout: 60_000,
        userVerification: 'preferred'
      }
    }
  }
  catch {
    return { success: false, message: $t('passkeyFailed') }
  }
}

const clearErrors = () => {
  loginError.value = ''
  passkeyStatus.value = ''
}

const onLoginType = (value: string | undefined) => {
  if (value !== undefined && value !== loginType.value) {
    loginType.value = value
    clearErrors()
  }
}

const onVerifyLogin = (payload: { email: string, verifyCode: string }) => handleLogin({
  account: payload.email,
  password: '',
  verifyCode: payload.verifyCode,
  loginType: 'verify'
})

const onAccountLogin = (payload: { account: string, password: string }) => handleLogin({
  ...payload,
  verifyCode: '',
  loginType: 'account'
})

const onPasskeyAssertion = (assertion: PasskeyAssertionPayload) => {
  passkeyStatus.value = assertion.response.signature
    ? $t('passkeyAssertionReady')
    : $t('passkeyFailed')
}
</script>

<template>
  <UToggleGroup
    :model-value="loginType"
    :items="items"
    active-variant="solid"
    :ui="{
      root: 'mb-6 flex w-full justify-center gap-8 max-sm:gap-6',
      item: `
        text-lg max-sm:text-[1rem] px-0 rounded-none border-b-2 text-default
        border-transparent hover:bg-transparent active:bg-transparent
      data-[state=on]:border-blue-700 data-[state=on]:text-blue-700
        data-[state=on]:bg-transparent`,
    }"
    @update:model-value="onLoginType($event?.toString())"
  />

  <AccountLogin
    v-if="loginType === 'account'"
    :login-error="loginError"
    @login="onAccountLogin"
    @clear-errors="clearErrors"
  />

  <AuthActions
    v-if="loginType === 'account'"
    @component="onComponent"
  />

  <VerifyLogin
    v-else-if="loginType === 'verify'"
    :login-error="loginError"
    :request-code="requestCode"
    @login="onVerifyLogin"
    @clear-errors="clearErrors"
  />

  <PasskeyLogin
    v-if="loginType === 'passkey'"
    :passkey-status="passkeyStatus"
    :request-passkey-options="requestPasskeyOptions"
    @passkey-assertion="onPasskeyAssertion"
  />
</template>