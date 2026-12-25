<script setup lang="ts">
import { computed } from 'vue'
import {
  translate,
  localize,
  formatRupiahShort,
  inherentScore,
  highestImpact,
  netExposure,
  filteredRisks,
  openRisk,
  RiskMatrix,
  LevelBadge,
} from '@/entities/risk'

const visibleRisks = computed(() => filteredRisks())

const risksByInherentScore = computed(() =>
  [...visibleRisks.value].sort(
    (firstRisk: any, secondRisk: any) => inherentScore(secondRisk) - inherentScore(firstRisk),
  ),
)

const risksInCell = (probability: number, impact: number) =>
  visibleRisks.value.filter(
    (risk: any) => risk.P === probability && highestImpact(risk) === impact,
  )
</script>

<template>
  <div class="top">
    <div>
      <h1>{{ translate('profile') }}</h1>
      <p class="sub">{{ translate('profSub') }}</p>
    </div>
  </div>

  <div class="grid g2">
    <div class="card">
      <h2>{{ translate('heatI') }}</h2>
      <RiskMatrix
        :risks-in-cell="risksInCell"
        matrix-id="i"
      />
    </div>

    <div class="card">
      <h2>{{ translate('register') }}</h2>
      <div class="scroll">
        <table class="stack">
          <thead>
            <tr>
              <th>{{ translate('code') }}</th>
              <th>{{ translate('event') }}</th>
              <th>P×I</th>
              <th>{{ translate('level') }}</th>
              <th class="r">{{ translate('netInh') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="risk in risksByInherentScore"
              :key="risk.code"
              class="click"
              @click="openRisk(risk.code)"
              tabindex="0"
              @keydown.enter.self="openRisk(risk.code)"
            >
              <td class="code">{{ risk.code }}</td>
              <td>{{ localize(risk.ev) }}</td>
              <td>{{ risk.P }}×{{ highestImpact(risk) }}</td>
              <td><LevelBadge :score="inherentScore(risk)" /></td>
              <td class="r nw">{{ formatRupiahShort(netExposure(risk)) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
