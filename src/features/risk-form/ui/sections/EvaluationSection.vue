<script setup lang="ts">
/** Step 6: inherent score against the appetite (per-risk target or category default), rank and the treat/accept decision. */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, LevelBadge, translate, localize, pickLanguage, inherentScore, residualScore, categoryById, riskAppetite, riskLevel, isAboveAppetite, netExposure, currentRisk } from '@/entities/risk'
import { setRiskField } from '../../model/risk-form'

defineProps<{ inExcelForm?: boolean }>()

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const risk = computed(() => currentRisk())
const isIndonesian = computed(() => registerState.value.lang === 'id')
const category = computed(() => categoryById(risk.value.cat))

const rank = computed(() => {
  const ranked = [...registerState.value.risks].sort(
    (firstRisk: any, secondRisk: any) =>
      inherentScore(secondRisk) - inherentScore(firstRisk) || netExposure(secondRisk) - netExposure(firstRisk),
  )

  return ranked.findIndex((rankedRisk: any) => rankedRisk === risk.value) + 1
})

const decision = computed(() => risk.value.dec || (isAboveAppetite(risk.value) ? 'treat' : 'accept'))

/** Per-risk appetite targets offered besides the category default. */
const APPETITE_TARGETS = [3, 6, 12]

const appetiteHint = computed(() => {
  const appetite = riskAppetite(risk.value)
  const inherent = inherentScore(risk.value)
  const residual = residualScore(risk.value)
  const isResidualWithin = residual <= appetite

  return pickLanguage('Inherent |Inheren ') + inherent + (inherent > appetite ? ' > ' : ' ≤ ') + appetite
    + ' · residual ' + residual + (isResidualWithin ? ' ≤ ' : ' > ') + appetite + ' ' + (isResidualWithin ? '✓' : '✗')
})

function setAppetiteTarget(event: Event) {
  const value = (event.target as HTMLSelectElement).value
  risk.value.app = value ? +value : null
}
</script>

<template>
  <div class="card">
    <h2>
      <template v-if="!inExcelForm">6 · </template>{{ translate('s6') }}
    </h2>

    <div class="grid g3 mb-[14px]">
      <div class="kpi">
        <span>{{ translate('score') }} {{ translate('inh').toLowerCase() }}</span>
        <b>{{ inherentScore(risk) }}</b>
        <LevelBadge :score="inherentScore(risk)" />
      </div>

      <div class="kpi">
        <span>{{ translate('appLimit') }}</span>
        <b>{{ riskAppetite(risk) }}</b>
        <small>{{ risk.app ? pickLanguage('Per-risk target|Target per risiko') : localize(category.n) }} · {{ translate('maxScore') }}</small>
      </div>

      <div class="kpi">
        <span>{{ translate('rank') }}</span>
        <b>{{ rank }}</b>
        <small>{{ translate('of') }} {{ registerState.risks.length }}</small>
      </div>
    </div>

    <div
      v-if="isAboveAppetite(risk)"
      class="alert e"
    >
      {{ translate('overMsg') }}
    </div>
    <div
      v-else
      class="alert o"
    >
      {{ translate('withinMsg') }}
    </div>

    <label class="f">
      <span>{{ pickLanguage('Risk appetite target (this risk)|Target risiko / selera risiko (risiko ini)') }}</span>
      <select
        :value="String(risk.app || '')"
        @change="setAppetiteTarget($event)"
      >
        <option value="">{{ pickLanguage('Category default|Bawaan kategori') }} (≤ {{ category.app }})</option>
        <option
          v-for="target in APPETITE_TARGETS"
          :key="target"
          :value="String(target)"
        >
          {{ riskLevel(target).n }} (≤ {{ target }})
        </option>
      </select>
      <small>{{ appetiteHint }}</small>
    </label>

    <label class="f">
      <span>{{ translate('decision') }}</span>
      <select
        :value="decision"
        @change="setRiskField(risk, 'dec', $event)"
      >
        <option value="treat">{{ translate('treat') }}</option>
        <option value="accept">{{ translate('accept') }}</option>
      </select>
      <small v-if="isAboveAppetite(risk) && decision === 'accept'">
        {{ isIndonesian
          ? 'Menerima risiko di atas selera butuh persetujuan RM pusat dengan alasan.'
          : 'Accepting a risk above appetite needs central RM approval with a reason.' }}
      </small>
    </label>

    <label class="f">
      <span>{{ translate('note') }}</span>
      <textarea
        :value="risk.note || ''"
        @change="setRiskField(risk, 'note', $event)"
      ></textarea>
    </label>
  </div>
</template>
