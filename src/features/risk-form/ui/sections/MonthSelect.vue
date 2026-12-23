<script setup lang="ts">
/** Month (1-12) select in the current language. */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, MONTHS } from '@/entities/risk'

defineProps<{ month: number }>()
defineEmits<{ change: [event: Event] }>()

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const monthNames = computed(() => MONTHS[registerState.value.lang as keyof typeof MONTHS])
</script>

<template>
  <select
    :value="month"
    @change="$emit('change', $event)"
  >
    <option
      v-for="(monthName, monthIndex) in monthNames"
      :key="monthIndex"
      :value="monthIndex + 1"
    >
      {{ monthName }}
    </option>
  </select>
</template>
