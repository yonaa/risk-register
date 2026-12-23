<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import {
  useRiskStore,
  translate,
  inherentScore,
  residualScore,
  riskLevel,
  filteredRisks,
  RiskMatrix,
} from '@/entities/risk'

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const visibleRisks = computed(() => filteredRisks())

const risksInCell = (probability: number, impact: number) =>
  visibleRisks.value.filter((risk: any) => risk.rP === probability && risk.rI === impact)

const scorePercent = (score: number) => (score / 25) * 100
</script>

<template>
  <div class="top">
    <div>
      <h1>{{ translate('residual') }}</h1>
      <p class="sub">{{ translate('resSub') }}</p>
    </div>
  </div>

  <div class="grid g2">
    <div class="card">
      <h2>{{ translate('heatR') }}</h2>
      <RiskMatrix
        :risks-in-cell="risksInCell"
        matrix-id="r"
      />
    </div>

    <div class="card">
      <h2>{{ translate('reduction') }}</h2>
      <div
        v-for="risk in visibleRisks"
        :key="risk.code"
        class="grid grid-cols-[60px_minmax(0,1fr)_110px] gap-[10px] items-center my-[8px]"
      >
        <span class="code">{{ risk.code }}</span>
        <div class="relative h-[18px] bg-el2 rounded-chart overflow-hidden">
          <i
            class="absolute left-0 top-0 bottom-0"
            :style="{
              width: scorePercent(inherentScore(risk)) + '%',
              background: `color-mix(in srgb,${riskLevel(inherentScore(risk)).c} 33%,transparent)`,
            }"
          ></i>
          <i
            class="absolute left-0 top-[4px] bottom-[4px]"
            :style="{
              width: scorePercent(residualScore(risk)) + '%',
              background: riskLevel(residualScore(risk)).c,
            }"
          ></i>
        </div>
        <span class="sm r">{{ inherentScore(risk) }} → {{ residualScore(risk) }}</span>
      </div>
      <p class="sm dim">
        {{
          registerState.lang === 'id'
            ? 'Batang pudar = inheren, batang tegas = residual (skala 0–25).'
            : 'Faded bar = inherent, solid bar = residual (scale 0–25).'
        }}
      </p>
    </div>
  </div>
</template>
