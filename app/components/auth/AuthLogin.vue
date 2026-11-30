<script setup lang="ts">
import type { ToggleGroupItem } from '@nuxt/ui/components/ToggleGroup.vue'
import AccountLogin from './method/AccountLogin.vue'
import VerifyLogin from './method/VerifyLogin.vue'

type PasskeyAssertionPayload = {
  id: string
  rawId: string
  type: PublicKeyCredentialType
  response: {
    authenticatorData: string
    clientDataJSON: string
    signature: string
    userHandle: string | null
  }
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

const loginType = ref('account')

const isPasskeyAuthenticating = ref(false)
const passkeyError = ref('')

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
    passkeyError.value = ''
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

const onComponent = (value: string | undefined) => {
  if (value !== undefined) {
    emit('component', {
      componentType: value
    })
  }
}

const toBase64Url = (buffer: ArrayBuffer) => {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (const byte of bytes) {
    binary += String.fromCharCode(byte)
  }

  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '')
}

const completePasskeyLogin = async (options: PublicKeyCredentialRequestOptions) => {
  try {
    const credential = await navigator.credentials.get({ publicKey: options })
    if (!(credential instanceof PublicKeyCredential)) {
      throw new Error('No public-key credential was returned.')
    }

    if (!(credential.response instanceof AuthenticatorAssertionResponse)) {
      throw new Error('No authenticator assertion was returned.')
    }

    const { response } = credential
    // The authenticator returns a signed assertion; its private key never leaves the device.
    emit('passkey-assertion', {
      id: credential.id,
      rawId: toBase64Url(credential.rawId),
      type: 'public-key',
      response: {
        authenticatorData: toBase64Url(response.authenticatorData),
        clientDataJSON: toBase64Url(response.clientDataJSON),
        signature: toBase64Url(response.signature),
        userHandle: response.userHandle ? toBase64Url(response.userHandle) : null
      }
    })
  }
  catch {
    passkeyError.value = $t('passkeyFailed')
  }
  finally {
    isPasskeyAuthenticating.value = false
  }
}

const onPasskeyLogin = () => {
  if (isPasskeyAuthenticating.value) {
    return
  }

  passkeyError.value = ''
  if (
    typeof window === 'undefined'
    || !window.isSecureContext
    || typeof PublicKeyCredential === 'undefined'
    || typeof navigator === 'undefined'
    || !navigator.credentials?.get
  ) {
    passkeyError.value = $t('passkeyUnavailable')
    return
  }

  isPasskeyAuthenticating.value = true
  emit('request-passkey-options', {
    onSuccess: (options) => {
      void completePasskeyLogin(options)
    },
    onError: (message) => {
      isPasskeyAuthenticating.value = false
      passkeyError.value = message
    }
  })
}
</script>

<template>
  <UToggleGroup
    :model-value="loginType"
    :items="items"
    active-variant="solid"
    :ui="{
      root: 'mb-6',
      item: `
        text-lg max-sm:text-sm mx-3 px-0 rounded-none border-b-2 text-default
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

  <VerifyLogin
    v-else-if="loginType === 'verify'"
    :login-error="authProps.loginError"
    @login="onVerifyLogin"
    @request-code="onRequestCode"
    @clear-errors="clearLoginError"
  />

  <!-- Account recovery and registration links are only relevant to password login. -->
  <div
    v-if="loginType === 'account'"
    class="flex justify-between text-left text-sm mx-auto w-[72%] min-w-36 max-sm:w-62 mt-6"
  >
    <p
      class="text-blue-700 cursor-pointer"
      @click="onComponent('forgetPassword')"
    >
      {{ $t('forgetPassword') }}
    </p>
    <p>
      {{ $t('noAccount') }}
      <span
        class="text-blue-700 cursor-pointer"
        @click="onComponent('signUp')"
      >
        {{ $t('signUp') }}
      </span>
    </p>
  </div>

  <!-- Passkey authentication is delegated to the parent through the login event. -->
  <div v-if="loginType === 'passkey'">
    <UButton
      type="button"
      color="primary"
      icon="flowbite:fingerprint-solid"
      class="
        w-[72%] mt-6 h-9 min-w-36 max-sm:w-62 rounded-full text-[1rem] max-sm:text-sm line-flex
        items-center justify-center bg-blue-600 enabled:hover:bg-blue-700 disabled:hover:bg-blue-600
      active:bg-blue-700 text-white
      "
      :disabled="isPasskeyAuthenticating"
      @click="onPasskeyLogin"
    >
      <span class="mt-0.5">
        {{ isPasskeyAuthenticating ? $t('passkeyAuthenticating') : $t('passkeyLogin') }}
      </span>
    </UButton>
    <p
      v-if="passkeyError"
      class="text-left text-[.8rem] text-red-500 mt-1 mx-auto w-[72%] min-w-36 max-sm:w-62"
    >
      {{ passkeyError }}
    </p>
    <p
      v-if="authProps.passkeyStatus"
      class="text-left text-[.8rem] text-green-600 mt-1 mx-auto w-[72%] min-w-36 max-sm:w-62"
    >
      {{ authProps.passkeyStatus }}
    </p>
  </div>
</template>