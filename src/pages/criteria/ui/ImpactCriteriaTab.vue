<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, localize, rupiahRangeText } from '@/entities/risk'

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const IMPACT_LEVELS = ['1 Insignificant', '2 Minor', '3 Moderate', '4 Significant', '5 Catastrophic']

/** BTR (budget target) ratio band for an impact level 1–5. */
function btrRangeText(impactLevel: number) {
  if (impactLevel === 1) {
    return '≤ 0.2'
  }

  if (impactLevel === 5) {
    return '> 0.8'
  }

  return ((impactLevel - 1) * 0.2).toFixed(1) + '–' + (impactLevel * 0.2).toFixed(1)
}
</script>

<template>
  <div class="scroll">
    <table>
      <thead>
        <tr>
          <th>{{ translate('dim') }}</th>
          <th
            v-for="impactLevelName in IMPACT_LEVELS"
            :key="impactLevelName"
          >
            {{ impactLevelName }}
          </th>
        </tr>
      </thead>

      <tbody>
        <tr
          v-for="(dimension, dimensionIndex) in registerState.dims"
          :key="dimensionIndex"
        >
          <td><b>{{ localize(dimension.n) }}</b></td>

          <td
            v-for="impactLevel in 5"
            :key="impactLevel"
            class="sm"
          >
            <template v-if="dimension.c">
              {{ localize(dimension.c[impactLevel - 1]) }}
            </template>

            <template v-else>
              {{ rupiahRangeText(impactLevel) }}<br>
              <span class="dim">{{ btrRangeText(impactLevel) }} BTR</span>
            </template>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
