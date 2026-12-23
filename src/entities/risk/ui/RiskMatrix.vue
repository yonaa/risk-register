<script setup lang="ts">
/**
 * 5x5 heat map.
 * With `risksInCell`: each cell shows only its risk count, shaded darker the fuller it is; clicking a count lists that cell's risks under the map.
 * Without it: each cell shows its score; `selectedCell` is filled to mark where one risk sits.
 * `matrixId` ('i' inherent / 'r' residual) deep-links the clicked cell as ?hm=i35, so a filtered map can be shared.
 */
import { computed, ref } from 'vue'
import { router } from '@/shared/lib'
import { storeToRefs } from 'pinia'
import { AppButton } from '@/shared/ui'
import { useRiskStore } from '../store/risk.store'
import { LEVEL_BANDS, riskLevel } from '../model/scoring'
import { localize, pickLanguage } from '../model/localization'
import { unitName } from '../model/lookups'
import { openRisk } from '../model/navigation'
import LevelBadge from './LevelBadge.vue'

const props = defineProps<{
  risksInCell?: (probability: number, impact: number) => any[]
  selectedCell?: [number, number]
  matrixId?: string
}>()

/** Fill strength per shade step: empty, then 4 steps up to the fullest cell. */
const SHADE_OPACITY = [10, 25, 50, 75, 90]
const PROBABILITIES = [5, 4, 3, 2, 1]
const IMPACTS = [1, 2, 3, 4, 5]

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const DEEP_LINK = /^([ir])([1-5])([1-5])$/

function cellFromRoute(): [number, number] | null {
  const match = DEEP_LINK.exec(String(router.currentRoute.value.query.hm || ''))

  return match && match[1] === props.matrixId ? [+match[2], +match[3]] : null
}

const filterCell = ref<[number, number] | null>(cellFromRoute())

const countOf = (probability: number, impact: number) => props.risksInCell?.(probability, impact).length ?? 0

const cellCounts = computed(() => PROBABILITIES.flatMap((probability) => IMPACTS.map((impact) => countOf(probability, impact))))
const fullestCell = computed(() => Math.max(1, ...cellCounts.value))
const totalRisks = computed(() => cellCounts.value.reduce((sum, count) => sum + count, 0))

const shadeStep = (count: number) => count ? Math.ceil(4 * count / fullestCell.value) : 0

const isFilterCell = (probability: number, impact: number) => filterCell.value?.[0] === probability && filterCell.value?.[1] === impact
const isSelectedCell = (probability: number, impact: number) => props.selectedCell?.[0] === probability && props.selectedCell?.[1] === impact

function setFilterCell(cell: [number, number] | null) {
  filterCell.value = cell

  if (!props.matrixId) {
    return
  }

  const query = { ...router.currentRoute.value.query }

  if (cell) {
    query.hm = props.matrixId + cell[0] + cell[1]
  } else {
    delete query.hm
  }

  router.replace({ query })
}

const toggleFilterCell = (probability: number, impact: number) => {
  setFilterCell(isFilterCell(probability, impact) ? null : [probability, impact])
}

const cellTitle = (count: number) => count
  ? `${count} ${pickLanguage(count === 1 ? 'risk|risiko' : 'risks|risiko')} · ${Math.round(count / (totalRisks.value || 1) * 100)}% ${pickLanguage('of total|dari total')} · ${pickLanguage('fullest cell|kotak terpadat')} = ${fullestCell.value}`
  : ''

const filteredRisks = computed(() => {
  if (!filterCell.value || !props.risksInCell) return []
  const codes = props.risksInCell(...filterCell.value).map((risk) => risk.code)
  return registerState.value.risks.filter((risk: any) => codes.includes(risk.code))
})
</script>

