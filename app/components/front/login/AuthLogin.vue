<script setup lang="ts">
import type { ToggleGroupItem } from '@nuxt/ui/components/ToggleGroup.vue'
import AccountLogin from '~/components/common/auth/method/AccountLogin.vue'
import PasskeyLogin from '~/components/common/auth/method/PasskeyLogin.vue'
import VerifyLogin from '~/components/common/auth/method/VerifyLogin.vue'
import AuthActions from '~/components/common/auth/reset/AuthActions.vue'
import type { PasskeyAssertionPayload } from '~~/shared/types/passkey'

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

const loginType = ref('account')

const authProps = defineProps<{
  loginError?: string
  componentType?: string
  passkeyStatus?: string
}>()

// The parent handles authentication and request-code transport.
const emit = defineEmits<{
  'login': [payload: {
    account: string
    password: string
    verifyCode: string
    loginType: string
  }]
  'component': [payload: {
    componentType: string
  }]
  'clear-errors': []
  'request-code': [payload: {
    email: string
    onSuccess: () => void
    onError: (message: string) => void
  }]
  'request-passkey-options': [payload: {
    onSuccess: (options: PublicKeyCredentialRequestOptions) => void
    onError: (message: string) => void
  }]
  'passkey-assertion': [payload: PasskeyAssertionPayload]
}>()

// Clear credentials, validation/server errors, and any active cooldown on mode changes.
const onLoginType = (value: string | undefined) => {
  if (value !== undefined && value !== loginType.value) {
    loginType.value = value
    emit('clear-errors')
  }
}

const clearLoginError = () => {
  emit('clear-errors')
}

const onVerifyLogin = (payload: { email: string, verifyCode: string }) => {
  emit('login', {
    account: payload.email,
    password: '',
    verifyCode: payload.verifyCode,
    loginType: 'verify'
  })
}

const onRequestCode = (request: {
  email: string
  onSuccess: () => void
  onError: (message: string) => void
}) => {
  emit('request-code', request)
}

const onAccountLogin = (payload: { account: string, password: string }) => {
  emit('login', {
    ...payload,
    verifyCode: '',
    loginType: 'account'
  })
}

const onComponent = (payload: { componentType: 'forget-type' | 'register-type' }) => {
  emit('component', payload)
}

const onRequestPasskeyOptions = (request: {
  onSuccess: (options: PublicKeyCredentialRequestOptions) => void
  onError: (message: string) => void
}) => {
  emit('request-passkey-options', request)
}

const onPasskeyAssertion = (assertion: PasskeyAssertionPayload) => {
  emit('passkey-assertion', assertion)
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
    :login-error="authProps.loginError"
    @login="onAccountLogin"
    @clear-errors="clearLoginError"
  />

  <AuthActions
    v-if="loginType === 'account'"
    @component="onComponent"
  />

  <VerifyLogin
    v-else-if="loginType === 'verify'"
    :login-error="authProps.loginError"
    @login="onVerifyLogin"
    @request-code="onRequestCode"
    @clear-errors="clearLoginError"
  />

  <PasskeyLogin
    v-if="loginType === 'passkey'"
    :passkey-status="authProps.passkeyStatus"
    @request-passkey-options="onRequestPasskeyOptions"
    @passkey-assertion="onPasskeyAssertion"
  />
</template>