<script setup lang="ts">
import AuthLogo from '~/components/front/navbar/login/AuthLogo.vue'
import OAuth from '~/components/common/auth/method/OAuth.vue'
import HTooltip from '~/components/common/utils/HTooltip.vue'
import AuthLogin from '~/components/front/navbar/login/AuthLogin.vue'
import { API_SUCCESS_CODE } from '~~/shared/types/api'
import type { ApiResult } from '~~/shared/types/api'
import type { RequestCodeResult } from '~~/shared/types/auth'
import type { PasskeyAssertionPayload, PasskeyRequestOptionsResult } from '~~/shared/types/passkey'
import ForgetPassword from './login/ForgetPassword.vue'

type LoginPayload = {
  account: string
  password: string
  verifyCode: string
  loginType: string
}

const open = ref(false)
const loginError = ref('')
const passkeyStatus = ref('')
const useType = ref('login-type')

const clearAuthErrors = () => {
  loginError.value = ''
  passkeyStatus.value = ''
}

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

    open.value = false
  }
  catch (error) {
    loginError.value = getLoginErrorMessage(error)
  }
}

const handleRequestCode = async (email: string): Promise<RequestCodeResult> => {
  // Demo only: replace this with the login-code API request.
  console.log('[demo] request login verification code', email)
  return { success: true }
}

const handlePasskeyOptionsRequest = async (): Promise<PasskeyRequestOptionsResult> => {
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

const handlePasskeyAssertion = (assertion: PasskeyAssertionPayload) => {
  passkeyStatus.value = assertion.response.signature
    ? $t('passkeyAssertionReady')
    : $t('passkeyFailed')
}

defineShortcuts({
  o: () => open.value = !open.value
})

const handleComponent = (payload: { componentType: string }) => {
  useType.value = payload.componentType
}

watch(open, (isOpen) => {
  if (!isOpen) {
    clearAuthErrors()
    useType.value = 'login-type'
  }
})
</script>

<template>
  <UModal
    v-model:open="open"
    close-icon="mingcute:close-fill"
    :close="{
      ui: {
        base: `
          px-0! py-0! hover:bg-transparent w-7.5 h-7.5 rounded-full ring-1
          ring-black/5 dark:ring-white/5 flex justify-center`,
        leadingIcon: `h-5.5 w-5.5 hover:opacity-80 opacity-30`,
      },
    }"
    :ui="{
      content: `
        w-[88dvw] h-150 max-sm:h-[77dvh] min-w-88 max-w-md max-h-none
        rounded-2xl ring-0 flex flex-col`,
      header: `border-0 px-3! py-3`,
      wrapper: `px-0 py-0`,
      body: `flex-1 flex flex-col px-3! py-3! text-center`,
    }"
  >
    <HTooltip
      v-slot="{ triggerProps }"
      :text="$t('signIn')"
    >
      <UButton
        v-bind="triggerProps"
        class="
          flex justify-center items-center rounded-md min-w-11 max-h-7
          ring-0 max-md:bg-transparent max-md:min-w-6"
        :class="'bg-(--ui-nav-cpt-bg) hover:text-highlighted max-md:hover:bg-transparent'"
        color="neutral"
        variant="subtle"
        icon="uix-solid:user"
        :ui="{ leadingIcon: 'h-5.5 w-5.5 max-md:h-7 max-md:w-7' }"
      />
    </HTooltip>
    <template #body>
      <AuthLogo :type="useType" />
      <div
        v-if="useType === 'login-type'"
        class="flex-1 flex flex-col"
      >
        <AuthLogin
          :login-error="loginError"
          :passkey-status="passkeyStatus"
          :request-code="handleRequestCode"
          :request-passkey-options="handlePasskeyOptionsRequest"
          @component="handleComponent"
          @login="handleLogin"
          @clear-errors="clearAuthErrors"
          @passkey-assertion="handlePasskeyAssertion"
        />
        <OAuth
          class="mt-auto w-full"
          @oauth-login=""
        />
      </div>
      <div
        v-if="useType === 'forget-type'"
        class="flex-1 flex flex-col"
      >
        <ForgetPassword @component="handleComponent" />
      </div>
    </template>
  </UModal>
</template>
