<script setup lang="ts">
/** Simple mode Home: how many risks need attention, 4 KPIs, inherent heat map and the above-appetite list. */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { MONTHS } from '@/shared/config'
import { AppButton, Icon } from '@/shared/ui'
import {
  useRiskStore,
  RiskMatrix,
  TaskCard,
  LevelBadge,
  CompleteModeLink,
  translate,
  localize,
  pickLanguage,
  visibleRisks,
  isAboveAppetite,
  inherentScore,
  highestImpact,
  riskProgress,
  kriStatus,
  hasPermission,
  openRisk,
} from '@/entities/risk'
import { addRisk } from '@/features/risk-form'

const LIST_LIMIT = 8

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const risks = computed<any[]>(() => visibleRisks())
const aboveAppetiteRisks = computed(() => risks.value
  .filter(isAboveAppetite)
  .sort((first, second) => inherentScore(second) - inherentScore(first)))
const averageProgress = computed(() => Math.round(
  risks.value.reduce((sum, risk) => sum + riskProgress(risk), 0) / (risks.value.length || 1),
))
const kriBreachCount = computed(() => risks.value.filter((risk) => kriStatus(risk) === 'Breach').length)

function inherentCellRisks(probability: number, impact: number) {
  return risks.value.filter((risk) => risk.P === probability && highestImpact(risk) === impact)
}
</script>

<template>
  <div class="top">
    <div>
      <h1>
        {{ pickLanguage(aboveAppetiteRisks.length + ' of ' + risks.length + ' risks need attention|' + aboveAppetiteRisks.length + ' dari ' + risks.length + ' risiko perlu perhatian') }}
      </h1>
      <p class="sub">
        {{ localize(registerState.org[0].n) }} · FY 2026 · {{ MONTHS[registerState.lang][registerState.period] }} 2026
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

  <div class="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] mb-[14px]">
    <div class="kpi">
      <span>{{ pickLanguage('Risks|Risiko') }}</span>
      <b>{{ risks.length }}</b>
    </div>
    <div class="kpi">
      <span><span class="dot bg-err"></span>{{ translate('overApp') }}</span>
      <b>{{ aboveAppetiteRisks.length }}</b>
    </div>
    <div class="kpi">
      <span>{{ translate('trProg') }}</span>
      <b>{{ averageProgress }}%</b>
    </div>
    <div class="kpi">
      <span><span class="dot bg-warn"></span>{{ translate('kriBreach') }}</span>
      <b>{{ kriBreachCount }}</b>
    </div>
  </div>

  <div class="grid g2">
    <div class="card">
      <h2>{{ translate('heatI') }}</h2>
      <RiskMatrix
        :risks-in-cell="inherentCellRisks"
        matrix-id="i"
      />
    </div>
    <div class="card">
      <h2>{{ pickLanguage('Above appetite|Di atas selera') }}</h2>
      <ul class="slist">
        <li
          v-for="risk in aboveAppetiteRisks.slice(0, LIST_LIMIT)"
          :key="risk.code"
          @click="openRisk(risk.code)"
          tabindex="0"
          @keydown.enter.self="openRisk(risk.code)"
        >
          <span class="code">{{ risk.code }}</span>
          <span class="e">{{ localize(risk.ev) }}</span>
          <LevelBadge :score="inherentScore(risk)" />
        </li>
        <li v-if="!aboveAppetiteRisks.length">{{ pickLanguage('None|Tidak ada') }}</li>
      </ul>
      <p
        v-if="aboveAppetiteRisks.length > LIST_LIMIT"
        class="sm"
      >
        <RouterLink to="/toprisk">{{ pickLanguage('All|Semua') }} {{ aboveAppetiteRisks.length }} →</RouterLink>
      </p>
    </div>
  </div>

  <p class="mt-[14px]">
    <CompleteModeLink :label="pickLanguage('Full dashboard (Complete mode)|Dashboard lengkap (mode Lengkap)')" />
  </p>
</template>
