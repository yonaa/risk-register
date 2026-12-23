<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import {
  useRiskStore,
  translate,
  localize,
  LEVEL_BANDS,
  formatRupiahShort,
  toleranceLimit,
  riskLevel,
  holdingRows,
  RiskMatrix,
} from '@/entities/risk'
import { Bars } from '@/shared/ui'
import { averageProgress, formatPercent, isAboveAppetite, sumField } from '../model/holding-stats'
import HoldingEntityTable from './HoldingEntityTable.vue'
import HoldingTopRisks from './HoldingTopRisks.vue'

const riskStore = useRiskStore()
const { registerState, viewState } = storeToRefs(riskStore)

const isIndonesian = computed(() => registerState.value.lang === 'id')
const allRows = computed(() => holdingRows())
const entityFilter = computed(() => viewState.value.holdingEntity || '')

const filteredRows = computed(() => {
  if (!entityFilter.value) {
    return allRows.value
  }

  return allRows.value.filter((row: any) => row.e === entityFilter.value)
})

/** Units below the company that own risks; every unit is measured against the company BTR. */
const entities = computed(() => registerState.value.org
  .filter((orgUnit: any) => orgUnit.p && allRows.value.some((row: any) => row.e === orgUnit.id))
  .map((orgUnit: any) => ({ id: orgUnit.id, name: localize(orgUnit.n), btr: toleranceLimit() })))

const shownEntities = computed(() => entities.value.filter(
  (entity: any) => !entityFilter.value || entity.id === entityFilter.value,
))

const companyBtr = computed(() => toleranceLimit())

const aboveAppetiteRows = computed(() => filteredRows.value.filter(isAboveAppetite))

function levelSegments(rows: any[]) {
  const bands = LEVEL_BANDS[registerState.value.std]

  return bands
    .map((band, bandIndex) => ({
      v: rows.filter((row) => riskLevel(row.si).i === bandIndex).length,
      c: band[1],
      t: isIndonesian.value ? band[3] : band[2],
    }))
    .filter((segment) => segment.v)
}

const rowsInCategory = (categoryId: string) => filteredRows.value.filter((row: any) => row.cat === categoryId)

const maxCategoryCount = computed(() => Math.max(
  1,
  ...registerState.value.cats.map((category: any) => rowsInCategory(category.id).length),
))

const categoryBars = computed(() => registerState.value.cats
  .map((category: any) => ({ n: localize(category.n), seg: levelSegments(rowsInCategory(category.id)) }))
  .filter((categoryBar: any) => categoryBar.seg.length))

const inherentRisksInCell = (probability: number, impact: number) => filteredRows.value.filter(
  (row: any) => row.P === probability && row.I === impact,
)

const residualRisksInCell = (probability: number, impact: number) => filteredRows.value.filter(
  (row: any) => row.rP === probability && row.rI === impact,
)

function selectEntity(event: Event) {
  viewState.value.holdingEntity = (event.target as HTMLSelectElement).value
}
</script>

<template>
  <div class="top">
    <div>
      <h1>{{ isIndonesian ? 'Konsolidasi' : 'Consolidation' }} · {{ localize(registerState.org[0].n) }}</h1>
      <p class="sub">
        {{ isIndonesian
          ? 'Profil risiko gabungan semua unit kerja · FY 2026 · BTR perusahaan ' + formatRupiahShort(companyBtr)
          : 'Combined risk profile of all units · FY 2026 · company BTR ' + formatRupiahShort(companyBtr) }}
      </p>
    </div>
    <label class="f m-0 flex-[0_1_260px]">
      <span>{{ isIndonesian ? 'Unit kerja' : 'Unit' }}</span>
      <select @change="selectEntity">
        <option
          value=""
          :selected="entityFilter === ''"
        >
          {{ isIndonesian ? 'Semua unit' : 'All units' }}
        </option>
        <option
          v-for="entity in entities"
          :key="entity.id"
          :value="entity.id"
          :selected="entityFilter === entity.id"
        >
          {{ entity.name }}
        </option>
      </select>
    </label>
  </div>
  <div class="grid g5 mb-[14px]">
    <div class="kpi">
      <span>{{ translate('total') }}</span>
      <b>{{ filteredRows.length }}</b>
      <small>{{ entityFilter ? 1 : entities.length }} {{ isIndonesian ? 'unit kerja' : 'units' }}</small>
    </div>
    <div class="kpi">
      <span><span class="dot bg-err"></span>{{ translate('overApp') }}</span>
      <b>{{ aboveAppetiteRows.length }}</b>
      <small>{{ aboveAppetiteRows.map((row: any) => row.code).join(', ') || '—' }}</small>
    </div>
    <div class="kpi">
      <span>{{ translate('netInh') }}</span>
      <b>{{ formatRupiahShort(sumField(filteredRows, 'n')) }}</b>
      <small>{{ translate('res') }}: {{ formatRupiahShort(sumField(filteredRows, 'nr')) }}</small>
    </div>
    <div class="kpi">
      <span>{{ isIndonesian ? 'Residual vs BTR perusahaan' : 'Residual vs company BTR' }}</span>
      <b>{{ formatPercent(sumField(filteredRows, 'nr'), companyBtr) }}</b>
      <small>BTR {{ formatRupiahShort(companyBtr) }}</small>
    </div>
    <div class="kpi">
      <span>{{ translate('trProg') }}</span>
      <b>{{ averageProgress(filteredRows) }}%</b>
      <small>{{ isIndonesian ? 'rata-rata per risiko' : 'average per risk' }}</small>
    </div>
  </div>
  <HoldingEntityTable
    :entities="shownEntities"
    :all-rows="allRows"
  />
  <div class="grid g2 mb-[14px]">
    <div class="card">
      <h2>{{ translate('heatI') }}</h2>
      <RiskMatrix
        matrix-id="i"
        :risks-in-cell="inherentRisksInCell"
      />
    </div>
    <div class="card">
      <h2>{{ translate('heatR') }}</h2>
      <RiskMatrix
        matrix-id="r"
        :risks-in-cell="residualRisksInCell"
      />
    </div>
  </div>
  <div class="grid g2">
    <div class="card">
      <h2>{{ isIndonesian ? 'Per kategori (level inheren)' : 'By category (inherent level)' }}</h2>
      <Bars
        :rows="categoryBars"
        :max="maxCategoryCount"
      />
    </div>
    <HoldingTopRisks :rows="filteredRows" />
  </div>
</template>
