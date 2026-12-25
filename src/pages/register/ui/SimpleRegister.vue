<script setup lang="ts">
/** Simple mode risk list: level filter and 5 columns (code, risk, owner, level before → after, status). */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { AppButton, Icon } from '@/shared/ui'
import {
  useRiskStore,
  LevelBadge,
  StatusBadge,
  CompleteModeLink,
  LEVEL_BANDS,
  translate,
  localize,
  pickLanguage,
  filteredRisks,
  inherentScore,
  residualScore,
  hasPermission,
  openRisk,
} from '@/entities/risk'
import { addRisk } from '@/features/risk-form'

const riskStore = useRiskStore()
const { registerState, viewState } = storeToRefs(riskStore)

const risks = computed(() => filteredRisks())
</script>

<template>
  <div class="top">
    <div>
      <h1>{{ pickLanguage('Risks|Risiko') }}</h1>
      <p class="sub">
        {{ risks.length }} {{ pickLanguage('risks · use the search box at the top|risiko · cari lewat kotak di atas') }}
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

  <div class="card">
    <label class="f mt-0 mx-0 mb-[10px] max-w-[220px]">
      <span>{{ translate('level') }}</span>
      <select v-model="viewState.filters.l">
        <option value="">{{ translate('all') }}</option>
        <option
          v-for="(band, levelIndex) in LEVEL_BANDS[registerState.std]"
          :key="levelIndex"
          :value="String(levelIndex)"
        >
          {{ registerState.lang === 'id' ? band[3] : band[2] }}
        </option>
      </select>
    </label>

    <div class="scroll">
      <table>
        <thead>
          <tr>
            <th>{{ translate('code') }}</th>
            <th>{{ pickLanguage('Risk|Risiko') }}</th>
            <th>{{ translate('owner') }}</th>
            <th>{{ translate('level') }}</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="risk in risks"
            :key="risk.code"
            class="click"
            @click="openRisk(risk.code)"
            tabindex="0"
            @keydown.enter.self="openRisk(risk.code)"
          >
            <td class="code">{{ risk.code }}</td>
            <td>{{ localize(risk.ev) }}</td>
            <td>{{ risk.owner || '—' }}</td>
            <td class="nw"><LevelBadge :score="inherentScore(risk)" /> → <LevelBadge :score="residualScore(risk)" /></td>
            <td><StatusBadge :status="risk.st" /></td>
          </tr>
        </tbody>
      </table>
    </div>

    <p class="sm mt-[10px]">
      <CompleteModeLink :label="pickLanguage('All columns (Complete mode)|Semua kolom (mode Lengkap)')" />
    </p>
  </div>
</template>
