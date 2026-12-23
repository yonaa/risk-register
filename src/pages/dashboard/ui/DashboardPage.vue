<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import {
  useRiskStore,
  translate,
  localize,
  MONTHS,
  LEVEL_BANDS,
  riskLevel,
  inherentScore,
  highestImpact,
  isAboveAppetite,
  netExposure,
  residualNetExposure,
  formatRupiahShort,
  unitName,
  hasPermission,
  RiskMatrix,
  TaskCard,
  visibleRisks,
  isSimpleMode,
} from '@/entities/risk'
import { addRisk } from '@/features/risk-form'
import { AppButton, Bars, Icon } from '@/shared/ui'
import DashboardKpis from './DashboardKpis.vue'
import SetupChecklist from './SetupChecklist.vue'
import TopRiskTable from './TopRiskTable.vue'
import SimpleDashboard from './SimpleDashboard.vue'

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const risks = computed<any[]>(() => visibleRisks())
const aboveAppetiteRisks = computed(() => risks.value.filter(isAboveAppetite))
const netInherent = computed(() => risks.value.reduce((sum: number, risk: any) => sum + netExposure(risk), 0))
const netResidual = computed(() => risks.value.reduce((sum: number, risk: any) => sum + residualNetExposure(risk), 0))
const unitIds = computed(() => [...new Set<string>(risks.value.map((risk: any) => risk.u))])

/** Bar segments per inherent level for a list of risks (empty levels dropped). */
function levelSegments(riskList: any[]) {
  const levelBands = LEVEL_BANDS[registerState.value.std]

  return levelBands
    .map((band, levelIndex) => ({
      v: riskList.filter((risk) => riskLevel(inherentScore(risk)).i === levelIndex).length,
      c: band[1],
      t: registerState.value.lang === 'id' ? band[3] : band[2],
    }))
    .filter((segment) => segment.v)
}

const unitBars = computed(() => unitIds.value.map((unitId) => ({
  n: unitName(unitId),
  seg: levelSegments(risks.value.filter((risk) => risk.u === unitId)),
})))

const unitBarMax = computed(() => Math.max(
  1,
  ...unitIds.value.map((unitId) => risks.value.filter((risk) => risk.u === unitId).length),
))

const categoryBars = computed(() => registerState.value.cats
  .filter((category: any) => risks.value.some((risk) => risk.cat === category.id))
  .map((category: any) => ({
    n: localize(category.n),
    seg: levelSegments(risks.value.filter((risk) => risk.cat === category.id)),
  })))

const categoryBarMax = computed(() => Math.max(
  1,
  ...registerState.value.cats.map((category: any) => risks.value.filter((risk) => risk.cat === category.id).length),
))

function inherentCellRisks(probability: number, impact: number) {
  return risks.value.filter((risk) => risk.P === probability && highestImpact(risk) === impact)
}

function residualCellRisks(probability: number, impact: number) {
  return risks.value.filter((risk) => risk.rP === probability && risk.rI === impact)
}

</script>

<template>
  <SimpleDashboard v-if="isSimpleMode()" />
  <template v-else>
    <div class="top">
      <div>
        <h1>
          {{ translate('finding', {
            n: aboveAppetiteRisks.length,
            t: risks.length,
            a: formatRupiahShort(netInherent),
            b: formatRupiahShort(netResidual),
          }) }}
        </h1>
        <p class="sub">
          {{ localize(registerState.org[0].n) }} · FY 2026 · {{ translate('period2') }}: {{ MONTHS[registerState.lang][registerState.period] }} 2026
        </p>
      </div>
      <AppButton
        v-if="hasPermission('new')"
        variant="primary"
        @click="addRisk()"
      >
        <Icon name="plus" />{{ translate('addRisk') }}
      </AppButton>
    </div>

    <TaskCard />

    <DashboardKpis
      :risks="risks"
      :above-appetite-risks="aboveAppetiteRisks"
      :net-inherent="netInherent"
      :net-residual="netResidual"
      :unit-count="unitIds.length"
    />

    <div class="grid g2 mb-[14px]">
      <div class="card">
        <h2>{{ translate('heatI') }}</h2>
        <RiskMatrix
          :risks-in-cell="inherentCellRisks"
          matrix-id="i"
        />
      </div>
      <div class="card">
        <h2>{{ translate('heatR') }}</h2>
        <RiskMatrix
          :risks-in-cell="residualCellRisks"
          matrix-id="r"
        />
      </div>
    </div>

    <div class="grid g3">
      <div class="card">
        <h2>{{ translate('byUnit') }}</h2>
        <Bars
          :rows="unitBars"
          :max="unitBarMax"
        />
      </div>
      <div class="card">
        <h2>{{ translate('byCat') }}</h2>
        <Bars
          :rows="categoryBars"
          :max="categoryBarMax"
        />
      </div>
      <SetupChecklist :above-appetite-risks="aboveAppetiteRisks" />
    </div>

    <TopRiskTable :above-appetite-risks="aboveAppetiteRisks" />

    <p class="dim sm">
      {{ translate('sample') }}
    </p>
  </template>
</template>
