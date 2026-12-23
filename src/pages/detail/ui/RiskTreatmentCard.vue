<script setup lang="ts">
/** Treatment actions: numbered, schedule, planned vs realised cost with variance, progress; totals row. */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { MONTHS } from '@/shared/config'
import { useRiskStore, translate, localize, pickLanguage, actionProgress, treatmentTerm, formatRupiahFull, treatmentCost, realisedCost, costVariance } from '@/entities/risk'

const props = defineProps<{ risk: any }>()

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const monthNames = computed(() => (MONTHS as any)[registerState.value.lang])
const plannedTotal = computed(() => treatmentCost(props.risk))
const realisedTotal = computed(() => realisedCost(props.risk))

function varianceText(planned: number, realised: number) {
  const variance = realised ? costVariance(planned, realised) : null

  return variance == null ? '—' : variance + '%'
}
</script>

<template>
  <div class="card">
    <h2>{{ treatmentTerm() }}</h2>
    <div
      v-if="risk.acts.length"
      class="scroll"
    >
      <table>
        <thead>
          <tr>
            <th class="min-w-[220px]">{{ translate('action') }}</th>
            <th>PIC</th>
            <th>{{ pickLanguage('Schedule|Jadwal') }}</th>
            <th class="r">{{ pickLanguage('Cost plan|Biaya rencana') }}</th>
            <th class="r">{{ pickLanguage('Realised|Realisasi') }}</th>
            <th class="r">{{ pickLanguage('Var.|Varians') }}</th>
            <th>{{ translate('progress') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(action, actionIndex) in risk.acts"
            :key="actionIndex"
          >
            <td>
              {{ actionIndex + 1 }}. <template v-if="action.esc"><span class="badge text-err">ESC</span> </template>{{ localize(action.n) }}
            </td>
            <td class="nw">{{ action.ow || '—' }}</td>
            <td class="nw sm">{{ monthNames[action.s - 1] }}–{{ monthNames[action.e - 1] }}</td>
            <td class="r nw">{{ formatRupiahFull(+action.c || 0) }}</td>
            <td class="r nw">{{ action.rc ? formatRupiahFull(+action.rc) : '—' }}</td>
            <td class="r nw">{{ varianceText(+action.c, +action.rc) }}</td>
            <td class="nw">
              {{ actionProgress(action).pct }}%<template v-if="actionProgress(action).late"> <span class="sm text-err">{{ translate('late') }}</span></template>
            </td>
          </tr>
          <tr>
            <th class="text-left">Total</th>
            <td></td>
            <td></td>
            <th class="r nw">{{ formatRupiahFull(plannedTotal) }}</th>
            <th class="r nw">{{ realisedTotal ? formatRupiahFull(realisedTotal) : '—' }}</th>
            <th class="r nw">{{ varianceText(plannedTotal, realisedTotal) }}</th>
            <td></td>
          </tr>
        </tbody>
      </table>
    </div>
    <p
      v-else
      class="mut sm"
    >
      —
    </p>
  </div>
</template>
