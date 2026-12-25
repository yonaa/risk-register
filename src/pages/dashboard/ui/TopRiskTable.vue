<script setup lang="ts">
/** Risks above appetite, highest inherent score first. */
import { computed } from 'vue'
import {
  translate,
  localize,
  inherentScore,
  residualScore,
  riskProgress,
  kriStatus,
  STATUS_COLORS,
  unitName,
  treatmentTerm,
  openRisk,
  ScoreBadge,
} from '@/entities/risk'

const props = defineProps<{ aboveAppetiteRisks: any[] }>()

const topRisks = computed(() => [...props.aboveAppetiteRisks].sort(
  (firstRisk, secondRisk) => inherentScore(secondRisk) - inherentScore(firstRisk),
))
</script>

<template>
  <div class="card mt-[14px]">
    <h2>{{ translate('toprisk') }}</h2>
    <div class="scroll">
      <table class="stack">
        <thead>
          <tr>
            <th>{{ translate('code') }}</th>
            <th>{{ translate('event') }}</th>
            <th>{{ translate('unit') }}</th>
            <th>{{ translate('inh') }}</th>
            <th>{{ translate('res') }}</th>
            <th>{{ treatmentTerm() }}</th>
            <th>KRI</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="risk in topRisks"
            :key="risk.code"
            class="click"
            @click="openRisk(risk.code)"
            tabindex="0"
            @keydown.enter.self="openRisk(risk.code)"
          >
            <td class="code">{{ risk.code }}</td>
            <td>{{ localize(risk.ev) }}</td>
            <td>{{ unitName(risk.u) }}</td>
            <td><ScoreBadge :score="inherentScore(risk)" /></td>
            <td><ScoreBadge :score="residualScore(risk)" /></td>
            <td>{{ riskProgress(risk) }}%</td>
            <td>
              <span :style="{ color: STATUS_COLORS[kriStatus(risk)] }">{{ translate(kriStatus(risk)) }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
