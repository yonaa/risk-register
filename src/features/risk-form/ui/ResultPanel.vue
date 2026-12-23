<script setup lang="ts">
/** Live result card for one risk: inherent score + matrix, net value, appetite check, residual. */
import { computed } from 'vue'
import { Icon } from '@/shared/ui'
import { viewState, LevelBadge, ScoreBadge, translate, formatRupiahFull, highestImpact, inherentScore, residualScore, riskLevel, isAboveAppetite, netExposure, residualNetExposure } from '@/entities/risk'
import FormMatrix from './FormMatrix.vue'

const props = defineProps<{ risk: any }>()

const inherentLevelColor = computed(() => riskLevel(inherentScore(props.risk)).c)

/** A new risk has no result until both probability and impact were chosen. */
const isRated = computed(() => {
  const form = viewState.excelForm

  return !form?.nw || !!(form.pk && form.ik)
})
</script>

<template>
  <div class="res">
    <div class="card">
      <h2><span class="text-[var(--pink)]">{{ translate('autoRes') }}</span></h2>

      <div
        v-if="isRated"
        class="flex gap-[14px] items-center mb-[14px]"
      >
        <div
          class="big py-[14px] px-[16px]"
          :style="{ border: '1px solid ' + inherentLevelColor, background: inherentLevelColor + '26' }"
        >
          {{ inherentScore(risk) }}
        </div>
        <div>
          {{ translate('score') }} {{ translate('inh').toLowerCase() }} = P × I = {{ risk.P }} × {{ highestImpact(risk) }}<br>
          <LevelBadge :score="inherentScore(risk)" />
        </div>
      </div>

      <FormMatrix :risk="risk" />

      <template v-if="isRated">
        <p class="sm mut mt-[14px] mx-0 mb-[2px]">{{ translate('netInh') }}</p>
        <div class="text-[20px] font-semibold">{{ formatRupiahFull(netExposure(risk)) }}</div>
        <div class="sm dim">= {{ risk.pp }}% × {{ formatRupiahFull(risk.rp) }}</div>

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

        <p class="sm mut mt-[14px] mx-0 mb-[2px]">{{ translate('res') }}</p>
        <div>
          <ScoreBadge :score="residualScore(risk)" />
          <LevelBadge :score="residualScore(risk)" />
          <span class="sm dim">· {{ formatRupiahFull(residualNetExposure(risk)) }}</span>
        </div>
      </template>

      <p class="sm dim mt-[12px]"><Icon name="lock" /> {{ translate('lockNote') }}</p>
    </div>
  </div>
</template>
