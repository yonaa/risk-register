<script setup lang="ts">
/**
 * Step 8: residual probability (level or %) and impact after treatment.
 * Residual I can be raised but never drops below the BTR tier of the residual impact items.
 */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, LevelBadge, translate, pickLanguage, formatRupiahShort, formatRupiahFull, rupiahLevel, rupiahRangeText, inherentScore, residualScore, riskAppetite, residualNetExposure, currentRisk } from '@/entities/risk'
import { probabilityRangeLabel, setProbabilityLevel, setProbabilityPercent, markFormTouched } from '../../model/risk-form'
import ImpactItemsEditor from './ImpactItemsEditor.vue'

defineProps<{ inExcelForm?: boolean }>()

const PROBABILITY_HINT = '≤10→1 · 11–40→2 · 41–60→3 · 61–80→4 · >80→5'

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const risk = computed(() => currentRisk())
const minimumImpact = computed(() => rupiahLevel(risk.value.rrp))
const isTargetMet = computed(() => residualScore(risk.value) <= riskAppetite(risk.value))

function setResidualProbability(level: number) {
  setProbabilityLevel(risk.value, 'rpp', level)
  markFormTouched('rk')
}

function setResidualPercent(event: Event) {
  setProbabilityPercent(risk.value, 'rpp', event)
  markFormTouched('rk')
}

function setResidualImpact(level: number) {
  risk.value.rI = Math.max(level, minimumImpact.value)
  markFormTouched('rk')
}
</script>

<template>
  <div class="card">
    <h2>
      <template v-if="!inExcelForm">8 · </template>{{ translate('s8') }}
    </h2>

    <div class="lv">
      <button
        v-for="(_probabilityCriterion, levelIndex) in registerState.pc"
        :key="levelIndex"
        :class="{ on: risk.rP === levelIndex + 1 }"
        @click="setResidualProbability(levelIndex + 1)"
      >
        <b>P{{ levelIndex + 1 }}</b><br>
        {{ probabilityRangeLabel(levelIndex) }}
      </button>
    </div>

    <div class="lv">
      <button
        v-for="level in 5"
        :key="level"
        :class="{ on: risk.rI === level }"
        :disabled="level < minimumImpact"
        @click="setResidualImpact(level)"
      >
        <b>I{{ level }}</b><br>
        {{ rupiahRangeText(level) }}
      </button>
    </div>
    <p class="sm dim">
      I {{ pickLanguage('min. |min. ') }}{{ minimumImpact }} {{ pickLanguage('from BTR; you may raise it.|dari BTR; boleh dinaikkan.') }}
    </p>

    <div class="row">
      <label class="f">
        <span>{{ translate('probQ') }} (%)</span>
        <input
          type="number"
          class="lock"
          :value="risk.rpp"
          min="0"
          max="100"
          @change="setResidualPercent($event)"
        >
        <small>{{ pickLanguage('Index follows the %: |Indeks mengikuti %: ') }}{{ PROBABILITY_HINT }}</small>
      </label>

      <label class="f">
        <span>{{ pickLanguage('Net residual value|Nilai bersih residual') }}</span>
        <input
          :value="formatRupiahFull(residualNetExposure(risk))"
          disabled
        >
        <small>{{ formatRupiahFull(risk.rrp) }} × {{ risk.rpp }}%</small>
      </label>
    </div>

    <h3 class="mt-[14px] mx-0 mb-[6px]">{{ translate('finImp') }} {{ translate('res').toLowerCase() }} · {{ pickLanguage('gross|bruto') }}</h3>
    <ImpactItemsEditor
      :risk="risk"
      list-key="rfi"
    />

    <div class="grid g3 mt-[12px]">
      <div class="kpi">
        <span>{{ translate('inh') }}</span>
        <b>{{ inherentScore(risk) }}</b>
        <LevelBadge :score="inherentScore(risk)" />
      </div>

      <div class="kpi">
        <span>{{ translate('res') }}</span>
        <b>{{ residualScore(risk) }}</b>
        <LevelBadge :score="residualScore(risk)" />
      </div>

      <div class="kpi">
        <span>{{ translate('netRes') }}</span>
        <b class="!text-[20px]">{{ formatRupiahShort(residualNetExposure(risk)) }}</b>
        <small>{{ translate('reduction') }}: −{{ inherentScore(risk) - residualScore(risk) }}</small>
      </div>
    </div>

    <div
      class="alert"
      :class="isTargetMet ? 'o' : 'e'"
    >
      {{ isTargetMet ? translate('targetMet') : translate('targetMiss') }}
    </div>
  </div>
</template>
