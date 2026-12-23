<script setup lang="ts">
/** Initial status (P, I before this period, optional, risk.p0): feeds the Rating changes report. */
import { pickLanguage, riskLevel, logAudit } from '@/entities/risk'

const props = defineProps<{ risk: any }>()

function setInitial(position: number, event: Event) {
  const value = (event.target as HTMLSelectElement).value

  if (value === '') {
    props.risk.p0 = null
  } else {
    props.risk.p0 = props.risk.p0 || [1, 1]
    props.risk.p0[position] = +value
    props.risk.prev = props.risk.p0[0] * props.risk.p0[1]
  }

  logAudit('Initial status', props.risk.code)
}
</script>

<template>
  <h3 class="mt-[14px] mx-0 mb-[6px]">{{ pickLanguage('Initial status (before this period, optional)|Status awal (sebelum periode ini, opsional)') }}</h3>
  <div class="row">
    <label
      v-for="(axis, position) in ['P', 'I']"
      :key="axis"
      class="f"
    >
      <span>{{ axis }} {{ pickLanguage('initial|awal') }}</span>
      <select
        :value="risk.p0 ? String(risk.p0[position]) : ''"
        @change="setInitial(position, $event)"
      >
        <option value="">—</option>
        <option
          v-for="level in 5"
          :key="level"
          :value="String(level)"
        >
          {{ level }}
        </option>
      </select>
    </label>

    <label class="f">
      <span>{{ pickLanguage('Initial score|Skor awal') }}</span>
      <input
        :value="risk.p0 ? risk.p0[0] * risk.p0[1] + ' · ' + riskLevel(risk.p0[0] * risk.p0[1]).n : '—'"
        disabled
      >
      <small>= P × I</small>
    </label>
  </div>
</template>