<template>
  <div v-if="risksInCell" class="mxk sm mut">
    <span aria-hidden="true"><i v-for="opacity in SHADE_OPACITY.slice(1)" :key="opacity" :style="{ '--op': opacity + '%' }"></i></span>
    <span>{{ pickLanguage('darker = more risks|makin pekat = makin banyak risiko') }} ({{ pickLanguage('fullest cell|kotak terpadat') }} {{ fullestCell }})</span>
  </div>

  <div class="mx">
    <template v-for="probability in PROBABILITIES" :key="probability">
      <div class="ax" :title="pickLanguage('Probability|Probabilitas') + ' ' + probability + ' · ' + localize(registerState.pc[probability - 1]?.n)">P{{ probability }}</div>
      <template v-for="impact in IMPACTS" :key="impact">
        <button
          v-if="risksInCell"
          type="button"
          class="c"
          :class="{ dk: shadeStep(countOf(probability, impact)) >= 2, sel: isFilterCell(probability, impact) }"
          :style="{ '--lc': riskLevel(probability * impact).c, '--op': SHADE_OPACITY[shadeStep(countOf(probability, impact))] + '%' }"
          :aria-pressed="isFilterCell(probability, impact)"
          :aria-label="`P${probability} × I${impact} · ${riskLevel(probability * impact).n} · ${cellTitle(countOf(probability, impact)) || 0}`"
          :title="cellTitle(countOf(probability, impact))"
          :disabled="!countOf(probability, impact) && !isFilterCell(probability, impact)"
          @click="toggleFilterCell(probability, impact)"
        >
          <span v-if="countOf(probability, impact)">{{ countOf(probability, impact) }}</span>
        </button>
        <div
          v-else
          class="c"
          :class="{ 'sel dk': isSelectedCell(probability, impact) }"
          :style="{ '--lc': riskLevel(probability * impact).c, '--op': (isSelectedCell(probability, impact) ? 90 : 10) + '%' }"
        >
          <span :class="{ 'dim score': !isSelectedCell(probability, impact) }">{{ probability * impact }}</span>
        </div>
      </template>
    </template>
    <div></div>
    <div v-for="impact in IMPACTS" :key="'i' + impact" class="ax" :title="pickLanguage('Impact|Dampak') + ' ' + impact">I{{ impact }}</div>
  </div>

  <div class="sm mut mt-2 flex flex-wrap gap-3">
    <span v-for="band in LEVEL_BANDS[registerState.std]" :key="band[0]">
      <span class="dot" :style="{ background: band[1] }"></span>{{ registerState.lang === 'id' ? band[3] : band[2] }}
    </span>
    <span class="dim">{{ pickLanguage('P = probability · I = impact|P = probabilitas · I = dampak') }}</span>
    <span v-if="risksInCell && !filterCell" class="dim ml-auto">{{ pickLanguage('Click a number to list its risks|Klik angka untuk melihat risikonya') }}</span>
  </div>

  <div v-if="filterCell" class="hml" role="region" aria-live="polite">
    <div class="mt-3 mb-2 flex flex-wrap items-center gap-2">
      <b>{{ filteredRisks.length }} {{ pickLanguage(filteredRisks.length === 1 ? 'risk in|risiko di' : 'risks in|risiko di') }} P{{ filterCell[0] }} × I{{ filterCell[1] }}</b>
      <LevelBadge :score="filterCell[0] * filterCell[1]" />
      <AppButton size="small" class="ml-auto" @click="setFilterCell(null)">× {{ pickLanguage('Clear filter|Hapus filter') }}</AppButton>
    </div>
    <div class="scroll">
      <table>
        <thead>
          <tr>
            <th>{{ pickLanguage('Code|Kode') }}</th>
            <th>{{ pickLanguage('Risk event|Peristiwa risiko') }}</th>
            <th>Unit</th>
            <th>{{ pickLanguage('Owner|Pemilik') }}</th>
            <th>{{ pickLanguage('Level|Level') }}</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="risk in filteredRisks" :key="risk.code">
            <td class="code">{{ risk.code }}</td>
            <td>{{ localize(risk.ev) }}</td>
            <td>{{ unitName(risk.u) }}</td>
            <td>{{ risk.owner || '' }}</td>
            <td><LevelBadge :score="filterCell[0] * filterCell[1]" /></td>
            <td class="nw"><a href="#" @click.prevent="openRisk(risk.code)">Detail →</a></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
