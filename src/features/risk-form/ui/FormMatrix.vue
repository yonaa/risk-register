<script setup lang="ts">
/**
 * Live matrix of the risk form: filled cell = inherent, "R" = residual, arrow = effect of treatment.
 * A new risk shows an empty matrix with a hint until both probability and impact were entered (pk + ik),
 * and its residual marker only once residual values were entered (rk).
 */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, RiskMarkerMatrix, pickLanguage, highestImpact, inherentScore, residualScore } from '@/entities/risk'

const props = defineProps<{ risk: any }>()

const riskStore = useRiskStore()
const { viewState } = storeToRefs(riskStore)

const form = computed(() => viewState.value.excelForm || ({} as any))
const isPlaced = computed(() => !form.value.nw || (form.value.pk && form.value.ik))
const isResidualShown = computed(() => !form.value.nw || !!form.value.rk)

const inherentMarker = computed(() => (isPlaced.value
  ? { probability: props.risk.P, impact: highestImpact(props.risk), label: String(inherentScore(props.risk)) }
  : null))

const residualMarker = computed(() => (isPlaced.value && isResidualShown.value
  ? { probability: props.risk.rP, impact: props.risk.rI, label: 'R ' + residualScore(props.risk) }
  : null))
</script>

<template>
  <RiskMarkerMatrix
    :inherent="inherentMarker"
    :residual="residualMarker"
    filled
    :empty-hint="pickLanguage('Choose likelihood & impact to place the risk.|Pilih kemungkinan & dampak untuk menempatkan risiko.')"
  >
    <template #legend>
      {{ pickLanguage('Filled cell = inherent (before treatment)|Kotak pekat = inheren (sebelum penanganan)') }}
      <template v-if="isResidualShown">
        · R = {{ pickLanguage('residual (after treatment) · arrow = effect of treatment|residual (setelah penanganan) · panah = efek penanganan') }}
      </template>
    </template>
  </RiskMarkerMatrix>
</template>
