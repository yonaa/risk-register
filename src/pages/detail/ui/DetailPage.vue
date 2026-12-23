<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import {
  useRiskStore,
  translate,
  localize,
  inherentScore,
  residualScore,
  highestImpact,
  categoryById,
  unitName,
  isAboveAppetite,
  netExposure,
  residualNetExposure,
  riskProgress,
  formatRupiahShort,
  treatmentTerm,
  hasPermission,
  editRisk,
  isQuickRegisterLayout,
  ScoreBadge,
  LevelBadge,
  riskAppetite,
  riskLevel,
  isSimpleMode,
} from '@/entities/risk'
import { AppButton, Icon } from '@/shared/ui'
import RiskStatementCard from './RiskStatementCard.vue'
import RiskAssessmentCard from './RiskAssessmentCard.vue'
import RiskTreatmentCard from './RiskTreatmentCard.vue'
import RiskKriCard from './RiskKriCard.vue'
import RiskHistoryCard from './RiskHistoryCard.vue'
import RiskReviewCard from './RiskReviewCard.vue'
import SimpleDetailSummary from './SimpleDetailSummary.vue'

const props = defineProps<{ code: string }>()

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const isIndonesian = computed(() => registerState.value.lang === 'id')

const risk = computed(() => registerState.value.risks.find(
  (candidate: any) => candidate.code === props.code,
))

const editButtonLabel = computed(() => {
  if (isQuickRegisterLayout()) {
    return translate('editW')
  }

  return isIndonesian.value ? 'Ubah risiko' : 'Edit risk'
})
</script>

<template>
  <p
    v-if="!risk"
    class="mut"
  >
    {{ translate('noRisk') }}
  </p>
  <SimpleDetailSummary
    v-else-if="isSimpleMode()"
    :risk="risk"
  >
      <p class="sm dim mt-[-6px] mx-0 mb-[14px]">{{ translate('roNote') }}</p>
      <div class="grid g5 mb-[14px]">
        <div class="kpi">
          <span>{{ translate('inh') }}</span>
          <b><ScoreBadge :score="inherentScore(risk)" /></b>
          <small>P{{ risk.P }} × I{{ highestImpact(risk) }} · <LevelBadge :score="inherentScore(risk)" /></small>
        </div>
        <div class="kpi">
          <span>{{ translate('res') }}</span>
          <b><ScoreBadge :score="residualScore(risk)" /></b>
          <small>P{{ risk.rP }} × I{{ risk.rI }} · <LevelBadge :score="residualScore(risk)" /></small>
        </div>
        <div class="kpi">
          <span>{{ translate('appetite') }}</span>
          <b>≤ {{ riskAppetite(risk) }}</b>
          <small>
            <template v-if="risk.app">{{ riskLevel(riskAppetite(risk)).n }} · </template>
            {{ translate('inh') }} {{ isAboveAppetite(risk) ? '✗' : '✓' }} · {{ translate('res') }} {{ residualScore(risk) <= riskAppetite(risk) ? '✓' : '✗' }}
          </small>
        </div>
        <div class="kpi">
          <span>{{ translate('netInh') }}</span>
          <b>{{ formatRupiahShort(netExposure(risk)) }}</b>
          <small>{{ translate('res') }}: {{ formatRupiahShort(residualNetExposure(risk)) }}</small>
        </div>
        <div class="kpi">
          <span>{{ treatmentTerm() }}</span>
          <b>{{ riskProgress(risk) }}%</b>
          <small>{{ risk.acts.length }} {{ isIndonesian ? 'aksi' : 'actions' }}</small>
        </div>
      </div>
      <div class="grid g2 mb-[14px]">
        <RiskStatementCard :risk="risk" />
        <RiskAssessmentCard :risk="risk" />
      </div>
      <div class="grid g2 mb-[14px]">
        <RiskTreatmentCard :risk="risk" />
        <RiskKriCard :risk="risk" />
      </div>
      <RiskReviewCard :risk="risk" />
      <RiskHistoryCard :risk-code="risk.code" />
  </SimpleDetailSummary>
  <template v-else>
    <div class="top">
      <div>
        <p class="sub">
          <RouterLink to="/register">← {{ translate('back') }}</RouterLink>
        </p>
        <h1><span class="code">{{ risk.code }}</span> {{ localize(risk.ev) }}</h1>
        <p class="sub">
          {{ unitName(risk.u) }} · {{ localize(categoryById(risk.cat).n) }} · <span class="pill">{{ translate(risk.st) }}</span> <span
            v-if="isAboveAppetite(risk)"
            class="badge text-err"
          >{{ translate('overApp') }}</span>
        </p>
      </div>
      <AppButton
        v-if="hasPermission('risk', risk.code)"
        variant="primary"
        @click="editRisk(risk.code)"
      >
        <Icon name="file-pen" />{{ editButtonLabel }}
      </AppButton>
    </div>
    <p class="sm dim mt-[-6px] mx-0 mb-[14px]">{{ translate('roNote') }}</p>
    <div class="grid g5 mb-[14px]">
      <div class="kpi">
        <span>{{ translate('inh') }}</span>
        <b><ScoreBadge :score="inherentScore(risk)" /></b>
        <small>P{{ risk.P }} × I{{ highestImpact(risk) }} · <LevelBadge :score="inherentScore(risk)" /></small>
      </div>
      <div class="kpi">
        <span>{{ translate('res') }}</span>
        <b><ScoreBadge :score="residualScore(risk)" /></b>
        <small>P{{ risk.rP }} × I{{ risk.rI }} · <LevelBadge :score="residualScore(risk)" /></small>
      </div>
      <div class="kpi">
        <span>{{ translate('appetite') }}</span>
        <b>≤ {{ riskAppetite(risk) }}</b>
        <small>
          <template v-if="risk.app">{{ riskLevel(riskAppetite(risk)).n }} · </template>
          {{ translate('inh') }} {{ isAboveAppetite(risk) ? '✗' : '✓' }} · {{ translate('res') }} {{ residualScore(risk) <= riskAppetite(risk) ? '✓' : '✗' }}
        </small>
      </div>
      <div class="kpi">
        <span>{{ translate('netInh') }}</span>
        <b>{{ formatRupiahShort(netExposure(risk)) }}</b>
        <small>{{ translate('res') }}: {{ formatRupiahShort(residualNetExposure(risk)) }}</small>
      </div>
      <div class="kpi">
        <span>{{ treatmentTerm() }}</span>
        <b>{{ riskProgress(risk) }}%</b>
        <small>{{ risk.acts.length }} {{ isIndonesian ? 'aksi' : 'actions' }}</small>
      </div>
    </div>
    <div class="grid g2 mb-[14px]">
      <RiskStatementCard :risk="risk" />
      <RiskAssessmentCard :risk="risk" />
    </div>
    <div class="grid g2 mb-[14px]">
      <RiskTreatmentCard :risk="risk" />
      <RiskKriCard :risk="risk" />
    </div>
    <RiskReviewCard :risk="risk" />
    <RiskHistoryCard :risk-code="risk.code" />
  </template>
</template>
