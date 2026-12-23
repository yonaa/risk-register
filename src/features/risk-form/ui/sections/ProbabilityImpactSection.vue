<script setup lang="ts">
/**
 * Step 5: inherent probability (5a: level buttons or P%, the level follows the %) and impact per dimension (5b).
 * The financial dimension is not chosen: it is the BTR tier of the gross impact items below.
 */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, localize, pickLanguage, formatRupiahShort, formatRupiahFull, toleranceLimit, highestImpact, inherentScore, riskLevel, netExposure, rupiahRangeText, logAudit, currentRisk } from '@/entities/risk'
import { probabilityRangeLabel, setProbabilityPercent, setProbabilityLevel, inputValue, markFormTouched } from '../../model/risk-form'
import ImpactItemsEditor from './ImpactItemsEditor.vue'

const IMPACT_LABELS = ['Insignificant', 'Minor', 'Moderate', 'Significant', 'Catastrophic']
const PROBABILITY_HINT = '≤10→1 · 11–40→2 · 41–60→3 · 61–80→4 · >80→5'

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const risk = computed(() => currentRisk())

const impactLevelOf = (dimensionId: string) => risk.value.dm[dimensionId] || 1

const highestImpactDimension = computed(() => {
  const dimension = registerState.value.dims.find(
    (impactDimension: any) => impactLevelOf(impactDimension.id) === highestImpact(risk.value),
  )

  return localize(dimension?.n)
})

const isHighestDimension = (dimensionId: string) =>
  impactLevelOf(dimensionId) === highestImpact(risk.value) && impactLevelOf(dimensionId) > 1

function setProbability(level: number) {
  setProbabilityLevel(risk.value, 'pp', level)
  logAudit('Set P', risk.value.code + ' = ' + level)
  markFormTouched('pk')
}

function setPercent(event: Event) {
  setProbabilityPercent(risk.value, 'pp', event)
  markFormTouched('pk')
}

function setDimensionImpact(dimensionId: string, event: Event) {
  const level = +inputValue(event)
  risk.value.dm[dimensionId] = level
  logAudit('Impact ' + dimensionId, risk.value.code + ' = ' + level)
  markFormTouched('ik')
}
</script>

<template>
  <div class="card mb-[14px]">
    <h2><span class="text-[var(--pink)]">5a</span> {{ translate('prob') }} (P)</h2>

    <div class="lv">
      <button
        v-for="(probabilityCriterion, levelIndex) in registerState.pc"
        :key="levelIndex"
        :class="{ on: risk.P === levelIndex + 1 }"
        @click="setProbability(levelIndex + 1)"
      >
        <b>Level {{ levelIndex + 1 }}</b><br>
        {{ probabilityRangeLabel(levelIndex) }}<br>
        <span class="dim">{{ localize(probabilityCriterion.n) }}</span>
      </button>
    </div>

    <div class="row">
      <label class="f">
        <span>{{ translate('probQ') }} (%)</span>
        <input
          type="number"
          class="lock"
          :value="risk.pp"
          min="0"
          max="100"
          @change="setPercent($event)"
        >
        <small>{{ pickLanguage('Index follows the %: |Indeks mengikuti %: ') }}{{ PROBABILITY_HINT }}</small>
      </label>
      <div></div>
    </div>
  </div>

  <div class="card">
    <h2><span class="text-[var(--pink)]">5b</span> {{ translate('impact') }} (I)</h2>
    <p class="sm dim">{{ translate('dims') }} BTR = {{ formatRupiahShort(toleranceLimit()) }}</p>

    <div class="scroll">
      <table>
        <thead>
          <tr>
            <th>{{ translate('dim') }}</th>
            <th>{{ translate('level') }}</th>
            <th>{{ translate('crit') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="dimension in registerState.dims"
            :key="dimension.id"
            :class="{ 'bg-[var(--pri-t)]': isHighestDimension(dimension.id) }"
          >
            <td>{{ localize(dimension.n) }}</td>
            <td>
              <select
                :value="impactLevelOf(dimension.id)"
                :disabled="dimension.id === 'fin'"
                @change="setDimensionImpact(dimension.id, $event)"
              >
                <option
                  v-for="level in 5"
                  :key="level"
                  :value="level"
                >
                  {{ level }} — {{ IMPACT_LABELS[level - 1] }}
                </option>
              </select>
            </td>
            <td class="sm mut">
              {{ dimension.id === 'fin' || dimension.id === 'cap'
                ? rupiahRangeText(impactLevelOf(dimension.id))
                : localize(dimension.c[impactLevelOf(dimension.id) - 1]) }}
              <template v-if="dimension.id === 'fin'">
                · {{ pickLanguage('auto from the items below|otomatis dari rincian di bawah') }}
              </template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <h3 class="mt-[14px] mx-0 mb-[6px]">{{ translate('finImp') }} · {{ pickLanguage('gross|bruto') }}</h3>
    <ImpactItemsEditor
      :risk="risk"
      list-key="fi"
    />

    <div class="row mt-[12px]">
      <label class="f">
        <span>{{ translate('iUsed') }}</span>
        <input
          :value="highestImpact(risk) + ' — ' + highestImpactDimension"
          disabled
        >
        <small>= max({{ pickLanguage('dimensions|dimensi') }}) · {{ pickLanguage('min. |min. ') }}{{ risk.dm.fin || 1 }} {{ pickLanguage('from BTR|dari BTR') }}</small>
      </label>

      <label class="f">
        <span>{{ pickLanguage('Inherent score (W)|Skor inheren (W)') }}</span>
        <input
          :value="inherentScore(risk) + ' · ' + riskLevel(inherentScore(risk)).n"
          disabled
        >
        <small>= P{{ risk.P }} × I{{ highestImpact(risk) }}</small>
      </label>

      <label class="f">
        <span>{{ pickLanguage('Net risk value|Nilai bersih risiko') }}</span>
        <input
          :value="formatRupiahFull(netExposure(risk))"
          disabled
        >
        <small>{{ formatRupiahFull(risk.rp) }} × {{ risk.pp }}% · {{ pickLanguage('not used for the index|tidak dipakai untuk indeks') }}</small>
      </label>
    </div>
  </div>
</template>
