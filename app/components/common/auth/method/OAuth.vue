<script setup lang="ts">
</script>

<template>
  <div>
    <USeparator
      class="mx-auto w-[86%] min-w-36 max-sm:w-68 mb-4"
      :label="$t('oauthLogin')"
    />
    <div class="w-full flex justify-evenly items-center">
      <UIcon
        name="thesvg-color:gitee"
        class="text-[1.8rem]"
      />
      <UIcon
        name="logos:github-icon"
        class="text-[1.8rem]"
      />
    </div>
  </div>
</template>