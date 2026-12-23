<script setup lang="ts">
/** Collapsed "Advanced detail" block of a Simple wizard step; remembers open/closed per step on the open form. */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, pickLanguage } from '@/entities/risk'

const props = defineProps<{ stepIndex: number; title: string }>()

const riskStore = useRiskStore()
const { viewState } = storeToRefs(riskStore)

const openKey = computed(() => 'adv' + props.stepIndex)

function rememberToggle(event: Event) {
  if (viewState.value.excelForm) {
    (viewState.value.excelForm as any)[openKey.value] = (event.target as HTMLDetailsElement).open
  }
}
</script>

<template>
  <details
    class="adv"
    :open="!!(viewState.excelForm as any)?.[openKey]"
    @toggle="rememberToggle"
  >
    <summary>{{ pickLanguage('Advanced detail|Detail lanjutan') }} · {{ title }}</summary>
    <slot />
  </details>
</template>
