<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, formatRupiahShort, riskProgress, kriStatus } from '@/entities/risk'

const props = defineProps<{
  risks: any[]
  aboveAppetiteRisks: any[]
  netInherent: number
  netResidual: number
  unitCount: number
}>()

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const averageProgress = computed(() => {
  const progressSum = props.risks.reduce((sum: number, risk: any) => sum + riskProgress(risk), 0)

  return Math.round(progressSum / (props.risks.length || 1))
})

const kriBreachRisks = computed(() => props.risks.filter((risk) => kriStatus(risk) === 'Breach'))
const actionCount = computed(() => props.risks.reduce((sum: number, risk: any) => sum + risk.acts.length, 0))
const residualReduction = computed(() => Math.round((1 - props.netResidual / props.netInherent) * 100))
</script>

<template>
  <div class="grid g5 mb-[14px]">
    <div class="kpi">
      <span>{{ translate('total') }}</span>
      <b>{{ risks.length }}</b>
      <small>{{ unitCount }} {{ translate('units') }} · {{ registerState.objs.length }} {{ translate('objs') }}</small>
    </div>

    <div class="kpi">
      <span><span class="dot bg-err"></span>{{ translate('overApp') }}</span>
      <b>{{ aboveAppetiteRisks.length }}</b>
      <small>{{ aboveAppetiteRisks.map((risk) => risk.code).join(', ') }}</small>
    </div>

    <div class="kpi">
      <span>{{ translate('netInh') }}</span>
      <b>{{ formatRupiahShort(netInherent) }}</b>
      <small>{{ translate('res') }}: {{ formatRupiahShort(netResidual) }} (−{{ residualReduction }}%)</small>
    </div>

    <div class="kpi">
      <span>{{ translate('trProg') }}</span>
      <b>{{ averageProgress }}%</b>
      <small>{{ actionCount }} {{ registerState.lang === 'id' ? 'aksi' : 'actions' }}</small>
    </div>

    <div class="kpi">
      <span><span class="dot bg-warn"></span>{{ translate('kriBreach') }}</span>
      <b>{{ kriBreachRisks.length }}</b>
      <small>{{ kriBreachRisks.map((risk) => risk.code).join(', ') || '—' }}</small>
    </div>
  </div>
</template>
