<script setup lang="ts">
/** Simple wizard step 2 · How likely & how big? Plain-language scales; % and the 7 impact dimensions under Advanced detail. */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, pickLanguage, highestImpact } from '@/entities/risk'
import { probabilityRangeLabel } from '../../model/risk-form'
import { LIKELIHOOD_WORDS, IMPACT_WORDS, setSimpleLikelihood, setSimpleImpact } from '../../model/simple-wizard'
import RiskForm from '../RiskForm.vue'
import AdvancedDetail from './AdvancedDetail.vue'
import LevelButtons from './LevelButtons.vue'
import InitialStatusFields from '../InitialStatusFields.vue'

const props = defineProps<{ risk: any }>()

const riskStore = useRiskStore()
const { viewState } = storeToRefs(riskStore)

const form = computed(() => viewState.value.excelForm || ({} as any))

/** A new risk shows no selection until the user picks. */
const selectedLikelihood = computed(() => (form.value.nw && !form.value.pk ? 0 : props.risk.P))
const selectedImpact = computed(() => (form.value.nw && !form.value.ik ? 0 : props.risk.dm.str || 0))
</script>

<template>
  <h3 class="mt-0 mx-0 mb-[6px]">{{ pickLanguage('How likely is it?|Seberapa mungkin terjadi?') }}</h3>
  <LevelButtons
    :words="LIKELIHOOD_WORDS"
    :selected="selectedLikelihood"
    :subtitle="probabilityRangeLabel"
    @select="setSimpleLikelihood(risk, 'pp', $event)"
  />

  <h3 class="mt-[14px] mx-0 mb-[6px]">{{ pickLanguage('How big is the impact on the objective?|Seberapa besar dampaknya pada sasaran?') }}</h3>
  <LevelButtons
    :words="IMPACT_WORDS"
    :selected="selectedImpact"
    :subtitle="(levelIndex) => 'I' + (levelIndex + 1)"
    @select="setSimpleImpact(risk, $event)"
  />

  <p class="sm dim">
    {{ pickLanguage('Impact used|Dampak dipakai') }}: I{{ highestImpact(risk) }} =
    {{ pickLanguage('highest of all impact dimensions; the financial one comes from Rp items in Advanced detail.|tertinggi dari semua dimensi dampak; dimensi finansial dari rincian Rp di Detail lanjutan.') }}
  </p>

  <AdvancedDetail
    :step-index="1"
    :title="pickLanguage('probability %, 7 impact dimensions, Rp items vs BTR, initial status|% probabilitas, 7 dimensi dampak, rincian Rp vs BTR, status awal')"
  >
    <RiskForm
      :steps="[4]"
      in-excel-form
    />
    <InitialStatusFields :risk="risk" />
  </AdvancedDetail>
</template>
