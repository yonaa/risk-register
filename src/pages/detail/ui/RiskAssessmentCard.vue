<script setup lang="ts">
/**
 * Assessment: Inherent → Residual markers with the treatment arrow, dashed cells within appetite,
 * numbered existing controls, gross impact items (inherent / residual), initial status.
 */
import { computed } from 'vue'
import { RiskMarkerMatrix, LevelBadge, translate, localize, pickLanguage, controlById, highestImpact, inherentScore, residualScore, riskAppetite } from '@/entities/risk'
import RiskImpactRows from './RiskImpactRows.vue'
import { NumberedList } from '@/shared/ui'

const props = defineProps<{ risk: any }>()

const controls = computed(() => props.risk.ctrls.map(controlById).filter(Boolean))

const inherentMarker = computed(() => {
  const risk = props.risk
  const score = inherentScore(risk)

  return {
    probability: risk.P,
    impact: highestImpact(risk),
    label: pickLanguage('Inherent|Inheren') + ' ' + score,
    title: pickLanguage('Before treatment|Sebelum penanganan') + ': P' + risk.P + ' × I' + highestImpact(risk) + ' = ' + score,
  }
})

const residualMarker = computed(() => {
  const risk = props.risk
  const score = residualScore(risk)

  return {
    probability: risk.rP,
    impact: risk.rI,
    label: 'Residual ' + score,
    title: pickLanguage('After treatment|Setelah penanganan') + ': P' + risk.rP + ' × I' + risk.rI + ' = ' + score,
  }
})

const initialScore = computed(() => (props.risk.p0 ? props.risk.p0[0] * props.risk.p0[1] : null))
</script>

<template>
  <div class="card">
    <h2>{{ translate('assess') }}</h2>
    <RiskMarkerMatrix
      :inherent="inherentMarker"
      :residual="residualMarker"
      :appetite="riskAppetite(risk)"
    >
      <template #legend>
        {{ pickLanguage('Inherent = before treatment · Residual = after treatment · arrow = effect of treatment|Inheren = sebelum penanganan · Residual = setelah penanganan · panah = efek penanganan') }}
        · <span class="tg-key">{{ pickLanguage('dashed|garis putus') }}</span>
        = {{ pickLanguage('within appetite|dalam selera risiko') }} (≤ {{ riskAppetite(risk) }})
      </template>
    </RiskMarkerMatrix>

    <table class="mt-[10px]">
      <tr>
        <th class="w-[32%] text-left mut">{{ translate('control') }}</th>
        <td>
          <NumberedList :items="controls">
            <template #default="{ item }">
              {{ localize(item.n) }} <span class="sm dim">· {{ translate(item.t) }} · {{ translate(item.e) }}</span>
            </template>
          </NumberedList>
        </td>
      </tr>
      <RiskImpactRows :risk="risk" />
      <RiskImpactRows
        :risk="risk"
        residual
      />
      <tr>
        <th class="w-[32%] text-left mut">{{ pickLanguage('Initial status|Status awal') }}</th>
        <td>
          <template v-if="initialScore != null">
            P{{ risk.p0[0] }} × I{{ risk.p0[1] }} = {{ initialScore }} · <LevelBadge :score="initialScore" />
            → {{ pickLanguage('now|kini') }} {{ inherentScore(risk) }}
          </template>
          <template v-else>—</template>
        </td>
      </tr>
    </table>
  </div>
</template>
