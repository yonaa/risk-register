<script setup lang="ts">
/** Validation error list shown at the top of a risk dialog. */
import { translate } from '@/entities/risk'

defineProps<{ errors: string[] }>()
</script>

<template>
  <div
    class="alert e"
    role="alert"
  >
    <b>{{ translate('regErr') }}</b>

    <ul class="mt-[4px] mr-0 mb-0 ml-[18px] p-0">
      <li
        v-for="errorMessage in errors"
        :key="errorMessage"
      >
        {{ errorMessage }}
      </li>
    </ul>
  </div>
</template>
