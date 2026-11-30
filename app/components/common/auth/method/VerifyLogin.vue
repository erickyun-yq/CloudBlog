<script setup lang="ts">
import * as v from 'valibot'
import type { FormSubmitEvent } from '@nuxt/ui'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const verifyCodePattern = /^\d{6}$/

const schema = v.object({
  email: v.pipe(
    v.string(),
    v.check(value => value.length === 0 || emailPattern.test(value.trim()), $t('invalidEmail'))
  ),
  verifyCode: v.pipe(
    v.string(),
    v.check(value => value.length === 0 || verifyCodePattern.test(value.trim()), $t('invalidVerifyCode'))
  )
})

type Schema = v.InferOutput<typeof schema>

const props = defineProps<{
  loginError?: string
}>()

const emit = defineEmits<{
  'login': [payload: { email: string, verifyCode: string }]
  'clear-errors': []
  'request-code': [payload: {
    email: string
    onSuccess: () => void
    onError: (message: string) => void
  }]
}>()

const state = reactive({
  email: '',
  verifyCode: ''
})

const codeCountdown = ref(0)
const isRequestingCode = ref(false)
const requestCodeError = ref('')
let codeCountdownTimer: ReturnType<typeof setInterval> | undefined

const isEmailValid = computed(() => emailPattern.test(state.email.trim()))
const isVerifyCodeValid = computed(() => verifyCodePattern.test(state.verifyCode.trim()))
const isLoginDisabled = computed(() => !isEmailValid.value || !isVerifyCodeValid.value)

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

const clearEmailErrors = () => {
  requestCodeError.value = ''
  emit('clear-errors')
}

const onSubmit = (event: FormSubmitEvent<Schema>) => {
  const email = event.data.email.trim()
  const verifyCode = event.data.verifyCode.trim()
  if (!emailPattern.test(email) || !verifyCodePattern.test(verifyCode)) {
    return
  }

  emit('login', { email, verifyCode })
}

const onRequestCode = () => {
  if (!isEmailValid.value || isRequestingCode.value || codeCountdown.value > 0) {
    return
  }

  requestCodeError.value = ''
  const requestedEmail = state.email.trim()
  isRequestingCode.value = true
  emit('request-code', {
    email: requestedEmail,
    onSuccess: () => {
      isRequestingCode.value = false
      requestCodeError.value = ''
      if (state.email.trim() === requestedEmail) {
        startCodeCountdown()
      }
    },
    onError: (message) => {
      isRequestingCode.value = false
      requestCodeError.value = message
    }
  })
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
            h-10 rounded-lg bg-transparent placeholder:text-[14px] ring-[0.34px] hover:ring-blue-500
          focus-visible:ring-blue-500 focus-visible:outline-none`,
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
            h-10 rounded-lg bg-transparent placeholder:text-[14px] ring-[0.34px] hover:ring-blue-500
          focus-visible:ring-blue-500 focus-visible:outline-none`,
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

    <p
      v-if="props.loginError"
      class="text-left text-[.8rem] text-red-500 mx-auto w-[72%] min-w-36 max-sm:w-62"
    >
      {{ props.loginError }}
    </p>

    <UButton
      type="submit"
      :disabled="isLoginDisabled"
      class="
        w-[72%] h-9 min-w-36 max-sm:w-62 rounded-full text-[1rem] max-sm:text-sm
        line-flex items-center justify-center bg-blue-600 text-white
        enabled:hover:bg-blue-700 active:bg-blue-700
        disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-blue-600
      "
    >
      {{ $t('login') }}
    </UButton>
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