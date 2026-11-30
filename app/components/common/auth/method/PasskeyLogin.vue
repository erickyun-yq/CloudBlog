<script setup lang="ts">
import type { PasskeyAssertionPayload } from '~~/shared/types/passkey'

const props = defineProps<{
  passkeyStatus?: string
}>()

const emit = defineEmits<{
  'request-passkey-options': [payload: {
    onSuccess: (options: PublicKeyCredentialRequestOptions) => void
    onError: (message: string) => void
  }]
  'passkey-assertion': [payload: PasskeyAssertionPayload]
}>()

const isPasskeyAuthenticating = ref(false)
const passkeyError = ref('')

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
  <div>
    <UButton
      type="button"
      color="primary"
      icon="flowbite:fingerprint-solid"
      class="
        w-[72%] mt-6 h-9 min-w-36 max-sm:w-62 rounded-full text-[1rem] max-sm:text-sm line-flex
        items-center justify-center bg-blue-600 enabled:hover:bg-blue-700 disabled:hover:bg-blue-600
        active:bg-blue-700 text-white enabled:bg-blue-700
      "
      :disabled="isPasskeyAuthenticating"
      @click="onPasskeyLogin"
    >
      <span class="mt-0.5">
        {{ isPasskeyAuthenticating ? $t('passkeyAuthenticating') : $t('passkeyLogin') }}
      </span>
    </UButton>
    <p
      v-if="passkeyError || props.passkeyStatus"
      class="text-left text-[.8rem] mt-1 mx-auto w-[72%] min-w-36 max-sm:w-62"
      :class="passkeyError ? 'text-red-500' : 'text-green-600'"
    >
      {{ passkeyError || props.passkeyStatus }}
    </p>
  </div>
</template>