<script setup lang="ts">
/** Monthly KRI values with the tolerance (red) and appetite (amber) limits. Point, drag or use the arrow keys to read a month. */
import { computed } from 'vue'
import { ribbon } from '../lib/ribbon'

const props = defineProps<{
  id: string
  label: string
  values: (number | null | undefined)[]
  months: string[]
  unit?: string
  tolerance: number
  appetite?: number | null
  /** True when a higher value is better, so the limits are minimums. */
  higherIsBetter?: boolean
  language?: string
  toleranceName: string
  appetiteName: string
}>()

const formatNumber = (value: number) => value.toLocaleString(props.language, { maximumFractionDigits: 2 })

// ribbon() escapes every text it receives, so v-html is safe here
const chartHtml = computed(() => ribbon({
  id: props.id,
  label: props.label,
  data: props.values.map((value, monthIndex) => ({ l: props.months[monthIndex], v: value ?? null })),
  unit: props.unit,
  ref: { n: props.toleranceName.toLowerCase(), v: props.values.map(() => props.tolerance), c: 'var(--err)' },
  lim: props.appetite == null ? [] : [{ v: props.appetite, c: 'var(--warn)' }],
  good: props.higherIsBetter ? 1 : 0,
  diff: 1,
  min: 'auto',
  loc: props.language,
  vs: props.language === 'id' ? 'dibanding' : 'vs',
  fmt: formatNumber,
  short: (value: number) => value.toLocaleString(props.language, { maximumSignificantDigits: 3 }),
  height: 110,
}))
</script>

<template>
  <div class="limit-chart">
    <div v-html="chartHtml"></div>
    <div
      v-if="chartHtml"
      class="limit-key sm mut"
    >
      <span><i class="tolerance"></i>{{ toleranceName }} {{ formatNumber(tolerance) }}</span>
      <span v-if="appetite != null"><i class="appetite"></i>{{ appetiteName }} {{ formatNumber(appetite) }}</span>
    </div>
  </div>
</template>
