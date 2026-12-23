<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import {
  useRiskStore,
  translate,
  localize,
  LEVEL_BANDS,
  bandLowerBound,
  riskLevel,
  inherentScore,
  filteredRisks,
  hasPermission,
  copyToClipboard,
  toTsv,
  visibleRisks as sourceRisks,
  isSimpleMode,
} from '@/entities/risk'
import { addRisk } from '@/features/risk-form'
import { EXCEL_HEADERS, excelRows } from '@/features/export-register'
import { AppButton, Icon } from '@/shared/ui'
import RegisterFilters from './RegisterFilters.vue'
import RegisterTable from './RegisterTable.vue'
import SimpleRegister from './SimpleRegister.vue'

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const visibleRisks = computed(() => filteredRisks())
const levelBands = computed(() => LEVEL_BANDS[registerState.value.std])
const levelIndexesHighFirst = computed(() => [...levelBands.value.keys()].reverse())
const unitIds = computed(() => [...new Set<string>(sourceRisks().map((risk: any) => risk.u))])

function countAtLevel(levelIndex: number) {
  return sourceRisks().filter((risk: any) => riskLevel(inherentScore(risk)).i === levelIndex).length
}

function copyToExcel() {
  copyToClipboard(toTsv(EXCEL_HEADERS, excelRows()))
}

</script>

<template>
  <SimpleRegister v-if="isSimpleMode()" />
  <template v-else>
    <div class="top">
      <div>
        <h1>{{ translate('register') }}</h1>
        <p class="sub">
          {{ localize(registerState.org[0].n) }} · FY 2026 · {{ translate('regSub') }}
        </p>
      </div>
      <AppButton @click="copyToExcel">
        <Icon name="sheet" />{{ translate('copyXl') }}
      </AppButton>
      <AppButton
        v-if="hasPermission('new')"
        variant="primary"
        @click="addRisk()"
      >
        <Icon name="plus" />{{ translate('addRisk') }}
      </AppButton>
    </div>

    <div class="grid g5 mb-[14px]">
      <div class="kpi">
        <span>{{ translate('total') }}</span>
        <b>{{ sourceRisks().length }}</b>
        <small>{{ unitIds.length }} {{ translate('units') }} · {{ registerState.objs.length }} {{ translate('objs') }}</small>
      </div>
      <div
        v-for="levelIndex in levelIndexesHighFirst"
        :key="levelIndex"
        class="kpi"
      >
        <span>
          <span
            class="dot"
            :style="{ background: levelBands[levelIndex][1] }"
          ></span>{{ registerState.lang === 'id' ? levelBands[levelIndex][3] : levelBands[levelIndex][2] }}
        </span>
        <b>{{ countAtLevel(levelIndex) }}</b>
        <small>{{ translate('score') }} {{ bandLowerBound(levelBands, levelIndex) }}–{{ levelBands[levelIndex][0] }}</small>
      </div>
    </div>

    <RegisterFilters
      :unit-ids="unitIds"
      :visible-count="visibleRisks.length"
    />

    <RegisterTable :risks="visibleRisks" />

    <p class="dim sm">
      {{ translate('regFoot') }} {{ translate('sample') }}
    </p>
  </template>
</template>
