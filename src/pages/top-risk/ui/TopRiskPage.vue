<script setup lang="ts">
import { computed } from 'vue'
import {
  translate,
  localize,
  riskLevel,
  inherentScore,
  residualScore,
  categoryById,
  unitName,
  isAboveAppetite,
  netExposure,
  riskProgress,
  formatRupiahShort,
  treatmentTerm,
  openRisk,
  visibleRisks,
  causeList,
  riskAppetite,
} from '@/entities/risk'
import { Bars } from '@/shared/ui'

const topRisks = computed(() =>
  visibleRisks()
    .filter(isAboveAppetite)
    .sort(
      (firstRisk: any, secondRisk: any) =>
        inherentScore(secondRisk) - inherentScore(firstRisk) ||
        netExposure(secondRisk) - netExposure(firstRisk),
    ),
)

function scoreRows(risk: any) {
  return [
    { n: translate('inh'), seg: [{ v: inherentScore(risk), c: riskLevel(inherentScore(risk)).c }] },
    { n: translate('res'), seg: [{ v: residualScore(risk), c: riskLevel(residualScore(risk)).c }] },
    { n: translate('appLimit'), seg: [{ v: riskAppetite(risk), c: 'var(--bd2)' }] },
  ]
}
</script>

<template>
  <div class="top">
    <div>
      <h1>{{ translate('toprisk') }}</h1>
      <p class="sub">{{ translate('topSub') }}</p>
    </div>
  </div>

  <div
    v-for="(risk, rankIndex) in topRisks"
    :key="risk.code"
    class="card mb-[12px] grid grid-cols-[48px_minmax(0,1fr)_auto] gap-[16px] items-center"
  >
    <div class="big text-[var(--pink)]">{{ rankIndex + 1 }}</div>
    <div>
      <span
        class="code cursor-pointer"
        role="link"
        tabindex="0"
        @click="openRisk(risk.code)"
        @keydown.enter="openRisk(risk.code)"
      >{{ risk.code }}</span> <b>{{ localize(risk.ev) }}</b>
      <div class="sm mut">
        {{ unitName(risk.u) }} · {{ localize(categoryById(risk.cat).n) }} · {{ translate('cause') }}: {{ causeList(risk).join('; ') }}
      </div>
      <div class="bars mt-[6px]">
        <Bars :rows="scoreRows(risk)" :max="25" />
      </div>
    </div>
    <div class="r">
      <div class="sm mut">{{ translate('netInh') }}</div>
      <b>{{ formatRupiahShort(netExposure(risk)) }}</b>
      <div class="sm mut mt-[6px]">{{ treatmentTerm() }}</div>
      <b>{{ riskProgress(risk) }}%</b>
    </div>
  </div>
</template>
