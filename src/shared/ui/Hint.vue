<script setup lang="ts">
/** Dismissible tip; dismissal is remembered per key in registerState.hint. */
import { storeToRefs } from 'pinia'
import { translate, useRiskStore } from '@/entities/risk'
import { AppButton } from './button'
import Icon from './Icon.vue'

defineProps<{ hintKey: string }>()

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)
</script>

<template>
  <div v-if="!registerState.hint[hintKey]" class="hint">
    <Icon name="info" />
    <span><slot /></span>
    <AppButton size="small" @click="registerState.hint[hintKey] = 1">{{ translate('dismiss') }}</AppButton>
  </div>
</template>
