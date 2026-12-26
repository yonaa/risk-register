<script setup lang="ts">
/** KRI sparkline: value line, dashed tolerance (red) and appetite (amber) lines. */
import { computed } from 'vue'

const props = defineProps<{ values: number[]; tolerance: number; appetite?: number | null }>()

const WIDTH = 200
const HEIGHT = 46

const geometry = computed(() => {
  const { values, tolerance, appetite } = props
  const maximum = Math.max(...values, tolerance, appetite ?? tolerance) * 1.15 || 1
  const minimum = Math.min(0, ...values)

  const toY = (value: number) => HEIGHT - 4 - (value - minimum) / (maximum - minimum) * (HEIGHT - 8)
  const toX = (valueIndex: number) => 4 + valueIndex * (WIDTH - 8) / Math.max(1, values.length - 1)

  return {
    toleranceY: toY(tolerance),
    appetiteY: appetite == null ? null : toY(appetite),
    points: values.map((value, valueIndex) => toX(valueIndex) + ',' + toY(value)).join(' '),
  }
})
</script>

<template>
  <svg class="spark" :viewBox="`0 0 ${WIDTH} ${HEIGHT}`" preserveAspectRatio="none">
    <line x1="0" :x2="WIDTH" :y1="geometry.toleranceY" :y2="geometry.toleranceY" stroke="var(--err)" stroke-dasharray="3 3" vector-effect="non-scaling-stroke" />
    <line v-if="geometry.appetiteY != null" x1="0" :x2="WIDTH" :y1="geometry.appetiteY" :y2="geometry.appetiteY" stroke="var(--warn)" stroke-dasharray="2 4" vector-effect="non-scaling-stroke" />
    <polyline fill="none" stroke="var(--pri-g)" stroke-width="2" vector-effect="non-scaling-stroke" :points="geometry.points" />
  </svg>
</template>
