<script setup lang="ts">
type oauth = 'gitee' | 'github'

const emit = defineEmits<{
  'oauth-login': [payload: {
    type: string
  }]
}>()

const oauthLogin = async (type: oauth) => {
  emit('oauth-login', { type })
}
</script>

<template>
  <div>
    <USeparator
      class="mx-auto w-[86%] min-w-36 max-sm:w-68 mb-4"
      :label="$t('oauthLogin')"
    />
    <div class="w-full flex justify-evenly items-center mb-2">
      <UIcon
        name="thesvg-color:gitee"
        class="text-[1.8rem]"
        @click="oauthLogin('gitee')"
      />
      <UIcon
        name="logos:github-icon"
        class="text-[1.8rem]"
        @click="oauthLogin('github')"
      />
    </div>
  </div>
</template>