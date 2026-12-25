<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import {
  useRiskStore,
  translate,
  localize,
  inherentScore,
  residualScore,
  riskLevel,
  categoryById,
  riskAppetite,
  filteredRisks,
  openRisk,
  LevelBadge,
} from '@/entities/risk'

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const visibleRisks = computed(() => filteredRisks())

const levelColor = (score: number) => riskLevel(score).t
const scorePercent = (score: number) => (score / 25) * 100
</script>

<template>
  <div class="top">
    <div>
      <h1>{{ translate('appetite') }}</h1>
      <p class="sub">{{ translate('appSub') }}</p>
    </div>
  </div>

  <div class="card scroll">
    <table class="stack">
      <thead>
        <tr>
          <th>{{ translate('code') }}</th>
          <th>{{ translate('cat') }}</th>
          <th>{{ translate('inh') }}</th>
          <th>{{ translate('res') }}</th>
          <th>{{ translate('appetite') }}</th>
          <th class="min-w-[260px]">0 — 25</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="risk in visibleRisks"
          :key="risk.code"
          class="click"
          @click="openRisk(risk.code)"
          tabindex="0"
          @keydown.enter.self="openRisk(risk.code)"
        >
          <td class="code">{{ risk.code }}</td>
          <td>{{ localize(categoryById(risk.cat).n) }}</td>
          <td><LevelBadge :score="inherentScore(risk)" /></td>
          <td><LevelBadge :score="residualScore(risk)" /></td>
          <td>
            <LevelBadge :score="riskAppetite(risk)" /> <span class="dim sm">≤ {{ riskAppetite(risk) }}</span>
          </td>
          <td>
            <div class="relative h-[20px] bg-el2 rounded-chart">
              <i
                class="absolute left-0 top-0 bottom-0 bg-[var(--acc)] rounded-chart"
                :style="{ width: scorePercent(riskAppetite(risk)) + '%' }"
              ></i>
              <b
                class="absolute top-[5px] w-[10px] h-[10px]"
                :style="{
                  left: `calc(${scorePercent(inherentScore(risk))}% - 5px)`,
                  border: `2px solid ${levelColor(inherentScore(risk))}`,
                }"
              ></b>
              <b
                class="absolute top-[5px] w-[10px] h-[10px]"
                :style="{
                  left: `calc(${scorePercent(residualScore(risk))}% - 5px)`,
                  background: levelColor(residualScore(risk)),
                }"
              ></b>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
    <p class="sm dim">
      {{
        registerState.lang === 'id'
          ? 'Kotak kosong = inheren, kotak isi = residual, area abu = selera risiko. Atur batas selera per kategori di Kriteria risiko.'
          : 'Hollow square = inherent, filled square = residual, grey band = appetite. Set the appetite per category in Risk criteria.'
      }}
    </p>
  </div>
</template>
