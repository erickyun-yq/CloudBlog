<script setup lang="ts">
import AuthLogo from '~/components/basic/web/navbar/login/AuthLogo.vue'
import OAuth from '~/components/share/auth/method/OAuth.vue'
import HTooltip from '~/components/share/utils/HTooltip.vue'
import AuthLogin from '~/components/basic/web/navbar/login/AuthLogin.vue'
import ForgetPassword from '~/components/basic/web/navbar/login/ForgetPassword.vue'
import RegisterAccount from '~/components/basic/web/navbar/login/RegisterAccount.vue'

const open = ref(false)
const useType = ref('login-type')

defineShortcuts({
  o: () => open.value = !open.value
})

const handleComponent = (payload: { componentType: string }) => {
  useType.value = payload.componentType
}

watch(open, (isOpen) => {
  if (!isOpen) {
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
      header: `border-0 px-3! pt-3! pb-0!`,
      wrapper: `px-0 py-0`,
      body: `flex-1 flex flex-col px-3! pt-0! pb-3! text-center`,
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
        v-if="open && useType === 'login-type'"
        class="flex-1 flex flex-col"
      >
        <AuthLogin
          @component="handleComponent"
          @login-success="open = false"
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
      <div
        v-if="useType === 'register-type'"
        class="flex-1 flex flex-col"
      >
        <RegisterAccount @component="handleComponent" />
      </div>
    </template>
  </UModal>
</template>
